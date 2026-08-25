import { useState } from 'react';
import { 
  Download, 
  Sparkles, 
  X, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import type { AppUpdateInfo } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface UpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  updateInfo: AppUpdateInfo;
  currentVersion: string;
  onApplyUpdate: (newVersion: string) => void;
}

export const UpdateModal = ({
  isOpen,
  onClose,
  updateInfo,
  currentVersion,
  onApplyUpdate,
}: UpdateModalProps) => {
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isReadyToRestart, setIsReadyToRestart] = useState(false);

  if (!isOpen) return null;

  const startDownload = () => {
    soundFx.playClick();
    setIsDownloading(true);
    setDownloadProgress(0);

    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsDownloading(false);
          setIsReadyToRestart(true);
          soundFx.playLaunch();
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleRestartAndApply = () => {
    soundFx.playLaunch();
    onApplyUpdate(updateInfo.version);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark backdrop */}
      <div 
        onClick={() => {
          if (!isDownloading) {
            soundFx.playClick();
            onClose();
          }
        }}
        className="absolute inset-0 bg-[#040508]/85 backdrop-blur-md transition-opacity" 
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-lg bg-[#0e1117] border border-white/[0.12] rounded-2xl p-6 sm:p-7 shadow-2xl z-10 glass-modal animate-in fade-in zoom-in-95 duration-200">
        {/* Subtle Ambient Radial Catch */}
        <div 
          className="absolute -top-12 -right-12 w-64 h-64 rounded-full opacity-15 blur-3xl pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(0, 210, 180, 0.5) 0%, transparent 70%)',
          }}
        />

        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-white/[0.06] relative z-10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#00d2b4]/10 border border-[#00d2b4]/30 flex items-center justify-center text-[#00d2b4] shadow-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">New Update Available</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#00d2b4]/15 text-[#00d2b4] border border-[#00d2b4]/30">
                  v{updateInfo.version}
                </span>
              </div>
              <span className="text-xs text-[#5e687a]">
                Current: v{currentVersion} • Size: {updateInfo.downloadSize}
              </span>
            </div>
          </div>

          {!isDownloading && (
            <button
              onClick={() => {
                soundFx.playClick();
                onClose();
              }}
              className="h-7 w-7 rounded-lg bg-[#131720] border border-white/[0.06] flex items-center justify-center text-[#9aa4b5] hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Update Details & Changelog */}
        <div className="py-4 space-y-4 relative z-10">
          <div>
            <h3 className="text-sm font-semibold text-white">
              {updateInfo.title}
            </h3>
            <p className="text-xs text-[#9aa4b5] mt-1">
              A new release is ready. Review the release highlights below:
            </p>
          </div>

          {/* Changelog List */}
          <div className="p-3.5 rounded-xl bg-[#131720]/80 border border-white/[0.04] space-y-2 max-h-48 overflow-y-auto">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#5e687a] mb-1">
              Release Notes
            </div>
            {updateInfo.changelog.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-[#cad3e0]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00d2b4] mt-1.5 flex-shrink-0" />
                <span className="leading-relaxed">{item}</span>
              </div>
            ))}
          </div>

          {/* Verified Signature Badge */}
          <div className="flex items-center gap-2 text-[11px] text-[#5e687a]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#22c55e]" />
            <span>Cryptographically signed & verified build</span>
          </div>

          {/* Download Progress State */}
          {isDownloading && (
            <div className="p-4 rounded-xl bg-[#131720] border border-[#00d2b4]/30 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#00d2b4] flex items-center gap-2">
                  <RotateCcw className="h-3.5 w-3.5 animate-spin" /> Downloading update package...
                </span>
                <span className="font-mono font-bold text-white">{downloadProgress}%</span>
              </div>

              {/* Progress Bar */}
              <div className="h-2 w-full bg-[#1a202c] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#00d2b4] transition-all duration-200 rounded-full glow-subtle-indicator"
                  style={{ width: `${downloadProgress}%` }}
                />
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono text-[#5e687a]">
                <span>Speed: 5.4 MB/s</span>
                <span>
                  {Math.round((downloadProgress / 100) * 48.2)} MB / {updateInfo.downloadSize}
                </span>
              </div>
            </div>
          )}

          {/* Ready to Restart State */}
          {isReadyToRestart && (
            <div className="p-4 rounded-xl bg-[#131720] border border-[#22c55e]/30 flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-[#22c55e]/15 flex items-center justify-center text-[#22c55e]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="flex-1 text-xs">
                <span className="font-bold text-white block">Download Complete</span>
                <span className="text-[#9aa4b5]">Ready to restart and launch v{updateInfo.version}.</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-end gap-3 relative z-10">
          {!isDownloading && !isReadyToRestart && (
            <>
              <button
                onClick={() => {
                  soundFx.playClick();
                  onClose();
                }}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#9aa4b5] hover:text-white transition-colors"
              >
                Remind Me Later
              </button>
              <button
                onClick={startDownload}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00d2b4] hover:bg-[#1ae5c7] text-[#08090c] font-bold text-xs shadow-accent-glow transition-snappy"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download & Install Now</span>
              </button>
            </>
          )}

          {isReadyToRestart && (
            <button
              onClick={handleRestartAndApply}
              className="flex items-center gap-2 w-full justify-center px-5 py-2.5 rounded-xl bg-[#22c55e] hover:bg-[#28d766] text-[#08090c] font-bold text-xs shadow-lg transition-snappy"
            >
              <span>Restart & Apply Update</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

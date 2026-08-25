import { 
  Play, 
  RotateCcw, 
  Square, 
  ChevronRight,
  CheckCircle2,
  Download
} from 'lucide-react';
import type { LaunchStage, Profile } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface HeroLaunchCardProps {
  profile: Profile;
  stage: LaunchStage;
  progress: number;
  onLaunch: () => void;
  onCancel: () => void;
  onOpenProfiles: () => void;
  onOpenDownloader?: () => void;
}

export const HeroLaunchCard = ({
  profile,
  stage,
  progress,
  onLaunch,
  onCancel,
  onOpenProfiles,
  onOpenDownloader,
}: HeroLaunchCardProps) => {
  const isLaunching = stage !== 'idle' && stage !== 'running';
  const isRunning = stage === 'running';

  const getStageTitle = () => {
    switch (stage) {
      case 'verifying':
        return 'Verifying Game Files';
      case 'downloading':
        return 'Downloading Libraries';
      case 'allocating':
        return `Allocating ${profile.ramGb} GB RAM`;
      case 'starting':
        return 'Starting Minecraft';
      case 'running':
        return 'Minecraft Running';
      default:
        return 'Ready to Play';
    }
  };

  const getStageStep = () => {
    switch (stage) {
      case 'verifying': return 1;
      case 'downloading': return 2;
      case 'allocating': return 3;
      case 'starting': return 4;
      case 'running': return 4;
      default: return 0;
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#111726] border border-white/[0.08] p-6 sm:p-8 transition-all duration-200 shadow-xl">
      {/* Subtle Cyan Gradient Mesh */}
      <div 
        className="absolute -top-16 -right-16 w-80 h-80 rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(0, 240, 196, 0.4) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 flex flex-col justify-between min-h-[200px]">
        {/* Top Badges & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#00f0c4]/15 text-[#00f0c4] border border-[#00f0c4]/30">
              {profile.loader} {profile.gameVersion}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-mono text-[#94a3b8] bg-[#1b253d] border border-white/[0.06]">
              {profile.ramGb} GB RAM
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-mono text-[#94a3b8] bg-[#1b253d] border border-white/[0.06]">
              {profile.modCount} mods
            </span>
          </div>

          <div className="flex items-center gap-3">
            {onOpenDownloader && (
              <button
                onClick={() => {
                  soundFx.playClick();
                  onOpenDownloader();
                }}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#00f0c4] hover:underline"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Install Version</span>
              </button>
            )}
            <button
              onClick={() => {
                soundFx.playClick();
                onOpenProfiles();
              }}
              className="flex items-center gap-1 text-xs font-semibold text-[#94a3b8] hover:text-white transition-colors"
            >
              <span>Profiles</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Profile Headline */}
        <div className="my-4">
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            {profile.name}
          </h1>
          <p className="text-xs text-[#94a3b8] mt-1 font-mono">
            {profile.loader} Loader {profile.loaderVersion} • Java 21 • Last played: {profile.lastPlayed}
          </p>
        </div>

        {/* Bottom Actions: Launch Controls & Progress */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#151d30] border border-white/[0.06] text-[#94a3b8]">
              <span className="h-2 w-2 rounded-full bg-[#22c55e]" />
              <span className="font-medium text-white">Client Ready</span>
            </div>
          </div>

          {/* Launch Control CTA / Effect Progress Bar */}
          <div className="w-full sm:w-auto flex items-center justify-end gap-3">
            {isLaunching && (
              <div className="w-full sm:w-80 space-y-2 p-3 rounded-2xl bg-[#151d30] border border-[#00f0c4]/30 shadow-lg">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#00f0c4] font-bold flex items-center gap-1.5">
                    <RotateCcw className="h-3.5 w-3.5 animate-spin text-[#00f0c4]" /> {getStageTitle()}
                  </span>
                  <span className="text-white font-mono font-bold">{progress}%</span>
                </div>

                {/* Progress Bar */}
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        getStageStep() >= step
                          ? 'bg-[#00f0c4] glow-subtle-indicator'
                          : 'bg-[#253252]'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex justify-between items-center text-[10px] text-[#94a3b8] pt-0.5">
                  <span>Step {getStageStep()} of 4</span>
                  <button
                    onClick={() => {
                      soundFx.playClick();
                      onCancel();
                    }}
                    className="text-[#ef4444] font-semibold hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {isRunning && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#151d30] border border-[#22c55e]/30 text-xs">
                  <CheckCircle2 className="h-4 w-4 text-[#22c55e]" />
                  <span className="font-bold text-white">Playing Minecraft</span>
                </div>
                <button
                  onClick={() => {
                    soundFx.playClick();
                    onCancel();
                  }}
                  className="flex items-center gap-1.5 h-11 px-5 rounded-xl bg-[#ef4444]/15 hover:bg-[#ef4444]/25 text-[#ef4444] border border-[#ef4444]/30 font-bold text-xs transition-snappy"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Quit Game</span>
                </button>
              </div>
            )}

            {!isLaunching && !isRunning && (
              <button
                onClick={() => {
                  soundFx.playLaunch();
                  onLaunch();
                }}
                className="group relative flex items-center justify-center gap-2.5 h-12 px-9 rounded-2xl bg-[#00f0c4] hover:bg-[#1cf7ce] active:bg-[#00c9a4] text-[#0c1017] font-black text-xs tracking-wider uppercase transition-snappy glow-accent-md hover:glow-accent-lg active:scale-[0.985] cursor-pointer shadow-xl"
              >
                <Play className="h-4 w-4 fill-current transition-transform group-hover:translate-x-0.5" />
                <span>Launch Game</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

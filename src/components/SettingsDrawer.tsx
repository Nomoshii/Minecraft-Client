import { useState, useEffect } from 'react';
import { 
  X, 
  Sliders, 
  Cpu, 
  Monitor, 
  Save, 
  RefreshCw, 
  Zap,
  Sparkles,
  ArrowUpCircle,
  CheckCircle2
} from 'lucide-react';
import type { LauncherSettings, JavaRuntimeInfo } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: LauncherSettings;
  onSaveSettings: (newSettings: LauncherSettings) => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
  onCheckForUpdates: () => void;
  onSimulateNewRelease: () => void;
}

export const SettingsDrawer = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onShowToast,
  onCheckForUpdates,
  onSimulateNewRelease,
}: SettingsDrawerProps) => {
  const [formData, setFormData] = useState<LauncherSettings>(settings);
  const [activeTab, setActiveTab] = useState<'java' | 'graphics' | 'general' | 'updates'>('java');
  const [isCheckingUpdates, setIsCheckingUpdates] = useState(false);
  const [isDetectingJava, setIsDetectingJava] = useState(false);
  const [detectedRuntimes, setDetectedRuntimes] = useState<JavaRuntimeInfo[]>([]);

  useEffect(() => {
    setFormData(settings);
  }, [settings, isOpen]);

  useEffect(() => {
    if (isOpen && window.electronAPI) {
      window.electronAPI.detectJava().then((list) => {
        if (list) setDetectedRuntimes(list);
      }).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    soundFx.playClick();
    onSaveSettings(formData);
    onShowToast('Settings Saved', 'Launcher preferences updated.', 'success');
    onClose();
  };

  const applyJvmPreset = (presetName: string, flags: string) => {
    soundFx.playClick();
    setFormData({ ...formData, jvmArgs: flags });
    onShowToast('Preset Applied', `Loaded ${presetName} flags.`, 'info');
  };

  const handleDetectJavaClick = async () => {
    soundFx.playClick();
    setIsDetectingJava(true);
    if (window.electronAPI) {
      try {
        const runtimes = await window.electronAPI.detectJava();
        setIsDetectingJava(false);
        if (runtimes && runtimes.length > 0) {
          setDetectedRuntimes(runtimes);
          const preferred = runtimes[0];
          setFormData((prev) => ({ ...prev, javaPath: preferred.path }));
          onShowToast('Java Detected', `Selected ${preferred.version} (${preferred.isJavaw ? 'javaw.exe' : 'java.exe'})`, 'success');
        } else {
          onShowToast('Java Scanner', 'No standard Java installs found. Please specify manually.', 'warning');
        }
      } catch (err: any) {
        setIsDetectingJava(false);
        onShowToast('Detection Error', err.message || 'Failed to detect Java', 'error');
      }
    } else {
      setIsDetectingJava(false);
      onShowToast('Auto-Detected Java', 'Web preview environment: Java simulated.', 'info');
    }
  };

  const handleCheckUpdatesClick = () => {
    soundFx.playClick();
    setIsCheckingUpdates(true);
    setTimeout(() => {
      setIsCheckingUpdates(false);
      onCheckForUpdates();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={() => {
          soundFx.playClick();
          onClose();
        }}
        className="absolute inset-0 bg-[#0e0710]/80 backdrop-blur-sm transition-opacity duration-200"
      />

      {/* Slide-over Panel */}
      <div className="relative w-full max-w-lg h-full bg-[#241528] border-l border-[#3a2138] p-6 flex flex-col justify-between shadow-2xl z-10 animate-in slide-in-from-right duration-200">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-[#ff7a3d]/15 border border-[#ff7a3d]/30 flex items-center justify-center text-[#ff7a3d]">
                <Sliders className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#fff3e8] tracking-wide font-sans-ui">
                  Settings
                </h2>
                <span className="text-[11px] text-[#8a6577]">Configure game and launcher preferences</span>
              </div>
            </div>
            <button
              onClick={() => {
                soundFx.playClick();
                onClose();
              }}
              className="h-8 w-8 rounded-xl bg-[#2e1a30] border border-white/[0.06] flex items-center justify-center text-[#cda3ae] hover:text-[#fff3e8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Segmented Category Navigation */}
          <div className="flex gap-1.5 pt-4 pb-2 border-b border-white/[0.04] overflow-x-auto">
            {[
              { id: 'java', label: 'Memory & Java', icon: Cpu },
              { id: 'graphics', label: 'Video & Display', icon: Monitor },
              { id: 'general', label: 'Launcher', icon: Zap },
              { id: 'updates', label: 'Updates', icon: ArrowUpCircle },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundFx.playClick();
                    setActiveTab(tab.id as any);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap block-hover transition-all ${
                    isActive
                      ? 'bg-[#3a2138] text-[#ffb648] border border-[#ff7a3d]/40 shadow-sm'
                      : 'text-[#8a6577] hover:bg-[#2e1a30] hover:text-[#cda3ae]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="font-sans-ui">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="py-5 space-y-5 overflow-y-auto max-h-[calc(100vh-220px)] pr-1">
            {activeTab === 'java' && (
              <div className="space-y-5">
                {/* RAM Allocation Slider */}
                <div className="space-y-3 p-4 rounded-2xl bg-[#2e1a30] card-rim">
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-semibold text-[#fff3e8] block font-sans-ui">Allocated RAM</span>
                      <span className="text-[10px] text-[#8a6577]">Memory dedicated to Minecraft</span>
                    </div>
                    <span className="font-mono font-bold text-sm text-[#ffb648]">
                      {formData.ramGb} GB
                    </span>
                  </div>

                  <input
                    type="range"
                    min="2"
                    max="16"
                    step="1"
                    value={formData.ramGb}
                    onChange={(e) => setFormData({ ...formData, ramGb: Number(e.target.value) })}
                    className="w-full h-2 bg-[#170f1a] rounded-lg appearance-none cursor-pointer accent-[#ff7a3d]"
                  />

                  {/* Quick Preset Buttons */}
                  <div className="flex justify-between gap-1.5 pt-1">
                    {[4, 6, 8, 12].map((gb) => (
                      <button
                        key={gb}
                        type="button"
                        onClick={() => {
                          soundFx.playClick();
                          setFormData({ ...formData, ramGb: gb });
                        }}
                        className={`flex-1 py-1 rounded-xl text-xs font-mono font-medium block-hover transition-all ${
                          formData.ramGb === gb
                            ? 'bg-[#ff7a3d] text-[#170f1a] font-bold shadow-sm'
                            : 'bg-[#241528] text-[#cda3ae] hover:text-[#fff3e8]'
                        }`}
                      >
                        {gb} GB
                      </button>
                    ))}
                  </div>
                </div>

                {/* JVM Flags */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#fff3e8] font-sans-ui">JVM Flags</label>
                    <span className="text-[10px] text-[#8a6577]">Advanced GC Tuning</span>
                  </div>
                  <textarea
                    rows={3}
                    value={formData.jvmArgs}
                    onChange={(e) => setFormData({ ...formData, jvmArgs: e.target.value })}
                    className="w-full p-2.5 text-[11px] font-mono bg-[#2e1a30] border border-white/[0.06] rounded-xl text-[#fff3e8] placeholder-[#8a6577] focus:outline-none focus:border-[#ff7a3d]/50"
                  />

                  {/* Preset Chips */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        applyJvmPreset(
                          'G1GC (Default)',
                          '-XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:MaxGCPauseMillis=200'
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#2e1a30] hover:bg-[#3a2138] text-[10px] font-mono text-[#cda3ae] hover:text-[#fff3e8] transition-colors"
                    >
                      G1GC (Recommended)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyJvmPreset(
                          'ZGC (Low Latency)',
                          '-XX:+UseZGC -XX:+ZGenerational -XX:+UnlockExperimentalVMOptions'
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#2e1a30] hover:bg-[#3a2138] text-[10px] font-mono text-[#cda3ae] hover:text-[#fff3e8] transition-colors"
                    >
                      ZGC (Low Stutter)
                    </button>
                  </div>
                </div>

                {/* Java Executable Path */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#fff3e8] font-sans-ui">Java Executable</label>
                    <span className="text-[10px] text-[#8a6577]">Auto-select or custom path</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Leave empty for auto-detection or specify full java.exe path"
                      value={formData.javaPath}
                      onChange={(e) => setFormData({ ...formData, javaPath: e.target.value })}
                      className="flex-1 h-8 px-3 text-[11px] font-mono bg-[#2e1a30] border border-white/[0.06] rounded-xl text-[#cda3ae] focus:outline-none truncate"
                    />
                    <button
                      type="button"
                      onClick={handleDetectJavaClick}
                      disabled={isDetectingJava}
                      className="px-3 h-8 rounded-xl bg-[#2e1a30] hover:bg-[#3a2138] text-xs text-[#fff3e8] font-medium flex items-center gap-1.5 transition-colors font-sans-ui"
                    >
                      <RefreshCw className={`h-3 w-3 text-[#ff7a3d] ${isDetectingJava ? 'animate-spin' : ''}`} />
                      <span>{isDetectingJava ? 'Scanning...' : 'Detect'}</span>
                    </button>
                  </div>

                  {/* Discovered Runtimes Chips */}
                  {detectedRuntimes.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] text-[#8a6577] font-sans-ui block">Installed Java Runtimes:</span>
                      <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                        {detectedRuntimes.map((rt, idx) => {
                          const isSelected = formData.javaPath === rt.path || (!formData.javaPath && idx === 0);
                          return (
                            <button
                              key={rt.path + idx}
                              type="button"
                              onClick={() => {
                                soundFx.playClick();
                                setFormData({ ...formData, javaPath: rt.path });
                                onShowToast('Java Selected', `Active Java: ${rt.version}`, 'info');
                              }}
                              className={`w-full text-left p-2 rounded-xl text-[11px] font-mono flex items-center justify-between transition-all ${
                                isSelected
                                  ? 'bg-[#3a2138] text-[#ffb648] border border-[#ff7a3d]/40'
                                  : 'bg-[#241528] text-[#cda3ae] hover:bg-[#2e1a30] border border-white/[0.04]'
                              }`}
                            >
                              <div className="truncate mr-2">
                                <span className="font-bold text-[#fff3e8] mr-1.5">Java {rt.majorVersion}</span>
                                <span className="text-[10px] text-[#8a6577]">({rt.version})</span>
                                <span className="text-[9px] text-[#8a6577] block truncate">{rt.path}</span>
                              </div>
                              {isSelected && <CheckCircle2 className="h-3.5 w-3.5 text-[#ff7a3d] flex-shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'graphics' && (
              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#fff3e8] font-sans-ui">Default Resolution</label>
                  <select
                    value={formData.resolution}
                    onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
                    className="w-full h-9 px-3 text-xs bg-[#2e1a30] border border-white/[0.06] rounded-xl text-[#fff3e8] focus:outline-none font-mono"
                  >
                    <option value="1920x1080">1920 x 1080 (1080p 16:9)</option>
                    <option value="2560x1440">2560 x 1440 (1440p 2K)</option>
                    <option value="1280x720">1280 x 720 (720p)</option>
                    <option value="3840x2160">3840 x 2160 (4K UHD)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#2e1a30] border border-white/[0.05]">
                  <div>
                    <span className="text-xs font-semibold text-[#fff3e8] block font-sans-ui">Exclusive Fullscreen</span>
                    <span className="text-[10px] text-[#8a6577]">
                      Reduces input latency and tearing
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.fullscreen}
                    onChange={(e) => setFormData({ ...formData, fullscreen: e.target.checked })}
                    className="h-4 w-4 rounded accent-[#ff7a3d]"
                  />
                </div>
              </div>
            )}

            {activeTab === 'general' && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#2e1a30] border border-white/[0.05]">
                  <div>
                    <span className="text-xs font-semibold text-[#fff3e8] block font-sans-ui">Sound Effects</span>
                    <span className="text-[10px] text-[#8a6577]">
                      Tactile button clicks and toggle audio
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.soundFeedback}
                    onChange={(e) => {
                      setFormData({ ...formData, soundFeedback: e.target.checked });
                      soundFx.setEnabled(e.target.checked);
                    }}
                    className="h-4 w-4 rounded accent-[#ff7a3d]"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#2e1a30] border border-white/[0.05]">
                  <div>
                    <span className="text-xs font-semibold text-[#fff3e8] block font-sans-ui">Discord Rich Presence</span>
                    <span className="text-[10px] text-[#8a6577]">
                      Show active server and profile on Discord
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.discordRpc}
                    onChange={(e) => setFormData({ ...formData, discordRpc: e.target.checked })}
                    className="h-4 w-4 rounded accent-[#ff7a3d]"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#2e1a30] border border-white/[0.05]">
                  <div>
                    <span className="text-xs font-semibold text-[#fff3e8] block font-sans-ui">Hide Launcher on Play</span>
                    <span className="text-[10px] text-[#8a6577]">
                      Minimize window when game launches
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.autoCloseOnLaunch}
                    onChange={(e) =>
                      setFormData({ ...formData, autoCloseOnLaunch: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-[#ff7a3d]"
                  />
                </div>
              </div>
            )}

            {/* Updates Tab */}
            {activeTab === 'updates' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#2e1a30] card-rim space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[#fff3e8] block font-sans-ui">Current Version</span>
                      <span className="text-[11px] text-[#8a6577]">Installed client build</span>
                    </div>
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded-md bg-[#241528] text-[#ffb648]">
                      v{formData.currentAppVersion}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-[#fff3e8] block font-sans-ui">Auto-Check for Updates</span>
                      <span className="text-[10px] text-[#8a6577]">Notify on launcher startup</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.autoCheckUpdates}
                      onChange={(e) =>
                        setFormData({ ...formData, autoCheckUpdates: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-[#ff7a3d]"
                    />
                  </div>

                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={handleCheckUpdatesClick}
                      disabled={isCheckingUpdates}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#ff7a3d]/10 hover:bg-[#ff7a3d]/20 border border-[#ff7a3d]/30 text-[#ffb648] font-semibold text-xs block-hover transition-all font-sans-ui"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isCheckingUpdates ? 'animate-spin' : ''}`} />
                      <span>{isCheckingUpdates ? 'Checking for updates...' : 'Check for Updates Now'}</span>
                    </button>
                  </div>
                </div>

                {/* Developer Simulation Controls */}
                <div className="p-4 rounded-2xl bg-[#2e1a30]/60 border border-white/[0.04] space-y-2">
                  <div className="flex items-center gap-1.5 text-[9px] font-pixel text-[#ffb648] uppercase tracking-wider">
                    <Sparkles className="h-3 w-3 text-[#ff7a3d]" />
                    <span>DEVELOPER RELEASE TOOL</span>
                  </div>
                  <p className="text-[11px] text-[#cda3ae]">
                    Simulate publishing a new version to test the auto-update popup and direct download flow.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onSimulateNewRelease();
                      onClose();
                    }}
                    className="w-full mt-2 py-2 rounded-xl bg-[#241528] hover:bg-[#3a2138] text-xs font-semibold text-[#fff3e8] transition-colors font-sans-ui"
                  >
                    Simulate New Release (v2.6.0)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-white/[0.06] flex items-center justify-end gap-3">
          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="px-4 py-2 rounded-xl text-xs font-medium text-[#cda3ae] hover:text-[#fff3e8] transition-colors font-sans-ui"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] active:bg-[#f2591f] text-[#170f1a] text-xs font-bold block-hover transition-all font-sans-ui"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};

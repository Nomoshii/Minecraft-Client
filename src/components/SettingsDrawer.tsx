import { useState } from 'react';
import { 
  X, 
  Sliders, 
  Cpu, 
  Monitor, 
  Save, 
  RefreshCw, 
  Zap,
  Sparkles,
  ArrowUpCircle
} from 'lucide-react';
import type { LauncherSettings } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  settings: LauncherSettings;
  onSaveSettings: (newSettings: LauncherSettings) => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success') => void;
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
        className="absolute inset-0 bg-[#040508]/80 backdrop-blur-sm transition-opacity duration-200"
      />

      {/* Slide-over Panel */}
      <div className="relative w-full max-w-lg h-full bg-[#0e1117] border-l border-white/[0.08] p-6 flex flex-col justify-between shadow-2xl z-10 animate-in slide-in-from-right duration-200">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-[#00d2b4]/10 border border-[#00d2b4]/20 flex items-center justify-center text-[#00d2b4]">
                <Sliders className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white tracking-wide">
                  Settings
                </h2>
                <span className="text-[11px] text-[#5e687a]">Configure game and launcher behavior</span>
              </div>
            </div>
            <button
              onClick={() => {
                soundFx.playClick();
                onClose();
              }}
              className="h-8 w-8 rounded-xl bg-[#131720] border border-white/[0.06] flex items-center justify-center text-[#9aa4b5] hover:text-white"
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
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-snappy ${
                    isActive
                      ? 'bg-[#1a202c] text-[#00d2b4] border border-[#00d2b4]/30 shadow-sm'
                      : 'text-[#5e687a] hover:bg-[#131720] hover:text-[#9aa4b5]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="py-5 space-y-5 overflow-y-auto max-h-[calc(100vh-220px)] pr-1">
            {activeTab === 'java' && (
              <div className="space-y-5">
                {/* RAM Allocation Slider */}
                <div className="space-y-3 p-4 rounded-2xl bg-[#131720] border border-white/[0.06]">
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-semibold text-white block">Allocated RAM</span>
                      <span className="text-[10px] text-[#5e687a]">Memory dedicated to Minecraft</span>
                    </div>
                    <span className="font-mono font-bold text-sm text-[#00d2b4]">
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
                    className="w-full h-2 bg-[#1a202c] rounded-lg appearance-none cursor-pointer accent-[#00d2b4]"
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
                        className={`flex-1 py-1 rounded-lg text-xs font-mono font-medium transition-colors ${
                          formData.ramGb === gb
                            ? 'bg-[#00d2b4] text-[#08090c] font-bold shadow-sm'
                            : 'bg-[#1a202c] text-[#9aa4b5] hover:text-white'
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
                    <label className="text-xs font-semibold text-white">JVM Flags</label>
                    <span className="text-[10px] text-[#5e687a]">Advanced GC Tuning</span>
                  </div>
                  <textarea
                    rows={3}
                    value={formData.jvmArgs}
                    onChange={(e) => setFormData({ ...formData, jvmArgs: e.target.value })}
                    className="w-full p-2.5 text-[11px] font-mono bg-[#131720] border border-white/[0.06] rounded-xl text-white placeholder-[#5e687a] focus:outline-none focus:border-[#00d2b4]/40"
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
                      className="px-2.5 py-1 rounded-lg bg-[#1a202c] hover:bg-[#242c3d] text-[10px] font-mono text-[#9aa4b5] hover:text-white transition-colors"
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
                      className="px-2.5 py-1 rounded-lg bg-[#1a202c] hover:bg-[#242c3d] text-[10px] font-mono text-[#9aa4b5] hover:text-white transition-colors"
                    >
                      ZGC (Zero Stutter)
                    </button>
                  </div>
                </div>

                {/* Java Executable Path */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-white">Java Executable</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={formData.javaPath}
                      onChange={(e) => setFormData({ ...formData, javaPath: e.target.value })}
                      className="flex-1 h-8 px-3 text-[11px] font-mono bg-[#131720] border border-white/[0.06] rounded-xl text-[#9aa4b5] focus:outline-none truncate"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        onShowToast('Auto-Detected Java', 'Found Eclipse Adoptium JDK 21.', 'info');
                      }}
                      className="px-3 h-8 rounded-xl bg-[#1a202c] hover:bg-[#242c3d] text-xs text-white font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Detect</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'graphics' && (
              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-white">Default Resolution</label>
                  <select
                    value={formData.resolution}
                    onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
                    className="w-full h-9 px-3 text-xs bg-[#131720] border border-white/[0.06] rounded-xl text-white focus:outline-none"
                  >
                    <option value="1920x1080">1920 x 1080 (1080p 16:9)</option>
                    <option value="2560x1440">2560 x 1440 (1440p 2K)</option>
                    <option value="1280x720">1280 x 720 (720p)</option>
                    <option value="3840x2160">3840 x 2160 (4K UHD)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#131720] border border-white/[0.05]">
                  <div>
                    <span className="text-xs font-semibold text-white block">Exclusive Fullscreen</span>
                    <span className="text-[10px] text-[#5e687a]">
                      Reduces input latency and tearing
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.fullscreen}
                    onChange={(e) => setFormData({ ...formData, fullscreen: e.target.checked })}
                    className="h-4 w-4 rounded accent-[#00d2b4]"
                  />
                </div>
              </div>
            )}

            {activeTab === 'general' && (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#131720] border border-white/[0.05]">
                  <div>
                    <span className="text-xs font-semibold text-white block">Sound Effects</span>
                    <span className="text-[10px] text-[#5e687a]">
                      Tactile button clicks and toggle sounds
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.soundFeedback}
                    onChange={(e) => {
                      setFormData({ ...formData, soundFeedback: e.target.checked });
                      soundFx.setEnabled(e.target.checked);
                    }}
                    className="h-4 w-4 rounded accent-[#00d2b4]"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#131720] border border-white/[0.05]">
                  <div>
                    <span className="text-xs font-semibold text-white block">Discord Rich Presence</span>
                    <span className="text-[10px] text-[#5e687a]">
                      Show active server and profile on Discord
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.discordRpc}
                    onChange={(e) => setFormData({ ...formData, discordRpc: e.target.checked })}
                    className="h-4 w-4 rounded accent-[#00d2b4]"
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-[#131720] border border-white/[0.05]">
                  <div>
                    <span className="text-xs font-semibold text-white block">Hide Launcher on Play</span>
                    <span className="text-[10px] text-[#5e687a]">
                      Minimize window when game launches
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.autoCloseOnLaunch}
                    onChange={(e) =>
                      setFormData({ ...formData, autoCloseOnLaunch: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-[#00d2b4]"
                  />
                </div>
              </div>
            )}

            {/* Updates Tab */}
            {activeTab === 'updates' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#131720] border border-white/[0.06] space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white block">Current Version</span>
                      <span className="text-[11px] text-[#5e687a]">Installed client build</span>
                    </div>
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded-md bg-[#1a202c] text-[#00d2b4]">
                      v{formData.currentAppVersion}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-white block">Auto-Check for Updates</span>
                      <span className="text-[10px] text-[#5e687a]">Notify on launcher startup</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.autoCheckUpdates}
                      onChange={(e) =>
                        setFormData({ ...formData, autoCheckUpdates: e.target.checked })
                      }
                      className="h-4 w-4 rounded accent-[#00d2b4]"
                    />
                  </div>

                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={handleCheckUpdatesClick}
                      disabled={isCheckingUpdates}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#00d2b4]/10 hover:bg-[#00d2b4]/20 border border-[#00d2b4]/30 text-[#00d2b4] font-semibold text-xs transition-snappy"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isCheckingUpdates ? 'animate-spin' : ''}`} />
                      <span>{isCheckingUpdates ? 'Checking for updates...' : 'Check for Updates Now'}</span>
                    </button>
                  </div>
                </div>

                {/* Developer Simulation Controls */}
                <div className="p-4 rounded-2xl bg-[#131720]/60 border border-white/[0.04] space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#5e687a] uppercase tracking-wider">
                    <Sparkles className="h-3 w-3 text-[#fbbf24]" />
                    <span>Developer Release Tool</span>
                  </div>
                  <p className="text-[11px] text-[#9aa4b5]">
                    Simulate publishing a new version from the developer side to test the auto-update popup and direct download flow.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundFx.playClick();
                      onSimulateNewRelease();
                      onClose();
                    }}
                    className="w-full mt-2 py-2 rounded-xl bg-[#1a202c] hover:bg-[#242c3d] text-xs font-semibold text-white transition-colors"
                  >
                    Simulate New Release (v2.5.0)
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
            className="px-4 py-2 rounded-xl text-xs font-medium text-[#9aa4b5] hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#00d2b4] hover:bg-[#1ae5c7] active:bg-[#00b89d] text-[#08090c] text-xs font-bold transition-snappy shadow-accent-glow"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};

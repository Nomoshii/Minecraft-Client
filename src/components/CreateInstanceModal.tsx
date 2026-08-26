import { useState } from 'react';
import { 
  X, 
  Plus, 
  FolderPlus, 
  Cpu, 
  Flame
} from 'lucide-react';
import type { Profile, LoaderType } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface CreateInstanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInstanceCreated: (newProfile: Profile) => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

export const CreateInstanceModal = ({
  isOpen,
  onClose,
  onInstanceCreated,
  onShowToast,
}: CreateInstanceModalProps) => {
  const [name, setName] = useState('');
  const [version, setVersion] = useState('1.21.3');
  const [loader, setLoader] = useState<LoaderType>('Fabric');
  const [ramGb, setRamGb] = useState(6);
  const [isolateDir, setIsolateDir] = useState(true);
  const [includeLunarBoost, setIncludeLunarBoost] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  if (!isOpen) return null;

  const handleCreate = async () => {
    if (!name.trim()) {
      onShowToast('Name Required', 'Please enter a name for this game instance.', 'warning');
      return;
    }

    soundFx.playClick();
    setIsCreating(true);

    try {
      if (window.electronAPI?.createGameInstance) {
        const res = await window.electronAPI.createGameInstance({
          name: name.trim(),
          version,
          loader,
          isolateDir,
        });

        if (res.success && res.profile) {
          const newProfile: Profile = {
            ...res.profile,
            ramGb,
            hasSodium: includeLunarBoost,
            hasOptiFine: loader === 'ForgeOptiFine',
          };
          soundFx.playSuccess();
          onInstanceCreated(newProfile);
          onShowToast('Instance Created', `Created isolated modpack "${name}".`, 'success');
          onClose();
        } else {
          onShowToast('Creation Failed', res.error || 'Could not create instance.', 'error');
        }
      } else {
        // Web preview simulation
        const id = 'inst_' + Date.now();
        const simProfile: Profile = {
          id,
          name: name.trim(),
          gameVersion: version,
          loader,
          loaderVersion: 'Latest',
          lastPlayed: 'Never',
          modCount: includeLunarBoost ? 6 : 0,
          ramGb,
          isolateGameDir: isolateDir,
          hasSodium: includeLunarBoost,
        };
        soundFx.playSuccess();
        onInstanceCreated(simProfile);
        onShowToast('Instance Created (Demo)', `Created "${name}".`, 'success');
        onClose();
      }
    } catch (err: any) {
      onShowToast('Creation Error', err.message || 'Error occurred.', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark Ambient Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-[#0e0710]/85 backdrop-blur-md transition-all"
      />

      {/* Main Modal Container */}
      <div className="relative w-full max-w-lg glass-modal rounded-[28px] p-6 shadow-2xl z-10 space-y-5 border border-white/[0.08]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-2xl bg-[#ff7a3d]/20 border border-[#ff7a3d]/40 flex items-center justify-center text-[#ff7a3d]">
              <FolderPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-[#fff3e8] tracking-tight font-sans-ui">
                Create Isolated Game Instance
              </h2>
              <span className="text-[10px] text-[#8a6577] font-mono">
                Separate directory for mods, saves & configs (TLauncher style)
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="h-8 w-8 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.06] text-[#cda3ae] hover:text-[#fff3e8] flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Input Form Fields */}
        <div className="space-y-4">
          {/* Instance Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#cda3ae] font-sans-ui flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span>Instance Name</span>
                <span className="text-[#ff7a3d]">*</span>
              </span>
              <span className="text-[10px] font-mono text-[#8a6577]">Modpack or server label</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Hypixel PvP Suite, Survival SMP, Sodium 1.21.3..."
              className="input-clean w-full font-medium"
            />
          </div>

          {/* Minecraft Version & Mod Loader Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#cda3ae] font-sans-ui">Game Version</label>
              <select
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                className="select-clean w-full font-medium"
              >
                <option value="1.21.3">Minecraft 1.21.3 (Recommended)</option>
                <option value="1.21.8">Minecraft 1.21.8</option>
                <option value="1.21.1">Minecraft 1.21.1</option>
                <option value="1.20.4">Minecraft 1.20.4</option>
                <option value="1.20.1">Minecraft 1.20.1</option>
                <option value="1.19.4">Minecraft 1.19.4</option>
                <option value="1.8.9">Minecraft 1.8.9 (Legacy PvP)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#cda3ae] font-sans-ui">Mod Loader</label>
              <select
                value={loader}
                onChange={(e) => setLoader(e.target.value as LoaderType)}
                className="select-clean w-full font-medium"
              >
                <option value="Fabric">Fabric Loader (High FPS)</option>
                <option value="Forge">Forge</option>
                <option value="NeoForge">NeoForge</option>
                <option value="Vanilla">Vanilla (Pure Game)</option>
                <option value="Quilt">Quilt</option>
              </select>
            </div>
          </div>

          {/* RAM Allocation Slider & Quick Preset Pills */}
          <div className="p-3.5 rounded-2xl bg-[#241528] border border-white/[0.06] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#cda3ae] font-sans-ui flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-[#ff7a3d]" />
                Dedicated Memory (RAM)
              </span>
              <span className="font-mono font-bold text-[#ffb648] px-2 py-0.5 rounded-md bg-[#170f1a] border border-[#ff7a3d]/30">
                {ramGb} GB
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={16}
              step={1}
              value={ramGb}
              onChange={(e) => setRamGb(Number(e.target.value))}
              className="w-full h-1.5 bg-[#170f1a] rounded-lg appearance-none cursor-pointer accent-[#ff7a3d]"
            />
            {/* Quick RAM Preset Pills */}
            <div className="flex items-center justify-between gap-1.5 pt-1">
              {[2, 4, 6, 8, 12, 16].map((gb) => (
                <button
                  key={gb}
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setRamGb(gb);
                  }}
                  className={`flex-1 py-1 rounded-lg text-[10px] font-mono font-bold transition-all ${
                    ramGb === gb
                      ? 'bg-[#ff7a3d] text-[#170f1a] shadow-sm'
                      : 'bg-[#170f1a] text-[#8a6577] hover:text-[#cda3ae] hover:bg-[#2e1a30]'
                  }`}
                >
                  {gb}G
                </button>
              ))}
            </div>
          </div>

          {/* Feature Toggles */}
          <div className="space-y-2">
            <div 
              onClick={() => setIsolateDir(!isolateDir)}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#241528] border border-white/[0.04] cursor-pointer hover:border-white/[0.12] transition-all"
            >
              <div>
                <span className="text-xs font-bold text-[#fff3e8] font-sans-ui block">
                  Isolate Game Directory
                </span>
                <span className="text-[10px] text-[#8a6577] font-mono">
                  Stores separate mods, resourcepacks, and world saves for this profile
                </span>
              </div>
              <input
                type="checkbox"
                checked={isolateDir}
                onChange={() => {}}
                className="h-4 w-4 rounded accent-[#ff7a3d] cursor-pointer"
              />
            </div>

            <div 
              onClick={() => setIncludeLunarBoost(!includeLunarBoost)}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#241528] border border-white/[0.04] cursor-pointer hover:border-white/[0.12] transition-all"
            >
              <div>
                <span className="text-xs font-bold text-[#fff3e8] font-sans-ui flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-[#ff7a3d]" />
                  Pre-Install Lunar FPS Boost Suite
                </span>
                <span className="text-[10px] text-[#8a6577] font-mono">
                  Includes Sodium, Lithium, FerriteCore, and ImmediatelyFast
                </span>
              </div>
              <input
                type="checkbox"
                checked={includeLunarBoost}
                onChange={() => {}}
                className="h-4 w-4 rounded accent-[#ff7a3d] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/[0.06]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#241528] hover:bg-[#3a2138] text-[#cda3ae] hover:text-[#fff3e8] text-xs font-bold font-sans-ui transition-all"
          >
            Cancel
          </button>

          <button
            onClick={handleCreate}
            disabled={isCreating}
            className="px-6 py-2 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] text-xs font-black uppercase tracking-wider block-hover transition-all flex items-center gap-2 shadow-lg"
          >
            <Plus className="h-4 w-4" />
            <span>{isCreating ? 'Creating...' : 'Create Instance'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

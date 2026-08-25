import { useState } from 'react';
import { 
  Download, 
  Sparkles, 
  X, 
  Check, 
  Cpu, 
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { MINECRAFT_VERSION_CATALOG } from '../data/versionsData';
import type { LoaderType, Profile } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface VersionDownloaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInstallVersion: (newProfile: Omit<Profile, 'id'>) => void;
}

export const VersionDownloaderModal = ({
  isOpen,
  onClose,
  onInstallVersion,
}: VersionDownloaderModalProps) => {
  const [selectedVersion, setSelectedVersion] = useState<string>('1.21.1');
  const [selectedLoader, setSelectedLoader] = useState<LoaderType>('Fabric');
  const [profileName, setProfileName] = useState<string>('Fabric 1.21.1');
  const [includeSodium, setIncludeSodium] = useState<boolean>(true);
  const [includeOptifine, setIncludeOptifine] = useState<boolean>(false);
  const [ramAllocation, setRamAllocation] = useState<number>(6);

  if (!isOpen) return null;

  const currentVersionData = MINECRAFT_VERSION_CATALOG.find((v) => v.version === selectedVersion) || MINECRAFT_VERSION_CATALOG[0];

  const handleSelectVersion = (version: string) => {
    soundFx.playClick();
    setSelectedVersion(version);
    const verData = MINECRAFT_VERSION_CATALOG.find((v) => v.version === version);
    const bestLoader: LoaderType = verData?.supportedLoaders[0] || 'Fabric';
    setSelectedLoader(bestLoader);
    setProfileName(`${bestLoader} ${version}`);
  };

  const handleSelectLoader = (loader: LoaderType) => {
    soundFx.playClick();
    setSelectedLoader(loader);
    if (loader === 'Fabric') {
      setIncludeSodium(true);
      setIncludeOptifine(false);
      setProfileName(`Fabric ${selectedVersion} (Sodium)`);
    } else if (loader === 'OptiFine') {
      setIncludeOptifine(true);
      setIncludeSodium(false);
      setProfileName(`OptiFine ${selectedVersion}`);
    } else if (loader === 'Forge') {
      setIncludeSodium(false);
      setProfileName(`Forge ${selectedVersion}`);
    } else if (loader === 'NeoForge') {
      setIncludeSodium(false);
      setProfileName(`NeoForge ${selectedVersion}`);
    } else {
      setIncludeSodium(false);
      setIncludeOptifine(false);
      setProfileName(`Vanilla ${selectedVersion}`);
    }
  };

  const handleInstall = () => {
    soundFx.playLaunch();
    const newProfile: Omit<Profile, 'id'> = {
      name: profileName,
      gameVersion: selectedVersion,
      loader: selectedLoader,
      loaderVersion: selectedLoader === 'Fabric' ? '0.15.11' : selectedLoader === 'Forge' ? '47.2.0' : 'Latest',
      lastPlayed: 'Never',
      modCount: includeSodium ? 9 : selectedLoader === 'Vanilla' ? 0 : 4,
      ramGb: ramAllocation,
      hasSodium: includeSodium,
      hasOptiFine: includeOptifine,
      customArgs: '-XX:+UseG1GC -XX:+ParallelRefProcEnabled',
    };
    onInstallVersion(newProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-[#04060a]/85 backdrop-blur-md" 
      />

      {/* Modal Box */}
      <div className="relative w-full max-w-2xl bg-[#111726] border border-white/[0.12] rounded-3xl p-6 sm:p-7 shadow-2xl z-10 glass-modal animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#00f0c4]/15 border border-[#00f0c4]/30 flex items-center justify-center text-[#00f0c4] shadow-sm">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Add Minecraft Profile
              </h2>
              <p className="text-xs text-[#94a3b8]">
                Select Minecraft release and modloader
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-xl bg-[#151d30] border border-white/[0.06] flex items-center justify-center text-[#94a3b8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="py-5 space-y-5 max-h-[60vh] overflow-y-auto pr-1">
          {/* Step 1: Version Selector Grid */}
          <div>
            <label className="text-xs font-semibold text-white block mb-2">
              1. Choose Minecraft Version
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {MINECRAFT_VERSION_CATALOG.map((item) => (
                <button
                  key={item.version}
                  onClick={() => handleSelectVersion(item.version)}
                  className={`p-3 rounded-2xl border text-left transition-snappy ${
                    selectedVersion === item.version
                      ? 'bg-[#1b253d] border-[#00f0c4]/60 shadow-sm'
                      : 'bg-[#151d30] border-white/[0.06] hover:border-white/[0.16]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-white">
                      {item.version}
                    </span>
                    {selectedVersion === item.version && (
                      <Check className="h-3.5 w-3.5 text-[#00f0c4]" />
                    )}
                  </div>
                  <span className="text-[10px] text-[#64748b] block mt-1">
                    {item.releaseDate}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Modloader Preset Selection */}
          <div>
            <label className="text-xs font-semibold text-white block mb-2">
              2. Select Modloader
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Option 1: Fabric + Sodium */}
              <div
                onClick={() => handleSelectLoader('Fabric')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-snappy ${
                  selectedLoader === 'Fabric'
                    ? 'bg-[#1b253d] border-[#00f0c4]/60'
                    : 'bg-[#151d30] border-white/[0.06] hover:border-white/[0.14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[#00f0c4]" />
                    <span className="font-bold text-xs text-white">Fabric + Sodium</span>
                  </div>
                  {selectedLoader === 'Fabric' && <Check className="h-4 w-4 text-[#00f0c4]" />}
                </div>
                <p className="text-[11px] text-[#94a3b8] mt-1.5 leading-relaxed">
                  Includes Sodium and Iris Shaders for smooth FPS.
                </p>
              </div>

              {/* Option 2: Forge + OptiFine */}
              <div
                onClick={() => handleSelectLoader('OptiFine')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-snappy ${
                  selectedLoader === 'OptiFine'
                    ? 'bg-[#1b253d] border-[#f59e0b]/60'
                    : 'bg-[#151d30] border-white/[0.06] hover:border-white/[0.14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#f59e0b]" />
                    <span className="font-bold text-xs text-white">Forge + OptiFine</span>
                  </div>
                  {selectedLoader === 'OptiFine' && <Check className="h-4 w-4 text-[#f59e0b]" />}
                </div>
                <p className="text-[11px] text-[#94a3b8] mt-1.5 leading-relaxed">
                  OptiFine HD Ultra built-in for PvP & shaders.
                </p>
              </div>

              {/* Option 3: Standard Forge */}
              <div
                onClick={() => handleSelectLoader('Forge')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-snappy ${
                  selectedLoader === 'Forge'
                    ? 'bg-[#1b253d] border-[#38bdf8]/60'
                    : 'bg-[#151d30] border-white/[0.06] hover:border-white/[0.14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-[#38bdf8]" />
                    <span className="font-bold text-xs text-white">Forge</span>
                  </div>
                  {selectedLoader === 'Forge' && <Check className="h-4 w-4 text-[#38bdf8]" />}
                </div>
                <p className="text-[11px] text-[#94a3b8] mt-1.5 leading-relaxed">
                  Standard Forge loader for modpacks.
                </p>
              </div>

              {/* Option 4: Clean Vanilla */}
              <div
                onClick={() => handleSelectLoader('Vanilla')}
                className={`p-3.5 rounded-2xl border cursor-pointer transition-snappy ${
                  selectedLoader === 'Vanilla'
                    ? 'bg-[#1b253d] border-[#22c55e]/60'
                    : 'bg-[#151d30] border-white/[0.06] hover:border-white/[0.14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#22c55e]" />
                    <span className="font-bold text-xs text-white">Clean Vanilla</span>
                  </div>
                  {selectedLoader === 'Vanilla' && <Check className="h-4 w-4 text-[#22c55e]" />}
                </div>
                <p className="text-[11px] text-[#94a3b8] mt-1.5 leading-relaxed">
                  Official unmodified release client.
                </p>
              </div>
            </div>
          </div>

          {/* Step 3: Profile Name & RAM Tuning */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-white block mb-1.5">
                Profile Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-2xl bg-[#151d30] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#00f0c4]/50"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-white">
                  Memory Allocation
                </label>
                <span className="text-xs font-mono font-bold text-[#00f0c4]">
                  {ramAllocation} GB RAM
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={16}
                step={1}
                value={ramAllocation}
                onChange={(e) => setRamAllocation(Number(e.target.value))}
                className="w-full h-2 bg-[#1b253d] rounded-lg appearance-none cursor-pointer accent-[#00f0c4] mt-2"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between">
          <div className="text-xs text-[#94a3b8]">
            Target: <strong className="text-white">{currentVersionData.version}</strong> with <strong className="text-white">{selectedLoader}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-[#94a3b8] hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleInstall}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#00f0c4] hover:bg-[#1cf7ce] active:bg-[#00c9a4] text-[#0c1017] text-xs font-bold shadow-accent-glow transition-snappy"
            >
              <Download className="h-4 w-4" />
              <span>Create Profile</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

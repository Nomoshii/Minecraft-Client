import { useState, useEffect } from 'react';
import { 
  Download, 
  Sparkles, 
  X, 
  Check, 
  Cpu, 
  ShieldCheck,
  Zap,
  HardDrive
} from 'lucide-react';
import { MINECRAFT_VERSION_CATALOG } from '../data/versionsData';
import type { LoaderType, Profile, InstalledVersionInfo } from '../types/launcher';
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
  const [selectedVersion, setSelectedVersion] = useState<string>('1.21.3');
  const [selectedLoader, setSelectedLoader] = useState<LoaderType>('Fabric');
  const [profileName, setProfileName] = useState<string>('Fabric 1.21.3');
  const [includeSodium, setIncludeSodium] = useState<boolean>(true);
  const [includeOptifine, setIncludeOptifine] = useState<boolean>(false);
  const [ramAllocation, setRamAllocation] = useState<number>(6);
  const [localVersions, setLocalVersions] = useState<InstalledVersionInfo[]>([]);

  useEffect(() => {
    if (isOpen && window.electronAPI) {
      window.electronAPI.getInstalledVersions().then((list) => {
        if (list) setLocalVersions(list);
      }).catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentVersionData = MINECRAFT_VERSION_CATALOG.find((v) => v.version === selectedVersion) || {
    id: selectedVersion,
    version: selectedVersion,
    type: 'release',
    releaseDate: 'Local Version',
    supportedLoaders: ['Fabric', 'Forge', 'Vanilla'] as LoaderType[],
  };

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
      lastPlayed: 'Just Created',
      modCount: includeSodium ? 9 : selectedLoader === 'Vanilla' ? 0 : 4,
      ramGb: ramAllocation,
      hasSodium: includeSodium,
      hasOptiFine: includeOptifine,
      customArgs: '-XX:+UseG1GC -XX:+ParallelRefProcEnabled',
    };
    onInstallVersion(newProfile);
    onClose();
  };

  // Combine catalog and any custom local versions installed on PC
  const catalogVersions = MINECRAFT_VERSION_CATALOG.map(v => v.version);
  const extraLocal = localVersions.filter(lv => !catalogVersions.includes(lv.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-[#0e0710]/85 backdrop-blur-md" 
      />

      {/* Modal Box */}
      <div className="relative w-full max-w-2xl glass-modal rounded-[24px] p-6 sm:p-7 shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#ff7a3d]/15 border border-[#ff7a3d]/30 flex items-center justify-center text-[#ff7a3d] shadow-sm">
              <Download className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#fff3e8] tracking-tight font-sans-ui">
                Add Minecraft Profile
              </h2>
              <p className="text-xs text-[#cda3ae]">
                Select Minecraft release and modloader
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-xl bg-[#241528] border border-white/[0.06] flex items-center justify-center text-[#cda3ae] hover:text-[#fff3e8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="py-5 space-y-5 max-h-[60vh] overflow-y-auto pr-1">
          {/* Step 1: Version Selector Grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#fff3e8] font-sans-ui">
                1. Choose Minecraft Version
              </label>
              {localVersions.length > 0 && (
                <span className="text-[10px] text-[#ffb648] font-mono flex items-center gap-1">
                  <HardDrive className="h-3 w-3" /> {localVersions.length} local installations found
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {/* Local Extra Versions */}
              {extraLocal.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelectVersion(item.id)}
                  className={`p-3 rounded-2xl border text-left block-hover transition-all ${
                    selectedVersion === item.id
                      ? 'bg-[#3a2138] border-[#ff7a3d]/60 shadow-sm'
                      : 'bg-[#241528] border-white/[0.06] hover:border-white/[0.16]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-pixel text-[9px] font-bold text-[#fff3e8] truncate">
                      {item.id}
                    </span>
                    {selectedVersion === item.id && (
                      <Check className="h-3.5 w-3.5 text-[#ff7a3d] flex-shrink-0" />
                    )}
                  </div>
                  <span className="text-[9px] text-[#6bdb84] block mt-1 font-mono">
                    Local Install
                  </span>
                </button>
              ))}

              {/* Standard Catalog */}
              {MINECRAFT_VERSION_CATALOG.map((item) => {
                const isLocallyInstalled = localVersions.some(lv => lv.id === item.version);
                return (
                  <button
                    key={item.version}
                    onClick={() => handleSelectVersion(item.version)}
                    className={`p-3 rounded-2xl border text-left block-hover transition-all ${
                      selectedVersion === item.version
                        ? 'bg-[#3a2138] border-[#ff7a3d]/60 shadow-sm'
                        : 'bg-[#241528] border-white/[0.06] hover:border-white/[0.16]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-pixel text-[9px] font-bold text-[#fff3e8]">
                        {item.version}
                      </span>
                      {selectedVersion === item.version && (
                        <Check className="h-3.5 w-3.5 text-[#ff7a3d]" />
                      )}
                    </div>
                    <span className={`text-[10px] block mt-1 font-mono ${isLocallyInstalled ? 'text-[#6bdb84]' : 'text-[#8a6577]'}`}>
                      {isLocallyInstalled ? 'Installed' : item.releaseDate}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Modloader Preset Selection */}
          <div>
            <label className="text-xs font-semibold text-[#fff3e8] block mb-2 font-sans-ui">
              2. Select Modloader
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {/* Option 1: Fabric + Sodium */}
              <div
                onClick={() => handleSelectLoader('Fabric')}
                className={`p-3.5 rounded-2xl border cursor-pointer block-hover transition-all ${
                  selectedLoader === 'Fabric'
                    ? 'bg-[#3a2138] border-[#ff7a3d]/60'
                    : 'bg-[#241528] border-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[#ff7a3d]" />
                    <span className="font-bold text-xs text-[#fff3e8] font-sans-ui">Fabric + Sodium</span>
                  </div>
                  {selectedLoader === 'Fabric' && <Check className="h-4 w-4 text-[#ff7a3d]" />}
                </div>
                <p className="text-[11px] text-[#cda3ae] mt-1.5 leading-relaxed">
                  Includes Sodium and Iris Shaders for smooth FPS.
                </p>
              </div>

              {/* Option 2: Forge + OptiFine */}
              <div
                onClick={() => handleSelectLoader('OptiFine')}
                className={`p-3.5 rounded-2xl border cursor-pointer block-hover transition-all ${
                  selectedLoader === 'OptiFine'
                    ? 'bg-[#3a2138] border-[#ffb648]/60'
                    : 'bg-[#241528] border-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#ffb648]" />
                    <span className="font-bold text-xs text-[#fff3e8] font-sans-ui">Forge + OptiFine</span>
                  </div>
                  {selectedLoader === 'OptiFine' && <Check className="h-4 w-4 text-[#ffb648]" />}
                </div>
                <p className="text-[11px] text-[#cda3ae] mt-1.5 leading-relaxed">
                  OptiFine HD Ultra built-in for PvP & shaders.
                </p>
              </div>

              {/* Option 3: Standard Forge */}
              <div
                onClick={() => handleSelectLoader('Forge')}
                className={`p-3.5 rounded-2xl border cursor-pointer block-hover transition-all ${
                  selectedLoader === 'Forge'
                    ? 'bg-[#3a2138] border-[#6c8bff]/60'
                    : 'bg-[#241528] border-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-[#6c8bff]" />
                    <span className="font-bold text-xs text-[#fff3e8] font-sans-ui">Forge</span>
                  </div>
                  {selectedLoader === 'Forge' && <Check className="h-4 w-4 text-[#6c8bff]" />}
                </div>
                <p className="text-[11px] text-[#cda3ae] mt-1.5 leading-relaxed">
                  Standard Forge loader for modpacks.
                </p>
              </div>

              {/* Option 4: Clean Vanilla */}
              <div
                onClick={() => handleSelectLoader('Vanilla')}
                className={`p-3.5 rounded-2xl border cursor-pointer block-hover transition-all ${
                  selectedLoader === 'Vanilla'
                    ? 'bg-[#3a2138] border-[#6bdb84]/60'
                    : 'bg-[#241528] border-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#6bdb84]" />
                    <span className="font-bold text-xs text-[#fff3e8] font-sans-ui">Clean Vanilla</span>
                  </div>
                  {selectedLoader === 'Vanilla' && <Check className="h-4 w-4 text-[#6bdb84]" />}
                </div>
                <p className="text-[11px] text-[#cda3ae] mt-1.5 leading-relaxed">
                  Official unmodified release client.
                </p>
              </div>
            </div>
          </div>

          {/* Step 3: Profile Name & RAM Tuning */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-[#fff3e8] block mb-1.5 font-sans-ui">
                Profile Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-2xl bg-[#241528] border border-white/[0.08] text-xs text-[#fff3e8] focus:outline-none focus:border-[#ff7a3d]/50"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-[#fff3e8] font-sans-ui">
                  Memory Allocation
                </label>
                <span className="text-xs font-mono font-bold text-[#ffb648]">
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
                className="w-full h-2 bg-[#170f1a] rounded-lg appearance-none cursor-pointer accent-[#ff7a3d] mt-2"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between">
          <div className="text-xs text-[#cda3ae]">
            Target: <strong className="text-[#fff3e8]">{currentVersionData.version}</strong> with <strong className="text-[#ffb648]">{selectedLoader}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-[#cda3ae] hover:text-[#fff3e8] font-sans-ui"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleInstall}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] active:bg-[#f2591f] text-[#170f1a] text-xs font-bold block-hover transition-all font-sans-ui"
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

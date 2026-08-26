import { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Sliders, 
  FolderOpen, 
  X,
  Download,
  Check,
  Loader2,
  Package,
  Sparkles,
  ShieldCheck,
  Zap,
  Gauge,
  Cpu,
  Compass,
  Layers,
  Swords
} from 'lucide-react';
import type { ModCategory, ModItem, OnlineModItem } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface ModManagerProps {
  mods: ModItem[];
  onToggleMod: (id: string) => void;
  onUpdateModSetting?: (modId: string, settingId: string, value: any) => void;
  compactView?: boolean;
  onOpenModsFolder?: () => void;
  onShowToast?: (title: string, msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
  activeGameVersion?: string;
  activeLoader?: string;
}

export const ModManager = ({
  mods,
  onToggleMod,
  onUpdateModSetting,
  compactView = false,
  onOpenModsFolder,
  onShowToast,
  activeGameVersion = '1.21.3',
  activeLoader = 'Fabric',
}: ModManagerProps) => {
  const [activeTab, setActiveTab] = useState<'installed' | 'store'>('installed');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ModCategory>('all');
  const [selectedModForConfig, setSelectedModForConfig] = useState<ModItem | null>(null);

  // Store state
  const [storeSearch, setStoreSearch] = useState('');
  const [storeLoader, setStoreLoader] = useState(activeLoader.toLowerCase());
  const [storeVersion, setStoreVersion] = useState(activeGameVersion);
  const [onlineMods, setOnlineMods] = useState<OnlineModItem[]>([]);
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [downloadingModId, setDownloadingModId] = useState<string | null>(null);
  const [installedModSlugs, setInstalledModSlugs] = useState<Set<string>>(new Set());

  const categories: { id: ModCategory; label: string; icon?: any }[] = [
    { id: 'all', label: 'All Mods' },
    { id: 'pvp', label: 'PvP Combat Suite', icon: Swords },
    { id: 'survival', label: 'Normal & Survival', icon: Compass },
    { id: 'performance', label: 'FPS & Boosters', icon: Zap },
    { id: 'visual', label: 'Visuals & Shaders', icon: Sparkles },
    { id: 'qol', label: 'Quality of Life', icon: ShieldCheck },
    { id: 'utility', label: 'Utility', icon: Package },
  ];

  // Refresh installed list from disk if in Electron
  const refreshInstalledMods = useCallback(async () => {
    if (window.electronAPI?.getInstalledMods) {
      try {
        const list = await window.electronAPI.getInstalledMods();
        const slugs = new Set(list.map(m => m.name.toLowerCase()));
        setInstalledModSlugs(slugs);
      } catch { /* ignore */ }
    }
  }, []);

  useEffect(() => {
    refreshInstalledMods();
  }, [refreshInstalledMods]);

  // Fetch online mods from Modrinth / CurseForge open catalog
  const fetchOnlineMods = useCallback(async (query: string, loader: string, version: string) => {
    setIsSearchingOnline(true);
    try {
      if (window.electronAPI?.searchOnlineMods) {
        const res = await window.electronAPI.searchOnlineMods({
          query,
          loader: loader === 'all' ? undefined : loader,
          gameVersion: version === 'all' ? undefined : version,
          limit: 24,
        });
        setOnlineMods(res.hits || []);
      } else {
        // Fallback demo items for web preview
        const fallbackOnline: OnlineModItem[] = [
          {
            id: 'AANobbMI',
            slug: 'sodium',
            title: 'Sodium',
            description: 'Modern rendering engine for Minecraft that greatly improves frame rates and reduces stutter.',
            author: 'jellysquid3',
            iconUrl: 'https://cdn.modrinth.com/data/AANobbMI/icon.png',
            downloads: 213698656,
            follows: 45000,
            categories: ['optimization', 'technology'],
            loaders: ['fabric', 'neoforge'],
            gameVersions: ['1.21.3', '1.21.8', '1.21.1'],
            source: 'modrinth',
          },
          {
            id: 'YL57xq9U',
            slug: 'iris',
            title: 'Iris Shaders',
            description: 'A modern shaders mod for Minecraft compatible with existing OptiFine shader packs.',
            author: 'coderbot',
            iconUrl: 'https://cdn.modrinth.com/data/YL57xq9U/icon.png',
            downloads: 120500000,
            follows: 32000,
            categories: ['visual', 'shaders'],
            loaders: ['fabric', 'neoforge'],
            gameVersions: ['1.21.3', '1.21.8'],
            source: 'modrinth',
          },
          {
            id: 'mOgUt4GM',
            slug: 'modmenu',
            title: 'Mod Menu',
            description: 'Adds a clean, customizable screen for viewing and configuring your installed mods.',
            author: 'Prospector',
            iconUrl: 'https://cdn.modrinth.com/data/mOgUt4GM/icon.png',
            downloads: 98000000,
            follows: 24000,
            categories: ['utility', 'qol'],
            loaders: ['fabric', 'quilt'],
            gameVersions: ['1.21.3', '1.21.8'],
            source: 'modrinth',
          },
          {
            id: 'uXXizFIs',
            slug: 'ferrite-core',
            title: 'FerriteCore',
            description: 'Memory usage optimizations reducing Minecraft RAM footprint by up to 40%.',
            author: 'malte0811',
            iconUrl: 'https://cdn.modrinth.com/data/uXXizFIs/icon.png',
            downloads: 78000000,
            follows: 19000,
            categories: ['optimization'],
            loaders: ['fabric', 'forge', 'neoforge'],
            gameVersions: ['1.21.3', '1.21.8'],
            source: 'modrinth',
          }
        ];
        setOnlineMods(fallbackOnline);
      }
    } catch (e) {
      console.error('Error fetching online mods:', e);
    } finally {
      setIsSearchingOnline(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'store') {
      const timer = setTimeout(() => {
        fetchOnlineMods(storeSearch, storeLoader, storeVersion);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [activeTab, storeSearch, storeLoader, storeVersion, fetchOnlineMods]);

  // Handle direct 1-click mod download
  const handleInstallMod = async (mod: OnlineModItem) => {
    soundFx.playClick();
    setDownloadingModId(mod.id);
    try {
      if (window.electronAPI?.downloadModFile) {
        const res = await window.electronAPI.downloadModFile({
          mod,
          targetLoader: storeLoader,
          targetVersion: storeVersion,
        });
        if (res.success) {
          soundFx.playLaunch();
          if (onShowToast) {
            onShowToast('Mod Installed', `Downloaded ${mod.title} (${res.fileName}) into .minecraft/mods.`, 'success');
          }
          await refreshInstalledMods();
          setInstalledModSlugs((prev) => new Set([...prev, mod.slug.toLowerCase(), mod.title.toLowerCase()]));
        } else {
          if (onShowToast) onShowToast('Install Failed', res.error || 'Failed to download mod.', 'error');
        }
      } else {
        // Web preview simulation
        setTimeout(() => {
          setInstalledModSlugs((prev) => new Set([...prev, mod.slug.toLowerCase()]));
          soundFx.playLaunch();
          if (onShowToast) onShowToast('Mod Installed (Demo)', `Downloaded ${mod.title}.`, 'success');
        }, 800);
      }
    } catch (err: any) {
      if (onShowToast) onShowToast('Download Error', err.message || 'Error occurred while installing mod.', 'error');
    } finally {
      setDownloadingModId(null);
    }
  };

  const filteredMods = mods.filter((mod) => {
    const matchesCategory = category === 'all' || mod.category === category;
    const matchesSearch =
      mod.name.toLowerCase().includes(search.toLowerCase()) ||
      mod.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const activeCount = mods.filter((m) => m.enabled).length;

  const formatDownloads = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(0) + 'k';
    return num.toString();
  };

  return (
    <div className="rounded-[24px] bg-[#2e1a30] card-rim p-5 sm:p-6 space-y-4">
      {/* Top Dual Tab Switcher */}
      <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-[#241528] border border-white/[0.06]">
          <button
            onClick={() => {
              soundFx.playClick();
              setActiveTab('installed');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black font-sans-ui transition-all ${
              activeTab === 'installed'
                ? 'bg-[#3a2138] text-[#fff3e8] border border-[#ff7a3d]/40 shadow-sm'
                : 'text-[#8a6577] hover:text-[#cda3ae]'
            }`}
          >
            <Package className="h-3.5 w-3.5 text-[#ff7a3d]" />
            <span>Installed Mods ({mods.length})</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              setActiveTab('store');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black font-sans-ui transition-all ${
              activeTab === 'store'
                ? 'bg-[#3a2138] text-[#fff3e8] border border-[#ff7a3d]/40 shadow-sm'
                : 'text-[#8a6577] hover:text-[#cda3ae]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#ffb648]" />
            <span>CurseForge & Modrinth Store</span>
          </button>
        </div>

        {onOpenModsFolder && (
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenModsFolder();
            }}
            className="h-9 px-3.5 rounded-2xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.06] text-[#cda3ae] hover:text-[#fff3e8] text-xs flex items-center gap-1.5 block-hover transition-all font-sans-ui font-bold"
            title="Open mods folder in Windows Explorer"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#ff7a3d]" />
            <span className="hidden sm:inline">Open Folder</span>
          </button>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* TAB 1: INSTALLED MODS                                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeTab === 'installed' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#fff3e8] font-sans-ui">
                Active Mod Pack
              </span>
              <span className="text-[9px] font-pixel px-2 py-0.5 rounded-full bg-[#ff7a3d]/15 text-[#ffb648] border border-[#ff7a3d]/30 font-bold">
                {activeCount} / {mods.length} ENABLED
              </span>
            </div>

            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8a6577]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter installed mods..."
                className="h-8 pl-8 pr-3 w-56 text-xs bg-[#241528] border border-white/[0.08] rounded-xl text-[#fff3e8] placeholder-[#8a6577] focus:outline-none focus:border-[#ff7a3d]/50"
              />
            </div>
          </div>

          {/* 1-Click Quick Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                soundFx.playClick();
                setCategory('pvp');
                if (onShowToast) onShowToast('Filtered to PvP Suite', 'Showing Armor %, Keystrokes, 1.7 Animations & Fullbright mods.', 'info');
              }}
              className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-[#3a2138] to-[#241528] border border-[#ff7a3d]/30 hover:border-[#ff7a3d] block-hover transition-all text-left group"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-[#ff7a3d]/20 text-[#ff7a3d] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Swords className="h-4 w-4" />
                </div>
                <div>
                  <h5 className="text-xs font-black text-[#fff3e8] font-sans-ui flex items-center gap-1.5">
                    Competitive PvP Suite
                  </h5>
                  <span className="text-[10px] text-[#ffb648] font-mono">Armor %, Durability, Keystrokes, Block-Hit</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#ff7a3d]/20 text-[#ffb648] border border-[#ff7a3d]/40">Explore</span>
            </button>

            <button
              onClick={() => {
                soundFx.playClick();
                setCategory('survival');
                if (onShowToast) onShowToast('Filtered to Normal & Survival', 'Showing Shulker Tooltip, Dynamic Lights & AppleSkin.', 'info');
              }}
              className="flex items-center justify-between p-3 rounded-2xl bg-[#241528] border border-white/[0.08] hover:border-[#6bdb84]/50 block-hover transition-all text-left group"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-xl bg-[#6bdb84]/20 text-[#6bdb84] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Compass className="h-4 w-4" />
                </div>
                <div>
                  <h5 className="text-xs font-black text-[#fff3e8] font-sans-ui flex items-center gap-1.5">
                    Normal & Survival Mode
                  </h5>
                  <span className="text-[10px] text-[#8a6577] font-mono">Shulker Box Tooltip, Dynamic Lights, AppleSkin</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-[#3a2138] text-[#cda3ae] group-hover:text-white">Explore</span>
            </button>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => {
              const CatIcon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    soundFx.playClick();
                    setCategory(cat.id);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap block-hover transition-all ${
                    category === cat.id
                      ? 'bg-[#3a2138] text-[#ffb648] border border-[#ff7a3d]/40 shadow-sm'
                      : 'text-[#8a6577] bg-[#241528] hover:text-[#cda3ae]'
                  }`}
                >
                  {CatIcon && <CatIcon className="h-3.5 w-3.5" />}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Mod Cards List */}
          <div className={`grid gap-2.5 ${compactView ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
            {filteredMods.length === 0 ? (
              <div className="py-12 text-center text-[#8a6577] text-xs col-span-full font-mono bg-[#241528]/50 rounded-2xl border border-white/[0.04]">
                No modifications found matching &quot;{search}&quot;. Switch to the Store tab to download mods.
              </div>
            ) : (
              filteredMods.map((mod) => (
                <div
                  key={mod.id}
                  className={`flex items-center justify-between p-3.5 rounded-[18px] border block-hover transition-all ${
                    mod.enabled
                      ? 'bg-[#241528] border-white/[0.08] shadow-sm'
                      : 'bg-[#1e1121] border-white/[0.03] opacity-60 hover:opacity-80'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-1.5 h-2 w-2 rounded-full transition-all ${
                        mod.enabled
                          ? 'bg-[#ff7a3d] shadow-[0_0_8px_#ff7a3d]'
                          : 'bg-[#47283c]'
                      }`}
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#fff3e8] font-sans-ui">{mod.name}</span>
                        <span className="text-[10px] font-mono text-[#8a6577]">v{mod.version}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#170f1a] text-[#cda3ae] border border-white/[0.04] capitalize">
                          {mod.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#cda3ae] mt-0.5 line-clamp-1 max-w-md">
                        {mod.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 ml-3 flex-shrink-0">
                    {mod.settings && mod.settings.length > 0 && (
                      <button
                        onClick={() => {
                          soundFx.playClick();
                          setSelectedModForConfig(mod);
                        }}
                        className="h-7 w-7 rounded-xl bg-[#170f1a] hover:bg-[#3a2138] border border-white/[0.06] flex items-center justify-center text-[#cda3ae] hover:text-[#fff3e8] transition-colors"
                        title="Configure mod settings"
                      >
                        <Sliders className="h-3 w-3" />
                      </button>
                    )}

                    {/* Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playToggle(!mod.enabled);
                        onToggleMod(mod.id);
                      }}
                      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ease-in-out focus:outline-none ${
                        mod.enabled ? 'bg-[#ff7a3d]' : 'bg-[#170f1a]'
                      }`}
                      role="switch"
                      aria-checked={mod.enabled}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#170f1a] shadow-sm ring-0 transition duration-150 ease-in-out ${
                          mod.enabled ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* TAB 2: ONLINE MOD STORE (MODRINTH & CURSEFORGE)              */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeTab === 'store' && (
        <div className="space-y-4">
          {/* Store Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-2xl bg-[#241528] border border-white/[0.06]">
            <div className="relative sm:col-span-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8a6577]" />
              <input
                type="text"
                value={storeSearch}
                onChange={(e) => setStoreSearch(e.target.value)}
                placeholder="Search 10,000+ mods..."
                className="h-9 pl-9 pr-3 w-full text-xs bg-[#170f1a] border border-white/[0.08] rounded-xl text-[#fff3e8] placeholder-[#8a6577] focus:outline-none focus:border-[#ff7a3d]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#8a6577] font-mono whitespace-nowrap">Loader:</span>
              <select
                value={storeLoader}
                onChange={(e) => setStoreLoader(e.target.value)}
                className="h-9 px-3 flex-1 text-xs bg-[#170f1a] border border-white/[0.08] rounded-xl text-[#fff3e8] focus:outline-none"
              >
                <option value="all">All Loaders</option>
                <option value="fabric">Fabric</option>
                <option value="forge">Forge</option>
                <option value="neoforge">NeoForge</option>
                <option value="quilt">Quilt</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#8a6577] font-mono whitespace-nowrap">Version:</span>
              <select
                value={storeVersion}
                onChange={(e) => setStoreVersion(e.target.value)}
                className="h-9 px-3 flex-1 text-xs bg-[#170f1a] border border-white/[0.08] rounded-xl text-[#fff3e8] focus:outline-none"
              >
                <option value="all">All Versions</option>
                <option value="1.21.3">1.21.3</option>
                <option value="1.21.8">1.21.8</option>
                <option value="1.21.1">1.21.1</option>
                <option value="1.20.4">1.20.4</option>
                <option value="1.20.1">1.20.1</option>
                <option value="1.19.4">1.19.4</option>
              </select>
            </div>
          </div>

          {/* Quick Search Popular Tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-[10px] font-mono text-[#8a6577] flex items-center gap-1 mr-1 flex-shrink-0">
              <Sparkles className="h-3 w-3 text-[#ffb648]" /> Top Picks:
            </span>
            {[
              { label: 'Sodium', query: 'sodium', icon: Zap },
              { label: 'Iris Shaders', query: 'iris', icon: Sparkles },
              { label: 'Lithium', query: 'lithium', icon: Gauge },
              { label: 'FerriteCore', query: 'ferritecore', icon: Cpu },
              { label: 'ImmediatelyFast', query: 'immediatelyfast', icon: Zap },
              { label: 'Xaero Minimap', query: 'xaero', icon: Compass },
              { label: 'Mod Menu', query: 'modmenu', icon: Package },
              { label: 'WorldEdit', query: 'worldedit', icon: Layers },
            ].map(tag => {
              const TagIcon = tag.icon;
              return (
                <button
                  key={tag.query}
                  onClick={() => {
                    soundFx.playClick();
                    setStoreSearch(tag.query);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-medium whitespace-nowrap transition-all ${
                    storeSearch === tag.query
                      ? 'bg-[#ff7a3d] text-[#170f1a] font-bold shadow-sm'
                      : 'bg-[#241528] hover:bg-[#3a2138] text-[#cda3ae] hover:text-[#fff3e8] border border-white/[0.04]'
                  }`}
                >
                  <TagIcon className="h-3 w-3" />
                  <span>{tag.label}</span>
                </button>
              );
            })}
          </div>

          {/* Online Mods Grid */}
          {isSearchingOnline ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#8a6577]">
              <Loader2 className="h-6 w-6 animate-spin text-[#ff7a3d]" />
              <span className="text-xs font-mono">Searching Modrinth & CurseForge database...</span>
            </div>
          ) : onlineMods.length === 0 ? (
            <div className="py-12 text-center text-[#8a6577] text-xs font-mono bg-[#241528]/40 rounded-2xl border border-white/[0.04]">
              No mods found matching your query. Try searching for &quot;Sodium&quot;, &quot;Iris&quot;, &quot;FerriteCore&quot;, or &quot;Xaero&quot;.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[460px] overflow-y-auto pr-1">
              {onlineMods.map((mod) => {
                const isInstalled = mod.isInstalled || installedModSlugs.has(mod.slug.toLowerCase()) || installedModSlugs.has(mod.title.toLowerCase());
                const isDownloading = downloadingModId === mod.id;

                return (
                  <div
                    key={mod.id}
                    className="flex flex-col justify-between p-4 rounded-2xl bg-[#241528] border border-white/[0.06] hover:border-[#ff7a3d]/30 transition-all space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      {mod.iconUrl ? (
                        <img
                          src={mod.iconUrl}
                          alt={mod.title}
                          className="h-11 w-11 rounded-xl bg-[#170f1a] border border-white/[0.08] object-cover flex-shrink-0"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-xl bg-[#170f1a] border border-white/[0.08] flex items-center justify-center text-[#ff7a3d] flex-shrink-0">
                          <Package className="h-5 w-5" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-black text-[#fff3e8] font-sans-ui truncate">
                            {mod.title}
                          </h4>
                          <span className="text-[9px] font-mono text-[#8a6577]">by {mod.author}</span>
                        </div>

                        <p className="text-[11px] text-[#cda3ae] line-clamp-2 mt-1 leading-snug">
                          {mod.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#ff7a3d]/15 text-[#ffb648] border border-[#ff7a3d]/30">
                            {formatDownloads(mod.downloads)} dl
                          </span>
                          {mod.loaders.slice(0, 3).map((l) => (
                            <span key={l} className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-[#170f1a] text-[#8a6577] uppercase">
                              {l}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
                      <span className="text-[9px] font-mono text-[#8a6577] uppercase flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3 text-[#6bdb84]" />
                        <span>Verified Release</span>
                      </span>

                      {isInstalled ? (
                        <div className="h-8 px-3.5 rounded-xl bg-[#6bdb84]/15 border border-[#6bdb84]/30 text-[#6bdb84] text-xs font-bold font-sans-ui flex items-center gap-1.5">
                          <Check className="h-3.5 w-3.5" />
                          <span>Installed</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleInstallMod(mod)}
                          disabled={isDownloading}
                          className="h-8 px-4 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] text-xs font-black uppercase tracking-wider block-hover transition-all flex items-center gap-1.5"
                        >
                          {isDownloading ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Downloading...</span>
                            </>
                          ) : (
                            <>
                              <Download className="h-3.5 w-3.5" />
                              <span>Install</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Mod Specific Config Modal */}
      {selectedModForConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setSelectedModForConfig(null)}
            className="absolute inset-0 bg-[#0e0710]/80 backdrop-blur-md"
          />
          <div className="relative w-full max-w-md glass-modal rounded-[24px] p-6 shadow-2xl z-10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div>
                <h3 className="text-sm font-bold text-[#fff3e8] flex items-center gap-2 font-sans-ui">
                  <Sliders className="h-4 w-4 text-[#ff7a3d]" />
                  {selectedModForConfig.name} Settings
                </h3>
                <span className="text-[10px] text-[#8a6577] font-mono">v{selectedModForConfig.version}</span>
              </div>
              <button
                onClick={() => setSelectedModForConfig(null)}
                className="h-6 w-6 rounded flex items-center justify-center text-[#cda3ae] hover:text-[#fff3e8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 py-2">
              {selectedModForConfig.settings?.map((setting) => (
                <div key={setting.id} className="space-y-1.5">
                  {setting.type === 'slider' && (
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#cda3ae] font-sans-ui">{setting.name}</span>
                        <span className="font-mono font-bold text-[#ffb648]">{setting.value}</span>
                      </div>
                      <input
                        type="range"
                        min={setting.min}
                        max={setting.max}
                        step={setting.step}
                        value={setting.value as number}
                        onChange={(e) => {
                          if (onUpdateModSetting) {
                            onUpdateModSetting(selectedModForConfig.id, setting.id, Number(e.target.value));
                          }
                        }}
                        className="w-full h-1.5 bg-[#170f1a] rounded-lg appearance-none cursor-pointer accent-[#ff7a3d]"
                      />
                    </div>
                  )}

                  {setting.type === 'toggle' && (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#241528] border border-white/[0.04]">
                      <span className="text-xs text-[#cda3ae] font-sans-ui">{setting.name}</span>
                      <input
                        type="checkbox"
                        checked={setting.value as boolean}
                        onChange={(e) => {
                          if (onUpdateModSetting) {
                            onUpdateModSetting(selectedModForConfig.id, setting.id, e.target.checked);
                          }
                        }}
                        className="h-4 w-4 rounded accent-[#ff7a3d]"
                      />
                    </div>
                  )}

                  {setting.type === 'select' && (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#241528] border border-white/[0.04]">
                      <span className="text-xs text-[#cda3ae] font-sans-ui">{setting.name}</span>
                      <select
                        value={setting.value as string}
                        onChange={(e) => {
                          if (onUpdateModSetting) {
                            onUpdateModSetting(selectedModForConfig.id, setting.id, e.target.value);
                          }
                        }}
                        className="h-7 px-2 text-xs bg-[#170f1a] border border-white/[0.06] rounded-lg text-[#fff3e8] focus:outline-none"
                      >
                        {setting.options?.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-3 border-t border-white/[0.06]">
              <button
                onClick={() => setSelectedModForConfig(null)}
                className="px-5 py-2 rounded-xl bg-[#ff7a3d] text-[#170f1a] font-bold text-xs shadow-md hover:bg-[#ff9159] block-hover transition-all font-sans-ui"
              >
                Apply & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

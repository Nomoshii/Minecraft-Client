import { useState } from 'react';
import { 
  Search, 
  Sliders, 
  FolderOpen, 
  X
} from 'lucide-react';
import type { ModCategory, ModItem } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface ModManagerProps {
  mods: ModItem[];
  onToggleMod: (id: string) => void;
  onUpdateModSetting?: (modId: string, settingId: string, value: any) => void;
  compactView?: boolean;
  onOpenModsFolder?: () => void;
}

export const ModManager = ({
  mods,
  onToggleMod,
  onUpdateModSetting,
  compactView = false,
  onOpenModsFolder,
}: ModManagerProps) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ModCategory>('all');
  const [selectedModForConfig, setSelectedModForConfig] = useState<ModItem | null>(null);

  const categories: { id: ModCategory; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'performance', label: 'Performance' },
    { id: 'visual', label: 'Visuals' },
    { id: 'qol', label: 'Quality of Life' },
    { id: 'utility', label: 'Utility' },
  ];

  const filteredMods = mods.filter((mod) => {
    const matchesCategory = category === 'all' || mod.category === category;
    const matchesSearch =
      mod.name.toLowerCase().includes(search.toLowerCase()) ||
      mod.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const activeCount = mods.filter((m) => m.enabled).length;

  return (
    <div className="rounded-[24px] bg-[#2e1a30] card-rim p-5 sm:p-6 space-y-4">
      {/* Header & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3.5 border-b border-white/[0.06]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-bold text-[#fff3e8] tracking-wide font-sans-ui">
              {compactView ? 'Active Mod List' : 'Installed Mods'}
            </h2>
            <span className="text-[9px] font-pixel px-2 py-0.5 rounded-full bg-[#ff7a3d]/15 text-[#ffb648] border border-[#ff7a3d]/30 font-bold">
              {activeCount} / {mods.length} ENABLED
            </span>
          </div>
          <p className="text-[11px] text-[#cda3ae] mt-0.5">
            Manage optimization mods, shaders, and client utilities
          </p>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8a6577]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search mods..."
              className="h-8 pl-8 pr-3 w-48 text-xs bg-[#241528] border border-white/[0.08] rounded-xl text-[#fff3e8] placeholder-[#8a6577] focus:outline-none focus:border-[#ff7a3d]/50 transition-colors"
            />
          </div>

          {onOpenModsFolder && (
            <button
              onClick={() => {
                soundFx.playClick();
                onOpenModsFolder();
              }}
              className="h-8 px-3 rounded-xl bg-[#241528] border border-white/[0.06] text-[#cda3ae] hover:text-[#fff3e8] text-xs flex items-center gap-1.5 block-hover transition-all"
              title="Open mods folder"
            >
              <FolderOpen className="h-3.5 w-3.5 text-[#ff7a3d]" />
              <span className="hidden sm:inline font-sans-ui">Open Folder</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              soundFx.playClick();
              setCategory(cat.id);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap block-hover transition-all ${
              category === cat.id
                ? 'bg-[#3a2138] text-[#ffb648] border border-[#ff7a3d]/40 shadow-sm'
                : 'text-[#8a6577] bg-[#241528] hover:text-[#cda3ae]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Mod Cards List */}
      <div className={`grid gap-2.5 ${compactView ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
        {filteredMods.length === 0 ? (
          <div className="py-8 text-center text-[#8a6577] text-xs col-span-full font-mono">
            No modifications found matching &quot;{search}&quot;.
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
              {/* Left: Info */}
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

              {/* Right: Config & Toggle */}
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

                {/* Toggle Switch in Ember */}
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

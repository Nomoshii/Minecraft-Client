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
    <div className="rounded-3xl bg-[#111726] border border-white/[0.08] p-5 sm:p-6 space-y-4 shadow-xl">
      {/* Header & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3.5 border-b border-white/[0.06]">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-white tracking-wide">
              {compactView ? 'Active Mod List' : 'Installed Mods'}
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#00f0c4]/15 text-[#00f0c4] font-bold border border-[#00f0c4]/30">
              {activeCount} / {mods.length} Enabled
            </span>
          </div>
          <p className="text-[11px] text-[#94a3b8] mt-0.5">
            Manage optimization mods, shaders, and client utilities
          </p>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748b]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search mods..."
              className="h-8 pl-8 pr-3 w-48 text-xs bg-[#151d30] border border-white/[0.08] rounded-xl text-white placeholder-[#64748b] focus:outline-none focus:border-[#00f0c4]/50 transition-colors"
            />
          </div>

          {onOpenModsFolder && (
            <button
              onClick={() => {
                soundFx.playClick();
                onOpenModsFolder();
              }}
              className="h-8 px-3 rounded-xl bg-[#151d30] border border-white/[0.06] text-[#94a3b8] hover:text-white text-xs flex items-center gap-1.5 transition-snappy"
              title="Open mods folder"
            >
              <FolderOpen className="h-3.5 w-3.5 text-[#00f0c4]" />
              <span className="hidden sm:inline">Open Folder</span>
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
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-snappy ${
              category === cat.id
                ? 'bg-[#1b253d] text-[#00f0c4] border border-[#00f0c4]/40 shadow-sm'
                : 'text-[#64748b] hover:bg-[#151d30] hover:text-[#94a3b8]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Mod Cards List */}
      <div className={`grid gap-2 ${compactView ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
        {filteredMods.length === 0 ? (
          <div className="py-8 text-center text-[#64748b] text-xs col-span-full font-mono">
            No modifications found matching &quot;{search}&quot;.
          </div>
        ) : (
          filteredMods.map((mod) => (
            <div
              key={mod.id}
              className={`flex items-center justify-between p-3.5 rounded-2xl border transition-snappy ${
                mod.enabled
                  ? 'bg-[#151d30] border-white/[0.08] shadow-sm'
                  : 'bg-[#0f1422] border-white/[0.03] opacity-60 hover:opacity-80'
              }`}
            >
              {/* Left: Info */}
              <div className="flex items-start gap-3">
                <div
                  className={`mt-1.5 h-2 w-2 rounded-full transition-all ${
                    mod.enabled
                      ? 'bg-[#00f0c4] shadow-[0_0_8px_#00f0c4]'
                      : 'bg-[#334155]'
                  }`}
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-white">{mod.name}</span>
                    <span className="text-[10px] font-mono text-[#64748b]">v{mod.version}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#1b253d] text-[#94a3b8] border border-white/[0.04] capitalize">
                      {mod.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#94a3b8] mt-0.5 line-clamp-1 max-w-md">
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
                    className="h-7 w-7 rounded-xl bg-[#1b253d] hover:bg-[#253252] border border-white/[0.06] flex items-center justify-center text-[#94a3b8] hover:text-white transition-colors"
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
                    mod.enabled ? 'bg-[#00f0c4]' : 'bg-[#1b253d]'
                  }`}
                  role="switch"
                  aria-checked={mod.enabled}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#0c1017] shadow-sm ring-0 transition duration-150 ease-in-out ${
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
            className="absolute inset-0 bg-[#040508]/80 backdrop-blur-md"
          />
          <div className="relative w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-3xl p-6 shadow-2xl glass-modal z-10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-[#00f0c4]" />
                  {selectedModForConfig.name} Settings
                </h3>
                <span className="text-[10px] text-[#64748b] font-mono">v{selectedModForConfig.version}</span>
              </div>
              <button
                onClick={() => setSelectedModForConfig(null)}
                className="h-6 w-6 rounded flex items-center justify-center text-[#94a3b8] hover:text-white"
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
                        <span className="text-[#94a3b8]">{setting.name}</span>
                        <span className="font-mono font-bold text-[#00f0c4]">{setting.value}</span>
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
                        className="w-full h-1.5 bg-[#1b253d] rounded-lg appearance-none cursor-pointer accent-[#00f0c4]"
                      />
                    </div>
                  )}

                  {setting.type === 'toggle' && (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#151d30] border border-white/[0.04]">
                      <span className="text-xs text-[#94a3b8]">{setting.name}</span>
                      <input
                        type="checkbox"
                        checked={setting.value as boolean}
                        onChange={(e) => {
                          if (onUpdateModSetting) {
                            onUpdateModSetting(selectedModForConfig.id, setting.id, e.target.checked);
                          }
                        }}
                        className="h-4 w-4 rounded accent-[#00f0c4]"
                      />
                    </div>
                  )}

                  {setting.type === 'select' && (
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#151d30] border border-white/[0.04]">
                      <span className="text-xs text-[#94a3b8]">{setting.name}</span>
                      <select
                        value={setting.value as string}
                        onChange={(e) => {
                          if (onUpdateModSetting) {
                            onUpdateModSetting(selectedModForConfig.id, setting.id, e.target.value);
                          }
                        }}
                        className="h-7 px-2 text-xs bg-[#1b253d] border border-white/[0.06] rounded-lg text-white focus:outline-none"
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
                className="px-5 py-2 rounded-xl bg-[#00f0c4] text-[#0c1017] font-bold text-xs shadow-accent-glow hover:bg-[#1cf7ce] transition-snappy"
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

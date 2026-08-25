import { useState, useEffect } from 'react';
import { Search, Play, Layers, Sparkles, Server, Settings, Terminal } from 'lucide-react';
import type { ModItem, Profile, ServerPingInfo } from '../types/launcher';
import type { TabType } from './Sidebar';
import { soundFx } from '../utils/audio';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: TabType) => void;
  onOpenSettings: () => void;
  onLaunch: () => void;
  mods: ModItem[];
  profiles: Profile[];
  servers: ServerPingInfo[];
}

export const CommandPalette = ({
  isOpen,
  onClose,
  onNavigateTab,
  onOpenSettings,
  onLaunch,
  mods,
  profiles,
  servers,
}: CommandPaletteProps) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        soundFx.playClick();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredMods = mods
    .filter((m) => m.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 3);
  const filteredProfiles = profiles
    .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 2);
  const filteredServers = servers
    .filter((s) => s.name.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 2);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4">
      {/* Backdrop */}
      <div 
        onClick={onClose} 
        className="absolute inset-0 bg-[#040508]/80 backdrop-blur-md" 
      />

      {/* Palette Box */}
      <div className="relative w-full max-w-lg bg-[#0e1117] border border-white/[0.12] rounded-2xl shadow-2xl overflow-hidden z-10 glass-modal animate-in fade-in zoom-in-95 duration-150">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.06]">
          <Search className="h-4 w-4 text-[#00d2b4]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, mod, or profile..."
            className="flex-1 bg-transparent text-sm text-white placeholder-[#5e687a] focus:outline-none"
          />
          <kbd className="text-[10px] font-mono text-[#5e687a] bg-[#1a202c] px-2 py-0.5 rounded-md border border-white/[0.04]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="p-2 space-y-3 max-h-96 overflow-y-auto">
          {/* Quick Actions */}
          <div>
            <div className="px-2 pb-1 text-[10px] uppercase font-mono tracking-wider text-[#5e687a]">
              Actions
            </div>
            <div className="space-y-1">
              <button
                onClick={() => {
                  soundFx.playLaunch();
                  onLaunch();
                  onClose();
                }}
                className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs hover:bg-[#131720] text-white transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <Play className="h-3.5 w-3.5 text-[#00d2b4]" />
                  <span>Launch Current Profile</span>
                </div>
                <span className="text-[10px] text-[#5e687a] group-hover:text-[#00d2b4]">Run &rarr;</span>
              </button>

              <button
                onClick={() => {
                  soundFx.playClick();
                  onOpenSettings();
                  onClose();
                }}
                className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs hover:bg-[#131720] text-white transition-colors group"
              >
                <div className="flex items-center gap-2.5">
                  <Settings className="h-3.5 w-3.5 text-[#9aa4b5]" />
                  <span>Open Settings</span>
                </div>
                <span className="text-[10px] text-[#5e687a]">Drawer</span>
              </button>
            </div>
          </div>

          {/* Navigation Section */}
          <div>
            <div className="px-2 pb-1 text-[10px] uppercase font-mono tracking-wider text-[#5e687a]">
              Navigation
            </div>
            <div className="grid grid-cols-2 gap-1">
              {[
                { id: 'play', label: 'Play', icon: Play },
                { id: 'mods', label: 'Mods', icon: Layers },
                { id: 'profiles', label: 'Profiles', icon: Sparkles },
                { id: 'servers', label: 'Servers', icon: Server },
                { id: 'logs', label: 'Console', icon: Terminal },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      soundFx.playClick();
                      onNavigateTab(tab.id as TabType);
                      onClose();
                    }}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[#9aa4b5] hover:bg-[#131720] hover:text-white transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#5e687a]" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Matching Mods */}
          {filteredMods.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10px] uppercase font-mono tracking-wider text-[#5e687a]">
                Matching Mods
              </div>
              <div className="space-y-1">
                {filteredMods.map((mod) => (
                  <button
                    key={mod.id}
                    onClick={() => {
                      soundFx.playClick();
                      onNavigateTab('mods');
                      onClose();
                    }}
                    className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs bg-[#131720]/60 hover:bg-[#131720] text-white transition-colors"
                  >
                    <span className="font-medium">{mod.name}</span>
                    <span className="text-[10px] font-mono text-[#5e687a]">{mod.category}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matching Profiles */}
          {filteredProfiles.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10px] uppercase font-mono tracking-wider text-[#5e687a]">
                Profiles
              </div>
              <div className="space-y-1">
                {filteredProfiles.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      soundFx.playClick();
                      onNavigateTab('profiles');
                      onClose();
                    }}
                    className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs bg-[#131720]/60 hover:bg-[#131720] text-white transition-colors"
                  >
                    <span className="font-medium">{p.name}</span>
                    <span className="text-[10px] font-mono text-[#5e687a]">{p.gameVersion}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Matching Servers */}
          {filteredServers.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[10px] uppercase font-mono tracking-wider text-[#5e687a]">
                Servers
              </div>
              <div className="space-y-1">
                {filteredServers.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      soundFx.playClick();
                      onNavigateTab('servers');
                      onClose();
                    }}
                    className="flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs bg-[#131720]/60 hover:bg-[#131720] text-white transition-colors"
                  >
                    <span className="font-medium">{s.name}</span>
                    <span className="text-[10px] font-mono text-[#00d2b4]">{s.ping}ms</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

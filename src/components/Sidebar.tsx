import { 
  Play, 
  Layers, 
  Sparkles, 
  Server, 
  Terminal, 
  Settings, 
  FolderOpen,
  Download
} from 'lucide-react';
import { soundFx } from '../utils/audio';

export type TabType = 'play' | 'mods' | 'profiles' | 'servers' | 'logs';

interface SidebarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onOpenSettings: () => void;
  onOpenGameFolder: () => void;
  onOpenDownloader?: () => void;
  activeModCount: number;
  currentVersion?: string;
}

export const Sidebar = ({
  activeTab,
  onTabChange,
  onOpenSettings,
  onOpenGameFolder,
  onOpenDownloader,
  activeModCount,
  currentVersion = '2.5.0',
}: SidebarProps) => {
  const navItems = [
    { id: 'play', label: 'Play', icon: Play, badge: null },
    { id: 'mods', label: 'Mods', icon: Layers, badge: `${activeModCount}` },
    { id: 'profiles', label: 'Profiles', icon: Sparkles, badge: null },
    { id: 'servers', label: 'Servers', icon: Server, badge: null },
    { id: 'logs', label: 'Console', icon: Terminal, badge: null },
  ];

  return (
    <aside 
      className="relative w-56 flex-shrink-0 flex flex-col justify-between bg-[#241528] p-3.5 z-30 select-none border-r border-[#3a2138]"
      style={{
        borderRight: '1px solid rgba(255, 200, 160, 0.08)',
      }}
    >
      {/* 1px Gradient Contact-Light Rim on Inner Edge (Ember -> Transparent -> Dusk-Blue) */}
      <div 
        className="absolute right-0 top-0 bottom-0 w-[1px] pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(255, 122, 61, 0.45) 0%, rgba(255, 182, 72, 0.15) 35%, transparent 60%, rgba(108, 139, 255, 0.35) 100%)',
        }}
      />

      <div>
        {/* Brand Container with RTX-Shadow Logo */}
        <div className="flex items-center gap-3 px-3 py-3 mb-4">
          <div 
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#170f1a] font-black text-sm tracking-tight rtx-shadow block-hover cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #ffd166 0%, #ff9159 55%, #ff7a3d 100%)',
              border: '1px solid rgba(255, 209, 102, 0.4)',
            }}
          >
            CL
          </div>
          <div>
            <span className="font-black text-sm tracking-tight text-[#fff3e8] block font-sans-ui">Clinyes</span>
            <span className="text-[8px] text-[#ffb648] font-pixel tracking-widest block mt-0.5">
              v{currentVersion}
            </span>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  soundFx.playClick();
                  onTabChange(item.id as TabType);
                }}
                className={`group relative flex w-full items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold block-hover transition-all ${
                  isActive
                    ? 'bg-[#3a2138] text-[#fff3e8] shadow-md'
                    : 'text-[#cda3ae] hover:bg-[#2e1a30] hover:text-[#fff3e8]'
                }`}
                style={isActive ? {
                  border: '1px solid rgba(255, 122, 61, 0.30)',
                  boxShadow: '0 4px 20px -4px rgba(255, 122, 61, 0.20)',
                } : undefined}
              >
                {/* Active Indicator Left Strip */}
                {isActive && (
                  <div 
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1.5 rounded-r-full"
                    style={{
                      backgroundColor: '#ff7a3d',
                      boxShadow: '0 0 10px 2px rgba(255, 122, 61, 0.7)',
                    }}
                  />
                )}
                
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-[#ff7a3d]' : 'text-[#8a6577] group-hover:text-[#ffb648]'
                    }`}
                  />
                  <span className="font-sans-ui">{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-[#ff7a3d]/20 text-[#ffb648] font-bold border border-[#ff7a3d]/30'
                        : 'bg-[#2e1a30] text-[#8a6577]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Version Downloader Button */}
        {onOpenDownloader && (
          <div className="mt-4 pt-3 border-t border-[#3a2138]/60">
            <button
              onClick={() => {
                soundFx.playClick();
                onOpenDownloader();
              }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-[#ff7a3d] bg-[#2e1a30] hover:bg-[#3a2138] border border-[#ff7a3d]/30 block-hover shadow-sm transition-all"
            >
              <Download className="h-4 w-4 text-[#ff7a3d]" />
              <span className="font-sans-ui">Install Version</span>
            </button>
          </div>
        )}

        {/* Quick Folder Shortcut */}
        <div className="mt-2">
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenGameFolder();
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 rounded-2xl text-xs text-[#cda3ae] hover:bg-[#2e1a30] hover:text-[#fff3e8] block-hover transition-all"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#8a6577]" />
            <span className="font-sans-ui">.minecraft folder</span>
          </button>
        </div>
      </div>

      {/* Footer Settings & Status */}
      <div className="space-y-2 pt-3 border-t border-[#3a2138]/80">
        <button
          onClick={() => {
            soundFx.playClick();
            onOpenSettings();
          }}
          className="flex w-full items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#cda3ae] hover:bg-[#2e1a30] hover:text-[#fff3e8] block-hover transition-all group"
        >
          <div className="flex items-center gap-2.5">
            <Settings className="h-4 w-4 text-[#8a6577] group-hover:text-[#ff7a3d] transition-colors" />
            <span className="font-sans-ui">Settings</span>
          </div>
          <span className="text-[10px] font-mono text-[#8a6577]">JVM</span>
        </button>

        {/* Client State Status Pill */}
        <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-[#170f1a] border border-[#3a2138]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#6bdb84]" />
            <span className="text-[11px] font-medium text-[#cda3ae]">Ready</span>
          </div>
          <span className="text-[8px] text-[#8a6577] font-pixel">SUNSET</span>
        </div>
      </div>
    </aside>
  );
};

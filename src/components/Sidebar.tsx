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
    <aside className="w-56 flex-shrink-0 flex flex-col justify-between bg-[#0e1422] border-r border-white/[0.08] p-3.5 z-30 select-none">
      <div>
        {/* Brand Container */}
        <div className="flex items-center gap-3 px-3 py-3 mb-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#00f0c4] text-[#0c1017] font-black text-sm tracking-tight shadow-accent-glow">
            CL
          </div>
          <div>
            <span className="font-black text-sm tracking-tight text-white block">Clinyes</span>
            <span className="text-[10px] text-[#64748b] font-mono block">v{currentVersion}</span>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-1">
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
                className={`group relative flex w-full items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-snappy ${
                  isActive
                    ? 'bg-[#1b253d] text-white border border-[#00f0c4]/40 shadow-sm'
                    : 'text-[#94a3b8] hover:bg-[#151d30] hover:text-white'
                }`}
              >
                {/* Active Indicator Strip */}
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-[#00f0c4] glow-subtle-indicator" />
                )}
                
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-[#00f0c4]' : 'text-[#64748b] group-hover:text-[#94a3b8]'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-[#00f0c4]/20 text-[#00f0c4] font-bold'
                        : 'bg-[#151d30] text-[#64748b]'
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
          <div className="mt-4 pt-3 border-t border-white/[0.06]">
            <button
              onClick={() => {
                soundFx.playClick();
                onOpenDownloader();
              }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#00f0c4] bg-[#00f0c4]/10 hover:bg-[#00f0c4]/20 border border-[#00f0c4]/30 transition-snappy"
            >
              <Download className="h-4 w-4" />
              <span>Install Version</span>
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
            className="flex w-full items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#94a3b8] hover:bg-[#151d30] hover:text-white transition-snappy"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#64748b]" />
            <span>.minecraft folder</span>
          </button>
        </div>
      </div>

      {/* Footer Settings & Status */}
      <div className="space-y-2 pt-3 border-t border-white/[0.08]">
        <button
          onClick={() => {
            soundFx.playClick();
            onOpenSettings();
          }}
          className="flex w-full items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#94a3b8] hover:bg-[#151d30] hover:text-white transition-snappy group border border-transparent hover:border-white/[0.08]"
        >
          <div className="flex items-center gap-2.5">
            <Settings className="h-4 w-4 text-[#64748b] group-hover:text-[#00f0c4] transition-colors" />
            <span>Settings</span>
          </div>
          <span className="text-[10px] font-mono text-[#64748b]">Java & RAM</span>
        </button>

        {/* Client State */}
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#151d30] border border-white/[0.04]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#22c55e]" />
            <span className="text-[11px] font-medium text-[#94a3b8]">Ready</span>
          </div>
          <span className="text-[10px] font-mono text-[#64748b]">v{currentVersion}</span>
        </div>
      </div>
    </aside>
  );
};

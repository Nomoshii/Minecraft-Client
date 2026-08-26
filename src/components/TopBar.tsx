import { useState } from 'react';
import { 
  Search, 
  Volume2, 
  VolumeX, 
  ChevronDown, 
  Check, 
  Activity,
  ShieldCheck,
  Zap,
  Flame,
  Shirt,
  Plus
} from 'lucide-react';
import type { Profile, UserAccount } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface TopBarProps {
  onOpenSearch: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  activeProfile: Profile;
  profiles: Profile[];
  onSelectProfile: (profile: Profile) => void;
  onOpenDownloader?: () => void;
  onOpenDeepDebug?: () => void;
  onOpenAccountManager?: () => void;
  onOpenLunarMenu?: () => void;
  onOpenSkins?: () => void;
  onOpenNewInstance?: () => void;
  activeAccount?: UserAccount;
  unreadToastsCount?: number;
}

export const TopBar = ({
  onOpenSearch,
  soundEnabled,
  onToggleSound,
  activeProfile,
  profiles,
  onSelectProfile,
  onOpenDownloader: _onOpenDownloader,
  onOpenDeepDebug,
  onOpenAccountManager,
  onOpenLunarMenu,
  onOpenSkins,
  onOpenNewInstance,
  activeAccount,
  unreadToastsCount: _unreadToastsCount,
}: TopBarProps) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const currentUsername = activeAccount?.username || 'Player';
  const isMicrosoft = activeAccount?.type === 'microsoft';
  const avatarUrl = activeAccount?.avatarUrl || `https://minotar.net/helm/${currentUsername}/64.png`;

  return (
    <header 
      className="h-14 flex-shrink-0 flex items-center justify-between px-6 bg-[#241528]/90 backdrop-blur-xl z-20"
      style={{
        borderBottom: '1px solid rgba(255, 200, 160, 0.08)',
      }}
    >
      {/* Left: Search Bar & Profile Selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            soundFx.playClick();
            onOpenSearch();
          }}
          className="flex items-center gap-3 h-9 w-60 sm:w-64 px-3.5 rounded-2xl bg-[#2e1a30] border border-white/[0.08] text-[#8a6577] hover:border-[#ff7a3d]/40 hover:text-[#cda3ae] block-hover transition-all text-left"
        >
          <Search className="h-4 w-4 text-[#8a6577] group-hover:text-[#ff7a3d] transition-colors" />
          <span className="text-xs flex-1 font-sans-ui truncate">Search mods, instances...</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#241528] text-[9px] font-mono text-[#8a6577] border border-white/[0.06]">
            Ctrl+K
          </kbd>
        </button>

        {/* Global Quick Version Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              soundFx.playClick();
              setIsProfileMenuOpen(!isProfileMenuOpen);
            }}
            className="flex items-center gap-2 h-9 px-3.5 rounded-2xl bg-[#2e1a30] border border-white/[0.08] text-xs font-bold text-[#fff3e8] hover:border-[#ff7a3d]/40 block-hover transition-all font-sans-ui"
          >
            <span className="max-w-[120px] truncate">{activeProfile.name}</span>
            <span className="text-[10px] font-mono text-[#ffb648] px-1.5 py-0.2 rounded bg-[#ff7a3d]/10 border border-[#ff7a3d]/30">
              {activeProfile.gameVersion}
            </span>
            <ChevronDown className={`h-3 w-3 text-[#8a6577] transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isProfileMenuOpen && (
            <div className="absolute left-0 top-11 w-64 rounded-[22px] glass-modal p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100 space-y-1">
              <div className="flex items-center justify-between px-3 py-1.5">
                <span className="text-[8px] font-pixel text-[#ffb648] tracking-wider uppercase">
                  GAME INSTANCES
                </span>
                {onOpenNewInstance && (
                  <button
                    onClick={() => {
                      soundFx.playClick();
                      setIsProfileMenuOpen(false);
                      onOpenNewInstance();
                    }}
                    className="text-[9px] font-mono text-[#ff7a3d] hover:underline flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" /> New
                  </button>
                )}
              </div>
              {profiles.map((p) => {
                const isSelected = p.id === activeProfile.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      soundFx.playClick();
                      onSelectProfile(p);
                      setIsProfileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all ${
                      isSelected
                        ? 'bg-[#3a2138] text-[#fff3e8] border border-[#ff7a3d]/40'
                        : 'text-[#cda3ae] hover:bg-[#2e1a30] hover:text-[#fff3e8]'
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-xs font-bold font-sans-ui">{p.name}</span>
                      <span className="text-[9px] font-mono text-[#8a6577]">{p.loader} • {p.gameVersion}</span>
                    </div>
                    {isSelected && <Check className="h-3.5 w-3.5 text-[#ff7a3d]" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: Lunar In-Game Menu, Skins Studio, Diagnostics, Audio, and Account Switcher */}
      <div className="flex items-center gap-2">
        {/* Built-in Lunar Client In-Game Menu Trigger */}
        {onOpenLunarMenu && (
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenLunarMenu();
            }}
            className="flex items-center gap-2 h-9 px-4 rounded-2xl bg-gradient-to-r from-[#ff7a3d]/30 via-[#ffb648]/25 to-[#ff7a3d]/30 hover:from-[#ff7a3d]/50 hover:to-[#ffb648]/50 border border-[#ff7a3d]/60 text-[#ffd166] hover:text-[#fff3e8] text-xs font-black font-sans-ui block-hover transition-all shadow-[0_0_15px_rgba(255,122,61,0.3)] animate-pulse"
            title="Open Lunar In-Game Menu & Draggable HUD Studio (Right Shift in game)"
          >
            <Flame className="h-4 w-4 text-[#ff7a3d]" />
            <span className="inline font-bold">Lunar In-Game Menu</span>
          </button>
        )}

        {/* Skins & Cosmetics Studio */}
        {onOpenSkins && (
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenSkins();
            }}
            className="flex items-center gap-1.5 h-9 px-3 rounded-2xl bg-[#2e1a30] hover:bg-[#3a2138] border border-white/[0.08] text-[#cda3ae] hover:text-[#fff3e8] text-xs font-bold font-sans-ui block-hover transition-all"
            title="Player Skins & Capes Studio"
          >
            <Shirt className="h-3.5 w-3.5 text-[#ff7a3d]" />
            <span className="hidden md:inline">Skins</span>
          </button>
        )}

        {/* Deep Diagnostics */}
        {onOpenDeepDebug && (
          <button
            onClick={() => {
              soundFx.playClick();
              onOpenDeepDebug();
            }}
            className="flex items-center gap-1.5 h-9 px-3 rounded-2xl bg-[#2e1a30] hover:bg-[#3a2138] border border-[#ff7a3d]/30 text-[#ffb648] hover:text-[#ffd166] text-xs font-bold font-sans-ui block-hover transition-all"
            title="Open Deep Debugger"
          >
            <Activity className="h-3.5 w-3.5 text-[#ff7a3d]" />
            <span className="hidden lg:inline">Deep Debug</span>
          </button>
        )}

        {/* Audio Toggle Button */}
        <button
          onClick={() => {
            onToggleSound();
            soundFx.playToggle(!soundEnabled);
          }}
          className={`h-9 w-9 rounded-2xl border flex items-center justify-center block-hover transition-all ${
            soundEnabled
              ? 'bg-[#2e1a30] border-white/[0.08] text-[#ff7a3d] hover:border-[#ff7a3d]/40'
              : 'bg-[#2e1a30] border-white/[0.04] text-[#8a6577] hover:text-[#cda3ae]'
          }`}
          title={soundEnabled ? 'Mute audio' : 'Unmute audio'}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        {/* Account Switcher Button (Offline & Microsoft) */}
        <button
          onClick={() => {
            soundFx.playClick();
            if (onOpenAccountManager) onOpenAccountManager();
          }}
          className="flex items-center gap-2 pl-2 pr-3 py-1 bg-[#2e1a30] border border-white/[0.08] hover:border-[#ff7a3d]/50 rounded-2xl cursor-pointer block-hover transition-all text-left"
          title="Manage and switch Minecraft accounts (Offline / Microsoft)"
        >
          <div className="relative">
            <img
              src={avatarUrl}
              alt={currentUsername}
              className="h-7 w-7 rounded-xl bg-[#241528] border border-white/[0.1] object-cover"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <span 
              className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#2e1a30] ${
                isMicrosoft ? 'bg-[#6bdb84]' : 'bg-[#ffb648]'
              }`} 
            />
          </div>

          <div className="hidden sm:block">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="text-xs font-black text-[#fff3e8] font-sans-ui max-w-[90px] truncate">
                {currentUsername}
              </span>
              {isMicrosoft ? (
                <ShieldCheck className="h-3 w-3 text-[#6bdb84]" />
              ) : (
                <Zap className="h-2.5 w-2.5 text-[#ffb648]" />
              )}
            </div>
            <span className="text-[9px] font-mono text-[#8a6577] block leading-tight mt-0.5 uppercase tracking-tight">
              {isMicrosoft ? 'Microsoft MSA' : 'Direct / Cracked'}
            </span>
          </div>

          <ChevronDown className="h-3 w-3 text-[#8a6577]" />
        </button>
      </div>
    </header>
  );
};

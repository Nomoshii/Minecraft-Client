import { useState } from 'react';
import { 
  Search, 
  Bell, 
  Volume2, 
  VolumeX, 
  ChevronDown, 
  Check, 
  User, 
  Download,
  Edit2
} from 'lucide-react';
import type { Profile } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface TopBarProps {
  onOpenSearch: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  activeProfile: Profile;
  profiles: Profile[];
  onSelectProfile: (profile: Profile) => void;
  onOpenDownloader?: () => void;
  unreadToastsCount: number;
}

export const TopBar = ({
  onOpenSearch,
  soundEnabled,
  onToggleSound,
  activeProfile,
  profiles,
  onSelectProfile,
  onOpenDownloader,
  unreadToastsCount,
}: TopBarProps) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [playerName, setPlayerName] = useState('Player');
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState('Player');

  const handleSaveName = () => {
    if (tempName.trim()) {
      setPlayerName(tempName.trim());
    }
    setIsEditingName(false);
  };

  return (
    <header className="h-14 flex-shrink-0 flex items-center justify-between px-6 border-b border-white/[0.08] bg-[#0e1422]/80 backdrop-blur-xl z-20">
      {/* Left: Search Bar & Profile Selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            soundFx.playClick();
            onOpenSearch();
          }}
          className="flex items-center gap-3 h-9 w-64 sm:w-72 px-3.5 rounded-2xl bg-[#151d30] border border-white/[0.08] text-[#64748b] hover:border-[#00f0c4]/40 hover:text-[#94a3b8] transition-snappy group text-left"
        >
          <Search className="h-4 w-4 text-[#64748b] group-hover:text-[#00f0c4] transition-colors" />
          <span className="text-xs flex-1">Search versions, mods...</span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[9px] font-mono rounded bg-[#1b253d] text-[#94a3b8] border border-white/[0.06]">
            Ctrl+K
          </kbd>
        </button>

        {/* Quick Profile Dropdown Chip */}
        <div className="relative">
          <button
            onClick={() => {
              soundFx.playClick();
              setIsProfileMenuOpen(!isProfileMenuOpen);
              setIsAccountMenuOpen(false);
            }}
            className="flex items-center gap-2 h-9 px-3.5 rounded-2xl bg-[#151d30] border border-white/[0.08] hover:border-white/[0.18] transition-snappy text-xs text-[#94a3b8]"
          >
            <span className="font-bold text-white truncate max-w-[150px]">
              {activeProfile.name}
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1b253d] text-[#00f0c4] font-bold">
              {activeProfile.gameVersion}
            </span>
            <ChevronDown className="h-3 w-3 text-[#64748b]" />
          </button>

          {isProfileMenuOpen && (
            <div className="absolute left-0 top-11 w-72 rounded-3xl bg-[#111726] border border-white/[0.12] p-2 shadow-2xl z-50 glass-modal animate-in fade-in zoom-in-95 duration-100">
              <div className="flex items-center justify-between px-3 py-1.5 text-[10px] font-mono text-[#64748b] uppercase tracking-wider">
                <span>Profiles</span>
                {onOpenDownloader && (
                  <button
                    onClick={() => {
                      soundFx.playClick();
                      setIsProfileMenuOpen(false);
                      onOpenDownloader();
                    }}
                    className="text-[#00f0c4] hover:underline flex items-center gap-1 font-sans font-bold"
                  >
                    <Download className="h-2.5 w-2.5" /> + Version
                  </button>
                )}
              </div>
              <div className="space-y-1">
                {profiles.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      soundFx.playClick();
                      onSelectProfile(p);
                      setIsProfileMenuOpen(false);
                    }}
                    className={`flex items-center justify-between w-full px-3 py-2 rounded-2xl text-xs transition-colors ${
                      p.id === activeProfile.id
                        ? 'bg-[#1b253d] text-white font-bold border border-[#00f0c4]/40'
                        : 'text-[#94a3b8] hover:bg-[#151d30] hover:text-white'
                    }`}
                  >
                    <div className="text-left">
                      <div className="truncate font-bold">{p.name}</div>
                      <div className="text-[10px] font-mono text-[#64748b]">
                        {p.loader} {p.gameVersion} • {p.modCount} mods
                      </div>
                    </div>
                    {p.id === activeProfile.id && <Check className="h-4 w-4 text-[#00f0c4]" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Controls & Player Nickname */}
      <div className="flex items-center gap-2.5">
        {/* Audio Toggle Button */}
        <button
          onClick={() => {
            onToggleSound();
            soundFx.playToggle(!soundEnabled);
          }}
          className={`h-9 w-9 rounded-2xl border flex items-center justify-center transition-snappy ${
            soundEnabled
              ? 'bg-[#151d30] border-white/[0.08] text-[#00f0c4] hover:border-[#00f0c4]/40'
              : 'bg-[#151d30] border-white/[0.04] text-[#64748b] hover:text-[#94a3b8]'
          }`}
          title={soundEnabled ? 'Mute audio' : 'Unmute audio'}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        {/* Notification Bell */}
        <button
          className="relative h-9 w-9 rounded-2xl bg-[#151d30] border border-white/[0.08] flex items-center justify-center text-[#94a3b8] hover:text-white hover:border-white/[0.16] transition-snappy"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadToastsCount > 0 && (
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#00f0c4] shadow-[0_0_8px_#00f0c4]" />
          )}
        </button>

        {/* Player Name Selector */}
        <div className="relative">
          <div
            onClick={() => {
              soundFx.playClick();
              setIsAccountMenuOpen(!isAccountMenuOpen);
              setIsProfileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 pl-2 pr-3.5 py-1 bg-[#151d30] border border-white/[0.08] rounded-2xl cursor-pointer hover:border-white/[0.2] transition-snappy"
          >
            <div className="relative">
              <div className="h-7 w-7 rounded-xl bg-[#1b253d] flex items-center justify-center text-xs font-black text-[#00f0c4] border border-[#00f0c4]/40">
                {playerName.charAt(0).toUpperCase()}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#22c55e] border-2 border-[#151d30]" />
            </div>
            <div className="hidden sm:block text-left">
              <span className="text-xs font-bold text-white block leading-none">{playerName}</span>
              <span className="text-[10px] text-[#64748b] font-mono block leading-tight mt-0.5">Player</span>
            </div>
            <ChevronDown className="h-3 w-3 text-[#64748b]" />
          </div>

          {isAccountMenuOpen && (
            <div className="absolute right-0 top-12 w-64 rounded-3xl bg-[#111726] border border-white/[0.12] p-3 shadow-2xl z-50 glass-modal animate-in fade-in zoom-in-95 duration-100">
              <div className="pb-2 mb-2 border-b border-white/[0.06]">
                <span className="text-[10px] font-mono text-[#64748b] uppercase block">Minecraft Nickname</span>
                {isEditingName ? (
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveName();
                      }}
                      className="h-8 w-full px-2.5 rounded-xl bg-[#151d30] border border-[#00f0c4]/40 text-xs text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleSaveName}
                      className="h-8 px-2.5 rounded-xl bg-[#00f0c4] text-[#0c1017] text-xs font-bold"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm font-bold text-white">{playerName}</span>
                    <button
                      onClick={() => {
                        setTempName(playerName);
                        setIsEditingName(true);
                      }}
                      className="p-1 rounded text-[#94a3b8] hover:text-[#00f0c4]"
                      title="Edit name"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <button
                  onClick={() => {
                    setTempName(playerName);
                    setIsEditingName(true);
                  }}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs text-[#94a3b8] hover:bg-[#151d30] hover:text-white transition-colors"
                >
                  <User className="h-3.5 w-3.5 text-[#00f0c4]" />
                  <span>Change Nickname</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

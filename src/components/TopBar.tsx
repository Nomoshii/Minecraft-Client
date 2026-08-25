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
          className="flex items-center gap-3 h-9 w-64 sm:w-72 px-3.5 rounded-2xl bg-[#2e1a30] border border-white/[0.08] text-[#8a6577] hover:border-[#ff7a3d]/40 hover:text-[#cda3ae] block-hover transition-all text-left"
        >
          <Search className="h-4 w-4 text-[#8a6577] group-hover:text-[#ff7a3d] transition-colors" />
          <span className="text-xs flex-1 font-sans-ui">Search versions, mods...</span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[9px] font-mono rounded bg-[#241528] text-[#8a6577] border border-white/[0.06]">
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
            className="flex items-center gap-2 h-9 px-3.5 rounded-2xl bg-[#2e1a30] border border-white/[0.08] hover:border-[#ff7a3d]/30 block-hover transition-all text-xs text-[#cda3ae]"
          >
            <span className="font-bold text-[#fff3e8] truncate max-w-[150px] font-sans-ui">
              {activeProfile.name}
            </span>
            <span className="text-[8px] font-pixel px-1.5 py-0.5 rounded bg-[#3a2138] text-[#ffb648]">
              {activeProfile.gameVersion}
            </span>
            <ChevronDown className="h-3 w-3 text-[#8a6577]" />
          </button>

          {isProfileMenuOpen && (
            <div className="absolute left-0 top-11 w-72 rounded-[22px] glass-modal p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="flex items-center justify-between px-3 py-1.5 text-[8px] font-pixel text-[#8a6577] uppercase tracking-wider">
                <span>PROFILES</span>
                {onOpenDownloader && (
                  <button
                    onClick={() => {
                      soundFx.playClick();
                      setIsProfileMenuOpen(false);
                      onOpenDownloader();
                    }}
                    className="text-[#ff7a3d] hover:underline flex items-center gap-1 font-sans font-bold text-[10px]"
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
                    className={`flex items-center justify-between w-full px-3 py-2 rounded-xl text-xs transition-colors ${
                      p.id === activeProfile.id
                        ? 'bg-[#3a2138] text-[#fff3e8] font-bold border border-[#ff7a3d]/40'
                        : 'text-[#cda3ae] hover:bg-[#2e1a30] hover:text-[#fff3e8]'
                    }`}
                  >
                    <div className="text-left">
                      <div className="truncate font-bold font-sans-ui">{p.name}</div>
                      <div className="text-[10px] font-mono text-[#8a6577]">
                        {p.loader} {p.gameVersion} • {p.modCount} mods
                      </div>
                    </div>
                    {p.id === activeProfile.id && <Check className="h-4 w-4 text-[#ff7a3d]" />}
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
          className={`h-9 w-9 rounded-2xl border flex items-center justify-center block-hover transition-all ${
            soundEnabled
              ? 'bg-[#2e1a30] border-white/[0.08] text-[#ff7a3d] hover:border-[#ff7a3d]/40'
              : 'bg-[#2e1a30] border-white/[0.04] text-[#8a6577] hover:text-[#cda3ae]'
          }`}
          title={soundEnabled ? 'Mute audio' : 'Unmute audio'}
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>

        {/* Notification Bell */}
        <button
          className="relative h-9 w-9 rounded-2xl bg-[#2e1a30] border border-white/[0.08] flex items-center justify-center text-[#8a6577] hover:text-[#fff3e8] hover:border-[#ff7a3d]/30 block-hover transition-all"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadToastsCount > 0 && (
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#ff7a3d] shadow-[0_0_8px_#ff7a3d]" />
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
            className="flex items-center gap-2.5 pl-2 pr-3.5 py-1 bg-[#2e1a30] border border-white/[0.08] rounded-2xl cursor-pointer hover:border-[#ff7a3d]/40 block-hover transition-all"
          >
            <div className="relative">
              <div 
                className="h-7 w-7 rounded-xl flex items-center justify-center text-xs font-black text-[#170f1a] font-sans-ui"
                style={{
                  background: 'linear-gradient(135deg, #ffd166 0%, #ff9159 100%)',
                }}
              >
                {playerName.charAt(0).toUpperCase()}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#6bdb84] border-2 border-[#2e1a30]" />
            </div>
            <div className="hidden sm:block text-left">
              <span className="text-xs font-bold text-[#fff3e8] block leading-none font-sans-ui">{playerName}</span>
              <span className="text-[9px] text-[#8a6577] font-mono block leading-tight mt-0.5">Player</span>
            </div>
            <ChevronDown className="h-3 w-3 text-[#8a6577]" />
          </div>

          {isAccountMenuOpen && (
            <div className="absolute right-0 top-12 w-64 rounded-[22px] glass-modal p-3.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="pb-2.5 mb-2 border-b border-white/[0.06]">
                <span className="text-[8px] font-pixel text-[#ffb648] tracking-wider uppercase block">PLAYER NAME</span>
                {isEditingName ? (
                  <div className="flex items-center gap-1.5 mt-2">
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveName();
                      }}
                      className="h-8 w-full px-2.5 rounded-xl bg-[#241528] border border-[#ff7a3d]/50 text-xs text-[#fff3e8] focus:outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleSaveName}
                      className="h-8 px-3 rounded-xl bg-[#ff7a3d] text-[#170f1a] text-xs font-bold font-sans-ui block-hover"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-sm font-bold text-[#fff3e8] font-sans-ui">{playerName}</span>
                    <button
                      onClick={() => {
                        setTempName(playerName);
                        setIsEditingName(true);
                      }}
                      className="p-1 rounded text-[#8a6577] hover:text-[#ff7a3d]"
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
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs text-[#cda3ae] hover:bg-[#241528] hover:text-[#fff3e8] transition-colors"
                >
                  <User className="h-3.5 w-3.5 text-[#ff7a3d]" />
                  <span className="font-sans-ui">Change Nickname</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

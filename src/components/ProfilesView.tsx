import { useState } from 'react';
import { 
  Sparkles, 
  Download, 
  Trash2, 
  Check, 
  Play, 
  Zap,
  Shield,
  Swords,
  Flame,
  Boxes
} from 'lucide-react';
import type { Profile } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface ProfilesViewProps {
  profiles: Profile[];
  activeProfileId: string;
  onSelectProfile: (profile: Profile) => void;
  onOpenDownloader: () => void;
  onOpenNewInstance?: () => void;
  onDeleteProfile: (id: string) => void;
  onLaunchProfile: (profile: Profile) => void;
}

export const ProfilesView = ({
  profiles,
  activeProfileId,
  onSelectProfile,
  onOpenDownloader,
  onOpenNewInstance,
  onDeleteProfile,
  onLaunchProfile,
}: ProfilesViewProps) => {
  const [filterLoader, setFilterLoader] = useState<string>('all');

  const filteredProfiles = profiles.filter((p) => {
    if (filterLoader === 'all') return true;
    if (filterLoader === 'sodium') return p.loader === 'Fabric' || p.hasSodium;
    if (filterLoader === 'optifine') return p.loader === 'OptiFine' || p.hasOptiFine;
    if (filterLoader === 'forge') return p.loader === 'Forge';
    if (filterLoader === 'neoforge') return p.loader === 'NeoForge';
    if (filterLoader === 'vanilla') return p.loader === 'Vanilla';
    return true;
  });

  const getLoaderBadge = (profile: Profile) => {
    if (profile.loader === 'Fabric' || profile.hasSodium) {
      return (
        <span className="inline-flex items-center gap-1 text-[8px] font-pixel px-2 py-0.5 rounded-md bg-[#ff7a3d]/15 text-[#ffb648] border border-[#ff7a3d]/30">
          <Zap className="h-2.5 w-2.5 text-[#ff7a3d]" /> SODIUM
        </span>
      );
    }
    if (profile.loader === 'OptiFine' || profile.hasOptiFine) {
      return (
        <span className="inline-flex items-center gap-1 text-[8px] font-pixel px-2 py-0.5 rounded-md bg-[#6c8bff]/15 text-[#6c8bff] border border-[#6c8bff]/30">
          <Sparkles className="h-2.5 w-2.5 text-[#6c8bff]" /> OPTIFINE
        </span>
      );
    }
    if (profile.loader === 'Forge') {
      return (
        <span className="inline-flex items-center gap-1 text-[8px] font-pixel px-2 py-0.5 rounded-md bg-[#ffd166]/15 text-[#ffd166] border border-[#ffd166]/30">
          FORGE
        </span>
      );
    }
    if (profile.loader === 'NeoForge') {
      return (
        <span className="inline-flex items-center gap-1 text-[8px] font-pixel px-2 py-0.5 rounded-md bg-[#ff5757]/15 text-[#ff5757] border border-[#ff5757]/30">
          NEOFORGE
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[8px] font-pixel px-2 py-0.5 rounded-md bg-[#8a6577]/20 text-[#cda3ae] border border-white/[0.04]">
        VANILLA
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-[24px] bg-[#2e1a30] card-rim">
        <div>
          <h2 className="text-base font-bold text-[#fff3e8] flex items-center gap-2 font-sans-ui">
            <Sparkles className="h-4 w-4 text-[#ff7a3d]" />
            Game Instances & Modpack Manager
          </h2>
          <p className="text-xs text-[#cda3ae] mt-1">
            Create separate game instances with isolated mod folders, worlds, and configs like TLauncher.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenNewInstance && (
            <button
              onClick={() => {
                soundFx.playClick();
                onOpenNewInstance();
              }}
              className="flex items-center justify-center gap-2 h-10 px-4 rounded-2xl bg-[#241528] hover:bg-[#3a2138] border border-[#ff7a3d]/40 text-[#ffb648] hover:text-[#fff3e8] font-bold text-xs block-hover transition-all font-sans-ui"
            >
              <span>+ Create Instance</span>
            </button>
          )}

          <button
            onClick={() => {
              soundFx.playClick();
              onOpenDownloader();
            }}
            className="flex items-center justify-center gap-2 h-10 px-5 rounded-2xl text-[#170f1a] font-bold text-xs block-hover transition-all font-sans-ui"
            style={{
              background: 'linear-gradient(135deg, #ffd166 0%, #ff9159 60%, #ff7a3d 100%)',
            }}
          >
            <Download className="h-4 w-4" />
            <span>Install Version</span>
          </button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All Installed', icon: null },
          { id: 'sodium', label: 'Sodium & Fabric', icon: Zap },
          { id: 'optifine', label: 'OptiFine HD', icon: Shield },
          { id: 'forge', label: 'Forge', icon: Swords },
          { id: 'neoforge', label: 'NeoForge', icon: Flame },
          { id: 'vanilla', label: 'Clean Vanilla', icon: Boxes },
        ].map((f) => {
          const IconComp = f.icon;
          return (
            <button
              key={f.id}
              onClick={() => {
                soundFx.playClick();
                setFilterLoader(f.id);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap block-hover transition-all ${
                filterLoader === f.id
                  ? 'bg-[#3a2138] text-[#ffb648] border border-[#ff7a3d]/40 shadow-sm'
                  : 'text-[#8a6577] bg-[#2e1a30] border border-white/[0.04] hover:text-[#cda3ae]'
              }`}
            >
              {IconComp && <IconComp className="w-3.5 h-3.5" />}
              <span>{f.label}</span>
            </button>
          );
        })}
      </div>

      {/* Profiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProfiles.map((p) => {
          const isActive = p.id === activeProfileId;
          return (
            <div
              key={p.id}
              className={`group relative flex flex-col justify-between p-5 rounded-[22px] border block-hover transition-all ${
                isActive
                  ? 'bg-[#3a2138] card-rim-warm rtx-shadow'
                  : 'bg-[#2e1a30] card-rim hover:bg-[#3a2138]'
              }`}
            >
              {/* Active Indicator Top Pill */}
              {isActive && (
                <div className="absolute top-4 right-4 flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#ff7a3d]/20 border border-[#ff7a3d]/40 text-[8px] font-pixel text-[#ffb648] font-bold">
                  <Check className="h-2.5 w-2.5 text-[#ff7a3d]" /> ACTIVE
                </div>
              )}

              <div>
                {/* Version / Loader Tags */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-[9px] font-pixel px-2 py-0.5 rounded-md bg-[#241528] text-[#fff3e8] border border-white/[0.08]">
                    {p.gameVersion}
                  </span>
                  {getLoaderBadge(p)}
                  <span className="text-[10px] font-mono text-[#8a6577]">
                    {p.ramGb} GB RAM
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#fff3e8] group-hover:text-[#ffb648] transition-colors leading-snug font-sans-ui">
                  {p.name}
                </h3>
                <p className="text-[11px] text-[#cda3ae] mt-1 font-mono">
                  {p.modCount} active mods • {p.lastPlayed}
                </p>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-4 mt-5 border-t border-white/[0.06]">
                <div className="flex items-center gap-2">
                  {!isActive ? (
                    <button
                      onClick={() => {
                        soundFx.playClick();
                        onSelectProfile(p);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[#241528] hover:bg-[#3a2138] text-xs font-semibold text-[#fff3e8] transition-all border border-white/[0.05] block-hover"
                    >
                      Select
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#ffb648]">Selected</span>
                  )}
                  {profiles.length > 1 && (
                    <button
                      onClick={() => {
                        soundFx.playClick();
                        onDeleteProfile(p.id);
                      }}
                      className="h-8 w-8 rounded-xl flex items-center justify-center text-[#8a6577] hover:text-[#ff5757] hover:bg-[#ff5757]/10 transition-colors"
                      title="Delete profile"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <button
                  onClick={() => {
                    soundFx.playLaunch();
                    onSelectProfile(p);
                    onLaunchProfile(p);
                  }}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#ff7a3d]/15 hover:bg-[#ff7a3d]/25 text-[#ffb648] border border-[#ff7a3d]/30 text-xs font-bold block-hover transition-all"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>Play</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

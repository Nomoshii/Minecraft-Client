import { useState } from 'react';
import { 
  Sparkles, 
  Download, 
  Trash2, 
  Check, 
  Play, 
  Zap, 
  Layers, 
  Cpu, 
  ShieldCheck 
} from 'lucide-react';
import type { Profile } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface ProfilesViewProps {
  profiles: Profile[];
  activeProfileId: string;
  onSelectProfile: (profile: Profile) => void;
  onOpenDownloader: () => void;
  onDeleteProfile: (id: string) => void;
  onLaunchProfile: (profile: Profile) => void;
}

export const ProfilesView = ({
  profiles,
  activeProfileId,
  onSelectProfile,
  onOpenDownloader,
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
        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#00f0c4]/15 text-[#00f0c4] border border-[#00f0c4]/30">
          <Zap className="h-2.5 w-2.5" /> Sodium / Iris
        </span>
      );
    }
    if (profile.loader === 'OptiFine' || profile.hasOptiFine) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/30">
          <Sparkles className="h-2.5 w-2.5" /> OptiFine HD
        </span>
      );
    }
    if (profile.loader === 'Forge') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#f59e0b]/15 text-[#f59e0b] border border-[#f59e0b]/30">
          <Layers className="h-2.5 w-2.5" /> Forge
        </span>
      );
    }
    if (profile.loader === 'NeoForge') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#a855f7]/15 text-[#a855f7] border border-[#a855f7]/30">
          <Cpu className="h-2.5 w-2.5" /> NeoForge
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30">
        <ShieldCheck className="h-2.5 w-2.5" /> Vanilla
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner & Version Downloader CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#111726] border border-white/[0.08] shadow-lg">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#00f0c4]" />
            Minecraft Version & Profile Manager
          </h2>
          <p className="text-xs text-[#94a3b8] mt-1">
            Install and manage any Minecraft version (1.21.1 down to 1.7.10) with Sodium, Forge, or OptiFine.
          </p>
        </div>

        <button
          onClick={() => {
            soundFx.playClick();
            onOpenDownloader();
          }}
          className="flex items-center justify-center gap-2 h-10 px-5 rounded-2xl bg-[#00f0c4] hover:bg-[#1cf7ce] active:bg-[#00c9a4] text-[#0c1017] font-bold text-xs shadow-accent-glow transition-snappy"
        >
          <Download className="h-4 w-4" />
          <span>Install New Version</span>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'all', label: 'All Installed' },
          { id: 'sodium', label: '⚡ Sodium & Fabric' },
          { id: 'optifine', label: '🛡️ OptiFine HD' },
          { id: 'forge', label: '⚔️ Forge' },
          { id: 'neoforge', label: '🚀 NeoForge' },
          { id: 'vanilla', label: '🌿 Clean Vanilla' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => {
              soundFx.playClick();
              setFilterLoader(f.id);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-snappy ${
              filterLoader === f.id
                ? 'bg-[#1b253d] text-[#00f0c4] border border-[#00f0c4]/40 shadow-sm'
                : 'text-[#94a3b8] bg-[#111726] border border-white/[0.04] hover:text-white hover:bg-[#151d30]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Profiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProfiles.map((p) => {
          const isActive = p.id === activeProfileId;
          return (
            <div
              key={p.id}
              className={`group relative flex flex-col justify-between p-5 rounded-3xl border transition-snappy ${
                isActive
                  ? 'bg-[#151d30] border-[#00f0c4]/50 shadow-lg'
                  : 'bg-[#111726] border-white/[0.06] hover:bg-[#151d30] hover:border-white/[0.14]'
              }`}
            >
              {/* Active Indicator Top Pill */}
              {isActive && (
                <div className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00f0c4]/15 border border-[#00f0c4]/30 text-[10px] font-mono text-[#00f0c4] font-bold">
                  <Check className="h-3 w-3" /> ACTIVE
                </div>
              )}

              <div>
                {/* Version / Loader Tags */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#1b253d] text-white border border-white/[0.08] font-bold">
                    {p.gameVersion}
                  </span>
                  {getLoaderBadge(p)}
                  <span className="text-[10px] font-mono text-[#94a3b8]">
                    {p.ramGb} GB RAM
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-[#00f0c4] transition-colors leading-snug">
                  {p.name}
                </h3>
                <p className="text-[11px] text-[#94a3b8] mt-1 font-mono">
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
                      className="px-3.5 py-1.5 rounded-xl bg-[#1b253d] hover:bg-[#212c47] text-xs font-semibold text-white transition-snappy border border-white/[0.05]"
                    >
                      Select
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#00f0c4]">Active Profile</span>
                  )}
                  {profiles.length > 1 && (
                    <button
                      onClick={() => {
                        soundFx.playClick();
                        onDeleteProfile(p.id);
                      }}
                      className="h-8 w-8 rounded-xl flex items-center justify-center text-[#64748b] hover:text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors"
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
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#00f0c4]/15 hover:bg-[#00f0c4]/25 text-[#00f0c4] border border-[#00f0c4]/30 text-xs font-bold transition-snappy"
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

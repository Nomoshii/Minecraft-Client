import { FolderOpen, Image, Sparkles, ExternalLink } from 'lucide-react';
import { soundFx } from '../utils/audio';
import type { ServerPingInfo } from '../types/launcher';

interface StatCardsProps {
  servers?: ServerPingInfo[];
  onDirectLaunchServer?: (address: string) => void;
  onOpenFolder?: (folderType: string) => void;
  onOpenMods: () => void;
  onOpenSettings: () => void;
}

export const StatCards = ({
  servers = [
    { id: 'hypixel', name: 'Hypixel Network', address: 'mc.hypixel.net', ping: 24, players: '48k', iconText: 'HY', status: 'online' },
    { id: 'minemen', name: 'Minemen Club', address: 'na.minemen.club', ping: 18, players: '2.4k', iconText: 'MMC', status: 'online' },
  ],
  onDirectLaunchServer,
  onOpenFolder,
  onOpenMods,
}: StatCardsProps) => {
  return (
    <div className="flex flex-col gap-3.5">
      {/* Quick Server Join */}
      {servers.slice(0, 2).map((srv) => (
        <div
          key={srv.id}
          className="flex items-center justify-between p-4 rounded-2xl bg-[#111726] border border-white/[0.08] hover:border-white/[0.16] transition-snappy group shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1b253d] border border-white/[0.08] flex items-center justify-center font-black text-xs text-[#00f0c4]">
              {srv.iconText}
            </div>
            <div>
              <span className="text-xs font-bold text-white block leading-snug">
                {srv.name}
              </span>
              <span className="text-[10px] font-mono text-[#64748b] block">
                {srv.address}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundFx.playClick();
                if (onDirectLaunchServer) onDirectLaunchServer(srv.address);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#00f0c4]/15 hover:bg-[#00f0c4]/25 text-[#00f0c4] border border-[#00f0c4]/30 text-xs font-bold transition-snappy"
            >
              <span>Join</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>
        </div>
      ))}

      {/* Fast Directory Shortcuts */}
      <div className="p-3.5 rounded-2xl bg-[#111726] border border-white/[0.08] shadow-md">
        <div className="text-[10px] font-mono text-[#64748b] uppercase tracking-wider mb-2.5 px-1">
          Quick Shortcuts
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => {
              soundFx.playClick();
              if (onOpenFolder) onOpenFolder('game');
            }}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl bg-[#151d30] hover:bg-[#1b253d] border border-white/[0.04] hover:border-white/[0.1] text-[#94a3b8] hover:text-white transition-snappy text-[10px]"
          >
            <FolderOpen className="h-4 w-4 text-[#00f0c4]" />
            <span>.minecraft</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              onOpenMods();
            }}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl bg-[#151d30] hover:bg-[#1b253d] border border-white/[0.04] hover:border-white/[0.1] text-[#94a3b8] hover:text-white transition-snappy text-[10px]"
          >
            <Sparkles className="h-4 w-4 text-[#38bdf8]" />
            <span>Mods</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              if (onOpenFolder) onOpenFolder('screenshots');
            }}
            className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl bg-[#151d30] hover:bg-[#1b253d] border border-white/[0.04] hover:border-white/[0.1] text-[#94a3b8] hover:text-white transition-snappy text-[10px]"
          >
            <Image className="h-4 w-4 text-[#f59e0b]" />
            <span>Screenshots</span>
          </button>
        </div>
      </div>
    </div>
  );
};

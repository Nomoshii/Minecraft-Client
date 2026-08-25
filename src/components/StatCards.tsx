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
          className="flex items-center justify-between p-4 rounded-[20px] bg-[#2e1a30] card-rim block-hover transition-all group"
        >
          <div className="flex items-center gap-3">
            <div 
              className="h-10 w-10 rounded-xl bg-[#241528] border border-white/[0.08] flex items-center justify-center font-bold text-xs text-[#ffb648] font-pixel"
            >
              {srv.iconText}
            </div>
            <div>
              <span className="text-xs font-bold text-[#fff3e8] block leading-snug font-sans-ui">
                {srv.name}
              </span>
              <span className="text-[10px] font-mono text-[#8a6577] block">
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
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#ff7a3d]/15 hover:bg-[#ff7a3d]/25 text-[#ffb648] border border-[#ff7a3d]/30 text-xs font-bold block-hover transition-all"
            >
              <span>Join</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          </div>
        </div>
      ))}

      {/* Fast Directory Shortcuts */}
      <div className="p-4 rounded-[20px] bg-[#2e1a30] card-rim">
        <div className="text-[9px] font-pixel text-[#8a6577] tracking-wider mb-3 px-1">
          FAST SHORTCUTS
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => {
              soundFx.playClick();
              if (onOpenFolder) onOpenFolder('game');
            }}
            className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.04] text-[#cda3ae] hover:text-[#fff3e8] block-hover transition-all text-[10px]"
          >
            <FolderOpen className="h-4 w-4 text-[#ff7a3d]" />
            <span className="font-sans-ui font-medium">.minecraft</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              onOpenMods();
            }}
            className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.04] text-[#cda3ae] hover:text-[#fff3e8] block-hover transition-all text-[10px]"
          >
            <Sparkles className="h-4 w-4 text-[#6c8bff]" />
            <span className="font-sans-ui font-medium">Mods</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              if (onOpenFolder) onOpenFolder('screenshots');
            }}
            className="flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-2xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.04] text-[#cda3ae] hover:text-[#fff3e8] block-hover transition-all text-[10px]"
          >
            <Image className="h-4 w-4 text-[#ffb648]" />
            <span className="font-sans-ui font-medium">Screenshots</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import { useState, useEffect, useCallback } from 'react';
import { Server, Wifi, Users, Play, Copy, Check, Plus, X, RefreshCw } from 'lucide-react';
import type { ServerPingInfo } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface ServerBrowserProps {
  servers: ServerPingInfo[];
  onDirectLaunch: (serverAddress: string) => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
  onAddServer?: (server: ServerPingInfo) => void;
}

export const ServerBrowser = ({
  servers,
  onDirectLaunch,
  onShowToast,
  onAddServer,
}: ServerBrowserProps) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [serverName, setServerName] = useState('');
  const [serverAddress, setServerAddress] = useState('');
  const [serverStatuses, setServerStatuses] = useState<Record<string, Partial<ServerPingInfo>>>({});
  const [isPinging, setIsPinging] = useState(false);

  // Ping all servers via Electron SLP on mount
  const pingAllServers = useCallback(() => {
    if (!window.electronAPI) return;
    setIsPinging(true);
    const promises = servers.map(async (s) => {
      try {
        const res = await window.electronAPI!.pingServer(s.address);
        if (res) {
          setServerStatuses((prev) => ({
            ...prev,
            [s.id]: {
              ping: res.ping,
              players: res.players || (res.online ? 'Online' : 'Offline'),
              status: res.online ? 'online' : 'offline',
              description: res.description,
            },
          }));
        }
      } catch {
        // Ping error handled quietly
      }
    });

    Promise.allSettled(promises).finally(() => {
      setIsPinging(false);
    });
  }, [servers]);

  useEffect(() => {
    pingAllServers();
  }, [pingAllServers]);

  const handleCopy = (server: ServerPingInfo) => {
    soundFx.playClick();
    navigator.clipboard.writeText(server.address);
    setCopiedId(server.id);
    onShowToast('Server Address Copied', `Copied ${server.address} to clipboard.`, 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateServer = () => {
    if (!serverName.trim() || !serverAddress.trim()) return;
    const newServer: ServerPingInfo = {
      id: 'srv-' + Math.random().toString(36).substring(2, 7),
      name: serverName.trim(),
      address: serverAddress.trim(),
      ping: 28,
      players: 'Checking...',
      iconText: serverName.trim().substring(0, 2).toUpperCase(),
      status: 'online',
    };
    if (onAddServer) {
      onAddServer(newServer);
    }
    setServerName('');
    setServerAddress('');
    setIsAddModalOpen(false);
    onShowToast('Server Added', `Added ${newServer.name} to server list.`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-[24px] bg-[#2e1a30] card-rim">
        <div>
          <h2 className="text-base font-bold text-[#fff3e8] flex items-center gap-2 font-sans-ui">
            <Server className="h-4 w-4 text-[#ff7a3d]" />
            Multiplayer Server Radar
          </h2>
          <p className="text-xs text-[#cda3ae] mt-1">
            Real-time ping radar and quick-join connections for SMP and PvP networks
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundFx.playClick();
              pingAllServers();
            }}
            className="flex items-center gap-1.5 h-10 px-4 rounded-2xl bg-[#241528] border border-white/[0.06] hover:bg-[#3a2138] text-xs font-semibold text-[#cda3ae] hover:text-[#fff3e8] transition-all font-sans-ui"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isPinging ? 'animate-spin text-[#ff7a3d]' : ''}`} />
            <span>Refresh Ping</span>
          </button>
          <button
            onClick={() => {
              soundFx.playClick();
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-2 h-10 px-5 rounded-2xl text-[#170f1a] text-xs font-bold block-hover transition-all font-sans-ui"
            style={{
              background: 'linear-gradient(135deg, #ffd166 0%, #ff9159 60%, #ff7a3d 100%)',
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Add Server</span>
          </button>
        </div>
      </div>

      {/* Servers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {servers.map((s) => {
          const live = serverStatuses[s.id] || {};
          const pingVal = live.ping !== undefined ? live.ping : s.ping;
          const playersVal = live.players || s.players;
          const isOnline = live.status !== 'offline';

          return (
            <div
              key={s.id}
              className="flex flex-col justify-between p-5 rounded-[22px] bg-[#2e1a30] card-rim block-hover transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="h-11 w-11 rounded-2xl bg-[#241528] border border-white/[0.08] flex items-center justify-center font-bold text-xs text-[#ffb648] font-pixel shadow-sm">
                    {s.iconText}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#fff3e8] font-sans-ui">{s.name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] font-mono text-[#8a6577]">{s.address}</span>
                      <button
                        onClick={() => handleCopy(s)}
                        className="text-[#8a6577] hover:text-[#ff7a3d] transition-colors"
                        title="Copy IP"
                      >
                        {copiedId === s.id ? (
                          <Check className="h-3.5 w-3.5 text-[#ff7a3d]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Ping Badge */}
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#241528] border border-white/[0.06]">
                  <Wifi className={`h-3.5 w-3.5 ${isOnline ? 'text-[#6c8bff]' : 'text-[#ff5757]'}`} />
                  <span className="font-mono text-xs font-bold text-[#fff3e8]">{pingVal}ms</span>
                </div>
              </div>

              {/* Players count & Direct Launch */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5 text-xs text-[#cda3ae]">
                  <Users className="h-3.5 w-3.5 text-[#8a6577]" />
                  <span className="font-mono text-[11px]">{playersVal}</span>
                </div>

                <button
                  onClick={() => {
                    soundFx.playLaunch();
                    onDirectLaunch(s.address);
                  }}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#ff7a3d]/15 hover:bg-[#ff7a3d]/25 text-[#ffb648] border border-[#ff7a3d]/30 text-xs font-bold block-hover transition-all"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>Join Server</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Server Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setIsAddModalOpen(false)}
            className="absolute inset-0 bg-[#0e0710]/80 backdrop-blur-md"
          />
          <div className="relative w-full max-w-md glass-modal rounded-[28px] p-6 shadow-2xl z-10 space-y-4 border border-white/[0.08]">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <h3 className="text-sm font-bold text-[#fff3e8] flex items-center gap-2 font-sans-ui">
                <Server className="h-4 w-4 text-[#ff7a3d]" />
                Add Minecraft Server
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="h-8 w-8 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.06] flex items-center justify-center text-[#cda3ae] hover:text-[#fff3e8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#cda3ae] block font-sans-ui">Server Name</label>
                <input
                  type="text"
                  placeholder="e.g. My Survival SMP, Bohol Network"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="input-clean w-full"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#cda3ae] block font-sans-ui">Server Address (IP / Domain)</label>
                <input
                  type="text"
                  placeholder="e.g. play.boholmc.net, mc.hypixel.net"
                  value={serverAddress}
                  onChange={(e) => setServerAddress(e.target.value)}
                  className="input-clean w-full font-mono"
                />
              </div>

              {/* 1-Click Popular Presets */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] text-[#8a6577] font-mono block">1-Click Popular Presets:</span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { name: 'Bohol SMP', addr: 'play.boholmc.net' },
                    { name: 'Hypixel', addr: 'mc.hypixel.net' },
                    { name: 'Minemen Club', addr: 'na.minemen.club' },
                    { name: 'CubeCraft', addr: 'play.cubecraft.net' },
                  ].map((preset) => (
                    <button
                      key={preset.addr}
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        setServerName(preset.name);
                        setServerAddress(preset.addr);
                      }}
                      className="px-2.5 py-1 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.06] text-[10px] font-mono text-[#ffb648] hover:text-[#ffd166] transition-all"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.06]">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#cda3ae] hover:text-[#fff3e8] bg-[#241528] hover:bg-[#3a2138] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateServer}
                className="px-5 py-2 rounded-xl bg-[#ff7a3d] text-[#170f1a] font-black text-xs hover:bg-[#ff9159] block-hover transition-all font-sans-ui shadow-lg"
              >
                Save Server
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

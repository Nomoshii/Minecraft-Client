import { useState } from 'react';
import { Server, Wifi, Users, Play, Copy, Check, Plus, X } from 'lucide-react';
import type { ServerPingInfo } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface ServerBrowserProps {
  servers: ServerPingInfo[];
  onDirectLaunch: (serverAddress: string) => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success') => void;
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
      ping: 32,
      players: 'Online',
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-[#111726] border border-white/[0.08] shadow-lg">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Server className="h-4 w-4 text-[#00f0c4]" />
            Multiplayer Servers
          </h2>
          <p className="text-xs text-[#94a3b8] mt-1">
            Quick-join multiplayer servers and save custom server addresses
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundFx.playClick();
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-2 h-10 px-5 rounded-2xl bg-[#00f0c4] hover:bg-[#1cf7ce] text-[#0c1017] text-xs font-bold transition-snappy shadow-accent-glow"
          >
            <Plus className="h-4 w-4" />
            <span>Add Server</span>
          </button>
        </div>
      </div>

      {/* Servers List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {servers.map((s) => (
          <div
            key={s.id}
            className="flex flex-col justify-between p-5 rounded-3xl bg-[#111726] border border-white/[0.06] hover:bg-[#151d30] hover:border-white/[0.14] transition-snappy shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                <div className="h-11 w-11 rounded-2xl bg-[#1b253d] border border-white/[0.08] flex items-center justify-center font-bold text-xs text-[#00f0c4] font-mono shadow-sm">
                  {s.iconText}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">{s.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[11px] font-mono text-[#64748b]">{s.address}</span>
                    <button
                      onClick={() => handleCopy(s)}
                      className="text-[#64748b] hover:text-[#00f0c4] transition-colors"
                      title="Copy IP"
                    >
                      {copiedId === s.id ? (
                        <Check className="h-3.5 w-3.5 text-[#00f0c4]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Ping Badge */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#1b253d] border border-white/[0.06]">
                <Wifi className="h-3.5 w-3.5 text-[#00f0c4]" />
                <span className="font-mono text-xs font-bold text-white">{s.ping}ms</span>
              </div>
            </div>

            {/* Players count & Direct Launch */}
            <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/[0.06]">
              <div className="flex items-center gap-1.5 text-xs text-[#94a3b8]">
                <Users className="h-3.5 w-3.5 text-[#64748b]" />
                <span className="font-mono text-[11px]">{s.players}</span>
              </div>

              <button
                onClick={() => {
                  soundFx.playLaunch();
                  onDirectLaunch(s.address);
                }}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#00f0c4]/15 hover:bg-[#00f0c4]/25 text-[#00f0c4] border border-[#00f0c4]/30 text-xs font-bold transition-snappy"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Join Server</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Server Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setIsAddModalOpen(false)}
            className="absolute inset-0 bg-[#04060a]/85 backdrop-blur-md"
          />
          <div className="relative w-full max-w-md bg-[#111726] border border-white/[0.12] rounded-3xl p-6 shadow-2xl z-10 glass-modal space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Server className="h-4 w-4 text-[#00f0c4]" />
                Add Custom Minecraft Server
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="h-6 w-6 rounded flex items-center justify-center text-[#94a3b8] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-white block mb-1">Server Name</label>
                <input
                  type="text"
                  placeholder="e.g. My Private SMP"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#151d30] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#00f0c4]/50"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-white block mb-1">Server Address (IP or Hostname)</label>
                <input
                  type="text"
                  placeholder="e.g. play.myserver.net"
                  value={serverAddress}
                  onChange={(e) => setServerAddress(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#151d30] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[#00f0c4]/50 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/[0.06]">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-[#94a3b8] hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateServer}
                className="px-5 py-2 rounded-xl bg-[#00f0c4] text-[#0c1017] font-bold text-xs shadow-accent-glow hover:bg-[#1cf7ce] transition-snappy"
              >
                Add Server
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

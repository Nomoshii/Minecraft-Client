import { useState } from 'react';
import { 
  X, 
  User, 
  Check, 
  Trash2, 
  Plus, 
  ShieldCheck, 
  Sparkles,
  ExternalLink,
  Loader2,
  Lock,
  Globe
} from 'lucide-react';
import type { UserAccount } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface AccountManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: UserAccount[];
  activeAccountId: string;
  onSelectAccount: (account: UserAccount) => void;
  onAddOfflineAccount: (username: string) => void;
  onAddMicrosoftAccount: (account: UserAccount) => void;
  onDeleteAccount: (accountId: string) => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

export const AccountManagerModal = ({
  isOpen,
  onClose,
  accounts,
  activeAccountId,
  onSelectAccount,
  onAddOfflineAccount,
  onAddMicrosoftAccount,
  onDeleteAccount,
  onShowToast,
}: AccountManagerModalProps) => {
  const [activeTab, setActiveTab] = useState<'accounts' | 'add_offline' | 'add_microsoft'>('accounts');
  const [offlineName, setOfflineName] = useState('');
  const [isLoggingInMicrosoft, setIsLoggingInMicrosoft] = useState(false);

  if (!isOpen) return null;

  const handleCreateOffline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offlineName.trim()) {
      onShowToast('Name Required', 'Please enter a player username.', 'warning');
      return;
    }
    const cleanName = offlineName.trim();
    onAddOfflineAccount(cleanName);
    setOfflineName('');
    setActiveTab('accounts');
    soundFx.playClick();
    onShowToast('Offline Account Created', `Added player "${cleanName}" (Direct/Cracked mode).`, 'success');
  };

  const handleStartMicrosoftLogin = async () => {
    soundFx.playClick();
    setIsLoggingInMicrosoft(true);
    try {
      if (window.electronAPI?.startMicrosoftAuth) {
        const res = await window.electronAPI.startMicrosoftAuth();
        if (res.success && res.account) {
          onAddMicrosoftAccount(res.account);
          setActiveTab('accounts');
          soundFx.playLaunch();
          onShowToast('Microsoft Connected', `Welcome, ${res.account.username}!`, 'success');
        } else {
          onShowToast('Login Cancelled', res.error || 'Microsoft authentication window closed.', 'info');
        }
      } else {
        // Browser demo preview simulation
        setTimeout(() => {
          const demoAccount: UserAccount = {
            id: 'acc_ms_' + Date.now(),
            username: 'Steve_MSA',
            type: 'microsoft',
            uuid: '853c80ef-3c37-49fd-aa49-938b674adae6',
            avatarUrl: 'https://minotar.net/helm/Steve/64.png',
            accessToken: 'demo_token',
            active: true,
          };
          onAddMicrosoftAccount(demoAccount);
          setActiveTab('accounts');
          soundFx.playLaunch();
          onShowToast('Microsoft Connected', 'Demo Microsoft account added.', 'success');
        }, 1200);
      }
    } catch (err: any) {
      onShowToast('Authentication Error', err.message || 'Failed to authenticate with Microsoft.', 'error');
    } finally {
      setIsLoggingInMicrosoft(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-2xl rounded-[28px] glass-modal border border-white/[0.08] rtx-shadow-lg p-6 sm:p-8 space-y-6 animate-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col justify-between overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(36, 21, 40, 0.98) 0%, rgba(23, 15, 26, 0.98) 100%)',
        }}
      >
        {/* Glow Accent */}
        <div 
          className="absolute -top-20 -right-20 w-72 h-72 rounded-full opacity-25 blur-3xl pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(255, 122, 61, 0.45) 0%, rgba(255, 182, 72, 0.15) 50%, transparent 75%)',
          }}
        />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] relative z-10">
          <div className="flex items-center gap-3">
            <div 
              className="h-10 w-10 rounded-2xl flex items-center justify-center text-[#ff7a3d] border border-[#ff7a3d]/30"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 122, 61, 0.2) 0%, rgba(46, 26, 48, 0.6) 100%)',
              }}
            >
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#fff3e8] tracking-tight font-sans-ui">
                Account Manager
              </h2>
              <p className="text-xs text-[#cda3ae] font-mono mt-0.5">
                Switch between Offline / Direct mode and official Microsoft MSA accounts
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="h-9 w-9 rounded-2xl bg-[#2e1a30] hover:bg-[#3a2138] border border-white/[0.08] text-[#cda3ae] hover:text-[#fff3e8] flex items-center justify-center block-hover transition-all"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#241528] border border-white/[0.06] relative z-10">
          <button
            onClick={() => {
              soundFx.playClick();
              setActiveTab('accounts');
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold font-sans-ui transition-all flex items-center justify-center gap-2 ${
              activeTab === 'accounts'
                ? 'bg-[#3a2138] text-[#fff3e8] border border-[#ff7a3d]/40 shadow-sm'
                : 'text-[#8a6577] hover:text-[#cda3ae]'
            }`}
          >
            <User className="h-3.5 w-3.5 text-[#ff7a3d]" />
            <span>Saved Accounts ({accounts.length})</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              setActiveTab('add_offline');
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold font-sans-ui transition-all flex items-center justify-center gap-2 ${
              activeTab === 'add_offline'
                ? 'bg-[#3a2138] text-[#fff3e8] border border-[#ff7a3d]/40 shadow-sm'
                : 'text-[#8a6577] hover:text-[#cda3ae]'
            }`}
          >
            <Plus className="h-3.5 w-3.5 text-[#ffb648]" />
            <span>+ Offline / Direct</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              setActiveTab('add_microsoft');
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold font-sans-ui transition-all flex items-center justify-center gap-2 ${
              activeTab === 'add_microsoft'
                ? 'bg-[#3a2138] text-[#fff3e8] border border-[#ff7a3d]/40 shadow-sm'
                : 'text-[#8a6577] hover:text-[#cda3ae]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#6bdb84]" />
            <span>+ Microsoft Login</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto min-h-[260px] max-h-[360px] pr-1 relative z-10">
          {/* 1. Accounts List */}
          {activeTab === 'accounts' && (
            <div className="space-y-3">
              {accounts.map((acc) => {
                const isActive = acc.id === activeAccountId;
                const avatarSrc = acc.avatarUrl || `https://minotar.net/helm/${acc.username}/64.png`;

                return (
                  <div
                    key={acc.id}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                      isActive
                        ? 'bg-[#3a2138]/90 border-[#ff7a3d]/50 shadow-md'
                        : 'bg-[#241528]/80 border-white/[0.06] hover:border-white/[0.15]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      {/* Player Avatar */}
                      <div className="relative">
                        <img
                          src={avatarSrc}
                          alt={acc.username}
                          className="h-11 w-11 rounded-xl bg-[#2e1a30] border border-white/[0.08] object-cover"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                        <span 
                          className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[#241528] ${
                            acc.type === 'microsoft' ? 'bg-[#6bdb84]' : 'bg-[#ffb648]'
                          }`} 
                        />
                      </div>

                      <div className="text-left">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-[#fff3e8] font-sans-ui">
                            {acc.username}
                          </span>
                          {isActive && (
                            <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-[#ff7a3d]/20 text-[#ffb648] border border-[#ff7a3d]/40">
                              Active
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 mt-1">
                          <span 
                            className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-semibold ${
                              acc.type === 'microsoft'
                                ? 'bg-[#6bdb84]/15 text-[#6bdb84] border border-[#6bdb84]/30'
                                : 'bg-[#ffb648]/15 text-[#ffb648] border border-[#ffb648]/30'
                            }`}
                          >
                            {acc.type === 'microsoft' ? 'MICROSOFT MSA' : 'OFFLINE / DIRECT'}
                          </span>
                          <span className="text-[10px] font-mono text-[#8a6577] truncate max-w-[150px]">
                            {acc.uuid ? `${acc.uuid.slice(0, 8)}...` : 'Local UUID'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isActive && (
                        <button
                          onClick={() => {
                            soundFx.playClick();
                            onSelectAccount(acc);
                            onShowToast('Active Account', `Switched to ${acc.username}.`, 'info');
                          }}
                          className="h-9 px-4 rounded-xl bg-[#2e1a30] hover:bg-[#3a2138] border border-white/[0.08] text-[#cda3ae] hover:text-[#fff3e8] text-xs font-bold font-sans-ui block-hover transition-all"
                        >
                          Select
                        </button>
                      )}

                      {isActive && (
                        <div className="h-9 px-4 rounded-xl bg-[#6bdb84]/15 border border-[#6bdb84]/30 text-[#6bdb84] text-xs font-bold flex items-center gap-1.5">
                          <Check className="h-3.5 w-3.5" />
                          <span>Using</span>
                        </div>
                      )}

                      {accounts.length > 1 && (
                        <button
                          onClick={() => {
                            soundFx.playClick();
                            onDeleteAccount(acc.id);
                            onShowToast('Account Removed', `Removed ${acc.username}.`, 'info');
                          }}
                          className="h-9 w-9 rounded-xl bg-[#2e1a30] hover:bg-[#ff5757]/20 border border-white/[0.08] hover:border-[#ff5757]/40 text-[#8a6577] hover:text-[#ff5757] flex items-center justify-center block-hover transition-all"
                          title="Delete Account"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. Add Offline / Direct Account */}
          {activeTab === 'add_offline' && (
            <form onSubmit={handleCreateOffline} className="space-y-4 p-4 rounded-2xl bg-[#241528] border border-white/[0.06]">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#fff3e8] flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-[#ffb648]" />
                  <span>Player In-Game Nickname</span>
                </label>
                <input
                  type="text"
                  value={offlineName}
                  onChange={(e) => setOfflineName(e.target.value)}
                  placeholder="e.g. ShadowKnight, Alex, Player"
                  className="h-11 w-full px-3.5 rounded-xl bg-[#170f1a] border border-white/[0.08] text-sm text-[#fff3e8] placeholder-[#8a6577] focus:outline-none focus:border-[#ff7a3d]"
                  autoFocus
                  maxLength={16}
                />
                <p className="text-[11px] text-[#8a6577] font-mono leading-relaxed">
                  Offline / Direct Mode lets you play on all offline servers and singleplayer without a Microsoft login. A deterministic UUID is automatically assigned.
                </p>
              </div>

              {/* Live Avatar Preview */}
              {offlineName.trim() && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[#170f1a] border border-white/[0.06]">
                  <img
                    src={`https://minotar.net/helm/${offlineName.trim()}/64.png`}
                    alt="Skin preview"
                    className="h-10 w-10 rounded-lg bg-[#241528] border border-white/[0.08]"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-[#fff3e8] block">{offlineName.trim()}</span>
                    <span className="text-[10px] text-[#6bdb84] font-mono">Offline skin preview ready</span>
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('accounts')}
                  className="h-10 px-4 rounded-xl bg-[#2e1a30] text-[#cda3ae] hover:text-[#fff3e8] text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-6 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] text-xs font-black uppercase tracking-wider block-hover transition-all"
                >
                  Save Account
                </button>
              </div>
            </form>
          )}

          {/* 3. Add Microsoft Account */}
          {activeTab === 'add_microsoft' && (
            <div className="space-y-4 p-5 rounded-2xl bg-[#241528] border border-white/[0.06] text-center">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-[#6bdb84]/15 border border-[#6bdb84]/30 flex items-center justify-center text-[#6bdb84]">
                <ShieldCheck className="h-6 w-6" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-black text-[#fff3e8] font-sans-ui">
                  Official Microsoft Login
                </h3>
                <p className="text-xs text-[#cda3ae] max-w-md mx-auto leading-relaxed">
                  Sign in with your official Microsoft account to join Realms, Hypixel, and all online Mojang authenticated servers.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-left py-2">
                <div className="p-3 rounded-xl bg-[#170f1a] border border-white/[0.06] space-y-1">
                  <div className="text-xs font-bold text-[#fff3e8] flex items-center gap-1.5">
                    <Lock className="h-3 w-3 text-[#6bdb84]" />
                    <span>Secure OAuth 2.0</span>
                  </div>
                  <p className="text-[10px] text-[#8a6577]">Your password is never stored or transmitted to our client.</p>
                </div>

                <div className="p-3 rounded-xl bg-[#170f1a] border border-white/[0.06] space-y-1">
                  <div className="text-xs font-bold text-[#fff3e8] flex items-center gap-1.5">
                    <Globe className="h-3 w-3 text-[#ffb648]" />
                    <span>Full Server Access</span>
                  </div>
                  <p className="text-[10px] text-[#8a6577]">Play on all official multiplayer servers with your original skin.</p>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('accounts')}
                  className="h-11 px-5 rounded-xl bg-[#2e1a30] text-[#cda3ae] hover:text-[#fff3e8] text-xs font-bold"
                >
                  Back
                </button>

                <button
                  onClick={handleStartMicrosoftLogin}
                  disabled={isLoggingInMicrosoft}
                  className="h-11 px-8 rounded-xl text-[#170f1a] font-black text-xs uppercase tracking-wider block-hover transition-all flex items-center gap-2"
                  style={{
                    background: 'linear-gradient(135deg, #6bdb84 0%, #45c462 100%)',
                  }}
                >
                  {isLoggingInMicrosoft ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-[#170f1a]" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-4 w-4" />
                      <span>Connect Microsoft Account</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-[#8a6577] relative z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#ff7a3d]" />
            <span>Multi-Account Switcher Active</span>
          </div>
          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="text-[#ff7a3d] font-bold hover:underline"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

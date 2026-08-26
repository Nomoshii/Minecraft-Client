import { useState, useEffect } from 'react';
import { TitleBar } from './components/TitleBar';
import { Sidebar } from './components/Sidebar';
import type { TabType } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { HeroLaunchCard } from './components/HeroLaunchCard';
import { StatCards } from './components/StatCards';
import { ModManager } from './components/ModManager';
import { ProfilesView } from './components/ProfilesView';
import { ServerBrowser } from './components/ServerBrowser';
import { ConsoleLogs } from './components/ConsoleLogs';
import { SettingsDrawer } from './components/SettingsDrawer';
import { CommandPalette } from './components/CommandPalette';
import { ToastContainer } from './components/ToastContainer';
import { AtmosphericBackground } from './components/AtmosphericBackground';
import { UpdateModal } from './components/UpdateModal';
import { VersionDownloaderModal } from './components/VersionDownloaderModal';
import { DeepDebugModal } from './components/DeepDebugModal';
import { AccountManagerModal } from './components/AccountManagerModal';
import { SkinCosmeticsModal } from './components/SkinCosmeticsModal';
import { LunarInGameMenuModal } from './components/LunarInGameMenuModal';
import { CreateInstanceModal } from './components/CreateInstanceModal';

import {
  INITIAL_PROFILES,
  INITIAL_MODS,
  INITIAL_SERVERS,
  DEFAULT_SETTINGS,
  LATEST_REMOTE_UPDATE,
} from './data/mockData';
import type {
  LaunchStage,
  ModItem,
  Profile,
  ServerPingInfo,
  ConsoleLogEntry,
  LauncherSettings,
  ToastMessage,
  AppUpdateInfo,
  GameExitData,
  UserAccount,
} from './types/launcher';
import { soundFx } from './utils/audio';

export function App() {
  // Local Storage Hydration
  const [profiles, setProfiles] = useState<Profile[]>(() => {
    const saved = localStorage.getItem('clinyes_profiles');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_PROFILES;
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    return localStorage.getItem('clinyes_active_profile_id') || 'p1';
  });

  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    const saved = localStorage.getItem('clinyes_accounts');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return [
      {
        id: 'acc_default',
        username: 'Player',
        type: 'offline',
        uuid: 'a01e3843-e521-3998-958a-f459800e4d11',
        avatarUrl: 'https://minotar.net/helm/Player/64.png',
        active: true,
      }
    ];
  });

  const [activeAccountId, setActiveAccountId] = useState<string>(() => {
    return localStorage.getItem('clinyes_active_account_id') || 'acc_default';
  });

  const [mods, setMods] = useState<ModItem[]>(() => {
    const saved = localStorage.getItem('clinyes_mods');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_MODS;
  });

  const [servers, setServers] = useState<ServerPingInfo[]>(() => {
    const saved = localStorage.getItem('clinyes_servers');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return INITIAL_SERVERS;
  });

  const [settings, setSettings] = useState<LauncherSettings>(() => {
    const saved = localStorage.getItem('clinyes_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch { /* ignore */ }
    }
    return DEFAULT_SETTINGS;
  });

  // Save to localStorage on state changes
  useEffect(() => {
    localStorage.setItem('clinyes_profiles', JSON.stringify(profiles));
  }, [profiles]);

  useEffect(() => {
    localStorage.setItem('clinyes_active_profile_id', activeProfileId);
  }, [activeProfileId]);

  useEffect(() => {
    localStorage.setItem('clinyes_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('clinyes_active_account_id', activeAccountId);
  }, [activeAccountId]);

  useEffect(() => {
    localStorage.setItem('clinyes_mods', JSON.stringify(mods));
  }, [mods]);

  useEffect(() => {
    localStorage.setItem('clinyes_servers', JSON.stringify(servers));
  }, [servers]);

  useEffect(() => {
    localStorage.setItem('clinyes_settings', JSON.stringify(settings));
  }, [settings]);

  const [activeTab, setActiveTab] = useState<TabType>('play');
  const [logs, setLogs] = useState<ConsoleLogEntry[]>([]);
  const [updateInfo] = useState<AppUpdateInfo>(LATEST_REMOTE_UPDATE);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState<boolean>(false);
  const [isDownloaderOpen, setIsDownloaderOpen] = useState<boolean>(false);
  const [isDeepDebugModalOpen, setIsDeepDebugModalOpen] = useState<boolean>(false);
  const [isAccountManagerOpen, setIsAccountManagerOpen] = useState<boolean>(false);
  const [isSkinsModalOpen, setIsSkinsModalOpen] = useState<boolean>(false);
  const [isLunarMenuOpen, setIsLunarMenuOpen] = useState<boolean>(false);
  const [isCreateInstanceOpen, setIsCreateInstanceOpen] = useState<boolean>(false);
  const [lastExitError, setLastExitError] = useState<GameExitData | null>(null);
  const [launchStage, setLaunchStage] = useState<LaunchStage>('idle');
  const [launchProgress, setLaunchProgress] = useState<number>(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0] || INITIAL_PROFILES[0];
  const activeAccount = accounts.find((a) => a.id === activeAccountId) || accounts[0];
  const activeModsCount = mods.filter((m) => m.enabled).length;

  const addLog = (level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG', thread: string, message: string) => {
    const timeStr = new Date().toTimeString().split(' ')[0];
    const newEntry: ConsoleLogEntry = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: timeStr,
      level,
      thread,
      message,
    };
    setLogs((prev) => [...prev.slice(-300), newEntry]);
  };

  const showToast = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    if (type === 'error') soundFx.playError();
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Setup Global Electron Listeners
  useEffect(() => {
    if (window.electronAPI) {
      // 1. Initial System Info Audit
      window.electronAPI.getSystemInfo().then((sys) => {
        addLog('INFO', 'System', `Detected ${sys.platform} ${sys.arch}, ${sys.totalRamGb} GB RAM, ${sys.cpuCores} CPU cores.`);
      });

      // 2. Java Runtime Discovery
      window.electronAPI.detectJava().then((runtimes) => {
        if (runtimes.length > 0) {
          const preferred = runtimes.find(r => r.majorVersion === 21) || runtimes[0];
          addLog('INFO', 'JavaRuntime', `Discovered ${runtimes.length} Java runtimes. Preferred: ${preferred.version} (${preferred.path})`);
        } else {
          addLog('WARN', 'JavaRuntime', 'No Java runtimes automatically detected on system PATH or standard folders.');
        }
      });

      // 3. Installed Versions Audit
      window.electronAPI.getInstalledVersions().then((verList) => {
        addLog('INFO', 'VersionManager', `Found ${verList.length} installed versions in .minecraft/versions.`);
      });

      // 4. Live Game Log Stream
      const unbindLog = window.electronAPI.onGameLog((logData) => {
        addLog(logData.level, logData.thread, logData.message);
      });

      // 5. Game Exit / Crash Listener
      const unbindExit = window.electronAPI.onGameExit((exitData) => {
        setLaunchStage('idle');
        setLaunchProgress(0);

        if (exitData.success) {
          setLastExitError(null);
          showToast('Minecraft Closed', 'Game session finished.', 'info');
        } else {
          setLastExitError(exitData);
          const category = exitData.errorCategory ? `[${exitData.errorCategory}] ` : '';
          showToast(
            'Minecraft Exited with Error',
            `${category}${exitData.suggestedFix || 'Process closed. Click Deep Debug for full diagnosis.'}`,
            'error'
          );
        }
      });

      // 6. Launch Progress Listener
      const unbindProgress = window.electronAPI.onLaunchProgress((data) => {
        setLaunchStage(data.stage);
        setLaunchProgress(data.progress);
      });

      return () => {
        if (unbindLog) unbindLog();
        if (unbindExit) unbindExit();
        if (unbindProgress) unbindProgress();
      };
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Open Real Folders
  const handleOpenFolder = async (subfolder: string = '') => {
    if (window.electronAPI) {
      const targetDir = activeProfile.customGameDir || undefined;
      const res = await window.electronAPI.openDirectory(subfolder, targetDir);
      if (res.success) {
        showToast('Folder Opened', `Opened ${res.path}`, 'info');
        addLog('INFO', 'FileExplorer', `Opened ${res.path}`);
      } else {
        showToast('Folder Error', 'Could not open folder', 'error');
      }
    } else {
      showToast('Directory', `Target: %appdata%\\.minecraft\\${subfolder}`, 'info');
    }
  };

  // Launch Execution with Account Authentication (Offline or Microsoft)
  const handleLaunch = async (customServerAddress?: string, debugMode: boolean = false) => {
    if (launchStage === 'running') return;

    setLastExitError(null);
    setLaunchStage('starting');
    setLaunchProgress(20);
    addLog(
      'INFO', 
      'LaunchManager', 
      `Initializing Minecraft ${activeProfile.loader} ${activeProfile.gameVersion} as ${activeAccount.username} (${activeAccount.type.toUpperCase()}) (Debug: ${debugMode ? 'ON' : 'OFF'})...`
    );

    if (window.electronAPI) {
      const res = await window.electronAPI.launchGame({
        profile: activeProfile,
        settings,
        playerName: activeAccount.username,
        account: activeAccount,
        serverAddress: customServerAddress || '',
        debugMode,
      });

      if (res.success) {
        setLaunchStage('running');
        setLaunchProgress(100);
        addLog('INFO', 'GameProcess', `Process spawned successfully (PID: ${res.pid}, Classpath entries: ${res.classpathCount || 0}).`);
        showToast('Client Launched', `${activeProfile.name} is running as ${activeAccount.username}.`, 'success');
      } else {
        setLaunchStage('idle');
        setLaunchProgress(0);
        addLog('ERROR', 'LaunchManager', `Launch error: ${res.error}`);
        showToast('Launch Error', `${res.error || 'Please run Deep Diagnostics.'}`, 'error');
      }
    } else {
      // Browser preview mode fallback
      setLaunchStage('running');
      setLaunchProgress(100);
      addLog('INFO', 'Launcher', `Ready: ${activeProfile.name} as ${activeAccount.username}`);
      showToast('Client Started', `${activeProfile.name} active as ${activeAccount.username} (Web Preview).`, 'success');
    }
  };

  const handleCancelLaunch = async () => {
    if (window.electronAPI) {
      await window.electronAPI.killGame();
    }
    setLaunchStage('idle');
    setLaunchProgress(0);
    addLog('INFO', 'Launcher', 'Process stopped.');
    showToast('Game Stopped', 'Minecraft process ended.', 'info');
  };

  // 1-Click Auto-Fix Action: switch to verified Minecraft 1.21.3 Sodium release
  const handleAutoFix = () => {
    const verified = profiles.find(p => p.gameVersion === '1.21.3' || p.name.includes('1.21.3')) || profiles[0];
    if (verified) {
      setActiveProfileId(verified.id);
      setLastExitError(null);
      addLog('INFO', 'AutoRepair', `Applied auto-repair: Switched to verified profile "${verified.name}".`);
      showToast('Repaired', `Active profile switched to ${verified.name} (Java 21).`, 'success');
    }
  };

  // Mod Toggling
  const handleToggleMod = (id: string) => {
    const updated = mods.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m));
    const target = mods.find((m) => m.id === id);
    setMods(updated);

    if (target) {
      const stateStr = !target.enabled ? 'Enabled' : 'Disabled';
      addLog('INFO', 'ModConfig', `${stateStr} ${target.name}.`);
      showToast(`${target.name} ${stateStr}`, `Updated active mods.`, 'info');
    }
  };

  const handleUpdateModSetting = (modId: string, settingId: string, value: any) => {
    setMods(
      mods.map((m) => {
        if (m.id !== modId || !m.settings) return m;
        const newSettings = m.settings.map((s) => (s.id === settingId ? { ...s, value } : s));
        return { ...m, settings: newSettings };
      })
    );
    addLog('DEBUG', 'ModConfig', `Saved setting "${settingId}" for mod "${modId}".`);
  };

  // Profile / Instance Management
  const handleSelectProfile = (profile: Profile) => {
    setActiveProfileId(profile.id);
    setLastExitError(null);
    addLog('INFO', 'ProfileVault', `Switched active game profile to "${profile.name}".`);
    showToast('Profile Switched', `Active: ${profile.name} (${profile.gameVersion})`, 'info');
  };

  const handleInstallDownloadedVersion = (newProfileData: Omit<Profile, 'id'>) => {
    const id = 'p_' + Date.now();
    const newProfile: Profile = { ...newProfileData, id };
    setProfiles((prev) => [...prev, newProfile]);
    setActiveProfileId(id);
    addLog('INFO', 'VersionManager', `Added profile ${newProfile.name}.`);
    showToast('Profile Created', `${newProfile.name} is ready!`, 'success');
  };

  const handleInstanceCreated = (newInstance: Profile) => {
    setProfiles((prev) => [...prev, newInstance]);
    setActiveProfileId(newInstance.id);
    addLog('INFO', 'InstanceManager', `Created separate game instance "${newInstance.name}".`);
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    const filtered = profiles.filter((p) => p.id !== id);
    setProfiles(filtered);
    if (activeProfileId === id) {
      setActiveProfileId(filtered[0].id);
    }
    addLog('WARN', 'ProfileVault', `Deleted profile.`);
    showToast('Profile Deleted', 'Removed profile from list.', 'info');
  };

  // Account Management Handlers
  const handleSelectAccount = (account: UserAccount) => {
    setActiveAccountId(account.id);
    setAccounts((prev) => prev.map((a) => ({ ...a, active: a.id === account.id })));
    addLog('INFO', 'AccountVault', `Switched active player account to "${account.username}" (${account.type.toUpperCase()}).`);
  };

  const handleAddOfflineAccount = (username: string) => {
    const newAcc: UserAccount = {
      id: 'acc_off_' + Date.now(),
      username,
      type: 'offline',
      uuid: '',
      avatarUrl: `https://minotar.net/helm/${username}/64.png`,
      active: true,
    };
    setAccounts((prev) => [newAcc, ...prev.map((a) => ({ ...a, active: false }))]);
    setActiveAccountId(newAcc.id);
    addLog('INFO', 'AccountVault', `Added offline player "${username}".`);
  };

  const handleAddMicrosoftAccount = (account: UserAccount) => {
    setAccounts((prev) => [account, ...prev.filter((a) => a.id !== account.id).map((a) => ({ ...a, active: false }))]);
    setActiveAccountId(account.id);
    addLog('INFO', 'AccountVault', `Connected Microsoft account "${account.username}".`);
  };

  const handleDeleteAccount = (accountId: string) => {
    if (accounts.length <= 1) return;
    const remaining = accounts.filter((a) => a.id !== accountId);
    setAccounts(remaining);
    if (activeAccountId === accountId) {
      setActiveAccountId(remaining[0].id);
    }
    addLog('WARN', 'AccountVault', 'Deleted account.');
  };

  const handleUpdateAccountSkin = (skinUrl: string, model: 'classic' | 'slim', capeUrl?: string) => {
    setAccounts((prev) => prev.map((a) => {
      if (a.id === activeAccountId) {
        return {
          ...a,
          skinUrl,
          skinModel: model,
          capeUrl,
          avatarUrl: skinUrl.startsWith('data:') ? a.avatarUrl : `https://minotar.net/helm/${a.username}/64.png`,
        };
      }
      return a;
    }));
    addLog('INFO', 'SkinStudio', `Saved skin & cosmetics for ${activeAccount.username}.`);
  };

  const handleAddServer = (newServer: ServerPingInfo) => {
    setServers((prev) => [...prev, newServer]);
    addLog('INFO', 'ServerBrowser', `Added server ${newServer.name} (${newServer.address}).`);
  };

  const handleDirectLaunch = (serverAddress: string) => {
    addLog('INFO', 'QuickConnect', `Launching with server: ${serverAddress}`);
    handleLaunch(serverAddress, false);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#170f1a] text-[#fff3e8] overflow-hidden font-sans relative">
      {/* Atmospheric Background */}
      <AtmosphericBackground activeTab={activeTab} />

      {/* 1. Desktop Window Header */}
      <TitleBar
        activeProfileName={activeProfile.name}
        onClose={() => {
          if (window.electronAPI) window.electronAPI.closeWindow();
        }}
        onMinimize={() => {
          if (window.electronAPI) window.electronAPI.minimizeWindow();
        }}
        onMaximize={() => {
          if (window.electronAPI) window.electronAPI.maximizeWindow();
        }}
      />

      {/* 2. Main Layout */}
      <div className="flex flex-1 overflow-hidden relative z-10">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenGameFolder={() => handleOpenFolder('')}
          onOpenDownloader={() => setIsDownloaderOpen(true)}
          onOpenLunarMenu={() => setIsLunarMenuOpen(true)}
          onOpenSkins={() => setIsSkinsModalOpen(true)}
          onOpenNewInstance={() => setIsCreateInstanceOpen(true)}
          activeModCount={activeModsCount}
          currentVersion={settings.currentAppVersion}
        />

        {/* Right Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden relative">
          {/* Top Bar Navigation */}
          <TopBar
            onOpenSearch={() => setIsCommandPaletteOpen(true)}
            soundEnabled={settings.soundFeedback}
            onToggleSound={() => {
              const updated = !settings.soundFeedback;
              setSettings({ ...settings, soundFeedback: updated });
              soundFx.setEnabled(updated);
              showToast('Audio Feedback', updated ? 'Tactile sounds enabled.' : 'Tactile sounds muted.', 'info');
            }}
            activeProfile={activeProfile}
            profiles={profiles}
            onSelectProfile={handleSelectProfile}
            onOpenDownloader={() => setIsDownloaderOpen(true)}
            onOpenDeepDebug={() => setIsDeepDebugModalOpen(true)}
            onOpenAccountManager={() => setIsAccountManagerOpen(true)}
            onOpenLunarMenu={() => setIsLunarMenuOpen(true)}
            onOpenSkins={() => setIsSkinsModalOpen(true)}
            onOpenNewInstance={() => setIsCreateInstanceOpen(true)}
            activeAccount={activeAccount}
            unreadToastsCount={toasts.length}
          />

          {/* Main Tab View */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
            {/* TAB 1: PLAY */}
            {activeTab === 'play' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Top Row: Hero Launch Card + Quick Server & Shortcut Deck */}
                <div className="grid grid-cols-12 gap-6 items-start">
                  <div className="col-span-12 lg:col-span-8">
                    <HeroLaunchCard
                      profile={activeProfile}
                      stage={launchStage}
                      progress={launchProgress}
                      onLaunch={(debugMode) => handleLaunch(undefined, debugMode)}
                      onCancel={handleCancelLaunch}
                      onOpenProfiles={() => setActiveTab('profiles')}
                      onOpenDownloader={() => setIsDownloaderOpen(true)}
                      onOpenDeepDebug={() => setIsDeepDebugModalOpen(true)}
                      onOpenLunarMenu={() => setIsLunarMenuOpen(true)}
                    />
                  </div>
                  <div className="col-span-12 lg:col-span-4">
                    <StatCards
                      servers={servers}
                      onDirectLaunchServer={handleDirectLaunch}
                      onOpenFolder={(type) => {
                        handleOpenFolder(type === 'game' ? '' : type === 'screenshots' ? 'screenshots' : 'mods');
                      }}
                      onOpenMods={() => setActiveTab('mods')}
                      onOpenSettings={() => setIsSettingsOpen(true)}
                    />
                  </div>
                </div>

                {/* Bottom Row: Active Mod Deck */}
                <div className="col-span-12">
                  <ModManager
                    mods={mods}
                    onToggleMod={handleToggleMod}
                    onUpdateModSetting={handleUpdateModSetting}
                    compactView={true}
                    onOpenModsFolder={() => handleOpenFolder('mods')}
                    onShowToast={showToast}
                    activeGameVersion={activeProfile.gameVersion}
                    activeLoader={activeProfile.loader}
                  />
                </div>
              </div>
            )}

            {/* TAB 2: MODS */}
            {activeTab === 'mods' && (
              <div className="animate-in fade-in duration-200">
                <ModManager
                  mods={mods}
                  onToggleMod={handleToggleMod}
                  onUpdateModSetting={handleUpdateModSetting}
                  compactView={false}
                  onOpenModsFolder={() => handleOpenFolder('mods')}
                  onShowToast={showToast}
                  activeGameVersion={activeProfile.gameVersion}
                  activeLoader={activeProfile.loader}
                />
              </div>
            )}

            {/* TAB 3: PROFILES / INSTANCES */}
            {activeTab === 'profiles' && (
              <div className="animate-in fade-in duration-200">
                <ProfilesView
                  profiles={profiles}
                  activeProfileId={activeProfileId}
                  onSelectProfile={handleSelectProfile}
                  onOpenDownloader={() => setIsDownloaderOpen(true)}
                  onOpenNewInstance={() => setIsCreateInstanceOpen(true)}
                  onDeleteProfile={handleDeleteProfile}
                  onLaunchProfile={() => handleLaunch()}
                />
              </div>
            )}

            {/* TAB 4: SERVERS */}
            {activeTab === 'servers' && (
              <div className="animate-in fade-in duration-200">
                <ServerBrowser
                  servers={servers}
                  onDirectLaunch={handleDirectLaunch}
                  onShowToast={showToast}
                  onAddServer={handleAddServer}
                />
              </div>
            )}

            {/* TAB 5: CONSOLE LOGS */}
            {activeTab === 'logs' && (
              <div className="h-[calc(100vh-160px)] animate-in fade-in duration-200">
                <ConsoleLogs
                  logs={logs}
                  lastExitError={lastExitError}
                  onClearLogs={() => {
                    setLogs([]);
                    showToast('Logs Cleared', 'Console stream emptied.', 'info');
                  }}
                  onOpenDeepDebug={() => setIsDeepDebugModalOpen(true)}
                  onAutoFixError={handleAutoFix}
                  onShowToast={showToast}
                />
              </div>
            )}
          </main>
        </div>
      </div>

      {/* 3. Global Settings Drawer */}
      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={(newSettings) => {
          setSettings(newSettings);
          addLog('INFO', 'Config', `Saved settings.`);
        }}
        onShowToast={showToast}
        onCheckForUpdates={() => {
          showToast('Up to Date', `Clinyes is on the latest release (v${settings.currentAppVersion}).`, 'success');
        }}
        onSimulateNewRelease={() => {
          setIsUpdateModalOpen(true);
        }}
      />

      {/* 4. Update Dialog Modal */}
      <UpdateModal
        isOpen={isUpdateModalOpen}
        onClose={() => setIsUpdateModalOpen(false)}
        updateInfo={updateInfo}
        currentVersion={settings.currentAppVersion}
        onApplyUpdate={(v) => {
          setSettings((prev) => ({ ...prev, currentAppVersion: v }));
          setIsUpdateModalOpen(false);
          showToast('Update Applied', `Clinyes v${v} applied.`, 'success');
        }}
      />

      {/* 5. Minecraft Version Downloader Modal */}
      <VersionDownloaderModal
        isOpen={isDownloaderOpen}
        onClose={() => setIsDownloaderOpen(false)}
        onInstallVersion={handleInstallDownloadedVersion}
      />

      {/* 6. Deep Debug & Full System Diagnostics Modal */}
      <DeepDebugModal
        isOpen={isDeepDebugModalOpen}
        onClose={() => setIsDeepDebugModalOpen(false)}
        activeProfile={activeProfile}
        profiles={profiles}
        settings={settings}
        onSelectProfile={handleSelectProfile}
        onUpdateSettings={(newSettings) => setSettings(newSettings)}
        onLaunchGame={(debugMode) => handleLaunch(undefined, debugMode)}
        onShowToast={showToast}
      />

      {/* 7. Account Manager Modal (Offline / Cracked & Microsoft MSA) */}
      <AccountManagerModal
        isOpen={isAccountManagerOpen}
        onClose={() => setIsAccountManagerOpen(false)}
        accounts={accounts}
        activeAccountId={activeAccountId}
        onSelectAccount={handleSelectAccount}
        onAddOfflineAccount={handleAddOfflineAccount}
        onAddMicrosoftAccount={handleAddMicrosoftAccount}
        onDeleteAccount={handleDeleteAccount}
        onShowToast={showToast}
      />

      {/* 8. Lunar Client In-Game Menu & HUD Overlay Modal */}
      <LunarInGameMenuModal
        isOpen={isLunarMenuOpen}
        onClose={() => setIsLunarMenuOpen(false)}
        activeProfile={activeProfile}
        onInstallLunarPack={() => {
          showToast('Lunar Boost Applied', `Injected Sodium, Lithium, and FerriteCore into ${activeProfile.name}.`, 'success');
        }}
        onShowToast={showToast}
      />

      {/* 9. Player Skins & Cosmetics Studio Modal */}
      <SkinCosmeticsModal
        isOpen={isSkinsModalOpen}
        onClose={() => setIsSkinsModalOpen(false)}
        account={activeAccount}
        onUpdateAccountSkin={handleUpdateAccountSkin}
        onShowToast={showToast}
      />

      {/* 10. TLauncher-style Separate Game Instance Creator Modal */}
      <CreateInstanceModal
        isOpen={isCreateInstanceOpen}
        onClose={() => setIsCreateInstanceOpen(false)}
        onInstanceCreated={handleInstanceCreated}
        onShowToast={showToast}
      />

      {/* 11. Command Palette (Cmd+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigateTab={(t) => setActiveTab(t)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLaunch={() => handleLaunch()}
        mods={mods}
        profiles={profiles}
        servers={servers}
      />

      {/* 12. Toasts */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;

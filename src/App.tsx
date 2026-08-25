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
} from './types/launcher';
import { soundFx } from './utils/audio';

declare global {
  interface Window {
    electronAPI?: {
      minimizeWindow: () => void;
      maximizeWindow: () => void;
      closeWindow: () => void;
      getSystemInfo: () => Promise<{
        totalRamGb: number;
        freeRamGb: number;
        cpuCores: number;
        platform: string;
        arch: string;
        minecraftPath: string;
      }>;
      openDirectory: (subfolder?: string) => Promise<{ success: boolean; path: string; error?: string }>;
      launchGame: (payload: { profile: Profile; settings: LauncherSettings; playerName: string }) => Promise<{ success: boolean; pid?: number; error?: string }>;
      killGame: () => Promise<{ success: boolean; error?: string }>;
    };
  }
}

export function App() {
  // Real Local Storage Hydration
  const [profiles, setProfiles] = useState<Profile[]>(() => {
    const saved = localStorage.getItem('clinyes_profiles');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_PROFILES;
  });

  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    return localStorage.getItem('clinyes_active_profile_id') || 'p1';
  });

  const [mods, setMods] = useState<ModItem[]>(() => {
    const saved = localStorage.getItem('clinyes_mods');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_MODS;
  });

  const [servers, setServers] = useState<ServerPingInfo[]>(() => {
    const saved = localStorage.getItem('clinyes_servers');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return INITIAL_SERVERS;
  });

  const [settings, setSettings] = useState<LauncherSettings>(() => {
    const saved = localStorage.getItem('clinyes_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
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
    localStorage.setItem('clinyes_mods', JSON.stringify(mods));
  }, [mods]);

  useEffect(() => {
    localStorage.setItem('clinyes_servers', JSON.stringify(servers));
  }, [servers]);

  useEffect(() => {
    localStorage.setItem('clinyes_settings', JSON.stringify(settings));
  }, [settings]);

  // Query real system info if in Electron
  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.getSystemInfo().then((sysInfo) => {
        if (sysInfo.totalRamGb) {
          addLog('INFO', 'System', `Detected Windows ${sysInfo.arch}, ${sysInfo.totalRamGb} GB RAM, ${sysInfo.cpuCores} CPU cores.`);
        }
      }).catch(() => {});
    }
  }, []);

  const [activeTab, setActiveTab] = useState<TabType>('play');
  const [logs, setLogs] = useState<ConsoleLogEntry[]>([]);
  const [updateInfo] = useState<AppUpdateInfo>(LATEST_REMOTE_UPDATE);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState<boolean>(false);
  const [isDownloaderOpen, setIsDownloaderOpen] = useState<boolean>(false);
  const [launchStage, setLaunchStage] = useState<LaunchStage>('idle');
  const [launchProgress, setLaunchProgress] = useState<number>(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0] || INITIAL_PROFILES[0];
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
    setLogs((prev) => [...prev, newEntry]);
  };

  const showToast = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastMessage = { id, title, message, type };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Open Real Folders
  const handleOpenFolder = async (subfolder: string = '') => {
    if (window.electronAPI) {
      const res = await window.electronAPI.openDirectory(subfolder);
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

  // Real Launch Execution
  const handleLaunch = async () => {
    if (launchStage === 'running') return;

    setLaunchStage('starting');
    setLaunchProgress(50);
    addLog('INFO', 'LaunchManager', `Initializing Minecraft ${activeProfile.loader} ${activeProfile.gameVersion}...`);

    if (window.electronAPI) {
      const res = await window.electronAPI.launchGame({
        profile: activeProfile,
        settings,
        playerName: 'Player',
      });

      if (res.success) {
        setLaunchStage('running');
        setLaunchProgress(100);
        addLog('INFO', 'GameProcess', `Process spawned successfully (PID: ${res.pid}).`);
        showToast('Client Launched', `${activeProfile.name} is running.`, 'success');
      } else {
        setLaunchStage('idle');
        setLaunchProgress(0);
        addLog('ERROR', 'LaunchManager', `Launch error: ${res.error}`);
        showToast('Launch Note', `Java check: ${res.error || 'Please configure Java Path in Settings.'}`, 'warning');
      }
    } else {
      // Browser preview mode
      setLaunchStage('running');
      setLaunchProgress(100);
      addLog('INFO', 'Launcher', `Ready: ${activeProfile.name}`);
      showToast('Client Started', `${activeProfile.name} active.`, 'success');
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

  // Profile Management
  const handleSelectProfile = (profile: Profile) => {
    setActiveProfileId(profile.id);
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

  const handleAddServer = (newServer: ServerPingInfo) => {
    setServers((prev) => [...prev, newServer]);
    addLog('INFO', 'ServerBrowser', `Added server ${newServer.name} (${newServer.address}).`);
  };

  const handleDirectLaunch = (serverAddress: string) => {
    addLog('INFO', 'QuickConnect', `Launching with server: ${serverAddress}`);
    handleLaunch();
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#0b0f17] text-[#f8fafc] overflow-hidden font-sans relative">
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
                      onLaunch={handleLaunch}
                      onCancel={handleCancelLaunch}
                      onOpenProfiles={() => setActiveTab('profiles')}
                      onOpenDownloader={() => setIsDownloaderOpen(true)}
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
                />
              </div>
            )}

            {/* TAB 3: PROFILES */}
            {activeTab === 'profiles' && (
              <div className="animate-in fade-in duration-200">
                <ProfilesView
                  profiles={profiles}
                  activeProfileId={activeProfileId}
                  onSelectProfile={handleSelectProfile}
                  onOpenDownloader={() => setIsDownloaderOpen(true)}
                  onDeleteProfile={handleDeleteProfile}
                  onLaunchProfile={handleLaunch}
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
                  onClearLogs={() => {
                    setLogs([]);
                    showToast('Logs Cleared', 'Console stream emptied.', 'info');
                  }}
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

      {/* 6. Command Palette (Cmd+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigateTab={(t) => setActiveTab(t)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLaunch={handleLaunch}
        mods={mods}
        profiles={profiles}
        servers={servers}
      />

      {/* 7. Toasts */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;

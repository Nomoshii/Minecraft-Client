const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  detectJava: () => ipcRenderer.invoke('detect-java'),
  getInstalledVersions: () => ipcRenderer.invoke('get-installed-versions'),
  getInstalledMods: (customGameDir) => ipcRenderer.invoke('get-installed-mods', customGameDir),
  pingServer: (address) => ipcRenderer.invoke('ping-server', address),
  openDirectory: (subfolder, customGameDir) => ipcRenderer.invoke('open-directory', subfolder, customGameDir),
  launchGame: (payload) => ipcRenderer.invoke('launch-game', payload),
  killGame: () => ipcRenderer.invoke('kill-game'),
  runDeepDiagnostic: () => ipcRenderer.invoke('run-deep-diagnostic'),
  runDryRunTest: (versionId) => ipcRenderer.invoke('run-dry-run-test', versionId),
  searchOnlineMods: (payload) => ipcRenderer.invoke('search-online-mods', payload),
  downloadModFile: (payload) => ipcRenderer.invoke('download-mod-file', payload),
  toggleModFile: (payload) => ipcRenderer.invoke('toggle-mod-file', payload),
  deleteModFile: (payload) => ipcRenderer.invoke('delete-mod-file', payload),
  selectSkinFile: () => ipcRenderer.invoke('select-skin-file'),
  saveCustomSkin: (payload) => ipcRenderer.invoke('save-custom-skin', payload),
  createGameInstance: (payload) => ipcRenderer.invoke('create-game-instance', payload),
  startMicrosoftAuth: () => ipcRenderer.invoke('start-microsoft-auth'),
  pollMicrosoftAuth: (deviceCode) => ipcRenderer.invoke('poll-microsoft-auth', deviceCode),
  updateHudPositions: (positions) => ipcRenderer.invoke('update-hud-positions', positions),
  getHudPositions: () => ipcRenderer.invoke('get-hud-positions'),
  openExternalUrl: (url) => ipcRenderer.invoke('open-external-url', url),
  // Real PvP session data from latest.log parsing
  getPvpSessionStats: () => ipcRenderer.invoke('get-pvp-session-stats'),
  startPvpLogWatch: () => ipcRenderer.invoke('start-pvp-log-watch'),
  stopPvpLogWatch: () => ipcRenderer.invoke('stop-pvp-log-watch'),
  // Real mod config writes for PvP assists
  setPvpAssistConfig: (config) => ipcRenderer.invoke('set-pvp-assist-config', config),
  getPvpAssistConfig: () => ipcRenderer.invoke('get-pvp-assist-config'),
  // Real system metrics (Minecraft process RAM/CPU from OS)
  getMinecraftProcessMetrics: () => ipcRenderer.invoke('get-minecraft-process-metrics'),
  onGameLog: (callback) => {
    const listener = (_event, logData) => callback(logData);
    ipcRenderer.on('game-log', listener);
    return () => ipcRenderer.removeListener('game-log', listener);
  },
  onGameExit: (callback) => {
    const listener = (_event, exitData) => callback(exitData);
    ipcRenderer.on('game-exit', listener);
    return () => ipcRenderer.removeListener('game-exit', listener);
  },
  onLaunchProgress: (callback) => {
    const listener = (_event, progressData) => callback(progressData);
    ipcRenderer.on('launch-progress', listener);
    return () => ipcRenderer.removeListener('launch-progress', listener);
  },
  // Push-based: main process sends updated PvP stats whenever log changes
  onPvpStatsUpdate: (callback) => {
    const listener = (_event, stats) => callback(stats);
    ipcRenderer.on('pvp-stats-update', listener);
    return () => ipcRenderer.removeListener('pvp-stats-update', listener);
  },
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  openDirectory: (subfolder) => ipcRenderer.invoke('open-directory', subfolder),
  launchGame: (payload) => ipcRenderer.invoke('launch-game', payload),
  killGame: () => ipcRenderer.invoke('kill-game'),
});

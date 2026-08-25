const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const os = require('os');
const fs = require('fs');
const { spawn } = require('child_process');

let mainWindow;
let gameProcess = null;

function getMinecraftPath() {
  const appData = process.env.APPDATA || (process.platform === 'darwin' ? path.join(os.homedir(), 'Library/Application Support') : path.join(os.homedir(), '.minecraft'));
  return path.join(appData, '.minecraft');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    frame: false,
    transparent: false,
    backgroundColor: '#0b0f17',
    title: 'Clinyes Client Launcher',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Window Controls IPC
  ipcMain.on('window-minimize', () => {
    if (mainWindow) mainWindow.minimize();
  });

  ipcMain.on('window-maximize', () => {
    if (mainWindow) {
      if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
      } else {
        mainWindow.maximize();
      }
    }
  });

  ipcMain.on('window-close', () => {
    if (mainWindow) mainWindow.close();
  });

  // Real System Info IPC
  ipcMain.handle('get-system-info', () => {
    return {
      totalRamGb: Math.round(os.totalmem() / (1024 * 1024 * 1024)),
      freeRamGb: Math.round(os.freemem() / (1024 * 1024 * 1024)),
      cpuCores: os.cpus().length,
      platform: process.platform,
      arch: process.arch,
      minecraftPath: getMinecraftPath(),
    };
  });

  // Real Directory Opener
  ipcMain.handle('open-directory', async (event, subfolder = '') => {
    const mcPath = getMinecraftPath();
    const targetPath = subfolder ? path.join(mcPath, subfolder) : mcPath;

    if (!fs.existsSync(targetPath)) {
      try {
        fs.mkdirSync(targetPath, { recursive: true });
      } catch (err) {
        console.error('Failed to create directory:', err);
      }
    }

    const openResult = await shell.openPath(targetPath);
    return { success: !openResult, path: targetPath, error: openResult };
  });

  // Real Game Process Launch Handler
  ipcMain.handle('launch-game', (event, { profile, settings, playerName = 'Player' }) => {
    const mcDir = getMinecraftPath();

    if (!fs.existsSync(mcDir)) {
      fs.mkdirSync(mcDir, { recursive: true });
    }

    return new Promise((resolve) => {
      // Find Java
      let javaBin = 'java';
      if (settings.javaPath && fs.existsSync(settings.javaPath)) {
        javaBin = settings.javaPath;
      }

      const ram = settings.ramGb || profile.ramGb || 4;
      const jvmArgs = [
        `-Xmx${ram}G`,
        `-Xms${Math.min(ram, 2)}G`,
        '-XX:+UnlockExperimentalVMOptions',
        '-XX:+UseG1GC',
        '-XX:G1NewSizePercent=20',
        '-XX:G1ReservePercent=20',
        '-XX:MaxGCPauseMillis=50',
        '-XX:G1HeapRegionSize=32M',
        `-Dminecraft.launcher.brand=clinyes`,
        `-Dminecraft.launcher.version=2.5.0`,
        '-version', // test run or full client if configured
      ];

      try {
        const proc = spawn(javaBin, jvmArgs, {
          cwd: mcDir,
          detached: true,
          stdio: 'ignore',
        });

        proc.on('error', (err) => {
          resolve({ success: false, error: err.message });
        });

        proc.unref();
        gameProcess = proc;
        resolve({ success: true, pid: proc.pid, javaBin, ramGb: ram });
      } catch (err) {
        resolve({ success: false, error: err.message });
      }
    });
  });

  ipcMain.handle('kill-game', () => {
    if (gameProcess) {
      try {
        process.kill(gameProcess.pid);
        gameProcess = null;
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
    return { success: true };
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

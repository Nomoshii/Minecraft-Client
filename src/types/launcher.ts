export type ModCategory = 'all' | 'performance' | 'visual' | 'combat' | 'qol' | 'utility';
export type ModImpact = 'Low' | 'Medium' | 'High';
export type LoaderType = 'Fabric' | 'Forge' | 'NeoForge' | 'Vanilla' | 'Quilt' | 'OptiFine';
export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
export type LaunchStage = 'idle' | 'verifying' | 'downloading' | 'allocating' | 'starting' | 'running';

export interface ModSettingField {
  id: string;
  name: string;
  type: 'toggle' | 'slider' | 'select';
  value: boolean | number | string;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
}

export interface ModItem {
  id: string;
  name: string;
  description: string;
  category: Exclude<ModCategory, 'all'>;
  version: string;
  author: string;
  enabled: boolean;
  impact: ModImpact;
  verified: boolean;
  settings?: ModSettingField[];
}

export interface Profile {
  id: string;
  name: string;
  gameVersion: string;
  loader: LoaderType;
  loaderVersion: string;
  lastPlayed: string;
  modCount: number;
  ramGb: number;
  customArgs?: string;
  isDefault?: boolean;
  hasSodium?: boolean;
  hasOptiFine?: boolean;
}

export interface MinecraftVersionCatalogItem {
  id: string;
  version: string;
  type: 'release' | 'snapshot' | 'classic';
  releaseDate: string;
  supportedLoaders: LoaderType[];
  popularTag?: string;
  hasBuiltInSodium?: boolean;
  hasBuiltInOptifine?: boolean;
}

export interface ServerPingInfo {
  id: string;
  name: string;
  address: string;
  ping: number;
  players: string;
  iconText: string;
  status: 'online' | 'busy' | 'offline';
}

export interface ConsoleLogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  thread: string;
  message: string;
}

export interface LauncherSettings {
  ramGb: number;
  jvmArgs: string;
  fullscreen: boolean;
  resolution: string;
  discordRpc: boolean;
  autoCloseOnLaunch: boolean;
  soundFeedback: boolean;
  screenshotFolder: string;
  javaPath: string;
  currentAppVersion: string;
  autoCheckUpdates: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface AppUpdateInfo {
  version: string;
  releaseDate: string;
  title: string;
  changelog: string[];
  downloadSize: string;
  downloadUrl: string;
  mandatory?: boolean;
}

export interface ElectronSystemInfo {
  totalRamGb: number;
  freeRamGb: number;
  cpuCores: number;
  platform: string;
  arch: string;
  minecraftPath: string;
}

declare global {
  interface Window {
    electronAPI?: {
      minimizeWindow: () => void;
      maximizeWindow: () => void;
      closeWindow: () => void;
      getSystemInfo: () => Promise<ElectronSystemInfo>;
      openDirectory: (subfolder?: string) => Promise<{ success: boolean; path: string; error?: string }>;
      launchGame: (payload: { profile: Profile; settings: LauncherSettings; playerName: string }) => Promise<{ success: boolean; pid?: number; error?: string }>;
      killGame: () => Promise<{ success: boolean; error?: string }>;
    };
  }
}

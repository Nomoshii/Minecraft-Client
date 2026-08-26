export type LoaderType = 'Vanilla' | 'Fabric' | 'Forge' | 'NeoForge' | 'Quilt' | 'OptiFine' | 'ForgeOptiFine';
export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
export type ModCategory = 'all' | 'pvp' | 'survival' | 'performance' | 'visual' | 'qol' | 'utility';
export type LaunchStage = 'idle' | 'preparing' | 'downloading' | 'verifying' | 'allocating' | 'starting' | 'running';

export interface UserAccount {
  id: string;
  username: string;
  type: 'offline' | 'microsoft';
  uuid: string;
  accessToken?: string;
  avatarUrl?: string;
  skinUrl?: string;
  skinModel?: 'classic' | 'slim';
  capeUrl?: string;
  active: boolean;
}

export interface SkinPreset {
  id: string;
  name: string;
  model: 'classic' | 'slim';
  previewUrl: string;
  textureUrl: string;
  category: 'classic' | 'modern' | 'fantasy' | 'cyber';
}

export interface CapePreset {
  id: string;
  name: string;
  previewUrl: string;
  textureUrl: string;
  year?: string;
}

export interface ModSetting {
  id: string;
  name: string;
  type: 'toggle' | 'slider' | 'select';
  value: boolean | number | string;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
}

export interface ModItem {
  id: string;
  name: string;
  version: string;
  category: ModCategory;
  description: string;
  enabled: boolean;
  author: string;
  impact?: 'none' | 'low' | 'medium' | 'high' | 'None' | 'Low' | 'Medium' | 'High';
  verified?: boolean;
  settings?: ModSetting[];
}

export interface OnlineModItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  author: string;
  iconUrl?: string;
  downloads: number;
  follows: number;
  categories: string[];
  loaders: string[];
  gameVersions: string[];
  downloadUrl?: string;
  fileName?: string;
  fileSize?: number;
  source: 'modrinth' | 'curseforge';
  isInstalled?: boolean;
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
  isolateGameDir?: boolean;
  customGameDir?: string;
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
  description?: string;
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
  deepDebugMode?: boolean;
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

export interface JavaRuntimeInfo {
  path: string;
  version: string;
  majorVersion: number;
  raw: string;
  isJavaw: boolean;
}

export interface InstalledVersionInfo {
  id: string;
  name: string;
  type: string;
  releaseTime: string;
  mainClass: string;
  inheritsFrom?: string;
  javaMajor?: number;
  hasJson: boolean;
  hasJar: boolean;
}

export interface InstalledModInfo {
  fileName: string;
  name: string;
  enabled: boolean;
  path: string;
  sizeBytes?: number;
}

export interface LaunchProgressData {
  stage: LaunchStage;
  progress: number;
  message: string;
}

export interface GameExitData {
  code: number;
  signal?: string;
  success: boolean;
  error?: string;
  errorCategory?: string;
  suggestedFix?: string;
}

export interface DiagnosticCheckItem {
  id: string;
  category: 'system' | 'java' | 'filesystem' | 'versions' | 'libraries' | 'natives' | 'memory' | 'network';
  title: string;
  description: string;
  status: 'pass' | 'warn' | 'fail' | 'info';
  detail?: string;
  fixAction?: string;
  fixPayload?: any;
}

export interface DiagnosticReport {
  timestamp: string;
  overallHealth: 'HEALTHY' | 'OPTIMIZED' | 'WARNINGS' | 'CRITICAL';
  healthScore: number;
  summary: string;
  system: {
    platform: string;
    arch: string;
    totalRamGb: number;
    freeRamGb: number;
    cpuCores: number;
    minecraftPath: string;
  };
  java: {
    detectedRuntimes: JavaRuntimeInfo[];
    hasJava8: boolean;
    hasJava17: boolean;
    hasJava21: boolean;
    hasJava25: boolean;
    preferredJava: string;
  };
  versions: {
    installedCount: number;
    playableCount: number;
    list: {
      id: string;
      mainClass: string;
      requiredJavaMajor: number;
      hasJson: boolean;
      hasJar: boolean;
      librariesCount: number;
      missingLibrariesCount: number;
      isCompatibleWithInstalledJava: boolean;
    }[];
  };
  checks: DiagnosticCheckItem[];
  recommendations: {
    id: string;
    title: string;
    description: string;
    actionType: 'select_profile' | 'set_java' | 'set_ram' | 'open_folder' | 'install_version';
    payload?: any;
  }[];
}

export interface MicrosoftAuthPrompt {
  userCode: string;
  deviceCode: string;
  verificationUri: string;
  expiresIn: number;
}

declare global {
  interface Window {
    electronAPI?: {
      minimizeWindow: () => void;
      maximizeWindow: () => void;
      closeWindow: () => void;
      getSystemInfo: () => Promise<ElectronSystemInfo>;
      detectJava: () => Promise<JavaRuntimeInfo[]>;
      getInstalledVersions: () => Promise<InstalledVersionInfo[]>;
      getInstalledMods: (customGameDir?: string) => Promise<InstalledModInfo[]>;
      pingServer: (address: string) => Promise<{ online: boolean; ping: number; players: string; description?: string; version?: string; error?: string }>;
      openDirectory: (subfolder?: string, customGameDir?: string) => Promise<{ success: boolean; path: string; error?: string }>;
      launchGame: (payload: { profile: Profile; settings: LauncherSettings; playerName: string; account?: UserAccount; serverAddress?: string; debugMode?: boolean }) => Promise<{ success: boolean; pid?: number; javaBin?: string; ramGb?: number; classpathCount?: number; debugMode?: boolean; error?: string }>;
      killGame: () => Promise<{ success: boolean; error?: string }>;
      runDeepDiagnostic: () => Promise<DiagnosticReport>;
      runDryRunTest: (versionId: string) => Promise<{ success: boolean; output: string; error?: string }>;
      searchOnlineMods: (payload: { query: string; loader?: string; gameVersion?: string; page?: number; limit?: number }) => Promise<{ hits: OnlineModItem[]; totalHits: number }>;
      downloadModFile: (payload: { mod: OnlineModItem; targetLoader?: string; targetVersion?: string; targetGameDir?: string }) => Promise<{ success: boolean; fileName?: string; filePath?: string; error?: string }>;
      toggleModFile: (payload: { fileName: string; enabled: boolean; customGameDir?: string }) => Promise<{ success: boolean; newFileName?: string; error?: string }>;
      deleteModFile: (payload: { fileName: string; customGameDir?: string }) => Promise<{ success: boolean; error?: string }>;
      selectSkinFile: () => Promise<{ success: boolean; dataUrl?: string; filePath?: string; error?: string }>;
      saveCustomSkin: (payload: { username: string; dataUrl: string; model?: 'classic' | 'slim' }) => Promise<{ success: boolean; skinPath?: string; error?: string }>;
      createGameInstance: (payload: { name: string; version: string; loader: LoaderType; isolateDir: boolean }) => Promise<{ success: boolean; profile?: Profile; error?: string }>;
      startMicrosoftAuth: () => Promise<{ success: boolean; account?: UserAccount; error?: string }>;
      pollMicrosoftAuth: (deviceCode: string) => Promise<{ success: boolean; account?: UserAccount; error?: string }>;
      updateHudPositions: (positions: HudLayoutConfig) => Promise<{ success: boolean; error?: string }>;
      getHudPositions: () => Promise<{ success: boolean; positions?: HudLayoutConfig; error?: string }>;
      openExternalUrl: (url: string) => Promise<void>;
      onGameLog: (callback: (log: ConsoleLogEntry) => void) => () => void;
      onGameExit: (callback: (exit: GameExitData) => void) => () => void;
      onLaunchProgress: (callback: (progress: LaunchProgressData) => void) => () => void;
      // Real PvP data
      getPvpSessionStats: () => Promise<{ success: boolean; stats?: PvpSessionStats }>;
      startPvpLogWatch: () => Promise<{ success: boolean; already?: boolean; error?: string }>;
      stopPvpLogWatch: () => Promise<{ success: boolean; error?: string }>;
      setPvpAssistConfig: (config: Record<string, unknown>) => Promise<{ success: boolean; error?: string }>;
      getPvpAssistConfig: () => Promise<{ success: boolean; config?: Record<string, unknown> | null }>;
      getMinecraftProcessMetrics: () => Promise<{ success: boolean; running: boolean; ramMB?: number; cpuPercent?: number; pid?: number | null; error?: string }>;
      onPvpStatsUpdate: (callback: (stats: PvpSessionStats) => void) => () => void;
    };
  }
}

export interface HudLayoutConfig {
  fps?: { x: number; y: number };
  cords?: { x: number; y: number };
  armor?: { x: number; y: number };
  keystrokes?: { x: number; y: number };
  potion?: { x: number; y: number };
  cps?: { x: number; y: number };
  crosshair?: { x: number; y: number };
  minimap?: { x: number; y: number };
  scale?: number;
  equipmentOrientation?: 'Vertical' | 'Horizontal';
}

export interface PvpSessionStats {
  kills: number;
  deaths: number;
  kd: string;
  sessionSec: number;
  lastFps: number | null;
  connected: boolean;
  lastServer: string | null;
  logLines: number;
  lastUpdated: number;
}

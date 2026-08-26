import { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Zap, 
  Sliders, 
  Eye, 
  Move, 
  Crosshair, 
  Activity, 
  Compass, 
  Shield, 
  Flame, 
  Check, 
  Palette, 
  Swords, 
  Sun, 
  ShieldAlert, 
  Package, 
  Feather, 
  RotateCcw,
  Settings,
  Grid,
  Target,
  TrendingUp,
  AlertTriangle,
  MousePointer2,
  ChevronRight,
  Heart,
  Clock,
  Gauge,
  Layers,
  Wind,
  Box,
  Gem,
  Utensils,
  Bell,
  User,
  Skull,
  Timer,
  Volume2,
  Cloud,
  Moon,
  Search,
} from 'lucide-react';
import type { Profile, PvpSessionStats } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface LunarInGameMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: Profile;
  onInstallLunarPack?: () => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

interface LunarModConfig {
  id: string;
  name: string;
  category: 'pvp' | 'survival' | 'environment' | 'performance' | 'hud' | 'mechanics';
  enabled: boolean;
  description: string;
  badge?: string;
  icon: any;
  settings?: {
    scale?: number;
    color?: string;
    showBackground?: boolean;
    chroma?: boolean;
    opacity?: number;
    showDurabilityPercent?: boolean;
    showArmorIcons?: boolean;
    showDamageValues?: boolean;
    horizontal?: boolean;
    showWasd?: boolean;
    showClicks?: boolean;
    showCpsNumbers?: boolean;
    showSpacebar?: boolean;
    crosshairStyle?: 'cross' | 'dot' | 'circle' | 'tshape';
    crosshairGap?: number;
    crosshairSize?: number;
    crosshairThickness?: number;
    lowFireHeight?: number;
    hurtcamShake?: number;
    gammaLevel?: number;
    weatherLock?: 'clear' | 'rain' | 'thunder' | 'off';
    dynamicLightsSpeed?: 'realtime' | 'fast' | 'normal';
    shulkerCompact?: boolean;
  };
}

interface PvpAssistConfig {
  // Tracking & Display
  comboTracker: boolean;
  reachDisplay: boolean;
  armorAlertThreshold: number; // %
  armorAlertEnabled: boolean;
  armorBrokenAlert: boolean;
  healthAlertEnabled: boolean;
  healthAlertThreshold: number; // %
  enemyHealthAlert: boolean;
  hungerAlertEnabled: boolean;
  hungerAlertThreshold: number; // %
  hungerAutoEatReminder: boolean;
  allPlayersHealthTags: boolean; // Show HP & Armor % tags on all players
  potionAlertEnabled: boolean;
  hpBarEnhanced: boolean;
  enemyHpDisplay: boolean;
  hitboxEnabled: boolean;
  hitboxExpand: number; // 0-100 pixels visual expand
  hitboxColor: string; // '#00e5ff', '#ff7a3d', '#6bdb84', '#ff3d7a', '#ffd166', '#a855f7'
  hitboxThickness: number; // 1-4 px
  hitboxShowEyeVector: boolean;
  hitboxPlayersOnly: boolean;
  // Player Tracers (Snaplines / Lines to All Players)
  tracersEnabled: boolean;
  tracerOrigin: 'crosshair' | 'bottom' | 'top';
  tracerColor: string;
  tracerThickness: number;
  tracerMaxDistance: number;
  tracerPlayersOnly: boolean;
  tracerShowDistance: boolean;
  // Ore & Resource Highlighter
  oreHighlightEnabled: boolean;
  oreDiamond: boolean;
  oreIron: boolean;
  oreGold: boolean;
  oreNetherite: boolean;
  oreEmerald: boolean;
  oreLapis: boolean;
  oreRedstone: boolean;
  oreCoal: boolean;
  oreGlowDistance: number; // 8, 16, 32, 64
  oreOutlineThickness: number; // 1-3 px
  // Auto Totem & Turtle Master / Offhand Assist
  autoTotemEnabled: boolean;
  autoTotemThreshold: number; // % HP to equip totem
  autoTotemMode: 'totem' | 'turtle_pot' | 'gapple' | 'shield';
  autoTurtleMasterEnabled: boolean;
  autoTotemInventorySearch: boolean;
  autoTotemDelayMs: number; // 0-200ms
  // Trajectory, Crystal & Visual Enhancements
  projectileTrajectory: boolean;
  crystalAnchorAssist: boolean;
  fullbrightEnabled: boolean;
  noHurtCam: boolean;
  noHurtCamPercent: number; // 0-100%
  cleanVisuals: boolean;
  fireOverlayHeight: number; // 10-100%
  playerRadarEnabled: boolean;
  fastPlaceEnabled: boolean;
  // Combat Helpers
  sprintResetHelper: boolean;
  sprintResetDelay: number; // ms 50–300
  attackCooldownBar: boolean;
  attackCooldownStyle: 'bar' | 'pie' | 'text';
  aimSmoothingEnabled: boolean;
  aimSmoothingFactor: number; // 1–10
  // Blocking & Shield
  shieldBreakAlert: boolean;
  axeInterruptAlert: boolean;
  // Angle & Crit
  criticalAngleHint: boolean;
  critAngleThreshold: number; // 1–15 degrees
  // Anti-Knockback Prediction
  kbPredictionEnabled: boolean;
  kbPredictionStrength: number; // 0–100
  // Auto-Sprint
  autoSprintEnabled: boolean;
  // Strafing
  strafeHelperEnabled: boolean;
  strafeAngle: number; // 25–65 degrees
  // Combo Window
  comboWindowMs: number; // 200–1000
  comboMaxDisplay: number;
  // W-Tap Helper
  wTapEnabled: boolean;
  wTapInterval: number; // 50–250 ms
  // Target HUD
  targetHudEnabled: boolean;
  targetHudStyle: 'modern' | 'compact' | 'classic';
  // Critical Jump Apex & Particles
  critTimingHelper: boolean;
  critSoundFeedback: boolean;
  // Hit Distance / Reach Counter
  reachDisplayDetailed: boolean;
  // Pearl & Consumable Timers
  enderPearlCooldownTimer: boolean;
  gappleCooldownTimer: boolean;
  // Healing & Item Counter
  healingCounterHud: boolean;
  // Shield Stun Duration Timer
  shieldStunTimer: boolean;
  // Custom Hit Color Flash
  customHitColorEnabled: boolean;
  customHitColor: string;
  // Player RGB Overlay & Chroma Glow
  playerRgbHighlightEnabled: boolean;
  playerRgbMode: 'rainbow_chroma' | 'pulse_glow' | 'health_dynamic' | 'custom_color';
  playerRgbSpeed: number; // 1-10
  playerRgbAlpha: number; // 10-100%
  playerRgbThroughWalls: boolean;
  playerRgbHitboxSync: boolean;
  // Entity RGB Box & Target Filter Customizer
  entityRgbBoxEnabled: boolean;
  entityRgbRainbow: boolean;
  entityRgbSpeed: number; // 1–10
  entityRgbThickness: number; // 1–4 px
  entityFilterPlayers: boolean;
  entityFilterHostile: boolean;
  entityFilterAnimals: boolean;
  entityFilterCrystals: boolean;
  entityFilterItems: boolean;
  entityFilterProjectiles: boolean;
  entityFilterVehicles: boolean;
  // Lunar Custom Sky & Atmosphere
  customSkyEnabled: boolean;
  customSkyTexture: 'galactic_nebula' | 'purple_aurora' | 'sunset_aesthetic' | 'realistic_stars' | 'cherry_blossom' | 'cyberpunk_grid';
  timeChangerLock: 'default' | 'day' | 'sunset' | 'night' | 'midnight';
  customTimeValue: number; // 0–24000 ticks
  starCountMultiplier: number; // 0–5x
  antiFogEnabled: boolean;
  fogDensity: number; // 0–100%
  customSunMoonScale: number; // 50–200%
  motionBlur: number; // 0–100%
  itemPhysics3D: boolean;
  enchantmentGlintColor: string; // '#a855f7', '#00f0ff', '#ff007f', '#ffd700', '#6bdb84'
  // Aim Assist & Target Lock on Hero / Player
  aimAssistEnabled: boolean;
  aimAssistFov: number; // 10–120 degrees
  aimAssistSpeed: number; // 1–10
  aimLockOnHero: boolean; // Priority lock on enemy players / heroes
  autoComboPacer: boolean;
  autoTotemSwapSpeedMs: number; // 0–150ms
}

export const LunarInGameMenuModal = ({
  isOpen,
  onClose,
  activeProfile,
  onInstallLunarPack,
  onShowToast,
}: LunarInGameMenuModalProps) => {
  const [topTab, setTopTab] = useState<'quick_menu' | 'pvp_assist' | 'sky_visuals' | 'mods' | 'hud_editor' | 'settings' | 'presets'>('quick_menu');
  const [activeCategory, setActiveCategory] = useState<'all' | 'pvp' | 'survival' | 'environment' | 'performance' | 'hud'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cheatCategory, setCheatCategory] = useState<'all' | 'combat' | 'visuals' | 'movement' | 'world' | 'alerts'>('all');
  const [cheatSearch, setCheatSearch] = useState('');
  const [selectedModForEdit, setSelectedModForEdit] = useState<LunarModConfig | null>(null);

  // Lunar Style Color Themes
  const [hudTheme, setHudTheme] = useState<'sunset' | 'lunar_white' | 'neon_lime' | 'chroma'>('sunset');

  // Real-time draggable canvas ref and state
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggedElement, setDraggedElement] = useState<string | null>(null);

  // Interactive HUD Positions
  const [hudPositions, setHudPositions] = useState<{
    fps: { x: number; y: number };
    cords: { x: number; y: number };
    armor: { x: number; y: number };
    keystrokes: { x: number; y: number };
    potion: { x: number; y: number };
    cps: { x: number; y: number };
    crosshair: { x: number; y: number };
  }>({
    fps: { x: 12, y: 12 },
    cords: { x: 80, y: 12 },
    armor: { x: 12, y: 65 },
    keystrokes: { x: 80, y: 65 },
    potion: { x: 12, y: 35 },
    cps: { x: 80, y: 45 },
    crosshair: { x: 50, y: 50 },
  });

  // Load saved HUD layout from Minecraft config on mount
  useEffect(() => {
    if (window.electronAPI?.getHudPositions) {
      window.electronAPI.getHudPositions().then((res) => {
        if (res.success && res.positions) {
          setHudPositions(prev => ({
            ...prev,
            ...(res.positions?.fps ? { fps: res.positions.fps } : {}),
            ...(res.positions?.cords ? { cords: res.positions.cords } : {}),
            ...(res.positions?.armor ? { armor: res.positions.armor } : {}),
            ...(res.positions?.keystrokes ? { keystrokes: res.positions.keystrokes } : {}),
            ...(res.positions?.potion ? { potion: res.positions.potion } : {}),
            ...(res.positions?.cps ? { cps: res.positions.cps } : {}),
            ...(res.positions?.crosshair ? { crosshair: res.positions.crosshair } : {}),
          }));
        }
      });
    }
  }, []);

  // --- PvP Assist State ---
  const [pvpAssist, setPvpAssist] = useState<PvpAssistConfig>({
    comboTracker: true,
    reachDisplay: true,
    armorAlertThreshold: 20,
    armorAlertEnabled: true,
    armorBrokenAlert: true,
    healthAlertEnabled: true,
    healthAlertThreshold: 30,
    enemyHealthAlert: true,
    hungerAlertEnabled: true,
    hungerAlertThreshold: 30,
    hungerAutoEatReminder: true,
    allPlayersHealthTags: true,
    potionAlertEnabled: true,
    hpBarEnhanced: true,
    enemyHpDisplay: true,
    hitboxEnabled: false,
    hitboxExpand: 0,
    hitboxColor: '#00e5ff',
    hitboxThickness: 2,
    hitboxShowEyeVector: true,
    hitboxPlayersOnly: true,
    tracersEnabled: true,
    tracerOrigin: 'crosshair',
    tracerColor: '#ff3d7a',
    tracerThickness: 2,
    tracerMaxDistance: 64,
    tracerPlayersOnly: true,
    tracerShowDistance: true,
    oreHighlightEnabled: true,
    oreDiamond: true,
    oreIron: true,
    oreGold: true,
    oreNetherite: true,
    oreEmerald: true,
    oreLapis: true,
    oreRedstone: true,
    oreCoal: false,
    oreGlowDistance: 32,
    oreOutlineThickness: 2,
    autoTotemEnabled: true,
    autoTotemThreshold: 40,
    autoTotemMode: 'totem',
    autoTurtleMasterEnabled: true,
    autoTotemInventorySearch: true,
    autoTotemDelayMs: 0,
    projectileTrajectory: true,
    crystalAnchorAssist: true,
    fullbrightEnabled: true,
    noHurtCam: true,
    noHurtCamPercent: 100,
    cleanVisuals: true,
    fireOverlayHeight: 30,
    playerRadarEnabled: true,
    fastPlaceEnabled: true,
    sprintResetHelper: true,
    sprintResetDelay: 80,
    attackCooldownBar: true,
    attackCooldownStyle: 'bar',
    aimSmoothingEnabled: false,
    aimSmoothingFactor: 3,
    shieldBreakAlert: true,
    axeInterruptAlert: true,
    criticalAngleHint: true,
    critAngleThreshold: 5,
    kbPredictionEnabled: false,
    kbPredictionStrength: 40,
    autoSprintEnabled: true,
    strafeHelperEnabled: false,
    strafeAngle: 45,
    comboWindowMs: 500,
    comboMaxDisplay: 20,
    wTapEnabled: false,
    wTapInterval: 100,
    targetHudEnabled: true,
    targetHudStyle: 'modern',
    critTimingHelper: true,
    critSoundFeedback: true,
    reachDisplayDetailed: true,
    enderPearlCooldownTimer: true,
    gappleCooldownTimer: true,
    healingCounterHud: true,
    shieldStunTimer: true,
    customHitColorEnabled: false,
    customHitColor: '#ff3d7a',
    playerRgbHighlightEnabled: true,
    playerRgbMode: 'rainbow_chroma',
    playerRgbSpeed: 5,
    playerRgbAlpha: 75,
    playerRgbThroughWalls: true,
    playerRgbHitboxSync: true,
    entityRgbBoxEnabled: true,
    entityRgbRainbow: true,
    entityRgbSpeed: 5,
    entityRgbThickness: 2,
    entityFilterPlayers: true,
    entityFilterHostile: true,
    entityFilterAnimals: false,
    entityFilterCrystals: true,
    entityFilterItems: true,
    entityFilterProjectiles: true,
    entityFilterVehicles: false,
    customSkyEnabled: true,
    customSkyTexture: 'galactic_nebula',
    timeChangerLock: 'sunset',
    customTimeValue: 12500,
    starCountMultiplier: 3,
    antiFogEnabled: true,
    fogDensity: 10,
    customSunMoonScale: 120,
    motionBlur: 40,
    itemPhysics3D: true,
    enchantmentGlintColor: '#a855f7',
    aimAssistEnabled: true,
    aimAssistFov: 45,
    aimAssistSpeed: 6,
    aimLockOnHero: true,
    autoComboPacer: true,
    autoTotemSwapSpeedMs: 25,
  });

  // REAL PvP session stats from latest.log — no fake data
  const [pvpStats, setPvpStats] = useState<PvpSessionStats | null>(null);
  const [mcMetrics, setMcMetrics] = useState<{
    ramMB: number;
    cpuPercent: number;
    running: boolean;
  } | null>(null);

  // Start real log watcher when PvP Assist tab opens; clean up on close
  useEffect(() => {
    if (topTab !== 'pvp_assist') {
      window.electronAPI?.stopPvpLogWatch?.();
      return;
    }
    // Start watching the Minecraft log file
    window.electronAPI?.startPvpLogWatch?.();
    // Get initial snapshot
    window.electronAPI?.getPvpSessionStats?.().then(res => {
      if (res?.success && res.stats) setPvpStats(res.stats);
    });
    // Subscribe to push updates from main process (fs.watch on latest.log)
    const unsub = window.electronAPI?.onPvpStatsUpdate?.((stats: any) => {
      setPvpStats(stats);
    });
    // Real process metrics every 5 seconds
    const metricsInterval = setInterval(() => {
      window.electronAPI?.getMinecraftProcessMetrics?.().then((res: any) => {
        if (res?.success) setMcMetrics({ ramMB: res.ramMB, cpuPercent: res.cpuPercent, running: res.running });
        else setMcMetrics(prev => prev ? { ...prev, running: false } : null);
      });
    }, 5000);
    window.electronAPI?.getMinecraftProcessMetrics?.().then((res: any) => {
      if (res?.success) setMcMetrics({ ramMB: res.ramMB, cpuPercent: res.cpuPercent, running: res.running });
    });

    return () => {
      unsub?.();
      clearInterval(metricsInterval);
      window.electronAPI?.stopPvpLogWatch?.();
    };
  }, [topTab]);

  // Load saved PvP assist config from disk on open
  useEffect(() => {
    if (!isOpen) return;
    window.electronAPI?.getPvpAssistConfig?.().then((res: any) => {
      if (res?.success && res.config) {
        setPvpAssist(prev => ({ ...prev, ...res.config }));
      }
    });
  }, [isOpen]);

  const setPvp = <K extends keyof PvpAssistConfig>(key: K, value: PvpAssistConfig[K]) => {
    const next = { ...pvpAssist, [key]: value };
    setPvpAssist(next);
    soundFx.playClick();
    // Persist to .minecraft/config/clinyes_pvp_assist.json immediately
    window.electronAPI?.setPvpAssistConfig?.(next);
  };

  // Handle Dragging
  const handleMouseDown = (elementKey: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggedElement(elementKey);
    soundFx.playClick();
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!draggedElement || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(5, Math.min(95, Math.round(((e.clientY - rect.top) / rect.height) * 100)));

    const nextPositions = { ...hudPositions, [draggedElement]: { x, y } };
    setHudPositions(nextPositions);

    // Live write to .minecraft/config/simplehudenhanced.toml in real-time
    if (window.electronAPI?.updateHudPositions) {
      window.electronAPI.updateHudPositions(nextPositions);
    }
  };

  const handleCanvasMouseUp = () => {
    if (draggedElement) {
      setDraggedElement(null);
      soundFx.playSuccess();
      if (window.electronAPI?.updateHudPositions) {
        window.electronAPI.updateHudPositions(hudPositions);
      }
    }
  };

  const syncHudPositions = (newPositions: typeof hudPositions) => {
    setHudPositions(newPositions);
    if (window.electronAPI?.updateHudPositions) {
      window.electronAPI.updateHudPositions(newPositions);
    }
  };

  // Built-in Lunar Client Mods Matrix
  const [lunarMods, setLunarMods] = useState<LunarModConfig[]>([
    {
      id: 'projectile_trajectory_mod',
      name: 'Projectile & Pearl Trajectory Arc',
      category: 'pvp',
      enabled: true,
      description: 'Predicts exact landing spot and flight trajectory for Ender Pearls, Bow arrows, Splash potions, and Rods.',
      badge: 'PVP',
      icon: Crosshair,
      settings: { 
        scale: 100, 
        color: '#00e5ff', 
        showBackground: true, 
        opacity: 90,
      },
    },
    {
      id: 'crystal_anchor_mod',
      name: 'Crystal & Respawn Anchor Helper (CPvP)',
      category: 'pvp',
      enabled: true,
      description: 'Calculates explosion damage to self/enemy, auto-places obsidian/anchors, and highlights crystal placement spots.',
      badge: 'PVP',
      icon: Flame,
      settings: { 
        scale: 100, 
        color: '#a855f7', 
        showBackground: true, 
        opacity: 85,
      },
    },
    {
      id: 'fullbright_mod',
      name: 'Fullbright & Night Vision (Gamma 1000%)',
      category: 'survival',
      enabled: true,
      description: 'Instantly illuminates all caves, mineshafts, and dark dimensions with crisp, clear ambient lighting.',
      badge: 'VISUAL',
      icon: Sun,
      settings: { 
        scale: 100, 
        color: '#ffd166', 
        showBackground: true, 
        opacity: 90,
      },
    },
    {
      id: 'no_hurt_cam_mod',
      name: 'No Hurt Cam & Clean Combat Vision',
      category: 'pvp',
      enabled: true,
      description: 'Removes or reduces the violent screen shake when taking damage for ultra-smooth combat tracking.',
      badge: 'PVP',
      icon: Eye,
      settings: { 
        scale: 100, 
        color: '#6bdb84', 
        showBackground: true, 
        opacity: 80,
      },
    },
    {
      id: 'auto_totem_mod',
      name: 'Auto Totem & Turtle Master (Offhand Assist)',
      category: 'pvp',
      enabled: true,
      description: 'Automatically equips a Totem of Undying or Turtle Master potion to offhand when health drops or totem is popped.',
      badge: 'PVP',
      icon: ShieldAlert,
      settings: { 
        scale: 100, 
        color: '#ffd166', 
        showBackground: true, 
        opacity: 85,
      },
    },
    {
      id: 'tracers_mod',
      name: 'Player Tracers & Snaplines (Line to All Players)',
      category: 'pvp',
      enabled: true,
      description: 'Draws direct line tracers from your crosshair / screen bottom to every player in render distance.',
      badge: 'PVP',
      icon: Target,
      settings: { 
        scale: 100, 
        color: '#ff3d7a', 
        showBackground: true, 
        opacity: 80,
      },
    },
    {
      id: 'hitbox_boxes',
      name: 'Player Hitboxes & Bounding Boxes (ESP Box)',
      category: 'pvp',
      enabled: true,
      description: 'Renders full 3D bounding boxes, eye look direction vector, and colored outlines around all nearby players (F3 + B in-game).',
      badge: 'PVP',
      icon: Box,
      settings: { 
        scale: 100, 
        color: '#00e5ff', 
        showBackground: true, 
        opacity: 80,
      },
    },
    {
      id: 'ore_highlighter',
      name: 'Ore Highlighter & Glowing Outlines (Diamond / Iron / Debris)',
      category: 'survival',
      enabled: true,
      description: 'Renders glowing, high-contrast colored outlines on Diamond, Iron, Netherite, Gold, and Emerald ore blocks.',
      badge: 'VISUAL',
      icon: Gem,
      settings: { 
        scale: 100, 
        color: '#00f0ff', 
        showBackground: true, 
        opacity: 85,
      },
    },
    {
      id: 'armor_hud',
      name: 'Armor & Durability % HUD',
      category: 'pvp',
      enabled: true,
      description: 'Displays Helmet, Chestplate, Leggings, Boots condition %, Sword health, and Offhand shield durability.',
      badge: 'PVP',
      icon: Shield,
      settings: { 
        scale: 100, 
        color: '#6bdb84', 
        showBackground: true, 
        opacity: 80, 
        showDurabilityPercent: true, 
        showArmorIcons: true, 
        showDamageValues: false, 
        horizontal: false 
      },
    },
    {
      id: 'sword_combat_hud',
      name: '1.7 Sword Block-Hit & Attack Cooldown',
      category: 'pvp',
      enabled: true,
      description: 'Classic 1.7 block-hitting animation, attack cooldown indicator, and responsive weapon feedback.',
      badge: 'PVP',
      icon: Swords,
    },
    {
      id: 'cps_hud',
      name: 'CPS Counter (LMB / RMB)',
      category: 'pvp',
      enabled: true,
      description: 'Tracks Left and Right mouse clicks per second with tactile click feedback and customizable color.',
      badge: 'PVP',
      icon: Zap,
      settings: { scale: 100, color: '#ff7a3d', showBackground: true, opacity: 75, showClicks: true, showCpsNumbers: true },
    },
    {
      id: 'keystrokes_hud',
      name: 'Keystrokes HUD',
      category: 'pvp',
      enabled: true,
      description: 'Clean WASD, Spacebar, LMB, and RMB keyboard overlay with active keystroke lighting.',
      badge: 'PVP',
      icon: Move,
      settings: { scale: 100, color: '#fff3e8', showBackground: true, opacity: 70, showWasd: true, showClicks: true, showSpacebar: true },
    },
    {
      id: 'low_fire',
      name: 'Low Fire Overlay',
      category: 'pvp',
      enabled: true,
      description: 'Lowers burning flame screen overlay height by 65% for unobstructed visibility during fire PvP.',
      badge: 'PVP',
      icon: Flame,
      settings: { lowFireHeight: 35 },
    },
    {
      id: 'no_hurtcam',
      name: 'Hurt Cam Shake Modifier',
      category: 'pvp',
      enabled: true,
      description: 'Removes or dampens camera tilt and nausea shake when receiving damage for steady crosshair aiming.',
      badge: 'PVP',
      icon: ShieldAlert,
      settings: { hurtcamShake: 0 },
    },
    {
      id: 'hit_color',
      name: 'Custom Hit Color',
      category: 'pvp',
      enabled: false,
      description: 'Changes player damage flash color (Red, Neon Violet, Emerald, or Sunset Gold) when landing hits.',
      badge: 'PVP',
      icon: Palette,
      settings: { color: '#ff3d7a' },
    },
    {
      id: 'crosshair_customizer',
      name: 'Crosshair Customizer',
      category: 'pvp',
      enabled: true,
      description: 'Custom crosshair shapes (Cross, Dot, Circle, T-Shape) with dynamic spread & rainbow colors.',
      badge: 'PVP',
      icon: Crosshair,
      settings: { scale: 100, color: '#ff7a3d', showBackground: false, crosshairStyle: 'cross', crosshairGap: 3, crosshairSize: 6, crosshairThickness: 2 },
    },
    {
      id: 'potion_hud',
      name: 'Potion Effects HUD',
      category: 'pvp',
      enabled: true,
      description: 'Shows active potion buffs (Strength, Speed, Regen) with precise countdown duration timers.',
      badge: 'PVP',
      icon: Sparkles,
      settings: { scale: 90, color: '#6c8bff', showBackground: true, opacity: 80 },
    },
    {
      id: 'weather_changer',
      name: 'Dynamic Weather & Clear Skies',
      category: 'environment',
      enabled: true,
      description: 'Freeze clear weather, disable distracting rain/thunder particles, and keep skies clean.',
      badge: 'ENV',
      icon: Sun,
      settings: { weatherLock: 'clear' },
    },
    {
      id: 'fullbright_gamma',
      name: 'Fullbright / Gamma 1000%',
      category: 'environment',
      enabled: true,
      description: 'Provides clean, uniform lighting in dark caves, the Nether, and underwater without torches (Key B).',
      badge: 'LIGHT',
      icon: Eye,
      settings: { gammaLevel: 1000 },
    },
    {
      id: 'dynamic_lights',
      name: 'Dynamic Lights (OptiFine Style)',
      category: 'environment',
      enabled: true,
      description: 'Torches, lanterns, and spectral arrows emit real-time dynamic light when held in hand or dropped.',
      badge: 'LIGHT',
      icon: Zap,
      settings: { dynamicLightsSpeed: 'realtime' },
    },
    {
      id: 'shulker_preview',
      name: 'Shulker Box Tooltip Preview',
      category: 'survival',
      enabled: true,
      description: 'Hover over shulker boxes, backpacks, and ender chests in inventory to inspect items without placing.',
      badge: 'SURVIVAL',
      icon: Package,
      settings: { shulkerCompact: true },
    },
    {
      id: 'appleskin_hud',
      name: 'AppleSkin Food Saturation HUD',
      category: 'survival',
      enabled: true,
      description: 'Visualizes food hunger recovery, saturation levels, and exhaustion before consuming items.',
      badge: 'SURVIVAL',
      icon: Feather,
    },
    {
      id: 'minimap_waypoints',
      name: 'Minimap & Death Waypoints',
      category: 'survival',
      enabled: true,
      description: 'Corner radar showing surrounding terrain, mob icons, caves, and automatic death waypoint markers.',
      badge: 'SURVIVAL',
      icon: Compass,
      settings: { scale: 95, opacity: 85 },
    },
    {
      id: 'freelook_360',
      name: 'Perspective 360° Freelook',
      category: 'survival',
      enabled: true,
      description: 'Look 360° around your character in third person while running without shifting look direction.',
      badge: 'SURVIVAL',
      icon: Eye,
    },
    {
      id: 'togglesprint',
      name: 'ToggleSprint & ToggleSneak',
      category: 'survival',
      enabled: true,
      description: 'Maintains permanent sprinting and sneaking with on-screen status text and zero finger strain.',
      badge: 'MECHANICS',
      icon: Move,
    },
    {
      id: 'fps_hud',
      name: 'FPS Display',
      category: 'hud',
      enabled: true,
      description: 'Displays current render frames per second with minimum/maximum frame metrics and custom background.',
      badge: 'HUD',
      icon: Activity,
      settings: { scale: 100, color: '#ffb648', showBackground: true, opacity: 80 },
    },
    {
      id: 'direction_hud',
      name: 'Direction & Compass Bar',
      category: 'hud',
      enabled: true,
      description: 'Top-screen dynamic compass heading (N, E, S, W, NW, SE) with degrees and XYZ coordinates.',
      badge: 'HUD',
      icon: Compass,
      settings: { scale: 100, color: '#ffb648', showBackground: true, opacity: 80 },
    },
  ]);

  if (!isOpen) return null;

  const handleToggleLunarMod = (id: string) => {
    setLunarMods(prev => prev.map(m => {
      if (m.id === id) {
        const nextState = !m.enabled;
        soundFx.playToggle(nextState);
        onShowToast(m.name, nextState ? 'Enabled in Lunar HUD' : 'Disabled', 'info');
        return { ...m, enabled: nextState };
      }
      return m;
    }));
  };

  const handleApplyPreset = (preset: 'pvp' | 'survival' | 'hypixel' | 'potato') => {
    soundFx.playClick();
    if (preset === 'pvp') {
      setLunarMods(prev => prev.map(m => {
        if (m.category === 'pvp' || m.id === 'weather_changer' || m.id === 'fullbright_gamma' || m.category === 'performance') {
          return { ...m, enabled: true };
        }
        return m;
      }));
      onShowToast('Competitive PvP Preset Activated', 'Armor %, Sword Block-Hit, Keystrokes, Fullbright & No Hurt Cam Enabled!', 'success');
    } else if (preset === 'survival') {
      setLunarMods(prev => prev.map(m => {
        if (m.category === 'survival' || m.id === 'dynamic_lights' || m.id === 'fps_hud' || m.category === 'performance') {
          return { ...m, enabled: true };
        }
        return m;
      }));
      onShowToast('Normal & Survival Preset Activated', 'Shulker Preview, Dynamic Lights, AppleSkin & Minimap Enabled!', 'success');
    } else if (preset === 'hypixel') {
      setLunarMods(prev => prev.map(m => {
        if (m.id === 'fps_hud' || m.id === 'cps_hud' || m.id === 'keystrokes_hud' || m.id === 'armor_hud' || m.id === 'low_fire' || m.id === 'potion_hud' || m.category === 'performance') {
          return { ...m, enabled: true };
        }
        return m;
      }));
      onShowToast('Bedwars & Hypixel Preset Activated', 'High-speed CPS, Armor %, Low Fire & Potion Timers Enabled!', 'success');
    } else {
      setLunarMods(prev => prev.map(m => {
        if (m.category === 'performance') {
          return { ...m, enabled: true };
        }
        if (m.id === 'fps_hud' || m.id === 'low_fire') return { ...m, enabled: true };
        return { ...m, enabled: false };
      }));
      onShowToast('Potato PC Boost Preset Activated', 'Maximized FPS optimizations with minimal HUD load.', 'success');
    }
  };

  const filteredMods = lunarMods.filter(m => {
    const matchesCategory = activeCategory === 'all' || m.category === activeCategory;
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          m.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-[#0a050c]/90 backdrop-blur-xl transition-all"
      />

      <div className="relative w-full max-w-5xl h-[88vh] max-h-[820px] glass-modal rounded-[32px] shadow-2xl z-10 flex flex-col overflow-hidden border border-white/[0.1]">
        <header className="h-16 px-6 bg-[#1a0f1d] border-b border-white/[0.08] flex items-center justify-between select-none flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-[#ff7a3d] to-[#ffb648] p-0.5 shadow-lg flex items-center justify-center">
              <div className="h-full w-full bg-[#170f1a] rounded-[14px] flex items-center justify-center">
                <Flame className="h-5 w-5 text-[#ff7a3d]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm text-[#fff3e8] tracking-wider font-sans-ui">LUNAR IN-GAME CLIENT</span>
                <span className="text-[9px] font-pixel px-2 py-0.5 rounded-full bg-[#ff7a3d]/20 text-[#ffb648] border border-[#ff7a3d]/40">
                  95% UI PARITY
                </span>
              </div>
              <span className="text-[10px] text-[#8a6577] font-mono">
                Keybind in-game: <kbd className="px-1 py-0.2 rounded bg-black/40 text-[#ffb648] border border-white/10 font-bold">Right Shift</kbd> or <kbd className="px-1 py-0.2 rounded bg-black/40 text-[#fff3e8] border border-white/10">ESC</kbd>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-[#241528] p-1.5 rounded-2xl border border-white/[0.06]">
            {[
              { id: 'quick_menu', label: 'CHEAT MENU', icon: Zap },
              { id: 'pvp_assist', label: 'PVP ASSIST', icon: Target },
              { id: 'sky_visuals', label: 'SKY & VISUALS', icon: Cloud },
              { id: 'mods', label: 'MODS', icon: Grid },
              { id: 'hud_editor', label: 'HUD LAYOUT', icon: Move },
              { id: 'presets', label: 'PRESETS', icon: Sparkles },
              { id: 'settings', label: 'SETTINGS', icon: Settings },
            ].map(tab => {
              const TabIcon = tab.icon;
              const isSelected = topTab === tab.id;
              const isPvp = tab.id === 'pvp_assist';
              const isQuick = tab.id === 'quick_menu';
              const isSky = tab.id === 'sky_visuals';
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundFx.playClick();
                    setTopTab(tab.id as any);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black tracking-wide font-sans-ui transition-all ${
                    isSelected && isQuick
                      ? 'bg-gradient-to-r from-[#00e5ff] to-[#ff7a3d] text-white shadow-[0_0_12px_rgba(0,229,255,0.4)]'
                      : isSelected && isPvp
                      ? 'bg-gradient-to-r from-[#ff3d7a] to-[#ff7a3d] text-white shadow-[0_0_12px_rgba(255,61,122,0.5)]'
                      : isSelected && isSky
                      ? 'bg-gradient-to-r from-[#a855f7] to-[#00f0ff] text-white shadow-[0_0_12px_rgba(168,85,247,0.5)]'
                      : isSelected
                      ? 'bg-[#ff7a3d] text-[#170f1a] shadow-md'
                      : isQuick
                      ? 'text-[#00e5ff] hover:bg-[#102030] border border-[#00e5ff]/20'
                      : isPvp
                      ? 'text-[#ff6b9d] hover:text-[#ff3d7a] hover:bg-[#3a1028] border border-[#ff3d7a]/20'
                      : isSky
                      ? 'text-[#c084fc] hover:bg-[#2e1065]/40 border border-[#a855f7]/20'
                      : 'text-[#8a6577] hover:text-[#cda3ae] hover:bg-[#3a2138]'
                  }`}
                >
                  <TabIcon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  {isQuick && !isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00e5ff] animate-pulse" />
                  )}
                  {isPvp && !isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#ff3d7a] animate-pulse" />
                  )}
                  {isSky && !isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#a855f7] animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            onClick={onClose}
            className="h-9 w-9 rounded-2xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.08] text-[#8a6577] hover:text-[#fff3e8] flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {topTab === 'quick_menu' && (
          <div className="flex-1 bg-[#100814] p-4 flex flex-col overflow-hidden space-y-3.5">
            {/* Top Toolbar: Search, Presets, Active Modules Counter */}
            <div className="bg-[#170c1c] p-3.5 rounded-2xl border border-white/[0.08] shadow-xl flex flex-col lg:flex-row items-center justify-between gap-3 flex-shrink-0">
              {/* Search Bar */}
              <div className="relative w-full lg:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8a6577]" />
                <input
                  type="text"
                  placeholder="Search cheat & assist modules..."
                  value={cheatSearch}
                  onChange={e => setCheatSearch(e.target.value)}
                  className="w-full bg-[#100814] border border-white/[0.08] focus:border-[#00f0ff]/50 rounded-xl pl-9 pr-3 py-1.5 text-xs text-[#fff3e8] placeholder-[#5a3a5a] font-mono outline-none transition-all"
                />
                {cheatSearch && (
                  <button
                    onClick={() => setCheatSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5a3a5a] hover:text-[#fff3e8] text-xs font-mono"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* 1-Click Quick Presets */}
              <div className="flex items-center gap-1.5 flex-wrap w-full lg:w-auto justify-end">
                <span className="text-[10px] font-mono text-[#8a6577] mr-1 hidden sm:inline">Presets:</span>
                {[
                  {
                    name: 'Legit PvP',
                    color: '#6bdb84',
                    border: 'border-[#6bdb84]/30',
                    bg: 'bg-[#6bdb84]/10 hover:bg-[#6bdb84]/20',
                    action: () => {
                      soundFx.playSuccess();
                      setPvpAssist(prev => ({
                        ...prev,
                        hitboxEnabled: true,
                        tracersEnabled: false,
                        oreHighlightEnabled: false,
                        autoTotemEnabled: false,
                        healthAlertEnabled: true,
                        hungerAlertEnabled: true,
                        armorAlertEnabled: true,
                        noHurtCam: true,
                        fullbrightEnabled: false,
                        autoSprintEnabled: true,
                        projectileTrajectory: false,
                        playerRgbHighlightEnabled: false,
                        entityRgbBoxEnabled: false,
                      }));
                      onShowToast('Legit Mode', 'Configured for clean legit PvP servers.', 'success');
                    },
                  },
                  {
                    name: 'CPvP Blatant',
                    color: '#ff3d7a',
                    border: 'border-[#ff3d7a]/30',
                    bg: 'bg-[#ff3d7a]/10 hover:bg-[#ff3d7a]/20',
                    action: () => {
                      soundFx.playSuccess();
                      setPvpAssist(prev => ({
                        ...prev,
                        hitboxEnabled: true,
                        tracersEnabled: true,
                        oreHighlightEnabled: false,
                        autoTotemEnabled: true,
                        autoTurtleMasterEnabled: true,
                        healthAlertEnabled: true,
                        hungerAlertEnabled: true,
                        armorAlertEnabled: true,
                        projectileTrajectory: true,
                        crystalAnchorAssist: true,
                        noHurtCam: true,
                        fastPlaceEnabled: true,
                        playerRgbHighlightEnabled: true,
                        entityRgbBoxEnabled: true,
                        targetHudEnabled: true,
                        critTimingHelper: true,
                        reachDisplayDetailed: true,
                      }));
                      onShowToast('CPvP Blatant', 'All combat, crystal, and RGB assists enabled.', 'success');
                    },
                  },
                  {
                    name: 'Ghost / Subtle',
                    color: '#00f0ff',
                    border: 'border-[#00f0ff]/30',
                    bg: 'bg-[#00f0ff]/10 hover:bg-[#00f0ff]/20',
                    action: () => {
                      soundFx.playSuccess();
                      setPvpAssist(prev => ({
                        ...prev,
                        hitboxEnabled: false,
                        tracersEnabled: false,
                        oreHighlightEnabled: false,
                        autoTotemEnabled: false,
                        healthAlertEnabled: true,
                        armorAlertEnabled: true,
                        critTimingHelper: true,
                        reachDisplayDetailed: true,
                        autoSprintEnabled: true,
                        sprintResetHelper: true,
                        critSoundFeedback: true,
                      }));
                      onShowToast('Ghost PvP', 'Subtle visual hints and timing assists active.', 'success');
                    },
                  },
                  {
                    name: 'Mining & ESP',
                    color: '#ffd166',
                    border: 'border-[#ffd166]/30',
                    bg: 'bg-[#ffd166]/10 hover:bg-[#ffd166]/20',
                    action: () => {
                      soundFx.playSuccess();
                      setPvpAssist(prev => ({
                        ...prev,
                        oreHighlightEnabled: true,
                        oreDiamond: true,
                        oreIron: true,
                        oreGold: true,
                        oreNetherite: true,
                        fullbrightEnabled: true,
                        tracersEnabled: true,
                        hitboxEnabled: true,
                        entityRgbBoxEnabled: true,
                      }));
                      onShowToast('Mining ESP', 'Ore outlines, fullbright, and entity ESP enabled.', 'success');
                    },
                  },
                  {
                    name: 'Disable All',
                    color: '#8a6577',
                    border: 'border-white/[0.08]',
                    bg: 'bg-[#100814] hover:bg-[#201024]',
                    action: () => {
                      soundFx.playClick();
                      setPvpAssist(prev => ({
                        ...prev,
                        hitboxEnabled: false,
                        tracersEnabled: false,
                        oreHighlightEnabled: false,
                        autoTotemEnabled: false,
                        autoTurtleMasterEnabled: false,
                        healthAlertEnabled: false,
                        hungerAlertEnabled: false,
                        armorAlertEnabled: false,
                        projectileTrajectory: false,
                        crystalAnchorAssist: false,
                        fullbrightEnabled: false,
                        noHurtCam: false,
                        playerRgbHighlightEnabled: false,
                        entityRgbBoxEnabled: false,
                        targetHudEnabled: false,
                        critTimingHelper: false,
                        reachDisplayDetailed: false,
                      }));
                      onShowToast('Disabled All', 'Turned off all assists and overlays.', 'info');
                    },
                  },
                ].map(p => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={p.action}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold border transition-all ${p.bg} ${p.border}`}
                    style={{ color: p.color }}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Navigation Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 flex-shrink-0">
              {[
                { id: 'all', label: 'ALL MODULES', icon: Grid },
                { id: 'combat', label: 'COMBAT', icon: Swords },
                { id: 'visuals', label: 'VISUALS & ESP', icon: Eye },
                { id: 'movement', label: 'MOVEMENT', icon: Wind },
                { id: 'world', label: 'WORLD & SKY', icon: Cloud },
                { id: 'alerts', label: 'HUD & ALERTS', icon: Bell },
              ].map(cat => {
                const CatIcon = cat.icon;
                const active = cheatCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      soundFx.playClick();
                      setCheatCategory(cat.id as any);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold font-sans-ui whitespace-nowrap transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#ff7a3d] to-[#ffd166] text-[#170f1a] shadow-[0_0_12px_rgba(255,122,61,0.3)]'
                        : 'bg-[#170c1c] text-[#8a6577] hover:text-[#fff3e8] border border-white/[0.04] hover:border-white/[0.08]'
                    }`}
                  >
                    <CatIcon className="h-3.5 w-3.5" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Main Cheat Menu Grid */}
            <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {[
                // --- COMBAT MODULES ---
                {
                  id: 'aimAssistEnabled',
                  cat: 'combat',
                  name: 'Aim Assist & Auto-Lock On Hero',
                  badge: 'AIM LOCK',
                  desc: 'Smooth magnetic aim assist with FOV cone targeting nearest player/hero.',
                  icon: Crosshair,
                  color: '#ff3d7a',
                  extra: (
                    <div className="mt-3 pt-2.5 border-t border-white/[0.06] space-y-2">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                          <span>Aim FOV Cone</span>
                          <span className="text-[#ff3d7a] font-bold">{pvpAssist.aimAssistFov}°</span>
                        </div>
                        <input
                          type="range"
                          min={15}
                          max={120}
                          step={5}
                          value={pvpAssist.aimAssistFov}
                          onChange={e => setPvp('aimAssistFov', Number(e.target.value))}
                          className="w-full accent-[#ff3d7a] h-1"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                          <span>Aim Tracking Speed</span>
                          <span className="text-[#ff3d7a] font-bold">{pvpAssist.aimAssistSpeed}x</span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={10}
                          step={1}
                          value={pvpAssist.aimAssistSpeed}
                          onChange={e => setPvp('aimAssistSpeed', Number(e.target.value))}
                          className="w-full accent-[#ff3d7a] h-1"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-0.5">
                        <span className="text-[9px] font-mono text-[#8a6577]">Lock On Hero / Players Only</span>
                        <button
                          type="button"
                          onClick={() => setPvp('aimLockOnHero', !pvpAssist.aimLockOnHero)}
                          className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold border transition-all ${
                            pvpAssist.aimLockOnHero ? 'bg-[#ff3d7a]/20 text-[#ff3d7a] border-[#ff3d7a]/40' : 'bg-[#100814] text-[#5a3a5a] border-white/5'
                          }`}
                        >
                          {pvpAssist.aimLockOnHero ? 'HEROES ONLY' : 'ALL ENTITIES'}
                        </button>
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'autoComboPacer',
                  cat: 'combat',
                  name: 'Auto-Combo & Hit Pacer',
                  badge: 'AUTO COMBO',
                  desc: 'Rhythmically paces attacks at 100% weapon charge for max critical knockback.',
                  icon: Swords,
                  color: '#ffd166',
                },
                {
                  id: 'autoTotemEnabled',
                  cat: 'combat',
                  name: 'Auto-Totem & Turtle Master',
                  badge: 'OFFHAND SWAP',
                  desc: 'Swaps Totem of Undying to offhand automatically when health drops.',
                  icon: ShieldAlert,
                  color: '#ffd166',
                  extra: (
                    <div className="mt-3 pt-2.5 border-t border-white/[0.06] space-y-2">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                          <span>Swap HP Threshold</span>
                          <span className="text-[#ffd166] font-bold">{pvpAssist.autoTotemThreshold}% HP</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={80}
                          step={5}
                          value={pvpAssist.autoTotemThreshold}
                          onChange={e => setPvp('autoTotemThreshold', Number(e.target.value))}
                          className="w-full accent-[#ffd166] h-1"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                          <span>Instant Swap Speed</span>
                          <span className="text-[#ffd166] font-bold">{pvpAssist.autoTotemSwapSpeedMs}ms</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={150}
                          step={5}
                          value={pvpAssist.autoTotemSwapSpeedMs}
                          onChange={e => setPvp('autoTotemSwapSpeedMs', Number(e.target.value))}
                          className="w-full accent-[#ffd166] h-1"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-0.5">
                        <span className="text-[9px] font-mono text-[#8a6577]">Auto-Swap Turtle Master Potion</span>
                        <button
                          type="button"
                          onClick={() => setPvp('autoTurtleMasterEnabled', !pvpAssist.autoTurtleMasterEnabled)}
                          className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold border transition-all ${
                            pvpAssist.autoTurtleMasterEnabled ? 'bg-[#ffd166]/20 text-[#ffd166] border-[#ffd166]/40' : 'bg-[#100814] text-[#5a3a5a] border-white/5'
                          }`}
                        >
                          {pvpAssist.autoTurtleMasterEnabled ? 'ON' : 'OFF'}
                        </button>
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'targetHudEnabled',
                  cat: 'combat',
                  name: 'Target HUD (Enemy HP & Armor)',
                  badge: 'TARGET CARD',
                  desc: 'Floating card with target player head, exact HP, and armor durability %.',
                  icon: User,
                  color: '#ff3d7a',
                },
                {
                  id: 'critTimingHelper',
                  cat: 'combat',
                  name: 'Critical Jump Apex Helper',
                  badge: '150% CRIT',
                  desc: 'Crosshair visual timing indicator for guaranteed 150% jump hits.',
                  icon: Swords,
                  color: '#ffd166',
                },
                {
                  id: 'reachDisplayDetailed',
                  cat: 'combat',
                  name: 'Hit Reach Distance Counter',
                  badge: 'REACH (3.00m)',
                  desc: 'Shows exact decimal block distance on every hit registered.',
                  icon: Crosshair,
                  color: '#00f0ff',
                },
                {
                  id: 'enderPearlCooldownTimer',
                  cat: 'combat',
                  name: 'Pearl & Gapple Cooldowns',
                  badge: 'COOLDOWNS',
                  desc: 'Crosshair countdown timer for Ender Pearls and Enchanted Apples.',
                  icon: Timer,
                  color: '#00e5ff',
                },
                {
                  id: 'healingCounterHud',
                  cat: 'combat',
                  name: 'Healing Consumed Counter',
                  badge: 'HEALING TRACK',
                  desc: 'Counts total Gapples and Healing Potions used during the duel.',
                  icon: Heart,
                  color: '#6bdb84',
                },
                {
                  id: 'shieldStunTimer',
                  cat: 'combat',
                  name: 'Shield Stun 5.0s Cooldown',
                  badge: 'AXE DISABLE',
                  desc: 'Tracks when opponent shield is stunned and on cooldown.',
                  icon: ShieldAlert,
                  color: '#ff7a3d',
                },
                {
                  id: 'customHitColorEnabled',
                  cat: 'combat',
                  name: 'Custom Hit Damage Flash',
                  badge: 'FLASH TINT',
                  desc: 'Custom damage flash color on enemy hits instead of vanilla red.',
                  icon: Palette,
                  color: '#ff3d7a',
                },
                {
                  id: 'critSoundFeedback',
                  cat: 'combat',
                  name: 'Tactile Hit Ding / Audio',
                  badge: 'AUDIO DING',
                  desc: 'Auditory ding sound on landing hits on opponents.',
                  icon: Volume2,
                  color: '#6c8bff',
                },
                {
                  id: 'crystalAnchorAssist',
                  cat: 'combat',
                  name: 'CPvP Crystal & Anchor Guide',
                  badge: 'CPVP',
                  desc: 'Visual placement highlight for End Crystals and Respawn Anchors.',
                  icon: Flame,
                  color: '#a855f7',
                },

                // --- VISUALS & ESP MODULES ---
                {
                  id: 'playerRgbHighlightEnabled',
                  cat: 'visuals',
                  name: 'Player RGB Highlight & Chams',
                  badge: 'RGB CHROMA',
                  desc: 'Dynamic rainbow outline, pulsing glow, and through-wall chams on players.',
                  icon: Sparkles,
                  color: '#00f0ff',
                  extra: (
                    <div className="mt-3 pt-2.5 border-t border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono text-[#8a6577]">Chroma Speed</span>
                        <span className="text-[#00f0ff] font-mono font-bold text-[9px]">{pvpAssist.playerRgbSpeed}x</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={pvpAssist.playerRgbSpeed}
                        onChange={e => setPvp('playerRgbSpeed', Number(e.target.value))}
                        className="w-full accent-[#00f0ff] h-1"
                      />
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9px] font-mono text-[#8a6577]">Through-Walls Chams</span>
                        <button
                          type="button"
                          onClick={() => setPvp('playerRgbThroughWalls', !pvpAssist.playerRgbThroughWalls)}
                          className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold border transition-all ${
                            pvpAssist.playerRgbThroughWalls ? 'bg-[#00f0ff]/20 text-[#00f0ff] border-[#00f0ff]/40' : 'bg-[#100814] text-[#5a3a5a] border-white/5'
                          }`}
                        >
                          {pvpAssist.playerRgbThroughWalls ? 'ON' : 'OFF'}
                        </button>
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'entityRgbBoxEnabled',
                  cat: 'visuals',
                  name: 'Entity 3D RGB Box & Filter',
                  badge: '3D RGB BOX',
                  desc: 'Draw 3D RGB bounding boxes with individual show/hide entity filters.',
                  icon: Box,
                  color: '#a855f7',
                  extra: (
                    <div className="mt-3 pt-2.5 border-t border-white/[0.06] space-y-2">
                      <div className="text-[9px] font-mono text-[#8a6577]">Toggle Visible Entities:</div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { key: 'entityFilterPlayers', label: 'Players', icon: User, color: '#00f0ff' },
                          { key: 'entityFilterHostile', label: 'Hostile Mobs', icon: Skull, color: '#ff3d7a' },
                          { key: 'entityFilterCrystals', label: 'End Crystals', icon: Flame, color: '#a855f7' },
                          { key: 'entityFilterItems', label: 'Dropped Items', icon: Box, color: '#ffd166' },
                          { key: 'entityFilterProjectiles', label: 'Projectiles', icon: Crosshair, color: '#00e5ff' },
                          { key: 'entityFilterAnimals', label: 'Animals', icon: Heart, color: '#6bdb84' },
                        ].map(item => {
                          const active = (pvpAssist as any)[item.key];
                          const ItemIcon = item.icon;
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                setPvp(item.key as any, !active);
                              }}
                              className={`p-1.5 rounded-lg text-[9px] font-mono border flex items-center justify-between transition-all ${
                                active ? 'bg-[#1a0f1e] border-white/20 text-[#fff3e8]' : 'bg-[#100814] border-white/5 text-[#5a3a5a]'
                              }`}
                            >
                              <span className="flex items-center gap-1 truncate">
                                <ItemIcon className="h-2.5 w-2.5" style={{ color: active ? item.color : '#5a3a5a' }} />
                                {item.label}
                              </span>
                              <span className="font-bold text-[7px]" style={{ color: active ? item.color : '#5a3a5a' }}>
                                {active ? 'ON' : 'OFF'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'hitboxEnabled',
                  cat: 'visuals',
                  name: 'Player Hitboxes & Look Vector',
                  badge: 'HITBOX ESP',
                  desc: 'Renders 3D hitboxes and eye look trajectory lines.',
                  icon: Box,
                  color: '#00e5ff',
                },
                {
                  id: 'tracersEnabled',
                  cat: 'visuals',
                  name: 'Player Snaplines & Tracers',
                  badge: 'TRACERS',
                  desc: 'Draws direct line guides from crosshair to all players.',
                  icon: Target,
                  color: '#ff3d7a',
                },
                {
                  id: 'oreHighlightEnabled',
                  cat: 'visuals',
                  name: 'Ore & Resource Glow X-Ray',
                  badge: 'DIAMOND / NETHERITE',
                  desc: 'Glowing outlines on Diamond, Netherite, Gold, and Iron ores.',
                  icon: Gem,
                  color: '#00f0ff',
                },
                {
                  id: 'fullbrightEnabled',
                  cat: 'visuals',
                  name: 'Fullbright / Night Vision',
                  badge: 'GAMMA 1000%',
                  desc: 'Removes darkness in caves and dark environments.',
                  icon: Sun,
                  color: '#ffd166',
                },
                {
                  id: 'projectileTrajectory',
                  cat: 'visuals',
                  name: 'Projectile Trajectory Line',
                  badge: 'PEARL ARC',
                  desc: 'Visual arc trajectory line for Ender Pearls, Arrows, and Potions.',
                  icon: Compass,
                  color: '#ffb648',
                },

                // --- MOVEMENT MODULES ---
                {
                  id: 'autoSprintEnabled',
                  cat: 'movement',
                  name: 'Auto-Sprint',
                  badge: 'ALWAYS SPRINT',
                  desc: 'Always sprints automatically while moving forward.',
                  icon: ChevronRight,
                  color: '#ffb648',
                },
                {
                  id: 'sprintResetHelper',
                  cat: 'movement',
                  name: 'Sprint Reset (Auto W-Release)',
                  badge: 'KNOCKBACK MAX',
                  desc: 'Auto W-release on hit registration to maximize opponent knockback.',
                  icon: Wind,
                  color: '#6bdb84',
                },
                {
                  id: 'wTapEnabled',
                  cat: 'movement',
                  name: 'W-Tap Rhythm Helper',
                  badge: 'W-TAP PULSE',
                  desc: 'Rhythmic sprint pulsation helper for combos.',
                  icon: MousePointer2,
                  color: '#ff7a3d',
                },
                {
                  id: 'strafeHelperEnabled',
                  cat: 'movement',
                  name: 'Strafe Circle Guide',
                  badge: 'STRAFE ANGLE',
                  desc: 'Optimal circle strafing visual angle guide.',
                  icon: Compass,
                  color: '#00e5ff',
                },

                // --- WORLD & SKY MODULES ---
                {
                  id: 'customSkyEnabled',
                  cat: 'world',
                  name: 'Lunar 4K Custom Skybox',
                  badge: '4K SKYBOX',
                  desc: 'Renders aesthetic nebulae, starry night skies, and custom horizons.',
                  icon: Cloud,
                  color: '#a855f7',
                  extra: (
                    <div className="mt-3 pt-2.5 border-t border-white/[0.06] space-y-2">
                      <div className="text-[9px] font-mono text-[#8a6577]">Sky Preset:</div>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'galactic_nebula', name: 'Nebula' },
                          { id: 'purple_aurora', name: 'Aurora' },
                          { id: 'sunset_aesthetic', name: 'Sunset' },
                          { id: 'realistic_stars', name: 'Stars' },
                          { id: 'cherry_blossom', name: 'Cherry' },
                          { id: 'cyberpunk_grid', name: 'Grid' },
                        ].map(s => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              setPvp('customSkyTexture', s.id as any);
                            }}
                            className={`px-1.5 py-1 rounded text-[8px] font-mono border transition-all ${
                              pvpAssist.customSkyTexture === s.id ? 'bg-[#a855f7]/20 text-[#a855f7] border-[#a855f7]/40 font-bold' : 'bg-[#100814] text-[#5a3a5a] border-white/5'
                            }`}
                          >
                            {s.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  ),
                },
                {
                  id: 'antiFogEnabled',
                  cat: 'world',
                  name: 'Anti-Fog & Clear Skies',
                  badge: `${pvpAssist.fogDensity}% FOG`,
                  desc: 'Removes blinding distance fog for crystal clear visibility.',
                  icon: Wind,
                  color: '#6bdb84',
                },
                {
                  id: 'itemPhysics3D',
                  cat: 'world',
                  name: '3D Realistic Item Physics',
                  badge: '3D ITEMS',
                  desc: 'Dropped items lie flat realistically on ground surfaces.',
                  icon: Box,
                  color: '#ffd166',
                },

                // --- HUD & ALERTS MODULES ---
                {
                  id: 'healthAlertEnabled',
                  cat: 'alerts',
                  name: 'Low Health Flashing Alert',
                  badge: `${pvpAssist.healthAlertThreshold}% HP`,
                  desc: 'Flashing screen vignette and alarm sound when HP is critically low.',
                  icon: Heart,
                  color: '#ff3d7a',
                },
                {
                  id: 'hungerAlertEnabled',
                  cat: 'alerts',
                  name: 'Hunger & Eating Alert',
                  badge: 'FOOD WARN',
                  desc: 'Warning sound and crosshair prompt when hunger drops below sprint level.',
                  icon: Utensils,
                  color: '#ffb648',
                },
                {
                  id: 'armorAlertEnabled',
                  cat: 'alerts',
                  name: 'Armor Durability Low Alert',
                  badge: 'ARMOR WARN',
                  desc: 'Notifies immediately when any armor piece is below 15% durability.',
                  icon: Shield,
                  color: '#ffd166',
                },
                {
                  id: 'totemPopCounter',
                  cat: 'alerts',
                  name: 'Enemy Totem Pop Counter',
                  badge: 'POP TRACK',
                  desc: 'Logs and displays exact totem pops per enemy player in HUD.',
                  icon: ShieldAlert,
                  color: '#ffd166',
                },
                {
                  id: 'attackCooldownBar',
                  cat: 'alerts',
                  name: 'Attack Cooldown HUD',
                  badge: 'WEAPON COOLDOWN',
                  desc: 'Crosshair indicator showing 100% weapon damage charge readiness.',
                  icon: Clock,
                  color: '#6c8bff',
                },
                {
                  id: 'noHurtCam',
                  cat: 'alerts',
                  name: 'No Hurt Cam (Zero Camera Shake)',
                  badge: 'STEADY CAM',
                  desc: 'Disables disorienting camera shake when taking damage.',
                  icon: Eye,
                  color: '#00f0ff',
                },
              ]
                .filter(m => {
                  const matchesCat = cheatCategory === 'all' || m.cat === cheatCategory;
                  const matchesSearch = !cheatSearch || m.name.toLowerCase().includes(cheatSearch.toLowerCase()) || m.desc.toLowerCase().includes(cheatSearch.toLowerCase()) || m.badge.toLowerCase().includes(cheatSearch.toLowerCase());
                  return matchesCat && matchesSearch;
                })
                .map(module => {
                  const isEnabled = (pvpAssist as any)[module.id];
                  const Icon = module.icon;
                  return (
                    <div
                      key={module.id}
                      onClick={() => setPvp(module.id as any, !isEnabled)}
                      className={`p-3.5 rounded-2xl border transition-all duration-150 flex flex-col justify-between select-none cursor-pointer ${
                        isEnabled
                          ? 'bg-[#180e1d] border-white/[0.18] shadow-[0_0_15px_rgba(255,255,255,0.04)] scale-[1.01]'
                          : 'bg-[#130a16] border-white/[0.04] hover:border-white/[0.09] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors"
                              style={{
                                backgroundColor: isEnabled ? `${module.color}20` : '#201124',
                                color: isEnabled ? module.color : '#5a3a5a',
                              }}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className={`text-xs font-black font-sans-ui truncate ${isEnabled ? 'text-[#fff3e8]' : 'text-[#8a6577]'}`}>
                                  {module.name}
                                </span>
                              </div>
                              <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[7px] font-mono font-bold bg-white/[0.05] text-[#cda3ae] border border-white/[0.08]">
                                {module.badge}
                              </span>
                            </div>
                          </div>

                          {/* Neon Switch */}
                          <div
                            className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-150 ease-in-out ${
                              isEnabled ? 'bg-[#ff7a3d]' : 'bg-[#241528]'
                            }`}
                            style={{ backgroundColor: isEnabled ? module.color : undefined }}
                          >
                            <span
                              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#170f1a] shadow-sm transition duration-150 ease-in-out ${
                                isEnabled ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </div>
                        </div>

                        <p className="text-[10px] text-[#5a3a5a] font-mono mt-2.5 leading-relaxed">
                          {module.desc}
                        </p>
                      </div>

                      {/* Interactive In-line Controls (if any) */}
                      {isEnabled && module.extra}
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {topTab === 'sky_visuals' && (
          <div className="flex-1 bg-[#120a15] p-5 flex flex-col md:flex-row gap-5 overflow-hidden">
            {/* Left Column: Live 4K Sky Simulator Preview */}
            <div className="w-full md:w-5/12 bg-[#0d0714] rounded-2xl border border-white/[0.08] p-4 flex flex-col justify-between select-none relative overflow-hidden shadow-2xl">
              {/* Dynamic Sky Gradient Layer based on selected sky texture and time */}
              <div 
                className="absolute inset-0 transition-all duration-700 pointer-events-none"
                style={{
                  background: pvpAssist.customSkyTexture === 'galactic_nebula'
                    ? 'radial-gradient(ellipse at top, #3b0764 0%, #1e1b4b 50%, #030712 100%)'
                    : pvpAssist.customSkyTexture === 'purple_aurora'
                    ? 'linear-gradient(to bottom, #111827 0%, #4c1d95 40%, #065f46 75%, #022c22 100%)'
                    : pvpAssist.customSkyTexture === 'sunset_aesthetic'
                    ? 'linear-gradient(to bottom, #1e1b4b 0%, #831843 35%, #ea580c 70%, #facc15 100%)'
                    : pvpAssist.customSkyTexture === 'realistic_stars'
                    ? 'radial-gradient(circle, #090d16 0%, #020408 100%)'
                    : pvpAssist.customSkyTexture === 'cherry_blossom'
                    ? 'linear-gradient(to bottom, #2e1065 0%, #831843 45%, #f472b6 90%, #fbcfe8 100%)'
                    : 'linear-gradient(to bottom, #050505 0%, #1e1b4b 50%, #06b6d4 100%)',
                }}
              />

              {/* Twinkling Stars Canvas Simulator */}
              <div className="absolute inset-0 opacity-80 pointer-events-none">
                <div className="absolute w-1 h-1 bg-white rounded-full top-8 left-12 animate-ping" />
                <div className="absolute w-1.5 h-1.5 bg-[#00f0ff] rounded-full top-24 right-16 animate-pulse" />
                <div className="absolute w-1 h-1 bg-[#ffb648] rounded-full top-40 left-32 animate-pulse" />
                <div className="absolute w-2 h-2 bg-white/90 rounded-full top-16 right-36 shadow-[0_0_8px_#ffffff]" />
                <div className="absolute w-1 h-1 bg-purple-300 rounded-full bottom-36 left-20 animate-ping" />
                <div className="absolute w-1.5 h-1.5 bg-pink-300 rounded-full top-52 right-24 animate-pulse" />
              </div>

              {/* Celestial Sun / Moon Indicator */}
              <div className="absolute top-10 right-10 flex flex-col items-center pointer-events-none">
                {pvpAssist.timeChangerLock === 'day' || pvpAssist.timeChangerLock === 'sunset' ? (
                  <div 
                    className="rounded-full bg-gradient-to-tr from-[#ff7a3d] to-[#ffd166] shadow-[0_0_30px_#ff7a3d]"
                    style={{ width: `${(pvpAssist.customSunMoonScale / 100) * 40}px`, height: `${(pvpAssist.customSunMoonScale / 100) * 40}px` }}
                  />
                ) : (
                  <div 
                    className="rounded-full bg-gradient-to-tr from-[#c4b5fd] to-[#f3e8ff] shadow-[0_0_25px_#a855f7]"
                    style={{ width: `${(pvpAssist.customSunMoonScale / 100) * 36}px`, height: `${(pvpAssist.customSunMoonScale / 100) * 36}px` }}
                  />
                )}
              </div>

              {/* Horizon Silhouette */}
              <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-black/90 to-transparent pointer-events-none flex items-end justify-between px-4 pb-2">
                <div className="text-[10px] font-mono text-[#8a6577]">Horizon Anti-Fog: {pvpAssist.fogDensity}%</div>
                <div className="text-[10px] font-mono font-bold text-[#6bdb84]">Skybox: ACTIVE</div>
              </div>

              {/* Header Badges */}
              <div className="z-10 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[9px] font-mono font-bold text-[#00f0ff] flex items-center gap-1.5">
                  <Cloud className="h-3 w-3 text-[#00f0ff]" />
                  LUNAR SKY ENGINE
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 text-[9px] font-mono text-[#fff3e8]">
                  Time: {pvpAssist.timeChangerLock.toUpperCase()} ({pvpAssist.customTimeValue}t)
                </span>
              </div>

              {/* Bottom Quick Control */}
              <div className="z-10 mt-auto bg-black/70 backdrop-blur-md p-3 rounded-xl border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#fff3e8] font-sans-ui">Custom Skybox Texture</span>
                  <button
                    onClick={() => setPvp('customSkyEnabled', !pvpAssist.customSkyEnabled)}
                    className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold border transition-all ${
                      pvpAssist.customSkyEnabled ? 'bg-[#00f0ff]/20 text-[#00f0ff] border-[#00f0ff]/40' : 'bg-white/5 text-[#5a3a5a] border-white/10'
                    }`}
                  >
                    {pvpAssist.customSkyEnabled ? 'ENABLED' : 'VANILLA'}
                  </button>
                </div>
                <p className="text-[9px] text-[#8a6577] font-mono">
                  Renders high-res 4K space nebulae, realistic stars, and aesthetic horizons in-game.
                </p>
              </div>
            </div>

            {/* Right Column: Sky & Atmosphere Controls */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-4">
              {/* Sky Texture Pack Selection */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black tracking-wider text-[#fff3e8] font-sans-ui flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#00f0ff]" />
                    SELECT SKY TEXTURE PRESET
                  </span>
                  <span className="text-[9px] font-mono text-[#8a6577]">Lunar 4K Compatible</span>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {[
                    { id: 'galactic_nebula', name: 'Galactic Nebula', tag: 'Deep Cosmic', gradient: 'from-[#3b0764] to-[#1e1b4b]', color: '#a855f7' },
                    { id: 'purple_aurora', name: 'Purple Aurora', tag: 'Northern Lights', gradient: 'from-[#4c1d95] to-[#065f46]', color: '#00f0ff' },
                    { id: 'sunset_aesthetic', name: 'Sunset Glow', tag: 'Golden Hour', gradient: 'from-[#831843] to-[#ea580c]', color: '#ff7a3d' },
                    { id: 'realistic_stars', name: 'Realistic Night Stars', tag: 'Crisp 4K Stars', gradient: 'from-[#0f172a] to-[#020617]', color: '#e2e8f0' },
                    { id: 'cherry_blossom', name: 'Cherry Blossom', tag: 'Pastel Twilight', gradient: 'from-[#831843] to-[#f472b6]', color: '#f472b6' },
                    { id: 'cyberpunk_grid', name: 'Cyberpunk Grid', tag: 'Neon Synthwave', gradient: 'from-[#1e1b4b] to-[#06b6d4]', color: '#06b6d4' },
                  ].map(sky => (
                    <button
                      key={sky.id}
                      onClick={() => {
                        soundFx.playClick();
                        setPvp('customSkyTexture', sky.id as any);
                        onShowToast('Sky Updated', `Switched skybox texture to ${sky.name}.`, 'info');
                      }}
                      className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden ${
                        pvpAssist.customSkyTexture === sky.id
                          ? 'border-white/30 bg-[#1c1222] shadow-[0_0_15px_rgba(255,255,255,0.06)] scale-[1.02]'
                          : 'border-white/[0.05] bg-[#140a17] hover:border-white/[0.12]'
                      }`}
                    >
                      <div className={`h-1.5 w-full rounded-full bg-gradient-to-r ${sky.gradient} mb-2.5`} />
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#fff3e8] font-sans-ui">{sky.name}</span>
                        {pvpAssist.customSkyTexture === sky.id && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#00f0ff] animate-pulse" />
                        )}
                      </div>
                      <span className="text-[9px] font-mono text-[#8a6577]">{sky.tag}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Changer Controls */}
              <div className="p-3.5 rounded-2xl bg-[#140a17] border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#fff3e8] font-sans-ui flex items-center gap-2">
                    {pvpAssist.timeChangerLock === 'night' || pvpAssist.timeChangerLock === 'midnight' ? (
                      <Moon className="h-3.5 w-3.5 text-[#a855f7]" />
                    ) : (
                      <Sun className="h-3.5 w-3.5 text-[#ffd166]" />
                    )}
                    Time of Day Lock
                  </span>
                  <div className="flex items-center gap-1">
                    {[
                      { id: 'default', label: 'Vanilla Cycle' },
                      { id: 'day', label: 'Day' },
                      { id: 'sunset', label: 'Sunset' },
                      { id: 'night', label: 'Night' },
                      { id: 'midnight', label: 'Midnight' },
                    ].map(t => (
                      <button
                        key={t.id}
                        onClick={() => {
                          soundFx.playClick();
                          setPvp('timeChangerLock', t.id as any);
                          if (t.id === 'day') setPvp('customTimeValue', 1000);
                          if (t.id === 'sunset') setPvp('customTimeValue', 12500);
                          if (t.id === 'night') setPvp('customTimeValue', 18000);
                          if (t.id === 'midnight') setPvp('customTimeValue', 22000);
                        }}
                        className={`px-2 py-1 rounded-lg text-[9px] font-mono transition-all ${
                          pvpAssist.timeChangerLock === t.id
                            ? 'bg-[#ffd166]/20 text-[#ffd166] border border-[#ffd166]/40 font-bold'
                            : 'bg-[#1a0f1e] text-[#8a6577] border border-white/[0.04]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 24-Hour Time Slider */}
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                    <span>Custom Time (Ticks)</span>
                    <span className="text-[#ffd166] font-bold">{pvpAssist.customTimeValue} ticks</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24000}
                    step={500}
                    value={pvpAssist.customTimeValue}
                    onChange={e => setPvp('customTimeValue', Number(e.target.value))}
                    className="w-full accent-[#ffd166] h-1"
                  />
                </div>
              </div>

              {/* Atmosphere & Visual Tuning Sliders */}
              <div className="grid grid-cols-2 gap-3">
                {/* Star Multiplier */}
                <div className="p-3 rounded-2xl bg-[#140a17] border border-white/[0.06] space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-[#8a6577]">
                    <span className="flex items-center gap-1.5 font-bold text-[#fff3e8]"><Sparkles className="h-3 w-3 text-[#00f0ff]" />Star Density</span>
                    <span className="text-[#00f0ff] font-bold">{pvpAssist.starCountMultiplier}x</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={5}
                    step={1}
                    value={pvpAssist.starCountMultiplier}
                    onChange={e => setPvp('starCountMultiplier', Number(e.target.value))}
                    className="w-full accent-[#00f0ff] h-1"
                  />
                </div>

                {/* Anti-Fog & Clear Skies */}
                <div className="p-3 rounded-2xl bg-[#140a17] border border-white/[0.06] space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-[#8a6577]">
                    <span className="flex items-center gap-1.5 font-bold text-[#fff3e8]"><Wind className="h-3 w-3 text-[#6bdb84]" />Anti-Fog Distance</span>
                    <span className="text-[#6bdb84] font-bold">{pvpAssist.fogDensity}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={pvpAssist.fogDensity}
                    onChange={e => setPvp('fogDensity', Number(e.target.value))}
                    className="w-full accent-[#6bdb84] h-1"
                  />
                </div>

                {/* Sun & Moon Size Scale */}
                <div className="p-3 rounded-2xl bg-[#140a17] border border-white/[0.06] space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-[#8a6577]">
                    <span className="flex items-center gap-1.5 font-bold text-[#fff3e8]"><Sun className="h-3 w-3 text-[#ff7a3d]" />Sun/Moon Scale</span>
                    <span className="text-[#ff7a3d] font-bold">{pvpAssist.customSunMoonScale}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={200}
                    step={10}
                    value={pvpAssist.customSunMoonScale}
                    onChange={e => setPvp('customSunMoonScale', Number(e.target.value))}
                    className="w-full accent-[#ff7a3d] h-1"
                  />
                </div>

                {/* Motion Blur */}
                <div className="p-3 rounded-2xl bg-[#140a17] border border-white/[0.06] space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono text-[#8a6577]">
                    <span className="flex items-center gap-1.5 font-bold text-[#fff3e8]"><Eye className="h-3 w-3 text-[#a855f7]" />Motion Blur</span>
                    <span className="text-[#a855f7] font-bold">{pvpAssist.motionBlur}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={pvpAssist.motionBlur}
                    onChange={e => setPvp('motionBlur', Number(e.target.value))}
                    className="w-full accent-[#a855f7] h-1"
                  />
                </div>
              </div>

              {/* Enchantment Glint Color Swatches */}
              <div className="p-3.5 rounded-2xl bg-[#140a17] border border-white/[0.06] flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-[#fff3e8] font-sans-ui flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#a855f7]" />
                    Custom Enchantment Glint Color
                  </span>
                  <span className="text-[9px] text-[#8a6577] font-mono">Armor & weapon glint glow effect</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: '#a855f7', label: 'Cosmic Violet', bg: 'bg-[#a855f7]' },
                    { id: '#00f0ff', label: 'Cyan Wave', bg: 'bg-[#00f0ff]' },
                    { id: '#ff007f', label: 'Hot Pink', bg: 'bg-[#ff007f]' },
                    { id: '#ffd700', label: 'Gold', bg: 'bg-[#ffd700]' },
                    { id: '#6bdb84', label: 'Emerald', bg: 'bg-[#6bdb84]' },
                  ].map(c => (
                    <button
                      key={c.id}
                      onClick={() => setPvp('enchantmentGlintColor', c.id)}
                      className={`h-6 w-6 rounded-full ${c.bg} transition-all ${
                        pvpAssist.enchantmentGlintColor === c.id ? 'ring-2 ring-white ring-offset-2 ring-offset-[#120a15] scale-110' : 'opacity-60 hover:opacity-100'
                      }`}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {topTab === 'mods' && (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            <div className="w-full md:w-5/12 bg-[#120a15] p-5 border-r border-white/[0.06] flex flex-col justify-between select-none relative overflow-hidden">
              <div className="flex items-start justify-between z-10">
                {lunarMods.find(m => m.id === 'fps_hud')?.enabled && (
                  <div className="bg-black/65 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 font-mono text-[11px] font-bold text-[#ffb648] shadow-lg flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 text-[#ff7a3d]" />
                    <span>472 FPS</span>
                  </div>
                )}
                <div className="space-y-1 text-right bg-black/65 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 font-mono text-[10px] shadow-lg">
                  <div className="text-[#fff3e8] font-bold">-30, 64, -44</div>
                  <div className="text-[#6bdb84] text-[9px]">24ms | 20.0 TPS</div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {lunarMods.find(m => m.id === 'crosshair_customizer')?.enabled ? (
                  <div className="relative flex items-center justify-center">
                    <div className="absolute h-4 w-0.5 bg-[#ff7a3d] shadow-[0_0_6px_#ff7a3d]" />
                    <div className="absolute w-4 h-0.5 bg-[#ff7a3d] shadow-[0_0_6px_#ff7a3d]" />
                    <div className="h-1 w-1 rounded-full bg-[#fff3e8]" />
                  </div>
                ) : (
                  <div className="text-white/60 text-lg font-mono">+</div>
                )}
              </div>
              <div className="flex items-end justify-between z-10">
                {lunarMods.find(m => m.id === 'armor_hud')?.enabled && (
                  <div className="space-y-1 bg-black/65 backdrop-blur-md p-2.5 rounded-xl border border-white/10 text-[9px] font-mono shadow-lg">
                    <div className="text-[#6bdb84] font-bold flex items-center gap-1.5">
                      <Shield className="w-3 h-3 text-[#6bdb84]" /> Diamond 100%
                    </div>
                    <div className="text-[#ffb648] flex items-center gap-1.5">
                      <Swords className="w-3 h-3 text-[#ffb648]" /> Netherite 92%
                    </div>
                  </div>
                )}
                {lunarMods.find(m => m.id === 'keystrokes_hud')?.enabled && (
                  <div className="flex flex-col items-center gap-1 bg-black/65 backdrop-blur-md p-2.5 rounded-xl border border-white/10 shadow-lg">
                    <div className="h-5 w-5 rounded bg-white/15 text-[9px] font-bold text-center leading-5 text-white">W</div>
                    <div className="flex gap-1">
                      <div className="h-5 w-5 rounded bg-white/15 text-[9px] font-bold text-center leading-5 text-white">A</div>
                      <div className="h-5 w-5 rounded bg-white/15 text-[9px] font-bold text-center leading-5 text-white">S</div>
                      <div className="h-5 w-5 rounded bg-white/15 text-[9px] font-bold text-center leading-5 text-white">D</div>
                    </div>
                    <div className="flex gap-1">
                      <div className="h-4 w-7 rounded bg-[#ff7a3d]/50 text-[8px] font-mono text-center leading-4 text-white font-bold">14 CPS</div>
                      <div className="h-4 w-7 rounded bg-white/15 text-[8px] font-mono text-center leading-4 text-white">12 CPS</div>
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between z-10">
                <span className="text-[10px] font-mono text-[#8a6577] flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5 text-[#ff7a3d]" />
                  HUD Theme Accent
                </span>
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'sunset', color: 'bg-[#ff7a3d]' },
                    { id: 'lunar_white', color: 'bg-white' },
                    { id: 'neon_lime', color: 'bg-[#6bdb84]' },
                    { id: 'chroma', color: 'bg-gradient-to-r from-red-500 via-green-500 to-blue-500' },
                  ].map(th => (
                    <button
                      key={th.id}
                      onClick={() => {
                        soundFx.playClick();
                        setHudTheme(th.id as any);
                      }}
                      className={`h-5 w-5 rounded-full ${th.color} border transition-all ${
                        hudTheme === th.id ? 'border-white scale-110 shadow-md' : 'border-transparent opacity-70'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex-1 bg-[#1a0f1d] p-5 flex flex-col justify-between overflow-hidden">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3">
                {[
                  { id: 'all', label: 'All Modules', icon: null },
                  { id: 'pvp', label: 'PvP Combat', icon: Swords },
                  { id: 'survival', label: 'Normal & Survival', icon: Compass },
                  { id: 'environment', label: 'Weather & Light', icon: Sun },
                  { id: 'performance', label: 'FPS Boosters', icon: Zap },
                  { id: 'hud', label: 'HUD Overlays', icon: Activity },
                ].map(tab => {
                  const TabIcon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        soundFx.playClick();
                        setActiveCategory(tab.id as any);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold font-sans-ui whitespace-nowrap transition-all ${
                        activeCategory === tab.id
                          ? 'bg-[#3a2138] text-[#ffb648] border border-[#ff7a3d]/40 shadow-sm'
                          : 'text-[#8a6577] bg-[#241528] hover:text-[#cda3ae]'
                      }`}
                    >
                      {TabIcon && <TabIcon className="h-3.5 w-3.5" />}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 25+ Lunar built-in mods & boosters..."
                  className="h-9 px-4 flex-1 text-xs bg-[#241528] border border-white/[0.08] rounded-xl text-[#fff3e8] placeholder-[#8a6577] focus:outline-none focus:border-[#ff7a3d]"
                />
                <button
                  onClick={() => {
                    soundFx.playClick();
                    setLunarMods(prev => prev.map(m => ({ ...m, enabled: true })));
                    soundFx.playSuccess();
                    onShowToast('All Mods Enabled', 'Enabled all Lunar client features.', 'success');
                  }}
                  className="h-9 px-3.5 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.08] text-[#cda3ae] hover:text-[#fff3e8] text-xs font-bold font-sans-ui flex items-center gap-1.5 transition-all flex-shrink-0"
                >
                  <Check className="h-3.5 w-3.5 text-[#6bdb84]" />
                  <span>Enable All</span>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[460px]">
                {filteredMods.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <div
                      key={mod.id}
                      className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between space-y-2.5 ${
                        mod.enabled
                          ? 'bg-[#241528] border-white/[0.08] shadow-sm'
                          : 'bg-[#180e1b] border-white/[0.03] opacity-65 hover:opacity-80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-3">
                          <div className={`h-8 w-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                            mod.enabled ? 'bg-[#ff7a3d]/20 text-[#ff7a3d]' : 'bg-[#170f1a] text-[#8a6577]'
                          }`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-xs font-black text-[#fff3e8] font-sans-ui">{mod.name}</h4>
                              {mod.badge && (
                                <span className="px-1.5 py-0.2 rounded text-[8px] font-pixel font-bold bg-[#ff7a3d]/15 text-[#ffb648] border border-[#ff7a3d]/30">
                                  {mod.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#cda3ae] line-clamp-2 mt-0.5 leading-tight">
                              {mod.description}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
                        <button
                          onClick={() => {
                            soundFx.playClick();
                            setSelectedModForEdit(mod);
                          }}
                          className="h-7 px-3 rounded-lg bg-[#170f1a] hover:bg-[#3a2138] border border-white/[0.06] text-[10px] font-mono text-[#ffb648] hover:text-[#fff3e8] flex items-center gap-1.5 transition-colors font-bold"
                        >
                          <Sliders className="h-3 w-3 text-[#ff7a3d]" />
                          <span>Settings</span>
                        </button>
                        <button
                          onClick={() => handleToggleLunarMod(mod.id)}
                          className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ease-in-out focus:outline-none ${
                            mod.enabled ? 'bg-[#ff7a3d]' : 'bg-[#170f1a]'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[#170f1a] shadow-sm ring-0 transition duration-150 ease-in-out ${
                              mod.enabled ? 'translate-x-4' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <div className="text-[11px] text-[#8a6577] font-mono">
                  Active Modules: <span className="text-[#6bdb84] font-bold">{lunarMods.filter(m => m.enabled).length}</span> / {lunarMods.length}
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl bg-[#241528] hover:bg-[#3a2138] text-[#cda3ae] hover:text-[#fff3e8] text-xs font-bold font-sans-ui transition-all"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      soundFx.playLaunch();
                      if (onInstallLunarPack) onInstallLunarPack();
                      soundFx.playSuccess();
                      onShowToast('Lunar Suite Ready', `Injected Lunar Boost mods into ${activeProfile.name}.`, 'success');
                      onClose();
                    }}
                    className="px-6 py-2 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] text-xs font-black uppercase tracking-wider block-hover transition-all flex items-center gap-2 shadow-lg"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Apply Lunar Config</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {topTab === 'pvp_assist' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Status Banner */}
            <div className={`flex-shrink-0 px-5 py-2.5 flex items-center justify-between border-b border-white/[0.06] ${pvpStats?.connected ? 'bg-[#0d1f0f]' : 'bg-[#1a0f0a]'}`}>
              <div className="flex items-center gap-2.5">
                <span className={`h-2 w-2 rounded-full ${pvpStats?.connected ? 'bg-[#6bdb84] animate-pulse' : 'bg-[#ff6b6b]'}`} />
                <span className="text-[11px] font-mono font-bold text-[#fff3e8]">
                  {pvpStats?.connected
                    ? `CONNECTED — ${pvpStats.lastServer || 'server'}`
                    : 'GAME NOT RUNNING — launch Minecraft to see live data'}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {mcMetrics?.running && (
                  <>
                    <span className="text-[10px] font-mono text-[#8a6577]">
                      RAM <span className="text-[#ffb648] font-bold">{mcMetrics.ramMB} MB</span>
                    </span>
                    <span className="text-[10px] font-mono text-[#8a6577]">
                      CPU <span className="text-[#ff7a3d] font-bold">{mcMetrics.cpuPercent.toFixed(1)}%</span>
                    </span>
                  </>
                )}
                {pvpStats?.lastFps !== null && pvpStats?.lastFps !== undefined && (
                  <span className="text-[10px] font-mono text-[#8a6577]">
                    FPS <span className="text-[#6bdb84] font-bold">{pvpStats.lastFps}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
              {/* Left: Real Session Stats */}
              <div className="w-52 flex-shrink-0 bg-[#100818] border-r border-white/[0.06] p-4 flex flex-col gap-3">
                <div className="text-[9px] font-black tracking-[0.2em] text-[#5a3a5a] font-sans-ui mb-1">SESSION STATS</div>
                {pvpStats ? (
                  <>
                    <div className="flex flex-col gap-1 bg-[#1a0f1d] rounded-xl p-3 border border-white/[0.05]">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#8a6577] font-mono flex items-center gap-1.5"><Swords className="h-3 w-3 text-[#ff3d7a]" />Kills</span>
                        <span className="text-sm font-black text-[#6bdb84] font-mono">{pvpStats.kills}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#8a6577] font-mono flex items-center gap-1.5"><Heart className="h-3 w-3 text-[#ff6b6b]" />Deaths</span>
                        <span className="text-sm font-black text-[#ff6b6b] font-mono">{pvpStats.deaths}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#8a6577] font-mono flex items-center gap-1.5"><TrendingUp className="h-3 w-3 text-[#ffb648]" />K/D</span>
                        <span className="text-sm font-black text-[#ffb648] font-mono">{pvpStats.kd}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#8a6577] font-mono flex items-center gap-1.5"><Clock className="h-3 w-3 text-[#6c8bff]" />Time</span>
                        <span className="text-[11px] font-bold text-[#6c8bff] font-mono">
                          {Math.floor(pvpStats.sessionSec / 60)}m {pvpStats.sessionSec % 60}s
                        </span>
                      </div>
                    </div>
                    <div className="text-[9px] text-[#4a2a4a] font-mono text-center">
                      Parsed from latest.log<br />
                      <span className="text-[#6bdb84]">{pvpStats.logLines} lines read</span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center gap-2 py-6 text-center">
                    <AlertTriangle className="h-8 w-8 text-[#ff7a3d]/40" />
                    <span className="text-[10px] text-[#5a3a5a] font-mono leading-tight">
                      Launch Minecraft to<br/>see real stats from<br/>your session log
                    </span>
                  </div>
                )}

                <div className="mt-auto pt-3 border-t border-white/[0.06]">
                  <div className="text-[9px] font-black tracking-[0.2em] text-[#5a3a5a] font-sans-ui mb-2">PROCESS</div>
                  {mcMetrics ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <Gauge className="h-3 w-3 text-[#ff7a3d]" />
                        <div className="flex-1 h-1.5 bg-[#241528] rounded-full overflow-hidden">
                          <div className="h-full bg-[#ff7a3d] rounded-full transition-all" style={{ width: `${Math.min(100, mcMetrics.cpuPercent)}%` }} />
                        </div>
                        <span className="text-[9px] text-[#8a6577] font-mono w-8 text-right">{mcMetrics.cpuPercent.toFixed(0)}%</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Layers className="h-3 w-3 text-[#6c8bff]" />
                        <div className="flex-1 h-1.5 bg-[#241528] rounded-full overflow-hidden">
                          <div className="h-full bg-[#6c8bff] rounded-full transition-all" style={{ width: `${Math.min(100, (mcMetrics.ramMB / 4096) * 100)}%` }} />
                        </div>
                        <span className="text-[9px] text-[#8a6577] font-mono w-12 text-right">{mcMetrics.ramMB}MB</span>
                      </div>
                    </div>
                  ) : (
                    <span className="text-[9px] text-[#4a2a4a] font-mono">No process found</span>
                  )}
                </div>
              </div>

              {/* Right: Assist Controls */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5">

                {/* 0. Section: Auto Totem & Turtle Master (Auto Turtme / Offhand Assist) */}
                <div className="p-3.5 rounded-2xl bg-[#120a18] border border-[#ffd166]/30 shadow-[0_0_15px_rgba(255,209,102,0.08)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${pvpAssist.autoTotemEnabled ? 'bg-[#ffd166]/20 text-[#ffd166]' : 'bg-[#241528] text-[#5a3a5a]'}`}>
                        <ShieldAlert className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#fff3e8] font-sans-ui">Auto Totem & Turtle Master (Auto Turtme)</span>
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-[#ffd166]/15 text-[#ffd166] border border-[#ffd166]/30">
                            OFFHAND ASSIST
                          </span>
                        </div>
                        <p className="text-[10px] text-[#8a6577] font-mono">Auto-equips Totem of Undying, Turtle Master pot, or Gapple to offhand</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setPvp('autoTotemEnabled', !pvpAssist.autoTotemEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ease-in-out ${
                        pvpAssist.autoTotemEnabled ? 'bg-[#ffd166]' : 'bg-[#241528]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#170f1a] shadow-sm transition duration-150 ease-in-out ${
                          pvpAssist.autoTotemEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {pvpAssist.autoTotemEnabled && (
                    <div className="space-y-3 pt-2 border-t border-white/[0.06] animate-in fade-in duration-150">
                      {/* Mode / Item Priority Selector */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#8a6577] font-mono">Offhand Priority</span>
                        <div className="flex items-center gap-1">
                          {[
                            { id: 'totem', label: 'Totem' },
                            { id: 'turtle_pot', label: 'Turtle Pot' },
                            { id: 'gapple', label: 'Golden Apple' },
                            { id: 'shield', label: 'Shield' },
                          ].map(mode => (
                            <button
                              key={mode.id}
                              type="button"
                              onClick={() => setPvp('autoTotemMode', mode.id as any)}
                              className={`px-2 py-1 rounded-lg text-[9px] font-mono transition-all ${
                                pvpAssist.autoTotemMode === mode.id
                                  ? 'bg-[#ffd166]/20 text-[#ffd166] border border-[#ffd166]/40 font-bold'
                                  : 'bg-[#170f1a] text-[#8a6577] border border-white/[0.04]'
                              }`}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Sliders: HP Threshold & Reaction Delay */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>Trigger Threshold</span>
                            <span className="text-[#ffd166] font-bold">{pvpAssist.autoTotemThreshold}% HP</span>
                          </div>
                          <input
                            type="range"
                            min={10}
                            max={90}
                            step={5}
                            value={pvpAssist.autoTotemThreshold}
                            onChange={e => setPvp('autoTotemThreshold', Number(e.target.value))}
                            className="w-full accent-[#ffd166] h-1"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>Swap Delay</span>
                            <span className="text-[#ffd166] font-bold">{pvpAssist.autoTotemDelayMs === 0 ? 'Instant (0ms)' : `${pvpAssist.autoTotemDelayMs}ms`}</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={200}
                            step={25}
                            value={pvpAssist.autoTotemDelayMs}
                            onChange={e => setPvp('autoTotemDelayMs', Number(e.target.value))}
                            className="w-full accent-[#ffd166] h-1"
                          />
                        </div>
                      </div>

                      {/* Secondary Helpers */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => setPvp('autoTurtleMasterEnabled', !pvpAssist.autoTurtleMasterEnabled)}
                          className={`flex items-center justify-between p-2 rounded-xl text-[10px] font-mono border transition-all ${
                            pvpAssist.autoTurtleMasterEnabled
                              ? 'bg-[#ffd166]/10 border-[#ffd166]/40 text-[#ffd166]'
                              : 'bg-[#170f1a] border-white/[0.04] text-[#8a6577]'
                          }`}
                        >
                          <span>Auto Turtle Master Pot</span>
                          <span className="font-bold">{pvpAssist.autoTurtleMasterEnabled ? 'ON' : 'OFF'}</span>
                        </button>

                        <button
                          onClick={() => setPvp('autoTotemInventorySearch', !pvpAssist.autoTotemInventorySearch)}
                          className={`flex items-center justify-between p-2 rounded-xl text-[10px] font-mono border transition-all ${
                            pvpAssist.autoTotemInventorySearch
                              ? 'bg-[#ffd166]/10 border-[#ffd166]/40 text-[#ffd166]'
                              : 'bg-[#170f1a] border-white/[0.04] text-[#8a6577]'
                          }`}
                        >
                          <span>Scan Full Inventory</span>
                          <span className="font-bold">{pvpAssist.autoTotemInventorySearch ? 'ON' : 'OFF'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 1. Section: Player Snaplines / Tracers (Line to All Players) */}
                <div className="p-3.5 rounded-2xl bg-[#120a18] border border-[#ff3d7a]/30 shadow-[0_0_15px_rgba(255,61,122,0.08)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${pvpAssist.tracersEnabled ? 'bg-[#ff3d7a]/20 text-[#ff3d7a]' : 'bg-[#241528] text-[#5a3a5a]'}`}>
                        <Target className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#fff3e8] font-sans-ui">Player Snaplines (Draw Line to All Players)</span>
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-[#ff3d7a]/15 text-[#ff3d7a] border border-[#ff3d7a]/30">
                            TRACERS
                          </span>
                        </div>
                        <p className="text-[10px] text-[#8a6577] font-mono">Draws visual guide lines from screen to all nearby players</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setPvp('tracersEnabled', !pvpAssist.tracersEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ease-in-out ${
                        pvpAssist.tracersEnabled ? 'bg-[#ff3d7a]' : 'bg-[#241528]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#170f1a] shadow-sm transition duration-150 ease-in-out ${
                          pvpAssist.tracersEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {pvpAssist.tracersEnabled && (
                    <div className="space-y-2.5 pt-2 border-t border-white/[0.06] animate-in fade-in duration-150">
                      {/* Origin Selector */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#8a6577] font-mono">Line Origin</span>
                        <div className="flex items-center gap-1">
                          {[
                            { id: 'crosshair', label: 'Crosshair' },
                            { id: 'bottom', label: 'Screen Bottom' },
                            { id: 'top', label: 'Screen Top' },
                          ].map(origin => (
                            <button
                              key={origin.id}
                              type="button"
                              onClick={() => setPvp('tracerOrigin', origin.id as any)}
                              className={`px-2 py-1 rounded-lg text-[9px] font-mono transition-all ${
                                pvpAssist.tracerOrigin === origin.id
                                  ? 'bg-[#ff3d7a]/20 text-[#ff3d7a] border border-[#ff3d7a]/40 font-bold'
                                  : 'bg-[#170f1a] text-[#8a6577] border border-white/[0.04]'
                              }`}
                            >
                              {origin.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Tracer Color Swatches */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#8a6577] font-mono">Line Color</span>
                        <div className="flex items-center gap-1.5">
                          {[
                            { label: 'Crimson', color: '#ff3d7a', bg: 'bg-[#ff3d7a]' },
                            { label: 'Cyan', color: '#00e5ff', bg: 'bg-[#00e5ff]' },
                            { label: 'Sunset', color: '#ff7a3d', bg: 'bg-[#ff7a3d]' },
                            { label: 'Lime', color: '#6bdb84', bg: 'bg-[#6bdb84]' },
                            { label: 'Gold', color: '#ffd166', bg: 'bg-[#ffd166]' },
                            { label: 'Purple', color: '#a855f7', bg: 'bg-[#a855f7]' },
                          ].map(swatch => (
                            <button
                              key={swatch.color}
                              type="button"
                              onClick={() => setPvp('tracerColor', swatch.color)}
                              className={`h-5 w-5 rounded-full ${swatch.bg} transition-transform ${
                                pvpAssist.tracerColor === swatch.color ? 'ring-2 ring-white scale-110 shadow-sm' : 'opacity-70 hover:opacity-100'
                              }`}
                              title={swatch.label}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Line Thickness & Range Slider */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>Line Width</span>
                            <span className="text-[#ff3d7a] font-bold">{pvpAssist.tracerThickness}px</span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={4}
                            step={1}
                            value={pvpAssist.tracerThickness}
                            onChange={e => setPvp('tracerThickness', Number(e.target.value))}
                            className="w-full accent-[#ff3d7a] h-1"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>Max Range</span>
                            <span className="text-[#ff3d7a] font-bold">{pvpAssist.tracerMaxDistance}m</span>
                          </div>
                          <input
                            type="range"
                            min={16}
                            max={256}
                            step={16}
                            value={pvpAssist.tracerMaxDistance}
                            onChange={e => setPvp('tracerMaxDistance', Number(e.target.value))}
                            className="w-full accent-[#ff3d7a] h-1"
                          />
                        </div>
                      </div>

                      {/* Toggles */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => setPvp('tracerPlayersOnly', !pvpAssist.tracerPlayersOnly)}
                          className={`flex items-center justify-between p-2 rounded-xl text-[10px] font-mono border transition-all ${
                            pvpAssist.tracerPlayersOnly
                              ? 'bg-[#ff3d7a]/10 border-[#ff3d7a]/40 text-[#ff3d7a]'
                              : 'bg-[#170f1a] border-white/[0.04] text-[#8a6577]'
                          }`}
                        >
                          <span>Players Only (No Mobs)</span>
                          <span className="font-bold">{pvpAssist.tracerPlayersOnly ? 'ON' : 'OFF'}</span>
                        </button>

                        <button
                          onClick={() => setPvp('tracerShowDistance', !pvpAssist.tracerShowDistance)}
                          className={`flex items-center justify-between p-2 rounded-xl text-[10px] font-mono border transition-all ${
                            pvpAssist.tracerShowDistance
                              ? 'bg-[#ff3d7a]/10 border-[#ff3d7a]/40 text-[#ff3d7a]'
                              : 'bg-[#170f1a] border-white/[0.04] text-[#8a6577]'
                          }`}
                        >
                          <span>Show Distance Tag</span>
                          <span className="font-bold">{pvpAssist.tracerShowDistance ? 'ON' : 'OFF'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Section: Player Bounding Boxes & Hitbox ESP */}
                <div className="p-3.5 rounded-2xl bg-[#120a18] border border-[#00e5ff]/30 shadow-[0_0_15px_rgba(0,229,255,0.08)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${pvpAssist.hitboxEnabled ? 'bg-[#00e5ff]/20 text-[#00e5ff]' : 'bg-[#241528] text-[#5a3a5a]'}`}>
                        <Box className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#fff3e8] font-sans-ui">All Player Boxes (Hitbox ESP)</span>
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-[#00e5ff]/15 text-[#00e5ff] border border-[#00e5ff]/30">
                            F3 + B KEYBIND
                          </span>
                        </div>
                        <p className="text-[10px] text-[#8a6577] font-mono">Render colored 3D boxes and look vector line on all nearby players</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setPvp('hitboxEnabled', !pvpAssist.hitboxEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ease-in-out ${
                        pvpAssist.hitboxEnabled ? 'bg-[#00e5ff]' : 'bg-[#241528]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#170f1a] shadow-sm transition duration-150 ease-in-out ${
                          pvpAssist.hitboxEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {pvpAssist.hitboxEnabled && (
                    <div className="space-y-2.5 pt-2 border-t border-white/[0.06] animate-in fade-in duration-150">
                      {/* Box Color Swatches */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#8a6577] font-mono">Box Color</span>
                        <div className="flex items-center gap-1.5">
                          {[
                            { label: 'Cyan', color: '#00e5ff', bg: 'bg-[#00e5ff]' },
                            { label: 'Sunset', color: '#ff7a3d', bg: 'bg-[#ff7a3d]' },
                            { label: 'Lime', color: '#6bdb84', bg: 'bg-[#6bdb84]' },
                            { label: 'Crimson', color: '#ff3d7a', bg: 'bg-[#ff3d7a]' },
                            { label: 'Gold', color: '#ffd166', bg: 'bg-[#ffd166]' },
                            { label: 'Purple', color: '#a855f7', bg: 'bg-[#a855f7]' },
                          ].map(swatch => (
                            <button
                              key={swatch.color}
                              type="button"
                              onClick={() => setPvp('hitboxColor', swatch.color)}
                              className={`h-5 w-5 rounded-full ${swatch.bg} transition-transform ${
                                pvpAssist.hitboxColor === swatch.color ? 'ring-2 ring-white scale-110 shadow-sm' : 'opacity-70 hover:opacity-100'
                              }`}
                              title={swatch.label}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Line Thickness Slider */}
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] text-[#8a6577] font-mono w-24">Line Thickness</span>
                        <input
                          type="range"
                          min={1}
                          max={4}
                          step={1}
                          value={pvpAssist.hitboxThickness}
                          onChange={e => setPvp('hitboxThickness', Number(e.target.value))}
                          className="flex-1 accent-[#00e5ff] h-1"
                        />
                        <span className="text-[10px] font-bold text-[#00e5ff] font-mono w-8 text-right">{pvpAssist.hitboxThickness}px</span>
                      </div>

                      {/* Toggles */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => setPvp('hitboxShowEyeVector', !pvpAssist.hitboxShowEyeVector)}
                          className={`flex items-center justify-between p-2 rounded-xl text-[10px] font-mono border transition-all ${
                            pvpAssist.hitboxShowEyeVector
                              ? 'bg-[#00e5ff]/10 border-[#00e5ff]/40 text-[#00e5ff]'
                              : 'bg-[#170f1a] border-white/[0.04] text-[#8a6577]'
                          }`}
                        >
                          <span>Eye Look Vector</span>
                          <span className="font-bold">{pvpAssist.hitboxShowEyeVector ? 'ON' : 'OFF'}</span>
                        </button>

                        <button
                          onClick={() => setPvp('hitboxPlayersOnly', !pvpAssist.hitboxPlayersOnly)}
                          className={`flex items-center justify-between p-2 rounded-xl text-[10px] font-mono border transition-all ${
                            pvpAssist.hitboxPlayersOnly
                              ? 'bg-[#00e5ff]/10 border-[#00e5ff]/40 text-[#00e5ff]'
                              : 'bg-[#170f1a] border-white/[0.04] text-[#8a6577]'
                          }`}
                        >
                          <span>Players Only (Filter Mobs)</span>
                          <span className="font-bold">{pvpAssist.hitboxPlayersOnly ? 'ON' : 'OFF'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section: Entity RGB Box Overlay & Filter Customizer */}
                <div className="p-3.5 rounded-2xl bg-[#120a18] border border-[#00f0ff]/30 shadow-[0_0_15px_rgba(0,240,255,0.08)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-gradient-to-tr from-[#00f0ff] via-[#a855f7] to-[#ff007f] p-0.5 shadow-md">
                        <div className="h-full w-full bg-[#170f1a] rounded-[10px] flex items-center justify-center">
                          <Box className="h-4 w-4 text-[#00f0ff]" />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#fff3e8] font-sans-ui">Entity RGB Box Overlay & Filters</span>
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/30">
                            RGB BOX & ENTITY SELECTOR
                          </span>
                        </div>
                        <p className="text-[10px] text-[#8a6577] font-mono">Draw 3D RGB chroma boxes and choose which entity types to show or hide</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setPvp('entityRgbBoxEnabled', !pvpAssist.entityRgbBoxEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ease-in-out ${
                        pvpAssist.entityRgbBoxEnabled ? 'bg-gradient-to-r from-[#00f0ff] to-[#a855f7]' : 'bg-[#241528]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#170f1a] shadow-sm transition duration-150 ease-in-out ${
                          pvpAssist.entityRgbBoxEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {pvpAssist.entityRgbBoxEnabled && (
                    <div className="space-y-3 pt-2 border-t border-white/[0.06] animate-in fade-in duration-150">
                      {/* Entity Filters: Choose Which Entities to Show or Hide */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-[#fff3e8] font-mono">Entity Target Filters (Show / Hide)</span>
                          <span className="text-[9px] text-[#8a6577] font-mono">Click to toggle</span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {[
                            { key: 'entityFilterPlayers', label: 'Players', color: '#00f0ff', icon: User },
                            { key: 'entityFilterHostile', label: 'Hostile Mobs', color: '#ff3d7a', icon: Skull },
                            { key: 'entityFilterCrystals', label: 'End Crystals (CPvP)', color: '#a855f7', icon: Flame },
                            { key: 'entityFilterItems', label: 'Dropped Items', color: '#ffd166', icon: Box },
                            { key: 'entityFilterProjectiles', label: 'Projectiles', color: '#00e5ff', icon: Crosshair },
                            { key: 'entityFilterAnimals', label: 'Passive Animals', color: '#6bdb84', icon: Heart },
                            { key: 'entityFilterVehicles', label: 'Vehicles (Boats/Carts)', color: '#ff7a3d', icon: Move },
                          ].map(item => {
                            const active = (pvpAssist as any)[item.key];
                            const ItemIcon = item.icon;
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() => setPvp(item.key as any, !active)}
                                className={`p-2 rounded-xl text-[10px] font-mono border text-left flex items-center justify-between gap-1.5 transition-all ${
                                  active
                                    ? 'bg-[#1a0f1e] border-white/20 text-[#fff3e8] shadow-sm'
                                    : 'bg-[#120a15] border-white/[0.04] text-[#5a3a5a] opacity-60'
                                }`}
                              >
                                <span className="truncate flex items-center gap-1.5">
                                  <ItemIcon className="h-3 w-3 flex-shrink-0" style={{ color: active ? item.color : '#5a3a5a' }} />
                                  {item.label}
                                </span>
                                <span className="font-bold text-[8px] flex-shrink-0" style={{ color: active ? item.color : '#5a3a5a' }}>
                                  {active ? 'SHOW' : 'HIDE'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Sliders: Thickness & Speed */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="space-y-1 p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>RGB Box Thickness</span>
                            <span className="text-[#00f0ff] font-bold">{pvpAssist.entityRgbThickness}px</span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={4}
                            step={1}
                            value={pvpAssist.entityRgbThickness}
                            onChange={e => setPvp('entityRgbThickness', Number(e.target.value))}
                            className="w-full accent-[#00f0ff] h-1"
                          />
                        </div>

                        <div className="space-y-1 p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>Chroma Rainbow Cycle</span>
                            <span className="text-[#a855f7] font-bold">{pvpAssist.entityRgbSpeed}x Speed</span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={10}
                            step={1}
                            value={pvpAssist.entityRgbSpeed}
                            onChange={e => setPvp('entityRgbSpeed', Number(e.target.value))}
                            className="w-full accent-[#a855f7] h-1"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Section: Player RGB Highlight Overlay & Chroma Chams */}
                <div className="p-3.5 rounded-2xl bg-[#120a18] border border-[#ff007f]/30 shadow-[0_0_15px_rgba(255,0,127,0.1)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-gradient-to-tr from-[#ff007f] via-[#a855f7] to-[#00f0ff] p-0.5 shadow-md">
                        <div className="h-full w-full bg-[#170f1a] rounded-[10px] flex items-center justify-center">
                          <Sparkles className="h-4 w-4 text-[#ff007f]" />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#fff3e8] font-sans-ui">Player RGB Highlight & Chroma Chams</span>
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-gradient-to-r from-[#ff007f]/20 via-[#a855f7]/20 to-[#00f0ff]/20 text-[#00f0ff] border border-[#00f0ff]/30 animate-pulse">
                            RGB CHROMA
                          </span>
                        </div>
                        <p className="text-[10px] text-[#8a6577] font-mono">Dynamic rainbow outline, pulsing glow, and through-wall chams on players</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setPvp('playerRgbHighlightEnabled', !pvpAssist.playerRgbHighlightEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ease-in-out ${
                        pvpAssist.playerRgbHighlightEnabled ? 'bg-gradient-to-r from-[#ff007f] to-[#00f0ff]' : 'bg-[#241528]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#170f1a] shadow-sm transition duration-150 ease-in-out ${
                          pvpAssist.playerRgbHighlightEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {pvpAssist.playerRgbHighlightEnabled && (
                    <div className="space-y-2.5 pt-2 border-t border-white/[0.06] animate-in fade-in duration-150">
                      {/* Mode Selector */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-[#8a6577] font-mono">Chroma Mode</span>
                        <div className="flex items-center gap-1">
                          {[
                            { id: 'rainbow_chroma', label: 'Rainbow RGB' },
                            { id: 'pulse_glow', label: 'Pulse Glow' },
                            { id: 'health_dynamic', label: 'Health Dynamic' },
                            { id: 'custom_color', label: 'Neon Solid' },
                          ].map(mode => (
                            <button
                              key={mode.id}
                              type="button"
                              onClick={() => setPvp('playerRgbMode', mode.id as any)}
                              className={`px-2 py-1 rounded-lg text-[9px] font-mono transition-all ${
                                pvpAssist.playerRgbMode === mode.id
                                  ? 'bg-[#00f0ff]/20 text-[#00f0ff] border border-[#00f0ff]/40 font-bold'
                                  : 'bg-[#170f1a] text-[#8a6577] border border-white/[0.04]'
                              }`}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Sliders: Speed & Alpha Opacity */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="space-y-1 p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>RGB Cycle Speed</span>
                            <span className="text-[#00f0ff] font-bold">{pvpAssist.playerRgbSpeed}x</span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={10}
                            step={1}
                            value={pvpAssist.playerRgbSpeed}
                            onChange={e => setPvp('playerRgbSpeed', Number(e.target.value))}
                            className="w-full accent-[#00f0ff] h-1"
                          />
                        </div>

                        <div className="space-y-1 p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>Glow Intensity / Alpha</span>
                            <span className="text-[#ff007f] font-bold">{pvpAssist.playerRgbAlpha}%</span>
                          </div>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            step={5}
                            value={pvpAssist.playerRgbAlpha}
                            onChange={e => setPvp('playerRgbAlpha', Number(e.target.value))}
                            className="w-full accent-[#ff007f] h-1"
                          />
                        </div>
                      </div>

                      {/* Through-Walls Chams & Hitbox Sync Toggles */}
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          onClick={() => setPvp('playerRgbThroughWalls', !pvpAssist.playerRgbThroughWalls)}
                          className={`flex items-center justify-between p-2 rounded-xl text-[10px] font-mono border transition-all ${
                            pvpAssist.playerRgbThroughWalls
                              ? 'bg-[#00f0ff]/10 border-[#00f0ff]/40 text-[#00f0ff]'
                              : 'bg-[#170f1a] border-white/[0.04] text-[#8a6577]'
                          }`}
                        >
                          <span>Through-Walls Chams</span>
                          <span className="font-bold">{pvpAssist.playerRgbThroughWalls ? 'ON' : 'OFF'}</span>
                        </button>

                        <button
                          onClick={() => setPvp('playerRgbHitboxSync', !pvpAssist.playerRgbHitboxSync)}
                          className={`flex items-center justify-between p-2 rounded-xl text-[10px] font-mono border transition-all ${
                            pvpAssist.playerRgbHitboxSync
                              ? 'bg-[#ff007f]/10 border-[#ff007f]/40 text-[#ff007f]'
                              : 'bg-[#170f1a] border-white/[0.04] text-[#8a6577]'
                          }`}
                        >
                          <span>Sync RGB to Hitboxes</span>
                          <span className="font-bold">{pvpAssist.playerRgbHitboxSync ? 'ON' : 'OFF'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Section: Ore Highlighter & Glowing Resource Outlines */}
                <div className="p-3.5 rounded-2xl bg-[#120a18] border border-[#00f0ff]/30 shadow-[0_0_15px_rgba(0,240,255,0.08)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className={`h-8 w-8 rounded-xl flex items-center justify-center ${pvpAssist.oreHighlightEnabled ? 'bg-[#00f0ff]/20 text-[#00f0ff]' : 'bg-[#241528] text-[#5a3a5a]'}`}>
                        <Gem className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#fff3e8] font-sans-ui">Ore Highlighter & Resource Glow</span>
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-[#00f0ff]/15 text-[#00f0ff] border border-[#00f0ff]/30">
                            DIAMOND / IRON / GOLD
                          </span>
                        </div>
                        <p className="text-[10px] text-[#8a6577] font-mono">Highlights Diamond, Iron, Netherite, Gold & Emerald ores with glowing outlines</p>
                      </div>
                    </div>

                    <button
                      onClick={() => setPvp('oreHighlightEnabled', !pvpAssist.oreHighlightEnabled)}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-150 ease-in-out ${
                        pvpAssist.oreHighlightEnabled ? 'bg-[#00f0ff]' : 'bg-[#241528]'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#170f1a] shadow-sm transition duration-150 ease-in-out ${
                          pvpAssist.oreHighlightEnabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {pvpAssist.oreHighlightEnabled && (
                    <div className="space-y-3 pt-2 border-t border-white/[0.06] animate-in fade-in duration-150">
                      {/* Individual Ore Pills */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] text-[#8a6577] font-mono">Highlight Active Ores</span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {[
                            { key: 'oreDiamond', label: 'Diamond', color: '#00f0ff', bg: 'bg-[#00f0ff]/15', border: 'border-[#00f0ff]/40', text: 'text-[#00f0ff]' },
                            { key: 'oreIron', label: 'Iron Ore', color: '#e2d3c2', bg: 'bg-[#e2d3c2]/15', border: 'border-[#e2d3c2]/40', text: 'text-[#e2d3c2]' },
                            { key: 'oreNetherite', label: 'Netherite', color: '#a35050', bg: 'bg-[#a35050]/15', border: 'border-[#a35050]/40', text: 'text-[#e07a7a]' },
                            { key: 'oreGold', label: 'Gold Ore', color: '#ffd700', bg: 'bg-[#ffd700]/15', border: 'border-[#ffd700]/40', text: 'text-[#ffd700]' },
                            { key: 'oreEmerald', label: 'Emerald', color: '#50c878', bg: 'bg-[#50c878]/15', border: 'border-[#50c878]/40', text: 'text-[#50c878]' },
                            { key: 'oreLapis', label: 'Lapis', color: '#1e90ff', bg: 'bg-[#1e90ff]/15', border: 'border-[#1e90ff]/40', text: 'text-[#6ca8ff]' },
                            { key: 'oreRedstone', label: 'Redstone', color: '#ff2222', bg: 'bg-[#ff2222]/15', border: 'border-[#ff2222]/40', text: 'text-[#ff4444]' },
                            { key: 'oreCoal', label: 'Coal Ore', color: '#777777', bg: 'bg-[#777777]/15', border: 'border-[#777777]/40', text: 'text-[#aaaaaa]' },
                          ].map(ore => {
                            const isEnabled = (pvpAssist as any)[ore.key];
                            return (
                              <button
                                key={ore.key}
                                type="button"
                                onClick={() => setPvp(ore.key as any, !isEnabled)}
                                className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-[10px] font-mono border transition-all ${
                                  isEnabled
                                    ? `${ore.bg} ${ore.border} ${ore.text} font-bold shadow-sm`
                                    : 'bg-[#170f1a] border-white/[0.04] text-[#5a3a5a] opacity-50 hover:opacity-80'
                                }`}
                              >
                                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: ore.color }} />
                                <span className="truncate">{ore.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Glow Range & Outline Sliders */}
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>Glow Distance</span>
                            <span className="text-[#00f0ff] font-bold">{pvpAssist.oreGlowDistance} blocks</span>
                          </div>
                          <input
                            type="range"
                            min={8}
                            max={64}
                            step={8}
                            value={pvpAssist.oreGlowDistance}
                            onChange={e => setPvp('oreGlowDistance', Number(e.target.value))}
                            className="w-full accent-[#00f0ff] h-1"
                          />
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                            <span>Glow Thickness</span>
                            <span className="text-[#00f0ff] font-bold">{pvpAssist.oreOutlineThickness}px</span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={3}
                            step={1}
                            value={pvpAssist.oreOutlineThickness}
                            onChange={e => setPvp('oreOutlineThickness', Number(e.target.value))}
                            className="w-full accent-[#00f0ff] h-1"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 4. Section: Player Health, Hunger & Armor % Alerts */}
                <div className="p-3.5 rounded-2xl bg-[#120a18] border border-[#6bdb84]/30 shadow-[0_0_15px_rgba(107,219,132,0.08)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-[#6bdb84]/20 text-[#6bdb84]">
                        <Bell className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#fff3e8] font-sans-ui">Health, Hunger & Armor % Alerts</span>
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-[#6bdb84]/15 text-[#6bdb84] border border-[#6bdb84]/30">
                            PVP STATUS
                          </span>
                        </div>
                        <p className="text-[10px] text-[#8a6577] font-mono">Live on-screen warnings for HP drop, hunger depletion, and armor durability %</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-1 border-t border-white/[0.06]">
                    {/* Grid of Alert Toggles */}
                    <div className="grid grid-cols-2 gap-2">
                      {/* Health Alert Button */}
                      <button
                        onClick={() => setPvp('healthAlertEnabled', !pvpAssist.healthAlertEnabled)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                          pvpAssist.healthAlertEnabled
                            ? 'bg-[#1a0d1f] border-[#ff3d7a]/40 text-[#fff3e8]'
                            : 'bg-[#170f1a] border-white/[0.04] text-[#5a3a5a]'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${pvpAssist.healthAlertEnabled ? 'text-[#ff3d7a]' : 'text-[#5a3a5a]'}`} />
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold font-sans-ui truncate">Low HP Alert</div>
                          <div className="text-[9px] text-[#8a6577] font-mono">Warn at {pvpAssist.healthAlertThreshold}% HP</div>
                        </div>
                        <span className={`ml-auto text-[9px] font-bold font-mono ${pvpAssist.healthAlertEnabled ? 'text-[#ff3d7a]' : 'text-[#5a3a5a]'}`}>
                          {pvpAssist.healthAlertEnabled ? 'ON' : 'OFF'}
                        </span>
                      </button>

                      {/* Hunger Alert Button */}
                      <button
                        onClick={() => setPvp('hungerAlertEnabled', !pvpAssist.hungerAlertEnabled)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                          pvpAssist.hungerAlertEnabled
                            ? 'bg-[#1a0d1f] border-[#ff7a3d]/40 text-[#fff3e8]'
                            : 'bg-[#170f1a] border-white/[0.04] text-[#5a3a5a]'
                        }`}
                      >
                        <Utensils className={`h-4 w-4 ${pvpAssist.hungerAlertEnabled ? 'text-[#ff7a3d]' : 'text-[#5a3a5a]'}`} />
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold font-sans-ui truncate">Hunger Alert</div>
                          <div className="text-[9px] text-[#8a6577] font-mono">Warn at {pvpAssist.hungerAlertThreshold}% food</div>
                        </div>
                        <span className={`ml-auto text-[9px] font-bold font-mono ${pvpAssist.hungerAlertEnabled ? 'text-[#ff7a3d]' : 'text-[#5a3a5a]'}`}>
                          {pvpAssist.hungerAlertEnabled ? 'ON' : 'OFF'}
                        </span>
                      </button>

                      {/* Armor Alert Button */}
                      <button
                        onClick={() => setPvp('armorAlertEnabled', !pvpAssist.armorAlertEnabled)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                          pvpAssist.armorAlertEnabled
                            ? 'bg-[#1a0d1f] border-[#6bdb84]/40 text-[#fff3e8]'
                            : 'bg-[#170f1a] border-white/[0.04] text-[#5a3a5a]'
                        }`}
                      >
                        <Shield className={`h-4 w-4 ${pvpAssist.armorAlertEnabled ? 'text-[#6bdb84]' : 'text-[#5a3a5a]'}`} />
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold font-sans-ui truncate">Armor % Alert</div>
                          <div className="text-[9px] text-[#8a6577] font-mono">Warn at {pvpAssist.armorAlertThreshold}% dura</div>
                        </div>
                        <span className={`ml-auto text-[9px] font-bold font-mono ${pvpAssist.armorAlertEnabled ? 'text-[#6bdb84]' : 'text-[#5a3a5a]'}`}>
                          {pvpAssist.armorAlertEnabled ? 'ON' : 'OFF'}
                        </span>
                      </button>

                      {/* All Players HP & Armor Tags */}
                      <button
                        onClick={() => setPvp('allPlayersHealthTags', !pvpAssist.allPlayersHealthTags)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                          pvpAssist.allPlayersHealthTags
                            ? 'bg-[#1a0d1f] border-[#00e5ff]/40 text-[#fff3e8]'
                            : 'bg-[#170f1a] border-white/[0.04] text-[#5a3a5a]'
                        }`}
                      >
                        <Activity className={`h-4 w-4 ${pvpAssist.allPlayersHealthTags ? 'text-[#00e5ff]' : 'text-[#5a3a5a]'}`} />
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold font-sans-ui truncate">All Players HP Tag</div>
                          <div className="text-[9px] text-[#8a6577] font-mono">Show HP & Armor % above heads</div>
                        </div>
                        <span className={`ml-auto text-[9px] font-bold font-mono ${pvpAssist.allPlayersHealthTags ? 'text-[#00e5ff]' : 'text-[#5a3a5a]'}`}>
                          {pvpAssist.allPlayersHealthTags ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    </div>

                    {/* Sliders for Thresholds */}
                    <div className="grid grid-cols-3 gap-2.5 pt-1">
                      {/* Health Threshold */}
                      <div className="space-y-1 p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                        <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                          <span>HP Threshold</span>
                          <span className="text-[#ff3d7a] font-bold">{pvpAssist.healthAlertThreshold}%</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={50}
                          step={5}
                          value={pvpAssist.healthAlertThreshold}
                          onChange={e => setPvp('healthAlertThreshold', Number(e.target.value))}
                          className="w-full accent-[#ff3d7a] h-1"
                        />
                      </div>

                      {/* Hunger Threshold */}
                      <div className="space-y-1 p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                        <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                          <span>Hunger Alert</span>
                          <span className="text-[#ff7a3d] font-bold">{pvpAssist.hungerAlertThreshold}%</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={50}
                          step={5}
                          value={pvpAssist.hungerAlertThreshold}
                          onChange={e => setPvp('hungerAlertThreshold', Number(e.target.value))}
                          className="w-full accent-[#ff7a3d] h-1"
                        />
                      </div>

                      {/* Armor Durability Threshold */}
                      <div className="space-y-1 p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                        <div className="flex justify-between text-[9px] font-mono text-[#8a6577]">
                          <span>Armor Dura</span>
                          <span className="text-[#6bdb84] font-bold">{pvpAssist.armorAlertThreshold}%</span>
                        </div>
                        <input
                          type="range"
                          min={5}
                          max={50}
                          step={5}
                          value={pvpAssist.armorAlertThreshold}
                          onChange={e => setPvp('armorAlertThreshold', Number(e.target.value))}
                          className="w-full accent-[#6bdb84] h-1"
                        />
                      </div>
                    </div>

                    {/* Secondary Toggles */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setPvp('enemyHealthAlert', !pvpAssist.enemyHealthAlert)}
                        className={`p-2 rounded-xl text-[9px] font-mono border text-center transition-all ${
                          pvpAssist.enemyHealthAlert ? 'bg-[#ff3d7a]/15 border-[#ff3d7a]/40 text-[#ff3d7a] font-bold' : 'bg-[#170f1a] border-white/[0.04] text-[#5a3a5a]'
                        }`}
                      >
                        Target Low HP Alert: {pvpAssist.enemyHealthAlert ? 'ON' : 'OFF'}
                      </button>

                      <button
                        onClick={() => setPvp('hungerAutoEatReminder', !pvpAssist.hungerAutoEatReminder)}
                        className={`p-2 rounded-xl text-[9px] font-mono border text-center transition-all ${
                          pvpAssist.hungerAutoEatReminder ? 'bg-[#ff7a3d]/15 border-[#ff7a3d]/40 text-[#ff7a3d] font-bold' : 'bg-[#170f1a] border-white/[0.04] text-[#5a3a5a]'
                        }`}
                      >
                        Eat Reminder: {pvpAssist.hungerAutoEatReminder ? 'ON' : 'OFF'}
                      </button>

                      <button
                        onClick={() => setPvp('armorBrokenAlert', !pvpAssist.armorBrokenAlert)}
                        className={`p-2 rounded-xl text-[9px] font-mono border text-center transition-all ${
                          pvpAssist.armorBrokenAlert ? 'bg-[#6bdb84]/15 border-[#6bdb84]/40 text-[#6bdb84] font-bold' : 'bg-[#170f1a] border-white/[0.04] text-[#5a3a5a]'
                        }`}
                      >
                        Piece Break Alarm: {pvpAssist.armorBrokenAlert ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Section: Combat Tracking */}
                <div className="text-[9px] font-black tracking-[0.2em] text-[#5a3a5a] font-sans-ui">COMBAT TRACKING</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'comboTracker', label: 'Combo Tracker', desc: 'Count hit streak', icon: Swords },
                    { key: 'reachDisplay', label: 'Reach Display', desc: 'Show attack range', icon: ChevronRight },
                    { key: 'potionAlertEnabled', label: 'Potion Alert', desc: 'Warn when potion expires', icon: Sparkles },
                    { key: 'hpBarEnhanced', label: 'Enhanced HP Bar', desc: 'Color gradient HP display', icon: Heart },
                    { key: 'attackCooldownBar', label: 'Attack Cooldown Bar', desc: 'Visual cooldown indicator', icon: Clock },
                  ].map(({ key, label, desc, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => setPvp(key as any, !pvpAssist[key as keyof PvpAssistConfig])}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        (pvpAssist as any)[key]
                          ? 'bg-[#1a0d1f] border-[#ff3d7a]/40 shadow-[0_0_10px_rgba(255,61,122,0.1)]'
                          : 'bg-[#120a15] border-white/[0.05] hover:border-white/[0.12]'
                      }`}
                    >
                      <div className={`h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0 ${(pvpAssist as any)[key] ? 'bg-[#ff3d7a]/20' : 'bg-[#241528]'}`}>
                        <Icon className={`h-3.5 w-3.5 ${(pvpAssist as any)[key] ? 'text-[#ff3d7a]' : 'text-[#5a3a5a]'}`} />
                      </div>
                      <div className="min-w-0">
                        <div className={`text-[10px] font-black font-sans-ui truncate ${(pvpAssist as any)[key] ? 'text-[#fff3e8]' : 'text-[#8a6577]'}`}>{label}</div>
                        <div className="text-[9px] text-[#5a3a5a] font-mono truncate">{desc}</div>
                      </div>
                      <div className={`ml-auto h-4 w-7 rounded-full flex-shrink-0 transition-colors ${(pvpAssist as any)[key] ? 'bg-[#ff3d7a]' : 'bg-[#241528]'}`}>
                        <div className={`h-3 w-3 rounded-full bg-[#170f1a] mt-0.5 transition-transform ${(pvpAssist as any)[key] ? 'translate-x-3.5 mx-0' : 'translate-x-0.5'}`} />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Attack cooldown style */}
                {pvpAssist.attackCooldownBar && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#120a15] border border-white/[0.05]">
                    <Clock className="h-3.5 w-3.5 text-[#6c8bff]" />
                    <span className="text-[10px] text-[#8a6577] font-mono">Cooldown style</span>
                    <div className="ml-auto flex gap-1">
                      {(['bar', 'pie', 'text'] as const).map(s => (
                        <button key={s} onClick={() => setPvp('attackCooldownStyle', s)}
                          className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all ${pvpAssist.attackCooldownStyle === s ? 'bg-[#6c8bff] text-white' : 'bg-[#241528] text-[#5a3a5a] hover:text-[#8a6577]'}`}>
                          {s.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Section: Movement & Sprint */}
                <div className="text-[9px] font-black tracking-[0.2em] text-[#5a3a5a] font-sans-ui pt-1">MOVEMENT & SPRINT</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'sprintResetHelper', label: 'Sprint Reset', desc: 'Auto W-release on hit', icon: Wind },
                    { key: 'autoSprintEnabled', label: 'Auto Sprint', desc: 'Always sprinting', icon: Activity },
                    { key: 'wTapEnabled', label: 'W-Tap Helper', desc: 'Rhythmic sprint pulse', icon: MousePointer2 },
                    { key: 'strafeHelperEnabled', label: 'Strafe Guide', desc: 'Optimal angle hint', icon: Compass },
                  ].map(({ key, label, desc, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => setPvp(key as any, !pvpAssist[key as keyof PvpAssistConfig])}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        (pvpAssist as any)[key]
                          ? 'bg-[#0d1a15] border-[#6bdb84]/40 shadow-[0_0_8px_rgba(107,219,132,0.08)]'
                          : 'bg-[#120a15] border-white/[0.05] hover:border-white/[0.12]'
                      }`}
                    >
                      <div className={`h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0 ${(pvpAssist as any)[key] ? 'bg-[#6bdb84]/20' : 'bg-[#241528]'}`}>
                        <Icon className={`h-3.5 w-3.5 ${(pvpAssist as any)[key] ? 'text-[#6bdb84]' : 'text-[#5a3a5a]'}`} />
                      </div>
                      <div className="min-w-0">
                        <div className={`text-[10px] font-black font-sans-ui truncate ${(pvpAssist as any)[key] ? 'text-[#fff3e8]' : 'text-[#8a6577]'}`}>{label}</div>
                        <div className="text-[9px] text-[#5a3a5a] font-mono truncate">{desc}</div>
                      </div>
                      <div className={`ml-auto h-4 w-7 rounded-full flex-shrink-0 transition-colors ${(pvpAssist as any)[key] ? 'bg-[#6bdb84]' : 'bg-[#241528]'}`}>
                        <div className={`h-3 w-3 rounded-full bg-[#170f1a] mt-0.5 transition-transform ${(pvpAssist as any)[key] ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
                      </div>
                    </button>
                  ))}
                </div>

                {/* Sprint Reset Delay */}
                {pvpAssist.sprintResetHelper && (
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#120a15] border border-white/[0.05]">
                    <Wind className="h-3.5 w-3.5 text-[#6bdb84] flex-shrink-0" />
                    <span className="text-[10px] text-[#8a6577] font-mono flex-shrink-0">Reset delay</span>
                    <input type="range" min={50} max={300} step={10}
                      value={pvpAssist.sprintResetDelay}
                      onChange={e => setPvp('sprintResetDelay', Number(e.target.value))}
                      className="flex-1 accent-[#6bdb84] h-1" />
                    <span className="text-[10px] font-bold text-[#6bdb84] font-mono w-12 text-right">{pvpAssist.sprintResetDelay}ms</span>
                  </div>
                )}

                {pvpAssist.wTapEnabled && (
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#120a15] border border-white/[0.05]">
                    <MousePointer2 className="h-3.5 w-3.5 text-[#6bdb84] flex-shrink-0" />
                    <span className="text-[10px] text-[#8a6577] font-mono flex-shrink-0">W-Tap interval</span>
                    <input type="range" min={50} max={250} step={10}
                      value={pvpAssist.wTapInterval}
                      onChange={e => setPvp('wTapInterval', Number(e.target.value))}
                      className="flex-1 accent-[#6bdb84] h-1" />
                    <span className="text-[10px] font-bold text-[#6bdb84] font-mono w-12 text-right">{pvpAssist.wTapInterval}ms</span>
                  </div>
                )}

                {pvpAssist.strafeHelperEnabled && (
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#120a15] border border-white/[0.05]">
                    <Compass className="h-3.5 w-3.5 text-[#6bdb84] flex-shrink-0" />
                    <span className="text-[10px] text-[#8a6577] font-mono flex-shrink-0">Strafe angle</span>
                    <input type="range" min={25} max={65} step={5}
                      value={pvpAssist.strafeAngle}
                      onChange={e => setPvp('strafeAngle', Number(e.target.value))}
                      className="flex-1 accent-[#6bdb84] h-1" />
                    <span className="text-[10px] font-bold text-[#6bdb84] font-mono w-8 text-right">{pvpAssist.strafeAngle}°</span>
                  </div>
                )}

                {/* Section: Alerts */}
                <div className="text-[9px] font-black tracking-[0.2em] text-[#5a3a5a] font-sans-ui pt-1">ALERTS & NOTIFICATIONS</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { key: 'shieldBreakAlert', label: 'Shield Break Alert', desc: 'Flash when shield breaks', icon: ShieldAlert },
                    { key: 'axeInterruptAlert', label: 'Axe Interrupt Alert', desc: 'Warn when axe disables shield', icon: AlertTriangle },
                    { key: 'criticalAngleHint', label: 'Crit Angle Hint', desc: 'Best crit position overlay', icon: Target },
                  ].map(({ key, label, desc, icon: Icon }) => (
                    <button
                      key={key}
                      onClick={() => setPvp(key as any, !pvpAssist[key as keyof PvpAssistConfig])}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                        (pvpAssist as any)[key]
                          ? 'bg-[#1a1608] border-[#ffb648]/40'
                          : 'bg-[#120a15] border-white/[0.05] hover:border-white/[0.12]'
                      }`}
                    >
                      <div className={`h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0 ${(pvpAssist as any)[key] ? 'bg-[#ffb648]/20' : 'bg-[#241528]'}`}>
                        <Icon className={`h-3.5 w-3.5 ${(pvpAssist as any)[key] ? 'text-[#ffb648]' : 'text-[#5a3a5a]'}`} />
                      </div>
                      <div className="min-w-0">
                        <div className={`text-[10px] font-black font-sans-ui truncate ${(pvpAssist as any)[key] ? 'text-[#fff3e8]' : 'text-[#8a6577]'}`}>{label}</div>
                        <div className="text-[9px] text-[#5a3a5a] font-mono truncate">{desc}</div>
                      </div>
                      <div className={`ml-auto h-4 w-7 rounded-full flex-shrink-0 transition-colors ${(pvpAssist as any)[key] ? 'bg-[#ffb648]' : 'bg-[#241528]'}`}>
                        <div className={`h-3 w-3 rounded-full bg-[#170f1a] mt-0.5 transition-transform ${(pvpAssist as any)[key] ? 'translate-x-3.5' : 'translate-x-0.5'}`} />
                      </div>
                    </button>
                  ))}
                </div>

                {pvpAssist.criticalAngleHint && (
                  <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#120a15] border border-white/[0.05]">
                    <Target className="h-3.5 w-3.5 text-[#ffb648] flex-shrink-0" />
                    <span className="text-[10px] text-[#8a6577] font-mono flex-shrink-0">Crit threshold</span>
                    <input type="range" min={1} max={15} step={1}
                      value={pvpAssist.critAngleThreshold}
                      onChange={e => setPvp('critAngleThreshold', Number(e.target.value))}
                      className="flex-1 accent-[#ffb648] h-1" />
                    <span className="text-[10px] font-bold text-[#ffb648] font-mono w-8 text-right">{pvpAssist.critAngleThreshold}°</span>
                  </div>
                )}

                {/* 5. Section: Tactical Visuals & CPvP Utilities */}
                <div className="p-3.5 rounded-2xl bg-[#120a18] border border-[#a855f7]/30 shadow-[0_0_15px_rgba(168,85,247,0.08)] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl flex items-center justify-center bg-[#a855f7]/20 text-[#a855f7]">
                        <Flame className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#fff3e8] font-sans-ui">Tactical Visuals & Combat Utilities</span>
                          <span className="px-1.5 py-0.2 rounded text-[8px] font-mono font-bold bg-[#a855f7]/15 text-[#a855f7] border border-[#a855f7]/30">
                            TACTICAL
                          </span>
                        </div>
                        <p className="text-[10px] text-[#8a6577] font-mono">Trajectory lines, CPvP Crystal/Anchor helpers, Fullbright, No Hurt Cam & Radar</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1 border-t border-white/[0.06]">
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { key: 'projectileTrajectory', label: 'Pearl & Arrow Arc', desc: 'Predict projectile landing spot', icon: Crosshair, color: '#00e5ff' },
                        { key: 'crystalAnchorAssist', label: 'Crystal & Anchor (CPvP)', desc: 'Explosion radius & auto placement', icon: Flame, color: '#a855f7' },
                        { key: 'fullbrightEnabled', label: 'Fullbright / Night Vision', desc: '1000% gamma lighting in caves', icon: Sun, color: '#ffd166' },
                        { key: 'noHurtCam', label: 'No Hurt Cam Shake', desc: 'Eliminate screen shake on hit', icon: Eye, color: '#6bdb84' },
                        { key: 'cleanVisuals', label: 'Clean Screen Overlays', desc: 'Reduce fire & pumpkin vignette', icon: Wind, color: '#ff7a3d' },
                        { key: 'fastPlaceEnabled', label: 'Fast Place & Crystal Tap', desc: 'Accelerate block/crystal place speed', icon: Zap, color: '#ff3d7a' },
                      ].map(({ key, label, desc, icon: Icon, color }) => {
                        const isEnabled = (pvpAssist as any)[key];
                        return (
                          <button
                            key={key}
                            onClick={() => setPvp(key as any, !isEnabled)}
                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                              isEnabled
                                ? 'bg-[#1a0d1f] border-white/[0.15] text-[#fff3e8]'
                                : 'bg-[#170f1a] border-white/[0.04] text-[#5a3a5a]'
                            }`}
                          >
                            <Icon className="h-4 w-4 flex-shrink-0" style={{ color: isEnabled ? color : '#5a3a5a' }} />
                            <div className="min-w-0">
                              <div className="text-[10px] font-bold font-sans-ui truncate">{label}</div>
                              <div className="text-[9px] text-[#8a6577] font-mono truncate">{desc}</div>
                            </div>
                            <span className="ml-auto text-[9px] font-bold font-mono" style={{ color: isEnabled ? color : '#5a3a5a' }}>
                              {isEnabled ? 'ON' : 'OFF'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Hurt Cam Reduction Slider */}
                    {pvpAssist.noHurtCam && (
                      <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                        <Eye className="h-3.5 w-3.5 text-[#6bdb84] flex-shrink-0" />
                        <span className="text-[10px] text-[#8a6577] font-mono flex-shrink-0">Hurt Cam Reduction</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={10}
                          value={pvpAssist.noHurtCamPercent}
                          onChange={e => setPvp('noHurtCamPercent', Number(e.target.value))}
                          className="flex-1 accent-[#6bdb84] h-1"
                        />
                        <span className="text-[10px] font-bold text-[#6bdb84] font-mono w-10 text-right">{pvpAssist.noHurtCamPercent}%</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom save note */}
                <div className="pt-2 pb-1 text-center text-[9px] text-[#4a2a4a] font-mono">
                  Settings save automatically to <span className="text-[#ff7a3d]">.minecraft/config/clinyes_pvp_assist.json</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {topTab === 'hud_editor' && (
          <div className="flex-1 bg-[#120a15] p-6 flex flex-col justify-between select-none relative overflow-hidden">
            {/* Header Controls */}
            <div className="flex items-center justify-between z-10 bg-black/70 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-xl bg-[#ff7a3d]/20 text-[#ff7a3d] flex items-center justify-center">
                  <Move className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#fff3e8] font-sans-ui">Interactive In-Game HUD Layout</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#6bdb84]/20 border border-[#6bdb84]/40 text-[#6bdb84] text-[9px] font-mono font-bold animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#6bdb84]"></span>
                      REAL-TIME SYNC
                    </span>
                  </div>
                  <span className="text-[10px] text-[#8a6577] font-mono">
                    {draggedElement ? `Dragging [${draggedElement.toUpperCase()}]: (${(hudPositions as any)[draggedElement]?.x}%, ${(hudPositions as any)[draggedElement]?.y}%)` : 'Click and drag any HUD module in real time'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    soundFx.playClick();
                    const resetPos = {
                      fps: { x: 12, y: 12 },
                      cords: { x: 80, y: 12 },
                      armor: { x: 12, y: 65 },
                      keystrokes: { x: 80, y: 65 },
                      potion: { x: 12, y: 35 },
                      cps: { x: 80, y: 45 },
                      crosshair: { x: 50, y: 50 },
                    };
                    syncHudPositions(resetPos);
                    onShowToast('Layout Reset', 'Restored default Lunar HUD positions.', 'info');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#241528] hover:bg-[#3a2138] text-xs font-bold text-[#cda3ae] flex items-center gap-1.5 transition-all"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset Default</span>
                </button>
                <button
                  onClick={() => {
                    soundFx.playSuccess();
                    syncHudPositions(hudPositions);
                    setTopTab('mods');
                    onShowToast('Layout Synchronized', 'HUD layout written to Minecraft live config!', 'success');
                  }}
                  className="px-4 py-1.5 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] text-xs font-bold font-sans-ui shadow-[0_0_15px_rgba(255,122,61,0.4)] transition-all"
                >
                  Save & Apply Live
                </button>
              </div>
            </div>

            {/* Draggable Viewport Canvas */}
            <div 
              ref={canvasRef}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
              className="relative flex-1 my-4 border-2 border-dashed border-white/10 rounded-2xl overflow-hidden bg-gradient-to-b from-[#0e0712] via-[#09040b] to-[#120a15] flex items-center justify-center cursor-crosshair shadow-inner"
            >
              {/* Subtle Grid Guidelines */}
              <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

              {/* Center Crosshair Reference */}
              <div 
                style={{ top: `${hudPositions.crosshair.y}%`, left: `${hudPositions.crosshair.x}%` }}
                onMouseDown={(e) => handleMouseDown('crosshair', e)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 p-2 rounded-lg cursor-move transition-shadow ${draggedElement === 'crosshair' ? 'ring-2 ring-[#ff7a3d] bg-black/80' : 'hover:bg-white/10'}`}
              >
                <div className="relative flex items-center justify-center w-6 h-6">
                  <div className="absolute h-4 w-0.5 bg-[#ff7a3d]" />
                  <div className="absolute w-4 h-0.5 bg-[#ff7a3d]" />
                  <div className="h-1 w-1 rounded-full bg-[#fff3e8]" />
                </div>
              </div>

              {/* FPS & Performance HUD Box */}
              <div 
                style={{ top: `${hudPositions.fps.y}%`, left: `${hudPositions.fps.x}%` }}
                onMouseDown={(e) => handleMouseDown('fps', e)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-black/85 border cursor-move font-mono text-xs font-bold transition-all ${
                  draggedElement === 'fps' 
                    ? 'border-[#ff7a3d] shadow-[0_0_20px_rgba(255,122,61,0.6)] scale-105 z-30' 
                    : 'border-white/20 hover:border-[#ff7a3d] hover:shadow-[0_0_12px_rgba(255,122,61,0.3)] z-20'
                } flex items-center gap-2`}
              >
                <Activity className="h-3.5 w-3.5 text-[#ff7a3d]" />
                <span className="text-[#ffb648]">FPS: 485</span>
                <span className="text-[9px] text-[#8a6577] px-1 py-0.5 rounded bg-white/10">drag</span>
              </div>

              {/* Coordinates, Ping & Direction Box */}
              <div 
                style={{ top: `${hudPositions.cords.y}%`, left: `${hudPositions.cords.x}%` }}
                onMouseDown={(e) => handleMouseDown('cords', e)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-black/85 border cursor-move font-mono text-[10px] transition-all ${
                  draggedElement === 'cords' 
                    ? 'border-[#6bdb84] shadow-[0_0_20px_rgba(107,219,132,0.6)] scale-105 z-30' 
                    : 'border-white/20 hover:border-[#6bdb84] hover:shadow-[0_0_12px_rgba(107,219,132,0.3)] z-20'
                } space-y-0.5`}
              >
                <div className="text-[#fff3e8] font-bold">XYZ: -30, 64, -44 (North)</div>
                <div className="text-[#6bdb84]">Ping: 24ms | TPS: 20.0 | Speed: 6.8 m/s</div>
              </div>

              {/* Armor & Weapon Durability % Box */}
              <div 
                style={{ top: `${hudPositions.armor.y}%`, left: `${hudPositions.armor.x}%` }}
                onMouseDown={(e) => handleMouseDown('armor', e)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-black/85 border cursor-move font-mono text-[10px] transition-all ${
                  draggedElement === 'armor' 
                    ? 'border-[#ffb648] shadow-[0_0_20px_rgba(255,182,72,0.6)] scale-105 z-30' 
                    : 'border-white/20 hover:border-[#ffb648] hover:shadow-[0_0_12px_rgba(255,182,72,0.3)] z-20'
                } space-y-1`}
              >
                <div className="text-[#6bdb84] font-bold flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-[#6bdb84]" /> Diamond Helmet 100%
                </div>
                <div className="text-[#6bdb84] font-bold flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-[#6bdb84]" /> Diamond Chest 98%
                </div>
                <div className="text-[#ffb648] font-bold flex items-center gap-1.5">
                  <Swords className="w-3 h-3 text-[#ffb648]" /> Netherite Sword 92%
                </div>
              </div>

              {/* Keystrokes & CPS Box */}
              <div 
                style={{ top: `${hudPositions.keystrokes.y}%`, left: `${hudPositions.keystrokes.x}%` }}
                onMouseDown={(e) => handleMouseDown('keystrokes', e)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-black/85 border cursor-move transition-all ${
                  draggedElement === 'keystrokes' 
                    ? 'border-[#6c8bff] shadow-[0_0_20px_rgba(108,139,255,0.6)] scale-105 z-30' 
                    : 'border-white/20 hover:border-[#6c8bff] hover:shadow-[0_0_12px_rgba(108,139,255,0.3)] z-20'
                } flex flex-col items-center gap-1`}
              >
                <div className="h-5 w-5 rounded bg-white/20 text-[9px] font-bold text-center leading-5 text-white shadow-sm">W</div>
                <div className="flex gap-1">
                  <div className="h-5 w-5 rounded bg-white/20 text-[9px] font-bold text-center leading-5 text-white shadow-sm">A</div>
                  <div className="h-5 w-5 rounded bg-white/20 text-[9px] font-bold text-center leading-5 text-white shadow-sm">S</div>
                  <div className="h-5 w-5 rounded bg-white/20 text-[9px] font-bold text-center leading-5 text-white shadow-sm">D</div>
                </div>
                <div className="flex gap-1">
                  <div className="h-4 w-7 rounded bg-[#ff7a3d]/60 text-[8px] font-mono text-center leading-4 text-white font-bold">14 CPS</div>
                  <div className="h-4 w-7 rounded bg-white/20 text-[8px] font-mono text-center leading-4 text-white">12 CPS</div>
                </div>
              </div>

              {/* Potion Effects Overlay Box */}
              <div 
                style={{ top: `${hudPositions.potion.y}%`, left: `${hudPositions.potion.x}%` }}
                onMouseDown={(e) => handleMouseDown('potion', e)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 p-2 rounded-xl bg-black/85 border cursor-move font-mono text-[9px] transition-all ${
                  draggedElement === 'potion' 
                    ? 'border-[#ff3d7a] shadow-[0_0_20px_rgba(255,61,122,0.6)] scale-105 z-30' 
                    : 'border-white/20 hover:border-[#ff3d7a] hover:shadow-[0_0_12px_rgba(255,61,122,0.3)] z-20'
                } space-y-1`}
              >
                <div className="flex items-center gap-1 text-[#ffb648]">
                  <Sparkles className="w-2.5 h-2.5" /> Speed II (01:45)
                </div>
                <div className="flex items-center gap-1 text-[#ff3d7a]">
                  <Flame className="w-2.5 h-2.5" /> Strength (02:10)
                </div>
              </div>
            </div>

            {/* Quick Snaps & Preset Layout Bar */}
            <div className="flex items-center justify-between text-xs text-[#8a6577] font-mono bg-black/40 p-2.5 rounded-xl border border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Grid className="w-3.5 h-3.5 text-[#ff7a3d]" />
                <span className="text-[#cda3ae] font-bold">1-Click Snap Layouts:</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const next = {
                      fps: { x: 12, y: 10 },
                      cords: { x: 82, y: 10 },
                      armor: { x: 12, y: 65 },
                      keystrokes: { x: 82, y: 65 },
                      potion: { x: 12, y: 32 },
                      cps: { x: 82, y: 45 },
                      crosshair: { x: 50, y: 50 },
                    };
                    syncHudPositions(next);
                    soundFx.playClick();
                    onShowToast('Snapped', 'Applied Lunar Classic Layout.', 'info');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#241528] hover:bg-[#3a2138] text-white text-[11px] font-bold transition-all"
                >
                  Lunar Classic
                </button>
                <button
                  onClick={() => {
                    const next = {
                      fps: { x: 12, y: 10 },
                      cords: { x: 82, y: 10 },
                      armor: { x: 12, y: 78 },
                      keystrokes: { x: 82, y: 78 },
                      potion: { x: 12, y: 35 },
                      cps: { x: 82, y: 50 },
                      crosshair: { x: 50, y: 50 },
                    };
                    syncHudPositions(next);
                    soundFx.playClick();
                    onShowToast('Snapped', 'Applied Bottom Corners Packed Layout.', 'info');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#241528] hover:bg-[#3a2138] text-white text-[11px] font-bold transition-all"
                >
                  Bottom Corners
                </button>
                <button
                  onClick={() => {
                    const next = {
                      fps: { x: 82, y: 10 },
                      cords: { x: 82, y: 22 },
                      armor: { x: 82, y: 50 },
                      keystrokes: { x: 82, y: 78 },
                      potion: { x: 12, y: 10 },
                      cps: { x: 82, y: 36 },
                      crosshair: { x: 50, y: 50 },
                    };
                    syncHudPositions(next);
                    soundFx.playClick();
                    onShowToast('Snapped', 'Applied Right Streamer Deck Layout.', 'info');
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#241528] hover:bg-[#3a2138] text-white text-[11px] font-bold transition-all"
                >
                  Right Streamer Deck
                </button>
              </div>
            </div>
          </div>
        )}

        {topTab === 'presets' && (
          <div className="flex-1 bg-[#1a0f1d] p-6 overflow-y-auto space-y-4">
            <h3 className="text-sm font-black text-[#fff3e8] font-sans-ui flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#ffb648]" />
              1-Click Lunar Optimization Profiles
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  id: 'pvp',
                  name: 'Competitive PvP Suite',
                  desc: 'Maximized combat responsiveness with Armor % Durability, 1.7 Block-Hitting, Low Fire, Keystrokes, and Fullbright.',
                  icon: Swords,
                  badge: 'PVP TOURNAMENT',
                  color: 'from-[#ff7a3d]/20 to-[#241528]',
                },
                {
                  id: 'survival',
                  name: 'Normal & Survival Hub',
                  desc: 'Explore seamlessly with Shulker Box Tooltips, Dynamic Lights torches, AppleSkin hunger stats, and Minimap waypoints.',
                  icon: Compass,
                  badge: 'SMP SURVIVAL',
                  color: 'from-[#6bdb84]/20 to-[#241528]',
                },
                {
                  id: 'hypixel',
                  name: 'Bedwars & Hypixel Ranker',
                  desc: 'Snappy CPS click counter, potion effect timers, low fire height, and crosshair dynamic spread.',
                  icon: Zap,
                  badge: 'MINIGAMES',
                  color: 'from-[#6c8bff]/20 to-[#241528]',
                },
                {
                  id: 'potato',
                  name: 'Ultra Potato PC Booster',
                  desc: 'Aggressive memory compaction and entity raytrace culling for 300+ FPS on low-end laptops and integrated GPUs.',
                  icon: Flame,
                  badge: 'MAX FPS',
                  color: 'from-[#ffb648]/20 to-[#241528]',
                },
              ].map(preset => {
                const PresetIcon = preset.icon;
                return (
                  <div
                    key={preset.id}
                    className={`p-5 rounded-2xl bg-gradient-to-br ${preset.color} border border-white/[0.08] hover:border-[#ff7a3d]/50 transition-all flex flex-col justify-between space-y-4`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="h-9 w-9 rounded-xl bg-[#170f1a] text-[#ff7a3d] flex items-center justify-center">
                            <PresetIcon className="h-5 w-5" />
                          </div>
                          <h4 className="text-sm font-black text-[#fff3e8] font-sans-ui">{preset.name}</h4>
                        </div>
                        <span className="text-[9px] font-pixel px-2 py-0.5 rounded-full bg-black/40 text-[#ffb648] border border-white/10 font-bold">
                          {preset.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#cda3ae] leading-relaxed">{preset.desc}</p>
                    </div>
                    <button
                      onClick={() => handleApplyPreset(preset.id as any)}
                      className="w-full py-2.5 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] text-xs font-black uppercase tracking-wider block-hover transition-all"
                    >
                      Apply This Profile
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {topTab === 'settings' && (
          <div className="flex-1 bg-[#1a0f1d] p-6 overflow-y-auto space-y-6">
            <h3 className="text-sm font-black text-[#fff3e8] font-sans-ui flex items-center gap-2">
              <Settings className="h-4 w-4 text-[#ff7a3d]" />
              Lunar Client Global Configuration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-[#241528] border border-white/[0.06] space-y-4">
                <h4 className="text-xs font-bold text-[#fff3e8] uppercase tracking-wider flex items-center gap-2">
                  <Move className="w-3.5 h-3.5 text-[#ff7a3d]" />
                  In-Game Live HUD Controls (While Playing)
                </h4>
                <div className="space-y-2.5 text-xs font-mono">
                  <div className="flex items-center justify-between p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                    <div>
                      <div className="text-[#fff3e8] font-bold">In-Game Drag & Drop HUD Editor</div>
                      <div className="text-[10px] text-[#8a6577]">Press to open menu and click "Edit Layout"</div>
                    </div>
                    <kbd className="px-2.5 py-1 rounded-lg bg-[#241528] text-[#ff7a3d] border border-[#ff7a3d]/30 font-bold text-[11px] shadow-sm">Right Shift</kbd>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                    <div>
                      <div className="text-[#fff3e8] font-bold">Chat Command Layout Editor</div>
                      <div className="text-[10px] text-[#8a6577]">Direct in-game chat trigger</div>
                    </div>
                    <kbd className="px-2.5 py-1 rounded-lg bg-[#241528] text-[#ffb648] border border-white/10 font-bold text-[11px]">/widgetsmod</kbd>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                    <div>
                      <div className="text-[#fff3e8] font-bold">Pause Menu & Mod Configs</div>
                      <div className="text-[10px] text-[#8a6577]">Access Simple HUD & Sodium settings</div>
                    </div>
                    <kbd className="px-2.5 py-1 rounded-lg bg-[#241528] text-[#6bdb84] border border-[#6bdb84]/30 font-bold text-[11px]">ESC &rarr; Mods</kbd>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                    <div>
                      <div className="text-[#fff3e8] font-bold">Fullbright Night Vision Toggle</div>
                      <div className="text-[10px] text-[#8a6577]">Instant Gamma 1000% boost</div>
                    </div>
                    <kbd className="px-2.5 py-1 rounded-lg bg-[#241528] text-[#ffb648] border border-white/10 font-bold text-[11px]">Key B</kbd>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-xl bg-[#170f1a] border border-white/[0.04]">
                    <div>
                      <div className="text-[#fff3e8] font-bold">Smooth Cinematic Zoom</div>
                      <div className="text-[10px] text-[#8a6577]">OptiFine / Lunar zoom curve</div>
                    </div>
                    <kbd className="px-2.5 py-1 rounded-lg bg-[#241528] text-[#6c8bff] border border-[#6c8bff]/30 font-bold text-[11px]">Key C</kbd>
                  </div>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-[#241528] border border-white/[0.06] space-y-3">
                <h4 className="text-xs font-bold text-[#fff3e8]">Performance Guard</h4>
                <div className="space-y-2 text-xs font-mono text-[#cda3ae]">
                  <div className="flex items-center justify-between">
                    <span>Sodium Engine</span>
                    <span className="text-[#6bdb84] font-bold">v0.6.5 Enabled</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Entity Occlusion Culling</span>
                    <span className="text-[#6bdb84] font-bold">Active</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Network Lag Optimizer</span>
                    <span className="text-[#6bdb84] font-bold">Krypton Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedModForEdit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-100">
            <div className="w-full max-w-lg rounded-[28px] bg-[#241528] border border-[#ff7a3d]/50 p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#ff7a3d]/20 text-[#ff7a3d] flex items-center justify-center">
                    <Sliders className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#fff3e8] font-sans-ui">{selectedModForEdit.name}</h3>
                    <span className="text-[10px] text-[#ffb648] font-mono capitalize">{selectedModForEdit.category} Module</span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedModForEdit(null)}
                  className="h-8 w-8 rounded-xl bg-[#170f1a] hover:bg-[#3a2138] flex items-center justify-center text-[#8a6577] hover:text-[#fff3e8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-[#cda3ae] leading-relaxed">{selectedModForEdit.description}</p>
              <div className="space-y-4 pt-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#8a6577]">HUD Scale</span>
                    <span className="text-[#ffb648] font-bold">{selectedModForEdit.settings?.scale || 100}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    value={selectedModForEdit.settings?.scale || 100}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setSelectedModForEdit(prev => prev ? {
                        ...prev,
                        settings: { ...prev.settings, scale: val }
                      } : null);
                    }}
                    className="w-full accent-[#ff7a3d] cursor-pointer"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#8a6577]">Background Opacity</span>
                    <span className="text-[#ffb648] font-bold">{selectedModForEdit.settings?.opacity || 75}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={selectedModForEdit.settings?.opacity || 75}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setSelectedModForEdit(prev => prev ? {
                        ...prev,
                        settings: { ...prev.settings, opacity: val }
                      } : null);
                    }}
                    className="w-full accent-[#ff7a3d] cursor-pointer"
                  />
                </div>

                {/* Specific Mod Customization Options */}
                {selectedModForEdit.id === 'armor_hud' && (
                  <div className="p-3.5 rounded-2xl bg-[#170f1a] border border-white/[0.06] space-y-2.5">
                    <h5 className="text-xs font-bold text-[#fff3e8]">Armor HUD Controls</h5>
                    <label className="flex items-center justify-between text-xs text-[#cda3ae] cursor-pointer">
                      <span>Show Durability Percentage (%)</span>
                      <input type="checkbox" defaultChecked className="accent-[#ff7a3d]" />
                    </label>
                    <label className="flex items-center justify-between text-xs text-[#cda3ae] cursor-pointer">
                      <span>Show Armor & Weapon Icons</span>
                      <input type="checkbox" defaultChecked className="accent-[#ff7a3d]" />
                    </label>
                    <label className="flex items-center justify-between text-xs text-[#cda3ae] cursor-pointer">
                      <span>Show In Inventory Screen</span>
                      <input type="checkbox" defaultChecked className="accent-[#ff7a3d]" />
                    </label>
                    <div className="flex items-center justify-between text-xs text-[#cda3ae] pt-1">
                      <span>Orientation</span>
                      <span className="font-mono text-[#ffb648]">Vertical</span>
                    </div>
                  </div>
                )}

                {selectedModForEdit.id === 'keystrokes_hud' && (
                  <div className="p-3.5 rounded-2xl bg-[#170f1a] border border-white/[0.06] space-y-2.5">
                    <h5 className="text-xs font-bold text-[#fff3e8]">Keystrokes Controls</h5>
                    <label className="flex items-center justify-between text-xs text-[#cda3ae] cursor-pointer">
                      <span>Show Movement Keys (WASD)</span>
                      <input type="checkbox" defaultChecked className="accent-[#ff7a3d]" />
                    </label>
                    <label className="flex items-center justify-between text-xs text-[#cda3ae] cursor-pointer">
                      <span>Show Mouse Clicks (LMB / RMB)</span>
                      <input type="checkbox" defaultChecked className="accent-[#ff7a3d]" />
                    </label>
                    <label className="flex items-center justify-between text-xs text-[#cda3ae] cursor-pointer">
                      <span>Show Real-Time CPS Numbers</span>
                      <input type="checkbox" defaultChecked className="accent-[#ff7a3d]" />
                    </label>
                    <label className="flex items-center justify-between text-xs text-[#cda3ae] cursor-pointer">
                      <span>Show Spacebar Jump Key</span>
                      <input type="checkbox" defaultChecked className="accent-[#ff7a3d]" />
                    </label>
                  </div>
                )}

                {selectedModForEdit.id === 'crosshair_customizer' && (
                  <div className="p-3.5 rounded-2xl bg-[#170f1a] border border-white/[0.06] space-y-3">
                    <h5 className="text-xs font-bold text-[#fff3e8]">Crosshair Geometry</h5>
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      {['Cross', 'Dot', 'Circle', 'T-Shape'].map(shape => (
                        <button
                          key={shape}
                          className="py-1.5 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.08] text-[#fff3e8] font-bold"
                        >
                          {shape}
                        </button>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#8a6577]">Crosshair Gap</span>
                        <span className="text-[#ffb648] font-bold">3px</span>
                      </div>
                      <input type="range" min="0" max="15" defaultValue="3" className="w-full accent-[#ff7a3d]" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#8a6577]">Crosshair Size</span>
                        <span className="text-[#ffb648] font-bold">6px</span>
                      </div>
                      <input type="range" min="2" max="20" defaultValue="6" className="w-full accent-[#ff7a3d]" />
                    </div>
                  </div>
                )}

                {selectedModForEdit.id === 'low_fire' && (
                  <div className="p-3.5 rounded-2xl bg-[#170f1a] border border-white/[0.06] space-y-2.5">
                    <h5 className="text-xs font-bold text-[#fff3e8]">Low Fire Controls</h5>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#8a6577]">Screen Flame Height</span>
                        <span className="text-[#ffb648] font-bold">35%</span>
                      </div>
                      <input type="range" min="10" max="100" defaultValue="35" className="w-full accent-[#ff7a3d]" />
                    </div>
                    <label className="flex items-center justify-between text-xs text-[#cda3ae] cursor-pointer">
                      <span>Mute Fire Burning Noise</span>
                      <input type="checkbox" className="accent-[#ff7a3d]" />
                    </label>
                  </div>
                )}

                {selectedModForEdit.id === 'no_hurtcam' && (
                  <div className="p-3.5 rounded-2xl bg-[#170f1a] border border-white/[0.06] space-y-2.5">
                    <h5 className="text-xs font-bold text-[#fff3e8]">Hurt Cam Shake</h5>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#8a6577]">Shake Intensity</span>
                        <span className="text-[#6bdb84] font-bold">0% (Disabled)</span>
                      </div>
                      <input type="range" min="0" max="100" defaultValue="0" className="w-full accent-[#ff7a3d]" />
                    </div>
                  </div>
                )}

                {selectedModForEdit.id === 'fullbright_gamma' && (
                  <div className="p-3.5 rounded-2xl bg-[#170f1a] border border-white/[0.06] space-y-2.5">
                    <h5 className="text-xs font-bold text-[#fff3e8]">Fullbright Gamma</h5>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-[#8a6577]">Gamma Multiplier</span>
                        <span className="text-[#ffb648] font-bold">1000%</span>
                      </div>
                      <input type="range" min="100" max="1500" defaultValue="1000" className="w-full accent-[#ff7a3d]" />
                    </div>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3 pt-3">
                <button
                  onClick={() => setSelectedModForEdit(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#170f1a] hover:bg-[#3a2138] text-[#cda3ae] text-xs font-bold font-sans-ui"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    soundFx.playSuccess();
                    setSelectedModForEdit(null);
                    onShowToast('Settings Saved', `Updated configuration for ${selectedModForEdit.name}.`, 'success');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] font-bold text-xs font-sans-ui"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

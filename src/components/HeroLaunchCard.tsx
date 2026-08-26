import {
  Play,
  RotateCcw,
  Square,
  ChevronRight,
  CheckCircle2,
  Download,
  Flame,
  Activity,
  Bug
} from 'lucide-react';
import type { LaunchStage, Profile } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface HeroLaunchCardProps {
  profile: Profile;
  stage: LaunchStage;
  progress: number;
  onLaunch: (debugMode?: boolean) => void;
  onCancel: () => void;
  onOpenProfiles: () => void;
  onOpenDownloader?: () => void;
  onOpenDeepDebug?: () => void;
  onOpenLunarMenu?: () => void;
}

export const HeroLaunchCard = ({
  profile,
  stage,
  progress,
  onLaunch,
  onCancel,
  onOpenProfiles,
  onOpenDownloader,
  onOpenDeepDebug,
  onOpenLunarMenu,
}: HeroLaunchCardProps) => {
  const isLaunching = stage !== 'idle' && stage !== 'running';
  const isRunning = stage === 'running';

  const getStageTitle = () => {
    switch (stage) {
      case 'verifying':
        return 'Verifying Game Files';
      case 'downloading':
        return 'Downloading Libraries';
      case 'allocating':
        return `Allocating ${profile.ramGb} GB RAM`;
      case 'starting':
        return 'Starting Minecraft';
      case 'running':
        return 'Minecraft Running';
      default:
        return 'Ready to Play';
    }
  };

  const getStageStep = () => {
    switch (stage) {
      case 'verifying': return 1;
      case 'downloading': return 2;
      case 'allocating': return 3;
      case 'starting': return 4;
      case 'running': return 4;
      default: return 0;
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[24px] bg-[#2e1a30]/95 card-rim-warm rtx-shadow-lg p-6 sm:p-8 transition-all duration-200">
      {/* Warm Sunset Key-Light Bloom */}
      <div
        className="absolute -top-16 -right-16 w-80 h-80 rounded-full opacity-35 blur-3xl pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(255, 122, 61, 0.45) 0%, rgba(255, 182, 72, 0.15) 50%, transparent 75%)',
        }}
      />

      <div className="relative z-10 flex flex-col justify-between min-h-[210px]">
        {/* Top Eyebrow Badges & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Pixel Font Eyebrow Tag for Version */}
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[9px] font-pixel text-[#ffd166] border border-[#ff7a3d]/40 shadow-sm"
              style={{
                background: 'linear-gradient(135deg, rgba(255, 122, 61, 0.22) 0%, rgba(46, 26, 48, 0.8) 100%)',
              }}
            >
              <Flame className="h-3 w-3 text-[#ff7a3d]" />
              {profile.loader.toUpperCase()} {profile.gameVersion}
            </span>

            {/* RAM Chip */}
            <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-[11px] font-mono text-[#cda3ae] bg-[#241528] border border-white/[0.06]">
              {profile.ramGb} GB RAM
            </span>

            {/* Mod Count Chip */}
            <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-[11px] font-mono text-[#cda3ae] bg-[#241528] border border-white/[0.06]">
              {profile.modCount} mods
            </span>

            {/* Java 21 LTS Badge */}
            <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-[10px] font-mono text-[#6bdb84] bg-[#241528] border border-[#6bdb84]/30">
              Java 21 LTS
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {onOpenLunarMenu && (
              <button
                onClick={() => {
                  soundFx.playClick();
                  onOpenLunarMenu();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff7a3d]/25 to-[#ffb648]/25 hover:from-[#ff7a3d]/40 hover:to-[#ffb648]/40 border border-[#ff7a3d]/60 text-[#ffb648] hover:text-[#fff3e8] text-xs font-black block-hover transition-all shadow-[0_0_12px_rgba(255,122,61,0.25)]"
                title="Open Lunar In-Game Menu & Draggable HUD Studio"
              >
                <Flame className="h-3.5 w-3.5 text-[#ff7a3d]" />
                <span>Lunar In-Game Menu</span>
              </button>
            )}

            {onOpenDeepDebug && (
              <button
                onClick={() => {
                  soundFx.playClick();
                  onOpenDeepDebug();
                }}
                className="flex items-center gap-1.5 text-xs font-bold text-[#ffb648] hover:text-[#ffd166] block-hover transition-colors"
                title="Open Deep Debug & System Diagnostics"
              >
                <Activity className="h-3.5 w-3.5 text-[#ff7a3d]" />
                <span>Deep Debug</span>
              </button>
            )}

            {onOpenDownloader && (
              <button
                onClick={() => {
                  soundFx.playClick();
                  onOpenDownloader();
                }}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#cda3ae] hover:text-[#fff3e8] hover:underline block-hover"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Install Version</span>
              </button>
            )}

            <button
              onClick={() => {
                soundFx.playClick();
                onOpenProfiles();
              }}
              className="flex items-center gap-1 text-xs font-semibold text-[#cda3ae] hover:text-[#fff3e8] block-hover transition-colors"
            >
              <span>Profiles</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Profile Headline */}
        <div className="my-5">
          <h1 className="text-2xl sm:text-3xl font-black text-[#fff3e8] tracking-tight font-sans-ui leading-tight">
            {profile.name}
          </h1>
          <p className="text-xs text-[#cda3ae] mt-1.5 font-mono">
            {profile.loader} Loader {profile.loaderVersion} • Java 21 LTS • Last played: {profile.lastPlayed}
          </p>
        </div>

        {/* Bottom Actions: Launch Controls & Progress */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#241528] border border-white/[0.06] text-[#cda3ae]">
              <span className="h-2 w-2 rounded-full bg-[#6bdb84]" />
              <span className="font-medium text-[#fff3e8]">Ready to Launch</span>
            </div>
          </div>

          {/* Launch Control CTA */}
          <div className="w-full sm:w-auto flex items-center justify-end gap-3">
            {isLaunching && (
              <div className="w-full sm:w-80 space-y-2 p-3.5 rounded-2xl bg-[#241528] border border-[#ff7a3d]/40 shadow-lg">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#ffb648] font-bold flex items-center gap-1.5">
                    <RotateCcw className="h-3.5 w-3.5 animate-spin text-[#ff7a3d]" /> {getStageTitle()}
                  </span>
                  <span className="text-[#fff3e8] font-mono font-bold">{progress}%</span>
                </div>

                {/* Progress Bar */}
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-2 rounded-full transition-all duration-300 ${getStageStep() >= step
                          ? 'bg-[#ff7a3d] shadow-[0_0_8px_#ff7a3d]'
                          : 'bg-[#3a2138]'
                        }`}
                    />
                  ))}
                </div>

                <div className="flex justify-between items-center text-[10px] text-[#cda3ae] pt-0.5">
                  <span>Step {getStageStep()} of 4</span>
                  <button
                    onClick={() => {
                      soundFx.playClick();
                      onCancel();
                    }}
                    className="text-[#ff5757] font-semibold hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {isRunning && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#241528] border border-[#6bdb84]/30 text-xs">
                  <CheckCircle2 className="h-4 w-4 text-[#6bdb84]" />
                  <span className="font-bold text-[#fff3e8]">Minecraft Running</span>
                </div>
                <button
                  onClick={() => {
                    soundFx.playClick();
                    onCancel();
                  }}
                  className="flex items-center gap-1.5 h-11 px-5 rounded-2xl bg-[#ff5757]/15 hover:bg-[#ff5757]/25 text-[#ff5757] border border-[#ff5757]/30 font-bold text-xs block-hover transition-all"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Quit Game</span>
                </button>
              </div>
            )}

            {!isLaunching && !isRunning && (
              <div className="flex items-center gap-2">
                {/* Lunar In-Game Menu Button */}
                {onOpenLunarMenu && (
                  <button
                    onClick={() => {
                      soundFx.playClick();
                      onOpenLunarMenu();
                    }}
                    className="h-13 px-4 rounded-2xl bg-gradient-to-r from-[#ff7a3d]/15 to-[#ffb648]/15 hover:from-[#ff7a3d]/25 hover:to-[#ffb648]/25 border border-[#ff7a3d]/40 text-[#ffb648] hover:text-[#fff3e8] text-xs font-black font-sans-ui flex items-center gap-2 block-hover transition-all"
                    title="Open Lunar In-Game Menu & HUD Overlay"
                  >
                    <Flame className="h-4 w-4 text-[#ff7a3d]" />
                    <span className="hidden md:inline">Lunar Menu</span>
                  </button>
                )}

                {/* Launch in Deep Debug Button */}
                <button
                  onClick={() => {
                    soundFx.playLaunch();
                    onLaunch(true);
                  }}
                  className="h-13 px-4 rounded-2xl bg-[#241528] hover:bg-[#3a2138] border border-[#ff7a3d]/40 text-[#ffb648] hover:text-[#ffd166] text-xs font-bold font-sans-ui flex items-center gap-2 block-hover transition-all"
                  title="Launch with full verbose JVM debugging output"
                >
                  <Bug className="h-4 w-4 text-[#ff7a3d]" />
                  <span className="hidden sm:inline">Debug Launch</span>
                </button>

                {/* Standard Launch Button */}
                <button
                  onClick={() => {
                    soundFx.playLaunch();
                    onLaunch(false);
                  }}
                  className="group relative flex items-center justify-center gap-3 h-13 px-8 sm:px-10 rounded-2xl text-[#170f1a] font-black text-xs tracking-widest uppercase transition-all block-hover torch-flicker shimmer-sweep cursor-pointer"
                  style={{
                    background: 'linear-gradient(135deg, #ffd166 0%, #ff9159 50%, #ff7a3d 100%)',
                    border: '1px solid rgba(255, 209, 102, 0.6)',
                  }}
                >
                  <Play className="h-4 w-4 fill-current transition-transform group-hover:translate-x-0.5" />
                  <span>Launch Game</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

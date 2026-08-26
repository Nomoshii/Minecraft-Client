import { useState, useEffect, useCallback } from 'react';
import { 
  X, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  Cpu, 
  Layers, 
  HardDrive, 
  Play, 
  Copy, 
  Check, 
  Sparkles,
  Terminal,
  Zap,
  Flame,
  ShieldCheck
} from 'lucide-react';
import type { DiagnosticReport, Profile, LauncherSettings } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface DeepDebugModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: Profile;
  profiles: Profile[];
  settings: LauncherSettings;
  onSelectProfile: (profile: Profile) => void;
  onUpdateSettings: (newSettings: LauncherSettings) => void;
  onLaunchGame: (debugMode?: boolean) => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

export const DeepDebugModal = ({
  isOpen,
  onClose,
  activeProfile,
  profiles,
  settings,
  onSelectProfile,
  onUpdateSettings,
  onLaunchGame,
  onShowToast,
}: DeepDebugModalProps) => {
  const [isRunningScan, setIsRunningScan] = useState(false);
  const [report, setReport] = useState<DiagnosticReport | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'java' | 'versions' | 'dryrun' | 'raw'>('overview');
  const [testingVersionId, setTestingVersionId] = useState<string | null>(null);
  const [dryRunOutput, setDryRunOutput] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const runDiagnostic = useCallback(async () => {
    soundFx.playClick();
    setIsRunningScan(true);
    if (window.electronAPI?.runDeepDiagnostic) {
      try {
        const rep = await window.electronAPI.runDeepDiagnostic();
        setReport(rep);
        setIsRunningScan(false);
      } catch (err: any) {
        setIsRunningScan(false);
        onShowToast('Scan Error', err.message || 'Failed to complete diagnostic scan', 'error');
      }
    } else {
      // Browser preview fallback simulation
      setTimeout(() => {
        setIsRunningScan(false);
        setReport({
          timestamp: new Date().toISOString(),
          overallHealth: 'HEALTHY',
          healthScore: 95,
          summary: 'Web Preview: Diagnostic scan simulated. Java 21 LTS detected and Minecraft 1.21.3 is fully verified.',
          system: {
            platform: 'win32',
            arch: 'x64',
            totalRamGb: 64,
            freeRamGb: 40,
            cpuCores: 24,
            minecraftPath: 'C:\\Users\\Legion\\AppData\\Roaming\\.minecraft',
          },
          java: {
            detectedRuntimes: [
              {
                path: 'C:\\Users\\Legion\\AppData\\Roaming\\.minecraft\\runtime\\java-runtime-delta\\windows\\java-runtime-delta\\bin\\javaw.exe',
                version: '21.0.7',
                majorVersion: 21,
                raw: 'openjdk version "21.0.7" 2025-04-15 LTS',
                isJavaw: true,
              },
              {
                path: 'C:\\Program Files\\Eclipse Adoptium\\jdk-17.0.18.8-hotspot\\bin\\javaw.exe',
                version: '17.0.18',
                majorVersion: 17,
                raw: 'openjdk version "17.0.18" 2026-01-20',
                isJavaw: true,
              },
            ],
            hasJava8: true,
            hasJava17: true,
            hasJava21: true,
            hasJava25: false,
            preferredJava: 'C:\\Users\\Legion\\AppData\\Roaming\\.minecraft\\runtime\\java-runtime-delta\\windows\\java-runtime-delta\\bin\\javaw.exe',
          },
          versions: {
            installedCount: 9,
            playableCount: 4,
            list: [
              {
                id: '1.21.3',
                mainClass: 'net.minecraft.client.main.Main',
                requiredJavaMajor: 21,
                hasJson: true,
                hasJar: true,
                librariesCount: 85,
                missingLibrariesCount: 0,
                isCompatibleWithInstalledJava: true,
              },
              {
                id: 'ForgeOptiFine 1.21.11',
                mainClass: 'net.minecraft.client.main.Main',
                requiredJavaMajor: 21,
                hasJson: true,
                hasJar: true,
                librariesCount: 71,
                missingLibrariesCount: 0,
                isCompatibleWithInstalledJava: true,
              },
            ],
          },
          checks: [
            {
              id: 'sys_arch',
              category: 'system',
              title: '64-Bit OS & Architecture',
              description: 'Windows x64 architecture detected. Memory scaling unrestricted.',
              status: 'pass',
            },
            {
              id: 'java_21_support',
              category: 'java',
              title: 'Java 21 LTS (Modern Minecraft)',
              description: 'OpenJDK 21.0.7 available for 1.20.6 - 1.21.x releases.',
              status: 'pass',
            },
          ],
          recommendations: [
            {
              id: 'rec_use_1213',
              title: 'Switch to Minecraft 1.21.3 (Sodium)',
              description: 'Verified 100% playable release with full classpath libraries.',
              actionType: 'select_profile',
              payload: '1.21.3',
            },
          ],
        });
      }, 700);
    }
  }, [onShowToast]);

  useEffect(() => {
    let isMounted = true;
    if (isOpen) {
      const timer = setTimeout(() => {
        if (isMounted) {
          runDiagnostic();
        }
      }, 0);
      return () => {
        isMounted = false;
        clearTimeout(timer);
      };
    }
  }, [isOpen, runDiagnostic]);

  if (!isOpen) return null;

  const handleDryRunTest = async (versionId: string) => {
    soundFx.playClick();
    setTestingVersionId(versionId);
    setDryRunOutput(`Initializing Dry-Run Launch verification for [${versionId}]...\n`);
    
    if (window.electronAPI?.runDryRunTest) {
      try {
        const res = await window.electronAPI.runDryRunTest(versionId);
        setTestingVersionId(null);
        if (res.success) {
          setDryRunOutput(`[PASS] ${versionId} initialized successfully!\n\n${res.output}`);
          onShowToast('Dry-Run Passed', `${versionId} JVM test verified successfully!`, 'success');
        } else {
          setDryRunOutput(`[FAIL] ${versionId} test failed.\n\nError: ${res.error}\n\nOutput:\n${res.output}`);
          onShowToast('Dry-Run Failed', `Check logs in Dry-Run tab.`, 'warning');
        }
      } catch (err: any) {
        setTestingVersionId(null);
        setDryRunOutput(`[ERROR] Error running dry-run: ${err.message}`);
      }
    } else {
      setTimeout(() => {
        setTestingVersionId(null);
        setDryRunOutput(`[PASS] SIMULATED: ${versionId} verified with Java 21.`);
      }, 1000);
    }
  };

  const handleApplyRecommendedProfile = () => {
    soundFx.playClick();
    const verifiedProfile = profiles.find(p => p.gameVersion === '1.21.3' || p.name.includes('1.21.3')) || profiles[0];
    if (verifiedProfile) {
      onSelectProfile(verifiedProfile);
      onShowToast('Profile Switched', `Active: ${verifiedProfile.name} (Verified 1.21.3 Release)`, 'success');
    }
  };

  const handleSelectJavaRuntime = (javaPath: string) => {
    soundFx.playClick();
    onUpdateSettings({ ...settings, javaPath });
    onShowToast('Java Updated', `Set active Java path: ${javaPath}`, 'info');
  };

  const handleCopyReport = () => {
    soundFx.playClick();
    if (report) {
      navigator.clipboard.writeText(JSON.stringify(report, null, 2));
      setCopied(true);
      onShowToast('Copied', 'Diagnostic report copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getHealthBadge = (health: string) => {
    switch (health) {
      case 'HEALTHY':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#6bdb84]/15 border border-[#6bdb84]/40 text-[#6bdb84] text-xs font-bold font-mono">
            <CheckCircle2 className="h-4 w-4" /> 100% HEALTHY
          </span>
        );
      case 'OPTIMIZED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#ffb648]/15 border border-[#ffb648]/40 text-[#ffb648] text-xs font-bold font-mono">
            <Sparkles className="h-4 w-4" /> READY / OPTIMIZED
          </span>
        );
      case 'WARNINGS':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#ff9159]/15 border border-[#ff9159]/40 text-[#ff9159] text-xs font-bold font-mono">
            <AlertTriangle className="h-4 w-4" /> WARNINGS FOUND
          </span>
        );
      case 'CRITICAL':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#ff5757]/15 border border-[#ff5757]/40 text-[#ff5757] text-xs font-bold font-mono">
            <XCircle className="h-4 w-4" /> ACTION REQUIRED
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 select-none">
      {/* Backdrop */}
      <div 
        onClick={() => {
          soundFx.playClick();
          onClose();
        }}
        className="absolute inset-0 bg-[#0e0710]/85 backdrop-blur-md transition-opacity"
      />

      {/* Main Diagnostic Window Container */}
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] bg-[#241528] border border-[#ff7a3d]/30 rounded-[28px] shadow-2xl z-10 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        style={{
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 40px -10px rgba(255, 122, 61, 0.25)',
        }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-[#2e1a30]/80">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#ff7a3d]/20 border border-[#ff7a3d]/40 flex items-center justify-center text-[#ff7a3d]">
              <Activity className={`h-5 w-5 ${isRunningScan ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black text-[#fff3e8] tracking-tight font-sans-ui">
                  Full System & Launch Debug Engine
                </h2>
                <span className="text-[9px] font-pixel px-2 py-0.5 rounded-full bg-[#ff7a3d]/20 text-[#ffb648] border border-[#ff7a3d]/30">
                  DEEP DIAGNOSTICS
                </span>
              </div>
              <p className="text-xs text-[#8a6577] mt-0.5">
                Automated bytecode, Java runtime compatibility, memory, and classpath analyzer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={runDiagnostic}
              disabled={isRunningScan}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2e1a30] hover:bg-[#3a2138] border border-white/[0.08] text-xs font-semibold text-[#cda3ae] hover:text-[#fff3e8] block-hover transition-all"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#ff7a3d] ${isRunningScan ? 'animate-spin' : ''}`} />
              <span>{isRunningScan ? 'Scanning...' : 'Re-Scan'}</span>
            </button>
            <button
              onClick={() => {
                soundFx.playClick();
                onClose();
              }}
              className="h-8 w-8 rounded-xl bg-[#2e1a30] hover:bg-[#3a2138] border border-white/[0.08] flex items-center justify-center text-[#cda3ae] hover:text-[#fff3e8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 pb-2 border-b border-white/[0.04] bg-[#241528] overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & Health', icon: ShieldCheck },
            { id: 'java', label: 'Java Matrix', icon: Cpu, count: report?.java.detectedRuntimes.length },
            { id: 'versions', label: 'Installed Versions', icon: Layers, count: report?.versions.installedCount },
            { id: 'dryrun', label: 'JVM Dry-Run Test', icon: Play },
            { id: 'raw', label: 'Raw Report', icon: Terminal },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  soundFx.playClick();
                  setActiveTab(tab.id as any);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap block-hover transition-all ${
                  isActive
                    ? 'bg-[#3a2138] text-[#ffb648] border border-[#ff7a3d]/40 shadow-sm'
                    : 'text-[#8a6577] hover:bg-[#2e1a30] hover:text-[#cda3ae]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="font-sans-ui">{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-md bg-[#241528] text-[#8a6577]">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && report && (
            <div className="space-y-6 animate-in fade-in duration-150">
              {/* Top Health Banner */}
              <div className="p-5 rounded-2xl bg-[#2e1a30] border border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    {getHealthBadge(report.overallHealth)}
                    <span className="text-xs font-mono text-[#cda3ae]">
                      Health Score: <strong className="text-[#fff3e8]">{report.healthScore}/100</strong>
                    </span>
                  </div>
                  <p className="text-xs text-[#cda3ae] leading-relaxed pt-1">
                    {report.summary}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleApplyRecommendedProfile}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] font-bold text-xs font-sans-ui block-hover shadow-md transition-all"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Auto-Fix: Switch to 1.21.3</span>
                  </button>
                  <button
                    onClick={() => {
                      soundFx.playClick();
                      onClose();
                      onLaunchGame(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#3a2138] hover:bg-[#4a2b47] border border-[#ff7a3d]/40 text-[#ffb648] font-bold text-xs font-sans-ui block-hover transition-all"
                  >
                    <Flame className="h-4 w-4 text-[#ff7a3d]" />
                    <span>Launch in Deep Debug</span>
                  </button>
                </div>
              </div>

              {/* Hardware & Environment Quick Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#2e1a30]/80 border border-white/[0.06] space-y-1">
                  <span className="text-[10px] text-[#8a6577] uppercase font-bold tracking-wider block">System Memory</span>
                  <div className="text-base font-black text-[#fff3e8] font-mono">
                    {report.system.totalRamGb} GB RAM <span className="text-xs text-[#6bdb84]">({report.system.freeRamGb} GB Free)</span>
                  </div>
                  <span className="text-[10px] text-[#cda3ae] block">Allocated to Game: {settings.ramGb} GB</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#2e1a30]/80 border border-white/[0.06] space-y-1">
                  <span className="text-[10px] text-[#8a6577] uppercase font-bold tracking-wider block">Java Status</span>
                  <div className="text-base font-black text-[#fff3e8] font-mono">
                    {report.java.hasJava21 ? 'Java 21 Ready' : 'Java 17/8 Only'}
                  </div>
                  <span className="text-[10px] text-[#cda3ae] block">{report.java.detectedRuntimes.length} binaries indexed on disk</span>
                </div>

                <div className="p-4 rounded-2xl bg-[#2e1a30]/80 border border-white/[0.06] space-y-1">
                  <span className="text-[10px] text-[#8a6577] uppercase font-bold tracking-wider block">Active Profile Target</span>
                  <div className="text-base font-black text-[#fff3e8] truncate font-sans-ui">
                    {activeProfile.name}
                  </div>
                  <span className="text-[10px] text-[#ffb648] font-mono block">{activeProfile.loader} {activeProfile.gameVersion}</span>
                </div>
              </div>

              {/* Diagnostic Checks List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-[#fff3e8] uppercase tracking-wider font-sans-ui">
                  Diagnostic Check Results ({report.checks.length})
                </h3>

                <div className="space-y-2">
                  {report.checks.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-2xl bg-[#2e1a30]/60 border border-white/[0.04] flex items-start gap-3"
                    >
                      {c.status === 'pass' && <CheckCircle2 className="h-4 w-4 text-[#6bdb84] flex-shrink-0 mt-0.5" />}
                      {c.status === 'warn' && <AlertTriangle className="h-4 w-4 text-[#ffb648] flex-shrink-0 mt-0.5" />}
                      {c.status === 'fail' && <XCircle className="h-4 w-4 text-[#ff5757] flex-shrink-0 mt-0.5" />}
                      {c.status === 'info' && <Zap className="h-4 w-4 text-[#6c8bff] flex-shrink-0 mt-0.5" />}

                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#fff3e8] font-sans-ui">{c.title}</span>
                          <span className="text-[9px] font-mono uppercase text-[#8a6577]">{c.category}</span>
                        </div>
                        <p className="text-[11px] text-[#cda3ae] leading-relaxed">{c.description}</p>
                        {c.detail && (
                          <pre className="text-[10px] font-mono text-[#8a6577] bg-[#170f1a] p-2 rounded-xl mt-1 overflow-x-auto whitespace-pre-wrap">
                            {c.detail}
                          </pre>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: JAVA RUNTIMES */}
          {activeTab === 'java' && report && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-[#fff3e8] uppercase tracking-wider font-sans-ui">
                    Installed Java Runtimes Matrix
                  </h3>
                  <p className="text-[11px] text-[#8a6577]">
                    The launcher automatically selects the exact Java version required for each profile.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {report.java.detectedRuntimes.map((rt, idx) => {
                  const isCurrentSetting = settings.javaPath === rt.path || (!settings.javaPath && idx === 0);
                  return (
                    <div
                      key={rt.path + idx}
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition-all ${
                        isCurrentSetting
                          ? 'bg-[#3a2138] border-[#ff7a3d]/50 shadow-md'
                          : 'bg-[#2e1a30] border-white/[0.05]'
                      }`}
                    >
                      <div className="space-y-1 truncate">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#fff3e8] font-mono">
                            Java {rt.majorVersion}
                          </span>
                          <span className="text-[10px] font-mono text-[#ffb648]">({rt.version})</span>
                          {rt.isJavaw && (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[#241528] text-[#6bdb84] border border-[#6bdb84]/30">
                              javaw (UI Mode)
                            </span>
                          )}
                          {isCurrentSetting && (
                            <span className="text-[9px] font-pixel px-2 py-0.5 rounded bg-[#ff7a3d] text-[#170f1a]">
                              ACTIVE DEFAULT
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-[#8a6577] font-mono block truncate">{rt.path}</span>
                        <span className="text-[9px] text-[#cda3ae] block">{rt.raw}</span>
                      </div>

                      <button
                        onClick={() => handleSelectJavaRuntime(rt.path)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold font-sans-ui block-hover transition-all whitespace-nowrap ${
                          isCurrentSetting
                            ? 'bg-[#241528] text-[#6bdb84] border border-[#6bdb84]/40'
                            : 'bg-[#241528] hover:bg-[#3a2138] text-[#cda3ae] hover:text-[#fff3e8] border border-white/[0.06]'
                        }`}
                      >
                        {isCurrentSetting ? 'Selected' : 'Use as Default'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: INSTALLED VERSIONS */}
          {activeTab === 'versions' && report && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-[#fff3e8] uppercase tracking-wider font-sans-ui">
                    Installed Minecraft Versions ({report.versions.list.length})
                  </h3>
                  <p className="text-[11px] text-[#8a6577]">
                    Detailed inspection of manifests, JARs, libraries, and Java compatibility.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {report.versions.list.map((ver) => (
                  <div
                    key={ver.id}
                    className="p-4 rounded-2xl bg-[#2e1a30] border border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#fff3e8] font-sans-ui">{ver.id}</span>
                        {ver.isCompatibleWithInstalledJava ? (
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#6bdb84]/15 text-[#6bdb84] border border-[#6bdb84]/30">
                            Java {ver.requiredJavaMajor} (Compatible)
                          </span>
                        ) : (
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#ff5757]/15 text-[#ff5757] border border-[#ff5757]/30">
                            Requires Java {ver.requiredJavaMajor} (Missing)
                          </span>
                        )}
                        {ver.hasJar ? (
                          <span className="text-[9px] font-mono text-[#cda3ae]">JAR Present</span>
                        ) : (
                          <span className="text-[9px] font-mono text-[#ff5757]">No JAR</span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#8a6577] font-mono">
                        Main Class: {ver.mainClass} • Classpath: {ver.librariesCount} libraries
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const matched = profiles.find(p => p.gameVersion === ver.id);
                          if (matched) onSelectProfile(matched);
                          else {
                            onSelectProfile({
                              id: 'p_inst_' + ver.id,
                              name: ver.id,
                              gameVersion: ver.id,
                              loader: ver.id.toLowerCase().includes('forge') ? 'Forge' : 'Vanilla',
                              loaderVersion: 'Installed',
                              lastPlayed: 'Local Instance',
                              modCount: 0,
                              ramGb: 6,
                            });
                          }
                          onShowToast('Profile Selected', `Switched active profile to ${ver.id}`, 'info');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.08] text-xs font-bold text-[#cda3ae] hover:text-[#fff3e8] transition-all"
                      >
                        Select Profile
                      </button>

                      <button
                        onClick={() => handleDryRunTest(ver.id)}
                        disabled={testingVersionId === ver.id}
                        className="px-3 py-1.5 rounded-xl bg-[#ff7a3d]/15 hover:bg-[#ff7a3d]/25 border border-[#ff7a3d]/40 text-xs font-bold text-[#ffb648] flex items-center gap-1.5 transition-all"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>{testingVersionId === ver.id ? 'Testing...' : 'Test Launch'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: DRY RUN TEST */}
          {activeTab === 'dryrun' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-[#fff3e8] uppercase tracking-wider font-sans-ui">
                    JVM Dry-Run Preflight Tester
                  </h3>
                  <p className="text-[11px] text-[#8a6577]">
                    Simulate and verify the complete Minecraft JVM startup sequence with full parameter output.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleDryRunTest('1.21.3')}
                    className="px-3 py-1.5 rounded-xl bg-[#6bdb84]/15 hover:bg-[#6bdb84]/25 border border-[#6bdb84]/40 text-[#6bdb84] text-xs font-bold font-mono transition-all"
                  >
                    Test 1.21.3
                  </button>
                  <button
                    onClick={() => handleDryRunTest('ForgeOptiFine 1.21.11')}
                    className="px-3 py-1.5 rounded-xl bg-[#ff7a3d]/15 hover:bg-[#ff7a3d]/25 border border-[#ff7a3d]/40 text-[#ffb648] text-xs font-bold font-mono transition-all"
                  >
                    Test ForgeOptiFine
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#170f1a] border border-white/[0.08] font-mono text-xs text-[#cda3ae] min-h-[220px] max-h-[360px] overflow-y-auto whitespace-pre-wrap leading-relaxed select-text">
                {dryRunOutput || 'Click "Test 1.21.3" or "Test ForgeOptiFine" above to run a live preflight verification.'}
              </div>
            </div>
          )}

          {/* TAB 5: RAW REPORT */}
          {activeTab === 'raw' && report && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#fff3e8] uppercase tracking-wider font-sans-ui">
                  JSON Diagnostic Data
                </span>
                <button
                  onClick={handleCopyReport}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2e1a30] hover:bg-[#3a2138] border border-white/[0.08] text-xs font-bold text-[#cda3ae] hover:text-[#fff3e8] transition-all"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#6bdb84]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy JSON'}</span>
                </button>
              </div>

              <pre className="p-4 rounded-2xl bg-[#170f1a] border border-white/[0.08] font-mono text-[11px] text-[#cda3ae] max-h-[360px] overflow-y-auto select-text leading-relaxed">
                {JSON.stringify(report, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.08] bg-[#2e1a30]/80">
          <div className="flex items-center gap-2 text-xs text-[#8a6577]">
            <HardDrive className="h-4 w-4 text-[#ff7a3d]" />
            <span className="truncate max-w-[320px]">{report?.system.minecraftPath || '%appdata%\\.minecraft'}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                soundFx.playClick();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.08] text-xs font-semibold text-[#cda3ae] hover:text-[#fff3e8] transition-all"
            >
              Close
            </button>
            <button
              onClick={() => {
                soundFx.playLaunch();
                onClose();
                onLaunchGame(false);
              }}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#ffd166] hover:bg-[#ffb648] text-[#170f1a] font-black text-xs font-sans-ui block-hover shadow-md transition-all uppercase tracking-wider"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Launch {activeProfile.name}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

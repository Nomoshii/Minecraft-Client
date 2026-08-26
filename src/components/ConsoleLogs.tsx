import { useState, useEffect, useRef } from 'react';
import { Terminal, Search, Trash2, Copy, Check, ArrowDown, Activity, AlertTriangle, Sparkles, Wrench } from 'lucide-react';
import type { ConsoleLogEntry, LogLevel, GameExitData } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface ConsoleLogsProps {
  logs: ConsoleLogEntry[];
  lastExitError?: GameExitData | null;
  onClearLogs: () => void;
  onOpenDeepDebug?: () => void;
  onAutoFixError?: () => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success' | 'warning' | 'error') => void;
}

function stripAnsi(text: string): string {
  // eslint-disable-next-line no-control-regex
  return text.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '');
}

export const ConsoleLogs = ({
  logs,
  lastExitError,
  onClearLogs,
  onOpenDeepDebug,
  onAutoFixError,
  onShowToast,
}: ConsoleLogsProps) => {
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);
  const logContainerRef = useRef<HTMLDivElement>(null);

  const filteredLogs = logs.filter((log) => {
    const cleanMsg = stripAnsi(log.message);
    const matchesLevel = filterLevel === 'ALL' || log.level === filterLevel;
    const matchesSearch =
      cleanMsg.toLowerCase().includes(search.toLowerCase()) ||
      log.thread.toLowerCase().includes(search.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleCopyLogs = () => {
    soundFx.playClick();
    const text = logs
      .map((l) => `[${l.timestamp}] [${l.thread}/${l.level}]: ${stripAnsi(l.message)}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    onShowToast('Logs Copied', 'All console outputs copied to clipboard.', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const getLevelColor = (level: LogLevel) => {
    switch (level) {
      case 'ERROR':
        return 'text-[#ff5757] font-bold';
      case 'WARN':
        return 'text-[#ffb648]';
      case 'DEBUG':
        return 'text-[#6c8bff]';
      case 'INFO':
      default:
        return 'text-[#ff7a3d]';
    }
  };

  const hasErrors = logs.some(l => l.level === 'ERROR') || Boolean(lastExitError && !lastExitError.success);

  return (
    <div className="h-full flex flex-col rounded-[24px] bg-[#2e1a30] card-rim p-5 space-y-3.5 shadow-lg">
      {/* Top Header & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#ff7a3d]" />
          <h2 className="text-sm font-bold text-[#fff3e8] tracking-wide font-sans-ui">Client Console Output</h2>
          <span className="text-[9px] font-pixel px-2 py-0.5 rounded-full bg-[#241528] text-[#8a6577] border border-white/[0.06]">
            {logs.length} EVENTS
          </span>
          {hasErrors && (
            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#ff5757]/20 text-[#ff5757] border border-[#ff5757]/30 flex items-center gap-1 font-bold">
              <AlertTriangle className="h-3 w-3" /> Errors Detected
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {onOpenDeepDebug && (
            <button
              onClick={() => {
                soundFx.playClick();
                onOpenDeepDebug();
              }}
              className="h-8 px-3 rounded-xl bg-[#ff7a3d]/15 hover:bg-[#ff7a3d]/25 border border-[#ff7a3d]/40 text-[#ffb648] text-xs flex items-center gap-1.5 font-bold transition-all"
              title="Open Deep Debugger"
            >
              <Activity className="h-3.5 w-3.5 text-[#ff7a3d]" />
              <span>Deep Diagnostics</span>
            </button>
          )}

          {/* Level Filter */}
          <div className="flex items-center gap-1 bg-[#241528] p-1 rounded-xl border border-white/[0.06]">
            {['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => {
                  soundFx.playClick();
                  setFilterLevel(lvl);
                }}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-semibold transition-colors ${
                  filterLevel === lvl
                    ? 'bg-[#3a2138] text-[#ffb648] border border-[#ff7a3d]/30'
                    : 'text-[#8a6577] hover:text-[#cda3ae]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8a6577]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search logs..."
              className="h-8 pl-8 pr-2.5 w-36 sm:w-44 text-xs bg-[#241528] border border-white/[0.06] rounded-xl text-[#fff3e8] placeholder-[#8a6577] focus:outline-none font-mono"
            />
          </div>

          <button
            onClick={handleCopyLogs}
            className="h-8 px-3 rounded-xl bg-[#241528] border border-white/[0.06] hover:border-white/[0.14] text-[#cda3ae] hover:text-[#fff3e8] text-xs flex items-center gap-1.5 block-hover transition-all font-mono font-semibold"
            title="Copy all logs"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#ff7a3d]" /> : <Copy className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">Copy</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              onClearLogs();
            }}
            className="h-8 w-8 rounded-xl bg-[#241528] border border-white/[0.06] hover:bg-[#ff5757]/15 hover:text-[#ff5757] text-[#8a6577] flex items-center justify-center transition-colors"
            title="Clear logs"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Real-time Crash Diagnostic Banner */}
      {lastExitError && !lastExitError.success && (
        <div className="p-4 rounded-2xl bg-[#ff5757]/10 border border-[#ff5757]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in slide-in-from-top-2 duration-150">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#ff5757]" />
              <span className="text-xs font-bold text-[#fff3e8] font-sans-ui">
                Launch Blocked / Exit Crash Detected: {lastExitError.errorCategory || 'Exit Error'}
              </span>
            </div>
            <p className="text-[11px] text-[#cda3ae]">
              {lastExitError.suggestedFix || lastExitError.error || 'Check Java version or classpath libraries.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {onAutoFixError && (
              <button
                onClick={() => {
                  soundFx.playClick();
                  onAutoFixError();
                }}
                className="px-3 py-1.5 rounded-xl bg-[#ff7a3d] hover:bg-[#ff9159] text-[#170f1a] font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Auto-Fix & Switch to 1.21.3</span>
              </button>
            )}
            {onOpenDeepDebug && (
              <button
                onClick={() => {
                  soundFx.playClick();
                  onOpenDeepDebug();
                }}
                className="px-3 py-1.5 rounded-xl bg-[#241528] hover:bg-[#3a2138] border border-white/[0.08] text-xs font-bold text-[#fff3e8] flex items-center gap-1.5 transition-all"
              >
                <Wrench className="h-3.5 w-3.5 text-[#ff7a3d]" />
                <span>Analyze</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Log Output Stream Box */}
      <div
        ref={logContainerRef}
        className="flex-1 overflow-y-auto bg-[#170f1a] border border-white/[0.06] rounded-2xl p-4 font-mono text-[11px] leading-relaxed space-y-1 select-text max-h-[480px]"
      >
        {filteredLogs.length === 0 ? (
          <div className="py-12 text-center text-[#8a6577]">No console logs to display.</div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 hover:bg-white/[0.02] px-1 py-0.5 rounded">
              <span className="text-[#8a6577] flex-shrink-0">[{log.timestamp}]</span>
              <span className="text-[#cda3ae] flex-shrink-0">[{log.thread}/</span>
              <span className={`${getLevelColor(log.level)} flex-shrink-0`}>{log.level}]:</span>
              <span className="text-[#fff3e8] break-all">{stripAnsi(log.message)}</span>
            </div>
          ))
        )}
      </div>

      {/* Footer Status Bar */}
      <div className="flex items-center justify-between text-[10px] font-mono text-[#8a6577] pt-1">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#6bdb84] animate-pulse" /> Standard Stream Connected
        </span>
        <button
          onClick={() => setAutoScroll(!autoScroll)}
          className={`flex items-center gap-1 ${autoScroll ? 'text-[#ffb648] font-bold' : 'text-[#8a6577]'}`}
        >
          <ArrowDown className="h-3 w-3" />
          <span>Auto-scroll {autoScroll ? 'ON' : 'OFF'}</span>
        </button>
      </div>
    </div>
  );
};

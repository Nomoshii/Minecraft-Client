import { useState, useEffect, useRef } from 'react';
import { Terminal, Search, Trash2, Copy, Check, ArrowDown } from 'lucide-react';
import type { ConsoleLogEntry, LogLevel } from '../types/launcher';
import { soundFx } from '../utils/audio';

interface ConsoleLogsProps {
  logs: ConsoleLogEntry[];
  onClearLogs: () => void;
  onShowToast: (title: string, msg: string, type: 'info' | 'success') => void;
}

export const ConsoleLogs = ({ logs, onClearLogs, onShowToast }: ConsoleLogsProps) => {
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);
  const logContainerRef = useRef<HTMLDivElement>(null);

  const filteredLogs = logs.filter((log) => {
    const matchesLevel = filterLevel === 'ALL' || log.level === filterLevel;
    const matchesSearch =
      log.message.toLowerCase().includes(search.toLowerCase()) ||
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
      .map((l) => `[${l.timestamp}] [${l.thread}/${l.level}]: ${l.message}`)
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    onShowToast('Logs Copied', 'All console outputs copied to clipboard.', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const getLevelColor = (level: LogLevel) => {
    switch (level) {
      case 'ERROR':
        return 'text-[#ef4444] font-bold';
      case 'WARN':
        return 'text-[#f59e0b]';
      case 'DEBUG':
        return 'text-[#38bdf8]';
      case 'INFO':
      default:
        return 'text-[#00f0c4]';
    }
  };

  return (
    <div className="h-full flex flex-col rounded-3xl bg-[#111726]/90 border border-white/[0.08] p-5 space-y-3.5 backdrop-blur-xl shadow-lg">
      {/* Top Header & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-white/[0.06]">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 text-[#00f0c4]" />
          <h2 className="text-sm font-bold text-white tracking-wide">Client Console Output</h2>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#1b253d] text-[#94a3b8] border border-white/[0.06]">
            {logs.length} events
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Level Filter */}
          <div className="flex items-center gap-1 bg-[#151d30] p-1 rounded-xl border border-white/[0.06]">
            {['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'].map((lvl) => (
              <button
                key={lvl}
                onClick={() => {
                  soundFx.playClick();
                  setFilterLevel(lvl);
                }}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-semibold transition-colors ${
                  filterLevel === lvl
                    ? 'bg-[#1b253d] text-[#00f0c4] border border-[#00f0c4]/30'
                    : 'text-[#64748b] hover:text-[#94a3b8]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748b]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search logs..."
              className="h-8 pl-8 pr-2.5 w-36 sm:w-44 text-xs bg-[#151d30] border border-white/[0.06] rounded-xl text-white placeholder-[#64748b] focus:outline-none font-mono"
            />
          </div>

          <button
            onClick={handleCopyLogs}
            className="h-8 px-3 rounded-xl bg-[#151d30] border border-white/[0.06] hover:border-white/[0.14] text-[#94a3b8] hover:text-white text-xs flex items-center gap-1.5 transition-snappy font-mono font-semibold"
            title="Copy all logs"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#00f0c4]" /> : <Copy className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">Copy</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClick();
              onClearLogs();
            }}
            className="h-8 w-8 rounded-xl bg-[#151d30] border border-white/[0.06] hover:bg-[#ef4444]/15 hover:text-[#ef4444] text-[#64748b] flex items-center justify-center transition-colors"
            title="Clear logs"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Log Output Stream Box */}
      <div
        ref={logContainerRef}
        className="flex-1 overflow-y-auto bg-[#0c1017] border border-white/[0.06] rounded-2xl p-4 font-mono text-[11px] leading-relaxed space-y-1 select-text max-h-[480px]"
      >
        {filteredLogs.length === 0 ? (
          <div className="py-12 text-center text-[#64748b]">No console logs to display.</div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 hover:bg-white/[0.02] px-1 py-0.5 rounded">
              <span className="text-[#64748b] flex-shrink-0">[{log.timestamp}]</span>
              <span className="text-[#94a3b8] flex-shrink-0">[{log.thread}/</span>
              <span className={`${getLevelColor(log.level)} flex-shrink-0`}>{log.level}]:</span>
              <span className="text-[#f8fafc] break-all">{log.message}</span>
            </div>
          ))
        )}
      </div>

      {/* Footer Status Bar */}
      <div className="flex items-center justify-between text-[10px] font-mono text-[#64748b] pt-1">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#22c55e] animate-pulse" /> Standard Stream Connected
        </span>
        <button
          onClick={() => setAutoScroll(!autoScroll)}
          className={`flex items-center gap-1 ${autoScroll ? 'text-[#00f0c4] font-bold' : 'text-[#64748b]'}`}
        >
          <ArrowDown className="h-3 w-3" />
          <span>Auto-scroll {autoScroll ? 'ON' : 'OFF'}</span>
        </button>
      </div>
    </div>
  );
};

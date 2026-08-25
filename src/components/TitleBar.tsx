import { useState } from 'react';
import { Minus, Square, X } from 'lucide-react';
import { soundFx } from '../utils/audio';

interface TitleBarProps {
  activeProfileName?: string;
  onMinimize?: () => void;
  onMaximize?: () => void;
  onClose?: () => void;
}

export const TitleBar = ({ activeProfileName = 'Fabric 1.21.1', onMinimize, onMaximize, onClose }: TitleBarProps) => {
  const [isMaximized, setIsMaximized] = useState(false);

  const handleMinimize = () => {
    soundFx.playClick();
    if (window.electronAPI) {
      window.electronAPI.minimizeWindow();
    } else if (onMinimize) {
      onMinimize();
    }
  };

  const handleMaximize = () => {
    soundFx.playClick();
    setIsMaximized(!isMaximized);
    if (window.electronAPI) {
      window.electronAPI.maximizeWindow();
    } else if (onMaximize) {
      onMaximize();
    }
  };

  const handleClose = () => {
    soundFx.playClick();
    if (window.electronAPI) {
      window.electronAPI.closeWindow();
    } else if (onClose) {
      onClose();
    }
  };

  return (
    <div 
      className="h-9 w-full bg-[#0c1017] border-b border-white/[0.08] flex items-center justify-between px-3 select-none z-50"
      style={{ WebkitAppRegion: 'drag' } as any}
    >
      {/* Left Logo */}
      <div className="flex items-center gap-2.5" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-[#00f0c4] flex items-center justify-center shadow-sm">
            <div className="h-1.5 w-1.5 rounded-full bg-[#0c1017]" />
          </div>
          <span className="text-xs font-bold tracking-tight text-white">Clinyes</span>
        </div>
      </div>

      {/* Center Breadcrumb */}
      <div className="flex-1 h-full flex items-center justify-center pointer-events-none">
        <span className="text-[11px] text-[#64748b] font-medium">
          {activeProfileName}
        </span>
      </div>

      {/* Right Desktop Window Controls */}
      <div className="flex items-center gap-0.5" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button
          onClick={handleMinimize}
          className="h-6 w-8 rounded flex items-center justify-center text-[#94a3b8] hover:bg-white/[0.08] hover:text-white transition-colors"
          title="Minimize"
        >
          <Minus className="h-3 w-3" />
        </button>
        <button
          onClick={handleMaximize}
          className="h-6 w-8 rounded flex items-center justify-center text-[#94a3b8] hover:bg-white/[0.08] hover:text-white transition-colors"
          title="Maximize"
        >
          <Square className="h-2.5 w-2.5" />
        </button>
        <button
          onClick={handleClose}
          className="h-6 w-8 rounded flex items-center justify-center text-[#94a3b8] hover:bg-[#ef4444] hover:text-white transition-colors"
          title="Close"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};

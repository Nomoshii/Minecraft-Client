import { useState } from 'react';
import { Minus, Square, X } from 'lucide-react';
import clinyesLogo from '../assets/clinyes-logo.png';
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
      className="h-8 w-full bg-[#170f1a] border-b border-white/[0.06] flex items-center justify-between px-3 select-none z-50"
      style={{ WebkitAppRegion: 'drag' } as any}
    >
      {/* Left Logo */}
      <div className="flex items-center gap-2" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <img 
          src={clinyesLogo} 
          alt="Clinyes Logo"
          className="h-4 w-4 rounded-md object-cover border border-[#ff7a3d]/40"
        />
        <span className="text-[11px] font-extrabold tracking-wide text-[#fff3e8] font-sans-ui">Clinyes Client</span>
      </div>

      {/* Center Breadcrumb */}
      <div className="flex-1 h-full flex items-center justify-center pointer-events-none">
        <span className="text-[10px] text-[#8a6577] font-medium font-sans-ui">
          {activeProfileName}
        </span>
      </div>

      {/* Right Desktop Window Controls */}
      <div className="flex items-center gap-0.5" style={{ WebkitAppRegion: 'no-drag' } as any}>
        <button
          onClick={handleMinimize}
          className="h-5 w-7 rounded flex items-center justify-center text-[#8a6577] hover:bg-[#241528] hover:text-[#fff3e8] transition-colors"
          title="Minimize"
        >
          <Minus className="h-2.5 w-2.5" />
        </button>
        <button
          onClick={handleMaximize}
          className="h-5 w-7 rounded flex items-center justify-center text-[#8a6577] hover:bg-[#241528] hover:text-[#fff3e8] transition-colors"
          title="Maximize"
        >
          <Square className="h-2 w-2" />
        </button>
        <button
          onClick={handleClose}
          className="h-5 w-7 rounded flex items-center justify-center text-[#8a6577] hover:bg-[#ff5757] hover:text-[#170f1a] transition-colors"
          title="Close"
        >
          <X className="h-2.5 w-2.5" />
        </button>
      </div>
    </div>
  );
};

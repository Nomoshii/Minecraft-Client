import type { TabType } from './Sidebar';

interface AtmosphericBackgroundProps {
  activeTab: TabType;
}

export const AtmosphericBackground = ({ activeTab }: AtmosphericBackgroundProps) => {
  const isPlayScreen = activeTab === 'play';

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none">
      {/* LAYER 1: Base Midnight Slate Gradient Canvas */}
      <div 
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background: 'linear-gradient(145deg, #0b0f17 0%, #0e1422 50%, #111728 100%)',
        }}
      />

      {/* LAYER 2: Distant Ambient Light Mesh */}
      {isPlayScreen && (
        <>
          {/* Top-Right Soft Cyan Bloom */}
          <div
            className="absolute -top-32 right-1/4 w-[500px] h-[500px] rounded-full opacity-25 blur-[120px] transition-all duration-700"
            style={{
              background: 'radial-gradient(circle, rgba(0, 240, 196, 0.35) 0%, rgba(56, 189, 248, 0.15) 50%, transparent 75%)',
            }}
          />

          {/* Center-Hero Warm Sunset Glow */}
          <div
            className="absolute top-1/4 left-1/3 w-[600px] h-[450px] rounded-full opacity-30 blur-[130px] transition-all duration-700"
            style={{
              background: 'radial-gradient(circle, rgba(249, 115, 22, 0.35) 0%, rgba(245, 158, 11, 0.2) 45%, transparent 75%)',
            }}
          />
        </>
      )}

      {/* Neutral Screens (Mods / Profiles / Logs / Settings) - Subtle Clean Ambient */}
      {!isPlayScreen && (
        <div
          className="absolute -top-20 right-1/3 w-[450px] h-[400px] rounded-full opacity-20 blur-[140px] transition-all duration-700"
          style={{
            background: 'radial-gradient(circle, rgba(56, 189, 248, 0.25) 0%, transparent 70%)',
          }}
        />
      )}

      {/* LAYER 3: Soft Depth Horizon Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, transparent 45%, rgba(6, 9, 15, 0.7) 100%)',
        }}
      />
    </div>
  );
};

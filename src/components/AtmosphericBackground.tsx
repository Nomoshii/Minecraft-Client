import { useMemo } from 'react';
import type { TabType } from './Sidebar';

interface AtmosphericBackgroundProps {
  activeTab: TabType;
}

export const AtmosphericBackground = ({ activeTab }: AtmosphericBackgroundProps) => {
  const isPrimary = activeTab === 'play';

  // 18 randomized ember particles for primary screen
  const embers = useMemo(() => {
    return Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      left: `${5 + (i * 5.2) + (Math.sin(i * 3.7) * 4)}%`,
      bottom: `${8 + (i % 5) * 6}%`,
      size: `${2.5 + (i % 3) * 1.2}px`,
      duration: `${9 + (i % 8) * 0.9}s`,
      delay: `${(i * 0.7) % 6}s`,
      opacity: 0.5 + (i % 4) * 0.15,
    }));
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 select-none">
      {/* Layer 1: Dusk Sky Gradient Base */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #170f1a 0%, #241528 28%, #3a1f30 52%, #4a2436 68%, #2a1826 100%)',
        }}
      />

      {/* Layer 3: Cool Fill Light (Dusk Blue) in top-left corner */}
      <div
        className="absolute -top-24 -left-24 w-[560px] h-[560px] rounded-full blur-[110px]"
        style={{
          background: 'radial-gradient(circle, rgba(108, 139, 255, 0.28) 0%, rgba(108, 139, 255, 0.08) 55%, transparent 75%)',
          opacity: isPrimary ? 1 : 0.45,
          transition: 'opacity 500ms ease',
        }}
      />

      {isPrimary && (
        <>
          {/* Layer 2: Sun Halo Bloom & Pixel Sun Disc */}
          <div 
            className="absolute left-1/2 -translate-x-1/2 pointer-events-none flex items-center justify-center"
            style={{ top: '15%' }}
          >
            {/* 520px Warm Bloom Halo */}
            <div 
              className="absolute w-[520px] h-[520px] rounded-full blur-[90px] sun-pulse"
              style={{
                background: 'radial-gradient(circle, rgba(255, 182, 72, 0.45) 0%, rgba(255, 122, 61, 0.25) 45%, rgba(242, 89, 31, 0.08) 70%, transparent 85%)',
              }}
            />

            {/* Pixel Block Sun (120x120px rounded-square) */}
            <div 
              className="relative w-[116px] h-[116px] rounded-[14px] shadow-2xl sun-pulse"
              style={{
                background: 'linear-gradient(160deg, #ffd166 0%, #ff9159 55%, #ff6b35 100%)',
                boxShadow: '0 0 50px 10px rgba(255, 145, 89, 0.6), 0 0 100px 30px rgba(255, 122, 61, 0.3)',
                border: '1px solid rgba(255, 209, 102, 0.5)',
              }}
            >
              {/* Pixel Block Highlight Inset */}
              <div 
                className="absolute inset-1.5 rounded-[10px] opacity-40 pointer-events-none"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.8) 0%, transparent 60%)',
                }}
              />
            </div>
          </div>

          {/* Layer 4: Mountain Silhouette (Jagged Pixel / Stair-step Peaks Band) */}
          <div className="absolute bottom-0 left-0 right-0 h-16 overflow-hidden">
            <svg
              className="absolute bottom-0 left-0 w-[130%] h-14 cloud-drift opacity-80"
              viewBox="0 0 1600 80"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M0,80 L0,55 L40,55 L40,40 L90,40 L90,28 L140,28 L140,45 L190,45 L190,32 L260,32 L260,18 L320,18 L320,38 L380,38 L380,50 L440,50 L440,25 L510,25 L510,12 L570,12 L570,30 L640,30 L640,48 L710,48 L710,22 L780,22 L780,10 L840,10 L840,28 L910,28 L910,42 L980,42 L980,20 L1050,20 L1050,35 L1120,35 L1120,15 L1180,15 L1180,32 L1250,32 L1250,45 L1320,45 L1320,24 L1390,24 L1390,14 L1460,14 L1460,35 L1530,35 L1530,50 L1600,50 L1600,80 Z"
                fill="#1d1220"
              />
            </svg>
          </div>

          {/* Layer 5: Rising Embers Particles */}
          <div className="absolute inset-0 overflow-hidden">
            {embers.map((ember) => (
              <div
                key={ember.id}
                className="absolute rounded-[1px]"
                style={{
                  left: ember.left,
                  bottom: ember.bottom,
                  width: ember.size,
                  height: ember.size,
                  backgroundColor: '#ff9159',
                  boxShadow: '0 0 6px 1px rgba(255, 145, 89, 0.75)',
                  animation: `ember-drift-anim ${ember.duration} linear infinite`,
                  animationDelay: ember.delay,
                  opacity: ember.opacity,
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* Layer 6: Vignette for foreground readability */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 35%, rgba(15, 9, 17, 0.76) 100%)',
        }}
      />
    </div>
  );
};

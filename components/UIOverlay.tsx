
import React, { useEffect, useRef } from 'react';

interface UIOverlayProps {
  health: number;
  distance: number;
  heading: number;
  distanceToReserve: number;
  isTargeted: boolean;
  justHit: boolean;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ health, distance, heading, distanceToReserve, isTargeted, justHit }) => {
  const compassCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = compassCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 100;
    const center = size / 2;
    const radius = 40;

    ctx.clearRect(0, 0, size, size);

    // BG
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.arc(center, center, radius + 5, 0, Math.PI * 2);
    ctx.fill();

    // Ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Cardinals
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Rotated 180 degrees: South is 0 (Forward), West is PI/2 (Right), North is PI (Back), East is 3PI/2 (Left)
    // This matches the game coordinate system where -Z (Forward) is South and +X (Right) is West.
    const directions = [
      { label: 'S', angle: 0, color: '#44ff44' },
      { label: 'W', angle: Math.PI / 2 },
      { label: 'N', angle: Math.PI, color: '#ff4444' },
      { label: 'E', angle: Math.PI * 1.5 }
    ];

    directions.forEach(dir => {
      // heading 0 is South (-Z).
      const drawAngle = dir.angle - heading;
      const x = center + Math.sin(drawAngle) * (radius - 12);
      const y = center - Math.cos(drawAngle) * (radius - 12);
      ctx.fillStyle = dir.color || 'white';
      ctx.fillText(dir.label, x, y);
    });

    // Player Needle (pointing straight up on compass)
    ctx.strokeStyle = '#fbbf24'; // Yellow
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.lineTo(center, center - radius + 5);
    ctx.stroke();

  }, [heading]);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {isTargeted && (
        <div className="absolute inset-0 border-[12px] border-yellow-400/80 animate-pulse z-40" />
      )}
      {justHit && (
        <div className="absolute inset-0 bg-red-600/40 border-[20px] border-red-600 animate-out fade-out duration-500 z-50" />
      )}

      <div className="absolute inset-0 p-6 flex flex-col justify-between">
        <div className="flex justify-between items-start">
          <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/20">
            <div className="text-xs font-bold text-white/60 uppercase tracking-widest mb-1">Southward Progress</div>
            <div className="text-4xl font-mono font-black text-white">
              {Math.floor(distance).toLocaleString()} <span className="text-lg">m</span>
            </div>
          </div>

          <div className="absolute left-1/2 -translate-x-1/2 top-8 flex flex-col items-center gap-2">
            <canvas ref={compassCanvasRef} width={100} height={100} className="drop-shadow-lg" />
            <div className="bg-green-600/80 backdrop-blur text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest flex items-center gap-2">
              <span>🌳 Nature Reserve</span>
              <span className="opacity-60">|</span>
              <span>{Math.floor(distanceToReserve)}m</span>
            </div>
          </div>

          <div className="flex gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div 
                key={i}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                  i < health 
                    ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)] scale-100' 
                    : 'bg-slate-800 opacity-30 scale-90'
                }`}
              >
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                </svg>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-4 mb-8">
           {isTargeted && (
              <div className="bg-yellow-500 text-black font-black px-6 py-2 rounded-full animate-bounce shadow-xl uppercase tracking-tighter">
                WARNING: LOCK-ON DETECTED!
              </div>
           )}
          <div className="bg-black/20 text-white/50 text-xs px-4 py-2 rounded-full backdrop-blur-sm border border-white/5 uppercase tracking-tighter">
            WASD / Arrows to Fly • Mouse to Look • Seek the Reserve
          </div>
        </div>
      </div>
    </div>
  );
};

export default UIOverlay;

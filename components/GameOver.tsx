
import React from 'react';
import { GameStats } from '../App';

interface GameOverProps {
  stats: GameStats;
  highScore: number;
  onRestart: () => void;
}

const GameOver: React.FC<GameOverProps> = ({ stats, highScore, onRestart }) => {
  const isNewRecord = stats.distance >= highScore;
  const distance = isNaN(stats.distance) ? 0 : stats.distance;
  const time = isNaN(stats.time) ? 0 : stats.time;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 backdrop-blur-xl z-50">
      <div className="text-center animate-in fade-in zoom-in duration-500 p-6 max-w-md w-full">
        <h2 className="text-6xl font-black text-white mb-4 italic tracking-tighter">SHOT DOWN</h2>
        <div className="h-1 w-24 bg-red-600 mx-auto mb-12 rounded-full" />
        
        <div className="space-y-6 mb-16">
          <div className="flex justify-between items-center text-left bg-white/5 p-4 rounded-xl">
             <span className="text-white/40 uppercase text-xs tracking-widest">Distance Traveled</span>
             <span className="text-3xl font-mono font-bold text-white">{Math.floor(distance)}m</span>
          </div>
          <div className="flex justify-between items-center text-left bg-white/5 p-4 rounded-xl">
             <span className="text-white/40 uppercase text-xs tracking-widest">Survival Time</span>
             <span className="text-3xl font-mono font-bold text-white">{Math.floor(time)}s</span>
          </div>
          {isNewRecord && (
            <div className="px-3 py-1 bg-yellow-500 text-black text-[10px] font-bold rounded uppercase tracking-widest mx-auto inline-block">
              New Personal Best
            </div>
          )}
        </div>

        <button 
          onClick={onRestart}
          className="w-full py-5 border-2 border-white text-white hover:bg-white hover:text-black transition-all font-black text-xl rounded-full uppercase tracking-widest active:scale-95"
        >
          Try Again
        </button>
      </div>
    </div>
  );
};

export default GameOver;

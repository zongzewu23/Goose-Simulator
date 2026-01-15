
import React from 'react';
import { GameStats } from '../App';

interface VictoryProps {
  stats: GameStats;
  onRestart: () => void;
}

const VictoryScreen: React.FC<VictoryProps> = ({ stats, onRestart }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-green-950/95 backdrop-blur-2xl z-50 p-8">
      <div className="text-center animate-in fade-in zoom-in duration-700 max-w-lg">
        <div className="text-green-400 text-6xl mb-4">🌿</div>
        <h2 className="text-6xl font-black text-white mb-2 italic tracking-tighter leading-none">NATURE RESERVE REACHED</h2>
        <p className="text-green-300 text-lg mb-12">The sanctuary provides peace for the entire flock. You are a legend.</p>
        
        <div className="grid grid-cols-2 gap-4 mb-16">
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <div className="text-xs text-white/50 uppercase tracking-widest mb-1">Flight Distance</div>
            <div className="text-3xl font-mono font-bold text-white">{Math.floor(stats.distance)}m</div>
          </div>
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <div className="text-xs text-white/50 uppercase tracking-widest mb-1">Time in Transit</div>
            <div className="text-3xl font-mono font-bold text-white">{Math.floor(stats.time)}s</div>
          </div>
        </div>

        <button 
          onClick={onRestart}
          className="w-full py-6 bg-green-500 text-white hover:bg-green-400 transition-all font-black text-2xl rounded-full uppercase tracking-widest active:scale-95 shadow-[0_0_50px_rgba(34,197,94,0.4)]"
        >
          Begin New Migration
        </button>
      </div>
    </div>
  );
};

export default VictoryScreen;

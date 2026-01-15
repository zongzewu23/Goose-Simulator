
import React from 'react';

interface MainMenuProps {
  onStart: () => void;
  highScore: number;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStart, highScore }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[url('https://picsum.photos/1920/1080?blur=5')] bg-cover bg-center">
      <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" />
      
      <div className="relative z-10 text-center px-4 max-w-2xl">
        <h1 className="text-7xl font-black text-white mb-2 tracking-tighter italic">
          ANSERINE <span className="text-blue-400">ACE</span>
        </h1>
        <p className="text-xl text-slate-300 mb-12 font-light tracking-wide">
          The flock depends on you. Dodge the hunters. Survive the migration.
        </p>

        <button 
          onClick={onStart}
          className="group relative px-12 py-5 bg-blue-600 hover:bg-blue-500 text-white text-2xl font-bold rounded-full transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(37,99,235,0.4)]"
        >
          TAKE FLIGHT
          <div className="absolute -inset-1 bg-white/20 rounded-full blur opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>

        {highScore > 0 && (
          <div className="mt-12 text-blue-300 font-mono tracking-widest text-sm uppercase">
            Best Distance: {Math.floor(highScore)}m
          </div>
        )}

        <div className="mt-24 grid grid-cols-3 gap-8 opacity-60">
          <div className="text-white">
            <div className="font-bold text-lg mb-1">Maneuver</div>
            <div className="text-xs uppercase">WASD / Arrows</div>
          </div>
          <div className="text-white">
            <div className="font-bold text-lg mb-1">Look</div>
            <div className="text-xs uppercase">Mouse Motion</div>
          </div>
          <div className="text-white">
            <div className="font-bold text-lg mb-1">Formation</div>
            <div className="text-xs uppercase">Stay Close</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainMenu;

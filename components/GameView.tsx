
import React, { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import { GameState, GameStats } from '../App';

interface GameViewProps {
  onGameOver: (stats: GameStats) => void;
  onVictory: (stats: GameStats) => void;
  onHit: () => void;
  onTargetedChange: (targeted: boolean) => void;
  onFrameUpdate: (distance: number, heading: number, toGoal: number) => void;
  health: number;
  gameState: GameState;
}

const GameView: React.FC<GameViewProps> = ({ onGameOver, onVictory, onHit, onTargetedChange, onFrameUpdate, health, gameState }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const engine = new GameEngine(containerRef.current, {
      onGameOver,
      onVictory,
      onHit,
      onTargetedChange,
      onFrameUpdate,
    });
    engineRef.current = engine;

    const handleResize = () => engine.handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      engine.dispose();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.updateHealth(health);
    }
  }, [health]);

  return (
    <div ref={containerRef} className="w-full h-full cursor-none bg-black">
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-blue-400/10 to-transparent" />
    </div>
  );
};

export default GameView;

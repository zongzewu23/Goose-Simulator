
import React, { useState } from 'react';
import GameView from './components/GameView';
import UIOverlay from './components/UIOverlay';
import MainMenu from './components/MainMenu';
import GameOver from './components/GameOver';
import VictoryScreen from './components/VictoryScreen';

export enum GameState {
  MENU,
  PLAYING,
  GAMEOVER,
  VICTORY
}

export interface GameStats {
  distance: number;
  time: number;
  huntersEvaded: number;
}

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [health, setHealth] = useState(3);
  const [stats, setStats] = useState<GameStats>({ distance: 0, time: 0, huntersEvaded: 0 });
  const [heading, setHeading] = useState(0);
  const [distanceToReserve, setDistanceToReserve] = useState(4000);
  const [highScore, setHighScore] = useState(0);
  const [isTargeted, setIsTargeted] = useState(false);
  const [justHit, setJustHit] = useState(false);
  const [gameId, setGameId] = useState(0);

  const handleStartGame = () => {
    setGameId(prev => prev + 1);
    setHealth(3);
    setStats({ distance: 0, time: 0, huntersEvaded: 0 });
    setGameState(GameState.PLAYING);
    setIsTargeted(false);
    setJustHit(false);
    setHeading(0);
  };

  const handleGameOver = (finalStats: GameStats) => {
    setStats(finalStats);
    if (finalStats.distance > highScore) {
      setHighScore(finalStats.distance);
    }
    setGameState(GameState.GAMEOVER);
  };

  const handleVictory = (finalStats: GameStats) => {
    setStats(finalStats);
    if (finalStats.distance > highScore) {
      setHighScore(finalStats.distance);
    }
    setGameState(GameState.VICTORY);
  };

  const handleHit = () => {
    setHealth(prev => Math.max(0, prev - 1));
    setJustHit(true);
    setTimeout(() => setJustHit(false), 500);
  };

  const handleFrameUpdate = (currentDistance: number, currentHeading: number, toGoal: number) => {
    setStats(prev => ({ ...prev, distance: currentDistance }));
    setHeading(currentHeading);
    setDistanceToReserve(toGoal);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-900">
      {gameState === GameState.MENU && (
        <MainMenu onStart={handleStartGame} highScore={highScore} />
      )}

      {(gameState === GameState.PLAYING || gameState === GameState.VICTORY || gameState === GameState.GAMEOVER) && (
        <GameView 
          key={gameId}
          onGameOver={handleGameOver} 
          onVictory={handleVictory}
          onHit={handleHit}
          onTargetedChange={setIsTargeted}
          onFrameUpdate={handleFrameUpdate}
          health={health}
          gameState={gameState}
        />
      )}

      {gameState === GameState.PLAYING && (
        <UIOverlay 
          health={health} 
          distance={stats.distance} 
          heading={heading}
          distanceToReserve={distanceToReserve}
          isTargeted={isTargeted}
          justHit={justHit}
        />
      )}

      {gameState === GameState.GAMEOVER && (
        <GameOver 
          stats={stats} 
          highScore={highScore} 
          onRestart={handleStartGame} 
        />
      )}

      {gameState === GameState.VICTORY && (
        <VictoryScreen 
          stats={stats} 
          onRestart={handleStartGame} 
        />
      )}
    </div>
  );
};

export default App;

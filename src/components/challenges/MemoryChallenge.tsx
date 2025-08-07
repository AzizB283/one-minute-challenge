
import React, { useState, useEffect } from 'react';
import { Brain } from 'lucide-react';

interface MemoryChallengeProps {
  isActive: boolean;
  onComplete: (score: number) => void;
}

interface MemoryTile {
  id: number;
  color: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const MemoryChallenge: React.FC<MemoryChallengeProps> = ({ isActive, onComplete }) => {
  const [tiles, setTiles] = useState<MemoryTile[]>([]);
  const [flippedTiles, setFlippedTiles] = useState<number[]>([]);
  const [matches, setMatches] = useState(0);
  const [canFlip, setCanFlip] = useState(true);
  const [moves, setMoves] = useState(0);
  const [gameCompleted, setGameCompleted] = useState(false);

  const colors = [
    'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 
    'bg-red-500', 'bg-purple-500', 'bg-pink-500'
  ];

  useEffect(() => {
    if (isActive) {
      resetGame();
      setGameCompleted(false);
    }
  }, [isActive]);

  useEffect(() => {
    // Check if all matches are found
    if (matches === colors.length && isActive && !gameCompleted) {
      setGameCompleted(true);
      // Calculate score based on moves (fewer moves = higher score)
      const baseScore = 100;
      const movePenalty = 2;
      const score = Math.max(10, baseScore - (moves - colors.length) * movePenalty);
      onComplete(score);
    }
  }, [matches, moves, isActive, onComplete, gameCompleted, colors.length]);

  const resetGame = () => {
    // Create pair of tiles for each color
    const initialTiles = colors.flatMap((color, index) => [
      { id: index * 2, color, isFlipped: false, isMatched: false },
      { id: index * 2 + 1, color, isFlipped: false, isMatched: false }
    ]);
    
    // Shuffle tiles
    const shuffledTiles = [...initialTiles].sort(() => Math.random() - 0.5);
    
    setTiles(shuffledTiles);
    setFlippedTiles([]);
    setMatches(0);
    setMoves(0);
    setCanFlip(true);
  };

  const handleTileClick = (id: number) => {
    if (!isActive || !canFlip) return;
    
    // Prevent clicking on already flipped or matched tiles
    const clickedTile = tiles.find(tile => tile.id === id);
    if (!clickedTile || clickedTile.isFlipped || clickedTile.isMatched) return;
    
    // Prevent flipping more than 2 tiles at once
    if (flippedTiles.length >= 2) return;
    
    // Flip the tile
    setTiles(prevTiles => 
      prevTiles.map(tile => 
        tile.id === id ? { ...tile, isFlipped: true } : tile
      )
    );
    
    // Add to flipped tiles
    setFlippedTiles(prev => [...prev, id]);
    
    // If this is the second flipped tile
    if (flippedTiles.length === 1) {
      setMoves(prev => prev + 1);
      setCanFlip(false);
      
      // Get first flipped tile
      const firstFlippedTile = tiles.find(tile => tile.id === flippedTiles[0]);
      const secondFlippedTile = tiles.find(tile => tile.id === id);
      
      // Check for match
      if (firstFlippedTile && secondFlippedTile && firstFlippedTile.color === secondFlippedTile.color) {
        // Match found
        setTimeout(() => {
          setTiles(prevTiles => 
            prevTiles.map(tile => 
              (tile.id === flippedTiles[0] || tile.id === id) 
                ? { ...tile, isMatched: true } 
                : tile
            )
          );
          setFlippedTiles([]);
          setMatches(prev => prev + 1);
          setCanFlip(true);
        }, 300);
      } else {
        // No match, flip back
        setTimeout(() => {
          setTiles(prevTiles => 
            prevTiles.map(tile => 
              (tile.id === flippedTiles[0] || tile.id === id) 
                ? { ...tile, isFlipped: false } 
                : tile
            )
          );
          setFlippedTiles([]);
          setCanFlip(true);
        }, 800);
      }
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto challenge-transition">
      <div className="flex items-center justify-center mb-6 mt-4">
        <div className="bg-primary/10 p-3 rounded-full">
          <Brain className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-xl font-semibold ml-3">Pattern Memory</h2>
      </div>
      
      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground">
          Match all the colored pairs as quickly as possible!
        </p>
      </div>
      
      <div className="grid grid-cols-3 gap-4 mb-6">
        {tiles.map(tile => (
          <button
            key={tile.id}
            onClick={() => handleTileClick(tile.id)}
            disabled={!isActive || tile.isMatched}
            className={`w-full aspect-square rounded-lg shadow transition-all duration-300 transform ${
              tile.isFlipped || tile.isMatched 
                ? tile.color + ' rotate-0' 
                : 'bg-secondary rotate-3'
            } ${
              tile.isMatched ? 'opacity-70' : 'opacity-100'
            } hover:scale-105 active:scale-95`}
            aria-label={`Memory tile ${tile.id}`}
          >
            {tile.isMatched && (
              <div className="flex items-center justify-center h-full">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="24" 
                  height="24" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="text-white"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>
      
      <div className="flex justify-between items-center">
        <div className="bg-secondary rounded-lg px-4 py-2">
          <p className="text-sm font-medium text-secondary-foreground">
            Matches: <span className="text-primary">{matches}/{colors.length}</span>
          </p>
        </div>
        
        <div className="bg-secondary rounded-lg px-4 py-2">
          <p className="text-sm font-medium text-secondary-foreground">
            Moves: <span className="text-primary">{moves}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default MemoryChallenge;

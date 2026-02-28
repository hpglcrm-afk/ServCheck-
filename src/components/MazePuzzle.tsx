import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trophy, RefreshCw, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface MazePuzzleProps {
  isOpen: boolean;
  onClose: () => void;
}

type Cell = {
  x: number;
  y: number;
  walls: { top: boolean; right: boolean; bottom: boolean; left: boolean };
  visited: boolean;
};

const GRID_SIZE = 12;

export default function MazePuzzle({ isOpen, onClose }: MazePuzzleProps) {
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [hasWon, setHasWon] = useState(false);
  const [moves, setMoves] = useState(0);

  const generateMaze = useCallback(() => {
    const newGrid: Cell[][] = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      const row: Cell[] = [];
      for (let x = 0; x < GRID_SIZE; x++) {
        row.push({
          x,
          y,
          walls: { top: true, right: true, bottom: true, left: true },
          visited: false,
        });
      }
      newGrid.push(row);
    }

    const stack: Cell[] = [];
    const startCell = newGrid[0][0];
    startCell.visited = true;
    stack.push(startCell);

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const neighbors: Cell[] = [];

      const { x, y } = current;
      if (y > 0 && !newGrid[y - 1][x].visited) neighbors.push(newGrid[y - 1][x]);
      if (x < GRID_SIZE - 1 && !newGrid[y][x + 1].visited) neighbors.push(newGrid[y][x + 1]);
      if (y < GRID_SIZE - 1 && !newGrid[y + 1][x].visited) neighbors.push(newGrid[y + 1][x]);
      if (x > 0 && !newGrid[y][x - 1].visited) neighbors.push(newGrid[y][x - 1]);

      if (neighbors.length > 0) {
        const next = neighbors[Math.floor(Math.random() * neighbors.length)];
        
        // Remove walls
        if (next.x > current.x) {
          current.walls.right = false;
          next.walls.left = false;
        } else if (next.x < current.x) {
          current.walls.left = false;
          next.walls.right = false;
        } else if (next.y > current.y) {
          current.walls.bottom = false;
          next.walls.top = false;
        } else if (next.y < current.y) {
          current.walls.top = false;
          next.walls.bottom = false;
        }

        next.visited = true;
        stack.push(next);
      } else {
        stack.pop();
      }
    }

    setGrid(newGrid);
    setPlayerPos({ x: 0, y: 0 });
    setHasWon(false);
    setMoves(0);
  }, []);

  useEffect(() => {
    if (isOpen) {
      generateMaze();
    }
  }, [isOpen, generateMaze]);

  const movePlayer = useCallback((dx: number, dy: number) => {
    if (hasWon) return;

    setPlayerPos((prev) => {
      const currentCell = grid[prev.y][prev.x];
      const newX = prev.x + dx;
      const newY = prev.y + dy;

      // Check bounds
      if (newX < 0 || newX >= GRID_SIZE || newY < 0 || newY >= GRID_SIZE) return prev;

      // Check walls
      if (dx === 1 && currentCell.walls.right) return prev;
      if (dx === -1 && currentCell.walls.left) return prev;
      if (dy === 1 && currentCell.walls.bottom) return prev;
      if (dy === -1 && currentCell.walls.top) return prev;

      const nextPos = { x: newX, y: newY };
      setMoves(m => m + 1);

      if (newX === GRID_SIZE - 1 && newY === GRID_SIZE - 1) {
        setHasWon(true);
      }

      return nextPos;
    });
  }, [grid, hasWon]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      switch (e.key) {
        case 'ArrowUp': movePlayer(0, -1); break;
        case 'ArrowDown': movePlayer(0, 1); break;
        case 'ArrowLeft': movePlayer(-1, 0); break;
        case 'ArrowRight': movePlayer(1, 0); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, movePlayer]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-md w-full p-6 relative"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>

            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">BhMn's Hidden Maze</h2>
              <p className="text-sm text-gray-500">Find your way to the exit</p>
            </div>

            <div className="flex justify-center mb-6">
              <div 
                className="grid gap-0 bg-gray-100 p-1 rounded-lg shadow-inner"
                style={{ 
                  gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                  width: 'min(80vw, 320px)',
                  height: 'min(80vw, 320px)'
                }}
              >
                {grid.map((row, y) =>
                  row.map((cell, x) => (
                    <div
                      key={`${x}-${y}`}
                      className="relative bg-white"
                      style={{
                        borderTop: cell.walls.top ? '1.5px solid #e5e7eb' : 'none',
                        borderRight: cell.walls.right ? '1.5px solid #e5e7eb' : 'none',
                        borderBottom: cell.walls.bottom ? '1.5px solid #e5e7eb' : 'none',
                        borderLeft: cell.walls.left ? '1.5px solid #e5e7eb' : 'none',
                      }}
                    >
                      {playerPos.x === x && playerPos.y === y && (
                        <motion.div
                          layoutId="player"
                          className="absolute inset-1 bg-emerald-500 rounded-sm shadow-sm"
                        />
                      )}
                      {x === GRID_SIZE - 1 && y === GRID_SIZE - 1 && (
                        <div className="absolute inset-1 flex items-center justify-center">
                          <Trophy className="w-3 h-3 text-amber-400" />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex items-center justify-between px-2 mb-6">
              <div className="text-sm font-medium text-gray-500">
                Moves: <span className="text-gray-900">{moves}</span>
              </div>
              <button
                onClick={generateMaze}
                className="flex items-center gap-2 text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Reset Maze
              </button>
            </div>

            {/* Mobile Controls */}
            <div className="grid grid-cols-3 gap-2 max-w-[180px] mx-auto sm:hidden">
              <div />
              <button onClick={() => movePlayer(0, -1)} className="p-3 bg-gray-100 rounded-xl active:bg-gray-200 flex justify-center"><ChevronUp className="w-5 h-5" /></button>
              <div />
              <button onClick={() => movePlayer(-1, 0)} className="p-3 bg-gray-100 rounded-xl active:bg-gray-200 flex justify-center"><ChevronLeft className="w-5 h-5" /></button>
              <button onClick={() => movePlayer(0, 1)} className="p-3 bg-gray-100 rounded-xl active:bg-gray-200 flex justify-center"><ChevronDown className="w-5 h-5" /></button>
              <button onClick={() => movePlayer(1, 0)} className="p-3 bg-gray-100 rounded-xl active:bg-gray-200 flex justify-center"><ChevronRight className="w-5 h-5" /></button>
            </div>

            <AnimatePresence>
              {hasWon && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-5 bg-emerald-50 rounded-2xl text-center border border-emerald-100 relative overflow-hidden"
                >
                  <motion.div 
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <Trophy className="w-10 h-10 text-amber-500 mx-auto mb-2" />
                  </motion.div>
                  
                  <h3 className="font-bold text-emerald-900 text-lg">Logistics Master!</h3>
                  <p className="text-sm text-emerald-700 mb-4">Solved in {moves} moves.</p>
                  
                  <div className="bg-white/60 p-3 rounded-xl border border-emerald-200/50 text-left mb-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-800 mb-1">BhMn's Secret Clue</p>
                    <p className="text-xs text-emerald-900 italic leading-relaxed">
                      "The shortest distance between two points is often a well-timed request. Try asking the resolver: <span className="font-bold not-italic">'Is there a portal to the Secret Garden in this room?'</span>"
                    </p>
                  </div>

                  <button
                    onClick={generateMaze}
                    className="w-full px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm"
                  >
                    Play Again
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

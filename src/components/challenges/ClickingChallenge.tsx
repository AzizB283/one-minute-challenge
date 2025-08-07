
import React, { useState, useEffect } from 'react';
import { MousePointer } from 'lucide-react';

interface ClickingChallengeProps {
  isActive: boolean;
  onComplete: (score: number) => void;
}

const ClickingChallenge: React.FC<ClickingChallengeProps> = ({ isActive, onComplete }) => {
  const [targetPosition, setTargetPosition] = useState({ top: 50, left: 50 });
  const [clicks, setClicks] = useState(0);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [containerRef, setContainerRef] = useState<HTMLDivElement | null>(null);
  const [hasReportedScore, setHasReportedScore] = useState(false);

  useEffect(() => {
    if (isActive) {
      setClicks(0);
      setHasReportedScore(false);
      moveTarget();
    }
  }, [isActive]);

  useEffect(() => {
    // Report score when game ends (isActive becomes false), but only if we have clicks and haven't reported yet
    if (!isActive && clicks > 0 && !hasReportedScore) {
      onComplete(clicks);
      setHasReportedScore(true);
    }
  }, [isActive, clicks, onComplete, hasReportedScore]);

  useEffect(() => {
    if (containerRef) {
      const updateSize = () => {
        setContainerSize({
          width: containerRef.offsetWidth,
          height: containerRef.offsetHeight
        });
      };
      
      updateSize();
      window.addEventListener('resize', updateSize);
      
      return () => window.removeEventListener('resize', updateSize);
    }
  }, [containerRef]);

  const moveTarget = () => {
    if (containerSize.width === 0 || containerSize.height === 0) return;
    
    // Target size (diameter) is 60px
    const targetRadius = 30;
    const maxLeft = containerSize.width - targetRadius * 2;
    const maxTop = containerSize.height - targetRadius * 2;
    
    // Ensure target is fully visible within the container
    const newLeft = Math.max(0, Math.floor(Math.random() * maxLeft));
    const newTop = Math.max(0, Math.floor(Math.random() * maxTop));
    
    setTargetPosition({ top: newTop, left: newLeft });
  };

  const handleTargetClick = () => {
    if (!isActive) return;
    
    setClicks(prev => prev + 1);
    moveTarget();
  };

  return (
    <div className="w-full max-w-2xl mx-auto challenge-transition">
      <div className="flex items-center justify-center mb-8 mt-4">
        <div className="bg-primary/10 p-3 rounded-full">
          <MousePointer className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-xl font-semibold ml-3">Precision Clicking</h2>
      </div>
      
      <div className="text-center mb-4">
        <p className="text-sm text-muted-foreground">
          Click on the target as many times as possible!
        </p>
      </div>
      
      <div 
        ref={setContainerRef}
        className="relative w-full border border-border rounded-xl bg-secondary/30 h-[400px] overflow-hidden mb-6"
      >
        {isActive && (
          <button
            onClick={handleTargetClick}
            style={{
              position: 'absolute',
              top: `${targetPosition.top}px`,
              left: `${targetPosition.left}px`,
              transition: 'all 0.05s ease-out'
            }}
            className="w-[60px] h-[60px] rounded-full bg-primary/90 hover:bg-primary shadow-md flex items-center justify-center transform hover:scale-105 active:scale-95 transition-transform"
            aria-label="Click target"
          >
            <div className="w-[40px] h-[40px] rounded-full bg-primary-foreground/30 flex items-center justify-center">
              <div className="w-[20px] h-[20px] rounded-full bg-primary-foreground/80"></div>
            </div>
          </button>
        )}
        
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-muted-foreground font-medium">
              Press Start to begin
            </p>
          </div>
        )}
      </div>
      
      <div className="bg-secondary rounded-lg px-4 py-2 inline-block">
        <p className="text-sm font-medium text-secondary-foreground">
          Targets hit: <span className="text-primary">{clicks}</span>
        </p>
      </div>
    </div>
  );
};

export default ClickingChallenge;

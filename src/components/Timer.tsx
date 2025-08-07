
import React, { useState, useEffect, useRef } from 'react';
import { Circle } from 'lucide-react';

interface TimerProps {
  duration: number;
  isRunning: boolean;
  onComplete: () => void;
  onReset: boolean;
  setIsReset: React.Dispatch<React.SetStateAction<boolean>>;
}

const Timer: React.FC<TimerProps> = ({ duration, isRunning, onComplete, onReset, setIsReset }) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isInitialRender, setIsInitialRender] = useState(true);
  const timerRef = useRef<number | null>(null);
  
  
  useEffect(() => {
    if (isInitialRender) {
      setIsInitialRender(false);
      return;
    }
    
    if (isRunning) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      const startTime = Date.now();
      const endTime = startTime + timeLeft * 1000;
      
      timerRef.current = window.setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, Math.round((endTime - now) / 1000));
        
        setTimeLeft(remaining);
        
        if (remaining === 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          onComplete();
        }
      }, 100);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, onComplete]);

  // Reset timer when duration changes
  useEffect(() => {    
    if(onReset){
      setTimeLeft(duration);
      setIsReset(false);
    }
  }, [onReset]);
  
  const getTimerColor = () => {
    if (timeLeft > duration * 0.6) return 'text-primary';
    if (timeLeft > duration * 0.3) return 'text-yellow-500';
    return 'text-red-500';
  };
  
  const progress = isRunning ? (timeLeft / duration) * 100 : 100;

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-16 h-16 mb-1">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            className="text-muted stroke-current"
            strokeWidth="4"
            fill="transparent"
            r="38"
            cx="50"
            cy="50"
          />
          <circle
            className={`${getTimerColor()} stroke-current transition-all duration-100 ease-linear`}
            strokeWidth="4"
            strokeLinecap="round"
            fill="transparent"
            r="38"
            cx="50"
            cy="50"
            strokeDasharray="239"
            strokeDashoffset={239 - (239 * progress) / 100}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-mono text-lg font-semibold ${getTimerColor()}`}>
            {timeLeft}
          </span>
        </div>
      </div>
      <div className="flex items-center space-x-1">
        <Circle className={`h-2 w-2 ${isRunning ? getTimerColor() + ' animate-pulse-soft' : 'text-muted-foreground'}`} fill="currentColor" />
        <span className="text-xs font-medium text-muted-foreground">
          {isRunning ? 'In Progress' : 'Ready'}
        </span>
      </div>
    </div>
  );
};

export default Timer;

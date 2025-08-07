
import React, { useState, useEffect } from 'react';
import { Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MathChallengeProps {
  isActive: boolean;
  onComplete: (score: number) => void;
}

type Operation = '+' | '-' | '×' | '÷';
type MathProblem = {
  num1: number;
  num2: number;
  operation: Operation;
  answer: number;
};

const MathChallenge: React.FC<MathChallengeProps> = ({ isActive, onComplete }) => {
  const [score, setScore] = useState(0);
  const [currentProblem, setCurrentProblem] = useState<MathProblem | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [hasReportedScore, setHasReportedScore] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  useEffect(() => {
    if (isActive) {
      setScore(0);
      setUserAnswer('');
      setFeedback(null);
      setHasReportedScore(false);
      generateProblem();
    }
  }, [isActive]);

  useEffect(() => {
    // Report score when game ends (isActive becomes false), but only if we haven't reported yet
    if (!isActive && score > 0 && !hasReportedScore) {
      onComplete(score);
      setHasReportedScore(true);
    }
  }, [isActive, score, onComplete, hasReportedScore]);

  const generateProblem = () => {
    const operations: Operation[] = ['+', '-', '×', '÷'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    let num1, num2, answer;
    
    // Generate numbers based on the operation to ensure reasonable difficulty
    switch (operation) {
      case '+':
        num1 = Math.floor(Math.random() * 50) + 1;
        num2 = Math.floor(Math.random() * 50) + 1;
        answer = num1 + num2;
        break;
      case '-':
        num1 = Math.floor(Math.random() * 50) + 25; // Ensure num1 is larger
        num2 = Math.floor(Math.random() * num1) + 1;
        answer = num1 - num2;
        break;
      case '×':
        num1 = Math.floor(Math.random() * 12) + 1; // Multiplication tables 1-12
        num2 = Math.floor(Math.random() * 12) + 1;
        answer = num1 * num2;
        break;
      case '÷':
        num2 = Math.floor(Math.random() * 10) + 1; // Ensure num2 is not 0
        answer = Math.floor(Math.random() * 10) + 1;
        num1 = num2 * answer; // Ensure clean division
        break;
      default:
        num1 = 0;
        num2 = 0;
        answer = 0;
    }
    
    setCurrentProblem({ num1, num2, operation, answer });
    setUserAnswer('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow numeric input
    const value = e.target.value.replace(/[^0-9-]/g, '');
    setUserAnswer(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isActive || !currentProblem) return;
    
    const userAnswerNum = parseInt(userAnswer);
    
    if (userAnswerNum === currentProblem.answer) {
      setScore(prev => prev + 1);
      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }
    
    // Show feedback briefly, then move to the next problem
    setTimeout(() => {
      setFeedback(null);
      generateProblem();
    }, 500);
  };

  return (
    <div className="w-full max-w-lg mx-auto challenge-transition">
      <div className="flex items-center justify-center mb-8 mt-4">
        <div className="bg-primary/10 p-3 rounded-full">
          <Calculator className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-xl font-semibold ml-3">Quick Math</h2>
      </div>
      
      <div className="text-center mb-8">
        <p className="text-sm text-muted-foreground mb-2">
          Solve as many math problems as possible!
        </p>
      </div>
      
      {currentProblem && (
        <div className={`transition-colors duration-300 p-6 rounded-lg mb-8 text-center ${
          feedback === 'correct' ? 'bg-green-100 dark:bg-green-900/20' : 
          feedback === 'incorrect' ? 'bg-red-100 dark:bg-red-900/20' : 
          'bg-secondary/30'
        }`}>
          <div className="text-3xl font-bold tracking-wide mb-4">
            {currentProblem.num1} {currentProblem.operation} {currentProblem.num2} = ?
          </div>
          
          <form onSubmit={handleSubmit} className="flex gap-4 justify-center">
            <input
              type="text"
              value={userAnswer}
              onChange={handleInputChange}
              className="w-24 px-4 py-2 text-xl text-center border border-border rounded-lg bg-background focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-colors"
              placeholder="?"
              autoComplete="off"
              disabled={!isActive}
            />
            <Button 
              type="submit" 
              disabled={!isActive || userAnswer === ''}
              className="px-6"
            >
              Submit
            </Button>
          </form>
        </div>
      )}
      
      <div className="flex justify-between items-center">
        <div className="bg-secondary rounded-lg px-4 py-2">
          <p className="text-sm font-medium text-secondary-foreground">
            Problems solved: <span className="text-primary">{score}</span>
          </p>
        </div>
        
        <div className="text-xs text-muted-foreground">
          {isActive ? "Keep going!" : "Press Start to begin"}
        </div>
      </div>
    </div>
  );
};

export default MathChallenge;

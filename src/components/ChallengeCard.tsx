import React from 'react';
import { Keyboard, MousePointer, Brain, Calculator, Smile, Search, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';

export type Challenge = {
  id: string;
  title: string;
  description: string;
  type: 'typing' | 'clicking' | 'memory' | 'math' | 'emoji' | 'word' | 'color';
  difficulty: 'easy' | 'medium' | 'hard';
  bestTime?: number;
};

interface ChallengeCardProps {
  challenge: Challenge;
  index: number;
}

const ChallengeCard: React.FC<ChallengeCardProps> = ({ challenge, index }) => {
  const getIcon = () => {
    switch (challenge.type) {
      case 'typing':
        return <Keyboard className="w-5 h-5" />;
      case 'clicking':
        return <MousePointer className="w-5 h-5" />;
      case 'memory':
        return <Brain className="w-5 h-5" />;
      case 'math':
        return <Calculator className="w-5 h-5" />;
      case 'emoji':
        return <Smile className="w-5 h-5" />;
      case 'word':
        return <Search className="w-5 h-5" />;
      case 'color':
        return <Palette className="w-5 h-5" />;
      default:
        return <Keyboard className="w-5 h-5" />;
    }
  };

  const getDifficultyColor = () => {
    switch (challenge.difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'hard':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-blue-100 text-blue-700';
    }
  };

  return (
    <Link 
      to={`/challenge/${challenge.id}`}
      className="group"
      style={{ 
        animationDelay: `${index * 100}ms`
      }}
    >
      <div className="h-full rounded-2xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:shadow-md hover:border-primary/20 focus-within:ring-2 focus-within:ring-primary/30 animate-slide-up">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-full">
            {getIcon()}
          </div>
          <div className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${getDifficultyColor()}`}>
            {challenge.difficulty}
          </div>
        </div>
        
        <h3 className="text-lg font-semibold mb-2 text-card-foreground group-hover:text-primary transition-colors">
          {challenge.title}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-4">
          {challenge.description}
        </p>
        
        <div className="flex justify-between items-center pt-2 border-t border-border">
          <div className="text-xs text-muted-foreground">60 seconds</div>
          {challenge.bestTime && (
            <div className="text-xs font-medium">
              Best: <span className="text-primary">{challenge.bestTime}s</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ChallengeCard;

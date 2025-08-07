import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Timer from '../components/Timer';
import TypingChallenge from '../components/challenges/TypingChallenge';
import ClickingChallenge from '../components/challenges/ClickingChallenge';
import MemoryChallenge from '../components/challenges/MemoryChallenge';
import MathChallenge from '../components/challenges/MathChallenge';
import EmojiChallenge from '../components/challenges/EmojiChallenge';
import WordChallenge from '../components/challenges/WordChallenge';
import ColorChallenge from '../components/challenges/ColorChallenge';
import ResultScreen from '../components/ResultScreen';
import { Play, ArrowLeft } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

type ChallengeStatus = 'idle' | 'countdown' | 'active' | 'completed';
type ChallengeType = 'typing' | 'clicking' | 'memory' | 'math' | 'emoji' | 'word' | 'color';

const Challenge: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<ChallengeStatus>('idle');
  const [countdownValue, setCountdownValue] = useState(3);
  const [showResult, setShowResult] = useState(false);
  const [isReset, setIsReset]  = useState<boolean>(false);
  const [score, setScore] = useState(0);
  const { toast } = useToast();
  
  const challengeType = id as ChallengeType;
  
  useEffect(() => {
    if (!['typing', 'clicking', 'memory', 'math', 'emoji', 'word', 'color'].includes(challengeType)) {
      navigate('/');
    }
  }, [challengeType, navigate]);
  
  useEffect(() => {
    if (status === 'countdown') {
      const interval = setInterval(() => {
        setCountdownValue(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setStatus('active');
            return 3;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [status]);
  
  const startChallenge = () => {
    setStatus('countdown');
    setScore(0);
  };
  
  const handleChallengeComplete = (newScore: number) => {
    toast({
      title: "Challenge complete!",
      description: `You scored ${newScore} points!`,
    });
    setScore(newScore);
    setStatus('completed');
    setShowResult(true);
  };
  
  const handleRestart = () => {
    setStatus('idle');
    setIsReset(true);
    setShowResult(false);
  };
  
  const getChallengeTitle = () => {
    switch (challengeType) {
      case 'typing':
        return 'Speed Typing Challenge';
      case 'clicking':
        return 'Precision Clicking Challenge';
      case 'memory':
        return 'Pattern Memory Challenge';
      case 'math':
        return 'Quick Math Challenge';
      case 'emoji':
        return 'Emoji Pictionary Challenge';
      case 'word':
        return 'Find the Hidden Word Challenge';
      case 'color':
        return 'Match the Colors Challenge';
      default:
        return 'Challenge';
    }
  };  

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container px-4 py-8 md:py-12">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center mb-8">
            <button 
              onClick={() => navigate('/')}
              className="mr-4 p-2 rounded-full hover:bg-secondary transition-colors button-click"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold">{getChallengeTitle()}</h1>
          </div>
          
          {status === 'countdown' && (
            <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-10 animate-fade-in">
              <div className="text-center">
                <div className="text-7xl font-bold text-primary animate-scale-in">
                  {countdownValue}
                </div>
                <p className="text-lg mt-4 text-muted-foreground">Get ready...</p>
              </div>
            </div>
          )}
          
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            <div className="w-full md:w-56 flex flex-col items-center bg-card border border-border rounded-xl p-6 shadow-sm">
              <Timer 
                duration={60} 
                isRunning={status === 'active'} 
                onComplete={() => status === 'active' && setStatus('completed')} 
                onReset={isReset}
                setIsReset={setIsReset}
              />
              
              {status === 'idle' && (
                <button
                  onClick={startChallenge}
                  className="mt-6 w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-primary text-white font-medium hover:bg-primary/90 transition-colors button-click"
                >
                  <Play className="w-4 h-4" />
                  Start
                </button>
              )}
            </div>
            
            <div className="flex-1 w-full">
              {!showResult ? (
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                  {challengeType === 'typing' && (
                    <TypingChallenge 
                      isActive={status === 'active'} 
                      onComplete={handleChallengeComplete} 
                    />
                  )}
                  
                  {challengeType === 'clicking' && (
                    <ClickingChallenge 
                      isActive={status === 'active'} 
                      onComplete={handleChallengeComplete} 
                    />
                  )}
                  
                  {challengeType === 'memory' && (
                    <MemoryChallenge 
                      isActive={status === 'active'} 
                      onComplete={handleChallengeComplete} 
                    />
                  )}

                  {challengeType === 'math' && (
                    <MathChallenge 
                      isActive={status === 'active'} 
                      onComplete={handleChallengeComplete} 
                    />
                  )}
                  
                  {challengeType === 'emoji' && (
                    <EmojiChallenge 
                      isActive={status === 'active'} 
                      onComplete={handleChallengeComplete} 
                    />
                  )}
                  
                  {challengeType === 'word' && (
                    <WordChallenge 
                      isActive={status === 'active'} 
                      onComplete={handleChallengeComplete} 
                    />
                  )}
                  
                  {challengeType === 'color' && (
                    <ColorChallenge 
                      isActive={status === 'active'} 
                      onComplete={handleChallengeComplete} 
                    />
                  )}
                </div>
              ) : (
                <ResultScreen 
                  score={score} 
                  challengeType={challengeType} 
                  onRestart={handleRestart} 
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Challenge;

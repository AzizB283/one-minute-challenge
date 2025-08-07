
import React, { useState, useEffect } from 'react';
import { Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmojiChallengeProps {
  isActive: boolean;
  onComplete: (score: number) => void;
}

type EmojiPuzzle = {
  emojis: string;
  answer: string;
  hint?: string;
};

const EMOJI_PUZZLES: EmojiPuzzle[] = [
  { emojis: "🌍 🌪️ 🏠 👠", answer: "wizard of oz", hint: "famous movie" },
  { emojis: "🧠 🍽️", answer: "brain food", hint: "something nutritious" },
  { emojis: "🏃 💰", answer: "run for your money", hint: "idiom" },
  { emojis: "🔔 🏫 👩‍🏫", answer: "school bell", hint: "heard at school" },
  { emojis: "🔥 🧯", answer: "firefighter", hint: "profession" },
  { emojis: "☕ 💔", answer: "coffee break", hint: "work perk" },
  { emojis: "📱 💔 🔋", answer: "low battery", hint: "device warning" },
  { emojis: "👁️ 🌊 🏊‍♀️", answer: "swimming pool", hint: "where people swim" },
  { emojis: "🍎 📱 💻", answer: "apple", hint: "tech company" },
  { emojis: "🎬 🌟", answer: "movie star", hint: "celebrity" },
  { emojis: "🦇 👨", answer: "batman", hint: "superhero" },
  { emojis: "🕸️ 👨", answer: "spiderman", hint: "superhero" },
  { emojis: "☀️ 🌙", answer: "day and night", hint: "time periods" },
  { emojis: "🏠 🏠 🏠", answer: "home sweet home", hint: "saying about residence" },
  { emojis: "🐱 🐭", answer: "cat and mouse", hint: "classic duo" },
  { emojis: "🐶 🦴", answer: "dog bone", hint: "pet treat" },
  { emojis: "🌧️ 🌈", answer: "after the storm", hint: "weather idiom" },
  { emojis: "🔑 🏰", answer: "key to the castle", hint: "idiom about access" },
  { emojis: "⏰ 💰", answer: "time is money", hint: "business saying" },
  { emojis: "🎮 🕹️", answer: "video game", hint: "entertainment" }
];

const EmojiChallenge: React.FC<EmojiChallengeProps> = ({ isActive, onComplete }) => {
  const [score, setScore] = useState(0);
  const [currentPuzzle, setCurrentPuzzle] = useState<EmojiPuzzle | null>(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [usedPuzzles, setUsedPuzzles] = useState(new Set<number>());
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [hasReportedScore, setHasReportedScore] = useState(false);

  useEffect(() => {
    if (isActive) {
      setScore(0);
      setUserAnswer('');
      setUsedPuzzles(new Set());
      setHasReportedScore(false);
      setShowHint(false);
      setFeedback(null);
      getRandomPuzzle();
    }
  }, [isActive]);

  useEffect(() => {
    // Report score when game ends (isActive becomes false), but only if we haven't reported yet
    if (!isActive && score > 0 && !hasReportedScore) {
      onComplete(score);
      setHasReportedScore(true);
    }
  }, [isActive, score, onComplete, hasReportedScore]);

  const getRandomPuzzle = () => {
    // Reset used puzzles if we've used most of them
    if (usedPuzzles.size >= EMOJI_PUZZLES.length - 3) {
      setUsedPuzzles(new Set());
    }
    
    let availablePuzzles = [];
    for (let i = 0; i < EMOJI_PUZZLES.length; i++) {
      if (!usedPuzzles.has(i)) {
        availablePuzzles.push(i);
      }
    }
    
    if (availablePuzzles.length === 0) {
      availablePuzzles = Array.from({ length: EMOJI_PUZZLES.length }, (_, i) => i);
    }
    
    const randomIndex = availablePuzzles[Math.floor(Math.random() * availablePuzzles.length)];
    setCurrentPuzzle(EMOJI_PUZZLES[randomIndex]);
    setUsedPuzzles(prev => new Set(prev).add(randomIndex));
    setShowHint(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserAnswer(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isActive || !currentPuzzle) return;
    
    const cleanUserAnswer = userAnswer.trim().toLowerCase();
    const cleanCorrectAnswer = currentPuzzle.answer.toLowerCase();
    
    if (cleanUserAnswer === cleanCorrectAnswer) {
      setScore(prev => prev + 1);
      setFeedback('correct');
      
      // Move to next puzzle after a short delay
      setTimeout(() => {
        setFeedback(null);
        setUserAnswer('');
        getRandomPuzzle();
      }, 800);
    } else {
      setFeedback('incorrect');
      
      // Clear feedback after a short delay
      setTimeout(() => {
        setFeedback(null);
      }, 800);
    }
  };

  const handleSkip = () => {
    if (!isActive || !currentPuzzle) return;
    setUserAnswer('');
    getRandomPuzzle();
  };

  const toggleHint = () => {
    setShowHint(prev => !prev);
  };

  return (
    <div className="w-full max-w-lg mx-auto challenge-transition">
      <div className="flex items-center justify-center mb-8 mt-4">
        <div className="bg-primary/10 p-3 rounded-full">
          <Smile className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-xl font-semibold ml-3">Emoji Pictionary</h2>
      </div>
      
      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground mb-2">
          Guess the phrase represented by the emojis!
        </p>
      </div>
      
      {currentPuzzle && (
        <div className={`transition-colors duration-300 p-6 rounded-lg mb-8 text-center ${
          feedback === 'correct' ? 'bg-green-100 dark:bg-green-900/20' : 
          feedback === 'incorrect' ? 'bg-red-100 dark:bg-red-900/20' : 
          'bg-secondary/30'
        }`}>
          <div className="text-5xl font-bold tracking-wide mb-6">
            {currentPuzzle.emojis}
          </div>
          
          {showHint && currentPuzzle.hint && (
            <div className="mb-4 text-sm text-muted-foreground">
              Hint: {currentPuzzle.hint}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              value={userAnswer}
              onChange={handleInputChange}
              className="w-full px-4 py-2 text-lg border border-border rounded-lg bg-background focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-colors"
              placeholder="Your answer..."
              autoComplete="off"
              disabled={!isActive}
            />
            
            <div className="flex justify-between gap-3">
              <Button 
                type="button" 
                variant="outline" 
                onClick={toggleHint}
                disabled={!isActive}
                className="flex-1"
              >
                {showHint ? "Hide Hint" : "Show Hint"}
              </Button>
              
              <Button 
                type="submit" 
                disabled={!isActive || userAnswer.trim() === ''}
                className="flex-1"
              >
                Submit
              </Button>
              
              <Button 
                type="button" 
                variant="secondary" 
                onClick={handleSkip}
                disabled={!isActive}
                className="flex-1"
              >
                Skip
              </Button>
            </div>
          </form>
        </div>
      )}
      
      <div className="flex justify-between items-center">
        <div className="bg-secondary rounded-lg px-4 py-2">
          <p className="text-sm font-medium text-secondary-foreground">
            Correct guesses: <span className="text-primary">{score}</span>
          </p>
        </div>
        
        <div className="text-xs text-muted-foreground">
          {isActive ? "Guess the emoji phrase!" : "Press Start to begin"}
        </div>
      </div>
    </div>
  );
};

export default EmojiChallenge;

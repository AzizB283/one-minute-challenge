import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { log } from 'node:console';

interface WordChallengeProps {
  isActive: boolean;
  onComplete: (score: number) => void;
}

const WORDS = [
  'REACT', 'JAVASCRIPT', 'PROGRAMMING', 'DEVELOPER', 'CODE',
  'ALGORITHM', 'FUNCTION', 'VARIABLE', 'CHALLENGE', 'INTERFACE',
  'COMPONENT', 'FRAMEWORK', 'MODULE', 'DATABASE', 'SERVER',
  'CLIENT', 'WEBSITE', 'APPLICATION', 'SOFTWARE', 'BROWSER',
  'NETWORK', 'SECURITY', 'DESIGN', 'KEYBOARD', 'MOUSE',
  'SCREEN', 'ROUTER', 'TESTING', 'LIBRARY', 'ENGINE',
  'GAME', 'MOBILE', 'DESKTOP', 'CONSOLE', 'CLOUD',
  'STORAGE', 'MEMORY', 'PROCESSOR', 'GRAPHICS', 'AUDIO'
];

const WordChallenge: React.FC<WordChallengeProps> = ({ isActive, onComplete }) => {
  const [score, setScore] = useState(0);
  const [currentWord, setCurrentWord] = useState('');
  const [scrambledWord, setScrambledWord] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [usedWords, setUsedWords] = useState(new Set<string>());
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [hasReportedScore, setHasReportedScore] = useState(false);

  useEffect(() => {
    if (isActive) {
      setScore(0);
      setUserAnswer('');
      setUsedWords(new Set());
      setHasReportedScore(false);
      setFeedback(null);
      getRandomWord();
    }
  }, [isActive]);
  
  useEffect(() => {
    // Report score when game ends (isActive becomes false), but only if we haven't reported yet
    if (!isActive && score > 0 && !hasReportedScore) {
      console.log("Word challenge completed with score:", score);
      onComplete(score);
      setHasReportedScore(true);
    }
  }, [isActive, score, onComplete, hasReportedScore]);

  const scrambleWord = (word: string) => {
    // Convert to array, shuffle, and join back
    const letters = word.split('');
    
    // Keep shuffling until we get a different arrangement
    let shuffled = letters.join('');
    while (shuffled === word) {
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
      }
      shuffled = letters.join('');
    }
    
    return shuffled;
  };

  const getRandomWord = () => {
    // Reset used words if we've used most of them
    if (usedWords.size >= WORDS.length - 5) {
      setUsedWords(new Set());
    }
    
    // Get words we haven't used yet
    const availableWords = WORDS.filter(word => !usedWords.has(word));
    
    if (availableWords.length === 0) {
      // If somehow we've used all words, just use any
      const randomWord = WORDS[Math.floor(Math.random() * WORDS.length)];
      setCurrentWord(randomWord);
      setScrambledWord(scrambleWord(randomWord));
      return;
    }
    
    const randomWord = availableWords[Math.floor(Math.random() * availableWords.length)];
    setCurrentWord(randomWord);
    setScrambledWord(scrambleWord(randomWord));
    setUsedWords(prev => new Set(prev).add(randomWord));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUserAnswer(e.target.value.toUpperCase());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isActive || !currentWord) return;
    
    if (userAnswer.trim() === currentWord) {
      setScore(prev => prev + 1);
      setFeedback('correct');
      
      // Move to next word after a short delay
      setTimeout(() => {
        setFeedback(null);
        setUserAnswer('');
        getRandomWord();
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
    if (!isActive) return;
    setUserAnswer('');
    getRandomWord();
  };

  return (
    <div className="w-full max-w-lg mx-auto challenge-transition">
      <div className="flex items-center justify-center mb-8 mt-4">
        <div className="bg-primary/10 p-3 rounded-full">
          <Search className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-xl font-semibold ml-3">Find the Hidden Word</h2>
      </div>
      
      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground mb-2">
          Unscramble the letters to find the hidden word!
        </p>
      </div>
      
      <div className={`transition-colors duration-300 p-6 rounded-lg mb-8 text-center ${
        feedback === 'correct' ? 'bg-green-100 dark:bg-green-900/20' : 
        feedback === 'incorrect' ? 'bg-red-100 dark:bg-red-900/20' : 
        'bg-secondary/30'
      }`}>
        <div className="text-4xl font-mono tracking-wider mb-8 letter-spacing-2">
          {scrambledWord.split('').map((letter, index) => (
            <span key={index} className="inline-block mx-1 p-2 bg-background border border-border rounded">
              {letter}
            </span>
          ))}
        </div>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            value={userAnswer}
            onChange={handleInputChange}
            className="w-full px-4 py-2 text-lg uppercase text-center border border-border rounded-lg bg-background focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-colors"
            placeholder="Your answer..."
            autoComplete="off"
            disabled={!isActive}
          />
          
          <div className="flex justify-between gap-3">
            <Button 
              type="button" 
              variant="secondary" 
              onClick={handleSkip}
              disabled={!isActive}
              className="flex-1"
            >
              Skip
            </Button>
            
            <Button 
              type="submit" 
              disabled={!isActive || userAnswer.trim() === ''}
              className="flex-1"
            >
              Submit
            </Button>
          </div>
        </form>
      </div>
      
      <div className="flex justify-between items-center">
        <div className="bg-secondary rounded-lg px-4 py-2">
          <p className="text-sm font-medium text-secondary-foreground">
            Words solved: <span className="text-primary">{score}</span>
          </p>
        </div>
        
        <div className="text-xs text-muted-foreground">
          {isActive ? "Unscramble the letters!" : "Press Start to begin"}
        </div>
      </div>
    </div>
  );
};

export default WordChallenge;

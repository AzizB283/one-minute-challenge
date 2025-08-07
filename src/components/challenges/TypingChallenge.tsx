
import React, { useState, useEffect, useRef } from 'react';
import { Keyboard } from 'lucide-react';

interface TypingChallengeProps {
  isActive: boolean;
  onComplete: (score: number) => void;
}

const TypingChallenge: React.FC<TypingChallengeProps> = ({ isActive, onComplete }) => {
  const [targetWord, setTargetWord] = useState('challenge');
  const [inputValue, setInputValue] = useState('');
  const [wordsTyped, setWordsTyped] = useState(0);
  const [isCorrect, setIsCorrect] = useState(true);
  const [usedWords, setUsedWords] = useState<Set<string>>(new Set());
  const [hasReportedScore, setHasReportedScore] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const words = [
    // Original words
    'challenge', 'minute', 'quick', 'typing', 'speed', 
    'keyboard', 'practice', 'improve', 'skill', 'game',
    'focus', 'rhythm', 'finger', 'position', 'accuracy',
    'developer', 'program', 'function', 'variable', 'object',
    'interface', 'component', 'react', 'javascript', 'typescript',
    'database', 'algorithm', 'browser', 'framework', 'library',
    'constant', 'promise', 'async', 'await', 'string',
    'number', 'boolean', 'array', 'method', 'property',
    // Additional words
    'computer', 'network', 'system', 'hardware', 'software',
    'virtual', 'digital', 'analog', 'binary', 'hexadecimal',
    'encryption', 'password', 'protocol', 'server', 'client',
    'memory', 'processor', 'storage', 'monitor', 'device',
    'peripheral', 'input', 'output', 'graphics', 'audio',
    'video', 'connect', 'download', 'upload', 'buffer',
    'driver', 'kernel', 'command', 'terminal', 'console',
    'script', 'module', 'package', 'directory', 'folder',
    'document', 'element', 'attribute', 'syntax', 'semantic',
    'query', 'endpoint', 'request', 'response', 'token',
    'cookie', 'session', 'cache', 'debug', 'compile',
    'runtime', 'version', 'update', 'patch', 'release',
    'deploy', 'integrate', 'automate', 'optimize', 'refactor',
    'iterate', 'agile', 'sprint', 'backlog', 'feature'
  ];

  useEffect(() => {
    if (isActive) {
      setInputValue('');
      setWordsTyped(0);
      setUsedWords(new Set());
      setHasReportedScore(false);
      setTargetWord(getRandomWord());
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  }, [isActive]);

  const getRandomWord = () => {
    // If we've used all or most words, reset the used words
    if (usedWords.size >= words.length - 5) {
      setUsedWords(new Set());
    }
    
    // Get a word that hasn't been used yet
    let availableWords = words.filter(word => !usedWords.has(word));
    if (availableWords.length === 0) {
      availableWords = words; // Fallback if somehow all words were used
    }
    
    const randomWord = availableWords[Math.floor(Math.random() * availableWords.length)];
    setUsedWords(prev => new Set(prev).add(randomWord));
    return randomWord;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    
    // Check if the input matches the target word
    if (value === targetWord) {
      setWordsTyped(prev => prev + 1);
      setInputValue('');
      setTargetWord(getRandomWord());
      setIsCorrect(true);
    } else {
      // Check if the current input is the start of the target word
      setIsCorrect(targetWord.startsWith(value));
    }
  };

  useEffect(() => {
    // Report score when game ends (isActive becomes false), but only if we have words typed and haven't reported yet
    if (!isActive && wordsTyped > 0 && !hasReportedScore) {
      onComplete(wordsTyped);
      setHasReportedScore(true);
    }
  }, [isActive, wordsTyped, onComplete, hasReportedScore]);

  return (
    <div className="w-full max-w-lg mx-auto challenge-transition">
      <div className="flex items-center justify-center mb-8 mt-4">
        <div className="bg-primary/10 p-3 rounded-full">
          <Keyboard className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-xl font-semibold ml-3">Speed Typing</h2>
      </div>
      
      <div className="text-center mb-8">
        <p className="text-sm text-muted-foreground mb-2">Type the word as quickly as possible:</p>
        <div className="inline-block bg-secondary px-4 py-2 rounded-md">
          <span className="text-2xl font-medium tracking-wide">{targetWord}</span>
        </div>
      </div>
      
      <div className="relative mb-8">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          disabled={!isActive}
          className={`w-full px-4 py-3 text-lg border ${isCorrect ? 'border-border' : 'border-destructive/50'} 
            rounded-lg bg-background focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-colors`}
          placeholder="Type here..."
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
        />
      </div>
      
      <div className="flex justify-between items-center">
        <div className="bg-secondary rounded-lg px-4 py-2">
          <p className="text-sm font-medium text-secondary-foreground">
            Words typed: <span className="text-primary">{wordsTyped}</span>
          </p>
        </div>
        
        <div className="text-xs text-muted-foreground">
          {isActive ? "Type as many words as you can!" : "Press Start to begin"}
        </div>
      </div>
    </div>
  );
};

export default TypingChallenge;

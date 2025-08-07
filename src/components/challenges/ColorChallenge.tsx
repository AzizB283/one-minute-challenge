
import React, { useState, useEffect } from 'react';
import { Palette } from 'lucide-react';

interface ColorChallengeProps {
  isActive: boolean;
  onComplete: (score: number) => void;
}

type ColorOption = {
  name: string;
  value: string;
};

const COLOR_OPTIONS: ColorOption[] = [
  { name: 'RED', value: 'rgb(239, 68, 68)' },
  { name: 'BLUE', value: 'rgb(59, 130, 246)' },
  { name: 'GREEN', value: 'rgb(34, 197, 94)' },
  { name: 'YELLOW', value: 'rgb(234, 179, 8)' },
  { name: 'PURPLE', value: 'rgb(168, 85, 247)' },
  { name: 'ORANGE', value: 'rgb(249, 115, 22)' },
  { name: 'PINK', value: 'rgb(236, 72, 153)' },
  { name: 'BROWN', value: 'rgb(120, 53, 15)' },
];

const ColorChallenge: React.FC<ColorChallengeProps> = ({ isActive, onComplete }) => {
  const [score, setScore] = useState(0);
  const [currentColorText, setCurrentColorText] = useState<ColorOption | null>(null);
  const [currentColorDisplay, setCurrentColorDisplay] = useState<ColorOption | null>(null);
  const [options, setOptions] = useState<ColorOption[]>([]);
  const [hasReportedScore, setHasReportedScore] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  useEffect(() => {
    if (isActive) {
      setScore(0);
      setHasReportedScore(false);
      setFeedback(null);
      generateNewRound();
    }
  }, [isActive]);

  useEffect(() => {
    // Report score when game ends (isActive becomes false), but only if we haven't reported yet
    if (!isActive && score > 0 && !hasReportedScore) {
      onComplete(score);
      setHasReportedScore(true);
    }
  }, [isActive, score, onComplete, hasReportedScore]);

  const generateNewRound = () => {
    // Pick a random color for the text content
    const textColorIndex = Math.floor(Math.random() * COLOR_OPTIONS.length);
    const textColor = COLOR_OPTIONS[textColorIndex];
    
    // Pick a different random color for the display color
    let displayColorIndex;
    do {
      displayColorIndex = Math.floor(Math.random() * COLOR_OPTIONS.length);
    } while (displayColorIndex === textColorIndex);
    
    const displayColor = COLOR_OPTIONS[displayColorIndex];
    
    setCurrentColorText(textColor);
    setCurrentColorDisplay(displayColor);
    
    // Generate option buttons (correct one + 3 random distractors)
    const correctOptionIndex = Math.floor(Math.random() * 4); // 0-3
    
    // Get 3 different colors for distractors (excluding the display color)
    const distractors: ColorOption[] = [];
    while (distractors.length < 3) {
      const randomIndex = Math.floor(Math.random() * COLOR_OPTIONS.length);
      const randomColor = COLOR_OPTIONS[randomIndex];
      
      // Ensure distractor isn't the display color and isn't already in the list
      if (randomColor.name !== displayColor.name && 
          !distractors.some(d => d.name === randomColor.name)) {
        distractors.push(randomColor);
      }
    }
    
    // Insert correct answer at random position
    const newOptions = [...distractors];
    newOptions.splice(correctOptionIndex, 0, displayColor);
    setOptions(newOptions);
  };

  const handleOptionClick = (selectedColor: ColorOption) => {
    if (!isActive || !currentColorDisplay) return;
    
    if (selectedColor.name === currentColorDisplay.name) {
      setScore(prev => prev + 1);
      setFeedback('correct');
    } else {
      setFeedback('incorrect');
    }
    
    // Show feedback briefly, then move to the next round
    setTimeout(() => {
      setFeedback(null);
      generateNewRound();
    }, 600);
  };

  return (
    <div className="w-full max-w-lg mx-auto challenge-transition">
      <div className="flex items-center justify-center mb-8 mt-4">
        <div className="bg-primary/10 p-3 rounded-full">
          <Palette className="w-6 h-6 text-primary" />
        </div>
        <h2 className="text-xl font-semibold ml-3">Match the Colors</h2>
      </div>
      
      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground mb-2">
          Choose the color that matches how the text appears, not what it says!
        </p>
      </div>
      
      {currentColorText && currentColorDisplay && (
        <div className={`transition-colors duration-300 p-8 rounded-lg mb-8 text-center ${
          feedback === 'correct' ? 'bg-green-100 dark:bg-green-900/20' : 
          feedback === 'incorrect' ? 'bg-red-100 dark:bg-red-900/20' : 
          'bg-secondary/30'
        }`}>
          <div className="text-5xl font-bold mb-8" style={{ color: currentColorDisplay.value }}>
            {currentColorText.name}
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            {options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleOptionClick(option)}
                disabled={!isActive}
                className="py-3 px-4 bg-background border border-border rounded-lg hover:bg-accent/50 transition-colors active:scale-95 transform duration-100"
              >
                <div className="flex items-center gap-3">
                  <div 
                    className="w-6 h-6 rounded-full" 
                    style={{ backgroundColor: option.value }}
                  ></div>
                  <span>{option.name}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      
      <div className="flex justify-between items-center">
        <div className="bg-secondary rounded-lg px-4 py-2">
          <p className="text-sm font-medium text-secondary-foreground">
            Correct matches: <span className="text-primary">{score}</span>
          </p>
        </div>
        
        <div className="text-xs text-muted-foreground">
          {isActive ? "Select the displayed color!" : "Press Start to begin"}
        </div>
      </div>
    </div>
  );
};

export default ColorChallenge;

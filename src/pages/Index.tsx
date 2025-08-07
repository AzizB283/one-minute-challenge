
import React from 'react';
import Header from '../components/Header';
import ChallengeCard, { Challenge } from '../components/ChallengeCard';
import { ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';

const Index: React.FC = () => {
  const challenges: Challenge[] = [
    {
      id: 'typing',
      title: 'Speed Typing',
      description: 'Type as many words as possible in one minute.',
      type: 'typing',
      difficulty: 'medium',
    },
    {
      id: 'clicking',
      title: 'Precision Clicking',
      description: 'Click on moving targets as quickly as you can.',
      type: 'clicking',
      difficulty: 'easy',
    },
    {
      id: 'memory',
      title: 'Pattern Memory',
      description: 'Match all pairs of colors using your memory.',
      type: 'memory',
      difficulty: 'hard',
    },
    {
      id: 'math',
      title: 'Quick Math',
      description: 'Solve as many simple math equations as possible.',
      type: 'math',
      difficulty: 'medium',
    },
    {
      id: 'emoji',
      title: 'Emoji Pictionary',
      description: 'Guess the phrase from a sequence of emojis.',
      type: 'emoji',
      difficulty: 'hard',
    },
    {
      id: 'word',
      title: 'Find the Hidden Word',
      description: 'Unscramble letters to find the hidden word.',
      type: 'word',
      difficulty: 'medium',
    },
    {
      id: 'color',
      title: 'Match the Colors',
      description: 'Select the actual color, not the text displayed.',
      type: 'color',
      difficulty: 'easy',
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-16 md:py-24">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="inline-block rounded-2xl bg-primary/10 px-3 py-1 mb-4 animate-fade-in">
                <span className="text-xs font-medium text-primary">⏱️ Test Your Reflexes</span>
              </div>
              
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight max-w-3xl mx-auto mb-4 animate-fade-in">
                Master the <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/80">One-Minute Challenge</span>
              </h1>
              
              <p className="text-muted-foreground max-w-[42rem] leading-normal sm:text-xl sm:leading-8 animate-fade-in">
                Push your limits with our fast-paced skill challenges designed to test your speed, precision, and memory.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mt-6 animate-fade-in">
                <a
                  href="#challenges"
                  className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary button-click"
                >
                  Start a Challenge
                </a>
                
                <Link
                  to="/leaderboard"
                  className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-background px-8 text-sm font-medium shadow-sm transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary button-click"
                >
                  View Leaderboard
                </Link>
              </div>
            </div>
          </div>
        </section>
        
        {/* Scroll Indicator */}
        <div className="flex justify-center mb-8">
          <a 
            href="#challenges" 
            className="flex flex-col items-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="text-xs mb-2">Scroll to discover</span>
            <ArrowDown className="w-5 h-5 animate-pulse" />
          </a>
        </div>
        
        {/* Challenges Section */}
        <section id="challenges" className="py-12 md:py-16">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center text-center space-y-4 mb-12">
              <h2 className="text-2xl md:text-3xl font-bold">
                Choose Your Challenge
              </h2>
              <p className="text-muted-foreground max-w-[42rem]">
                Each challenge lasts exactly one minute. How many can you master?
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {challenges.map((challenge, index) => (
                <ChallengeCard key={challenge.id} challenge={challenge} index={index} />
              ))}
            </div>
          </div>
        </section>
        
        {/* How It Works Section */}
        <section className="py-12 md:py-24 bg-accent/30">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center text-center space-y-4 mb-12">
              <h2 className="text-2xl md:text-3xl font-bold">
                How It Works
              </h2>
              <p className="text-muted-foreground max-w-[42rem]">
                Simple rules, maximum fun. Complete as many challenges as you can in one minute.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div className="flex flex-col items-center text-center p-6 animate-slide-up">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <span className="text-xl font-bold text-primary">1</span>
                </div>
                <h3 className="text-lg font-medium mb-2">Select a Challenge</h3>
                <p className="text-muted-foreground">
                  Choose from three unique challenges designed to test different skills.
                </p>
              </div>
              
              <div className="flex flex-col items-center text-center p-6 animate-slide-up" style={{ animationDelay: "100ms" }}>
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <span className="text-xl font-bold text-primary">2</span>
                </div>
                <h3 className="text-lg font-medium mb-2">Beat the Clock</h3>
                <p className="text-muted-foreground">
                  You have exactly 60 seconds to score as many points as possible.
                </p>
              </div>
              
              <div className="flex flex-col items-center text-center p-6 animate-slide-up" style={{ animationDelay: "200ms" }}>
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <span className="text-xl font-bold text-primary">3</span>
                </div>
                <h3 className="text-lg font-medium mb-2">Compare & Share</h3>
                <p className="text-muted-foreground">
                  See your score, share with friends, and try to beat your personal best.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <footer className="border-t border-border py-6 md:py-0">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 md:h-24 px-4">
          <p className="text-sm text-muted-foreground">
            © 2025 One-Minute Challenge. All rights reserved.
          </p>
          {/* <nav className="flex items-center gap-4 text-sm">
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              Terms
            </a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              Privacy
            </a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              Contact
            </a>
          </nav> */}
        </div>
      </footer>
    </div>
  );
};

export default Index;

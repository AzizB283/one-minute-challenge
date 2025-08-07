import React, { useState, useEffect } from "react";
import { Trophy, Share2, RefreshCw, Home, LogIn } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

interface ResultScreenProps {
  score: number;
  challengeType:
    | "typing"
    | "clicking"
    | "memory"
    | "math"
    | "emoji"
    | "word"
    | "color";
  onRestart: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({
  score,
  challengeType,
  onRestart
}) => {
  const [username, setUsername] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [saved, setSaved] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    // Try to get username from localStorage
    const savedUsername = localStorage.getItem("username");
    if (savedUsername) {
      setUsername(savedUsername);
    }

    // Check if user is logged in
    const checkAuth = async () => {
      const { data } = await supabase.auth.getUser();
      setIsLoggedIn(!!data.user);

      if (data.user) {
        setUserId(data.user.id);

        // If username is in user metadata, use that
        if (data.user.user_metadata?.username) {
          setUsername(data.user.user_metadata.username);
          localStorage.setItem("username", data.user.user_metadata.username);
        }

        // Auto-save score for logged-in users if score is greater than 0
        if (score > 0) {
          const username = data.user.user_metadata?.username || savedUsername;
          if (username) {
            await autoSaveScore(data.user.id, username);
          } else {
            console.error("No username found for auto-save");
            console.log("score", score, "challeeee", challengeType)
          }
        }
      }else{
        if(score>0){
          sessionStorage.setItem("pendingScore", JSON.stringify({ challengeType, score }));
        }

      }
    };

    checkAuth();
    
  }, [score, challengeType]);

  const autoSaveScore = async (uid: string, usernameToUse: string) => {
    if (!uid || !usernameToUse || saving || saved) return;

   
    setSaving(true);

    try {
      // Map new challenge types to supported types in the database
      let dbChallengeType:
        | "typing"
        | "clicking"
        | "memory"
        | "math"
        | "emoji"
        | "color" = "typing"; // Default

      if (challengeType === "typing" || challengeType === "word") {
        dbChallengeType = "typing";
      } else if (challengeType === "clicking") {
        dbChallengeType = "clicking";
      } else if (challengeType === "math") {
        dbChallengeType = "math";
      } else if (challengeType === "color") {
        dbChallengeType = "color";
      } else if (challengeType === "memory") {
        dbChallengeType = "memory";
      } else if (challengeType === "emoji") {
        dbChallengeType = "emoji";
      }

      // Prepare score data
      const scoreData = {
        challenge_type: dbChallengeType,
        score: score,
        username: usernameToUse,
        user_id: uid
      };


      const { error } = await supabase.from("high_scores").insert(scoreData);

      if (error) throw error;

      setSaved(true);
      toast({
        title: "Score auto-saved!",
        description: "Your score has been added to the leaderboard."
      });
    } catch (error: any) {
      console.error("Error auto-saving score:", error);
      toast({
        title: "Error saving score",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const getScoreLabel = () => {
    switch (challengeType) {
      case "typing":
        return "Words Typed";
      case "clicking":
        return "Targets Hit";
      case "memory":
        return "Score";
      case "math":
        return "Problems Solved";
      case "emoji":
        return "Emojis Decoded";
      case "word":
        return "Words Found";
      case "color":
        return "Colors Matched";
      default:
        return "Score";
    }
  };

  const getScoreDescription = () => {
    if (score === 0) return "Keep practicing!";

    switch (challengeType) {
      case "typing":
        if (score < 10) return "Keep practicing your typing speed!";
        if (score < 20) return "Good typing pace!";
        return "Incredible typing speed!";
      case "clicking":
        if (score < 15) return "Work on your targeting skills!";
        if (score < 30) return "Great clicking precision!";
        return "Lightning fast reflexes!";
      case "memory":
        if (score < 30) return "Try to use fewer moves next time!";
        if (score < 70) return "Good memory skills!";
        return "Exceptional pattern recognition!";
      case "math":
        if (score < 10) return "Keep practicing those calculations!";
        if (score < 20) return "Good math skills!";
        return "Mathematical genius!";
      case "emoji":
        if (score < 8) return "Brush up on your emoji vocabulary!";
        if (score < 15) return "Good emoji interpretation!";
        return "Emoji master!";
      case "word":
        if (score < 8) return "Work on your word unscrambling!";
        if (score < 15) return "Good word skills!";
        return "Vocabulary virtuoso!";
      case "color":
        if (score < 10) return "Focus on separating words from colors!";
        if (score < 20) return "Good color recognition!";
        return "Color perception expert!";
      default:
        return "Well done!";
    }
  };

  const handleShare = () => {
    const shareText = `I scored ${score} in the One-Minute ${
      challengeType.charAt(0).toUpperCase() + challengeType.slice(1)
    } Challenge! Can you beat my score?`;

    if (navigator.share) {
      navigator
        .share({
          title: "One-Minute Challenge",
          text: shareText,
          url: window.location.href
        })
        .catch((error) => console.log("Error sharing:", error));
    } else {
      // Fallback to copying to clipboard
      navigator.clipboard
        .writeText(shareText)
        .then(() => {
          toast({
            title: "Copied to clipboard!",
            description: "Your score has been copied to clipboard."
          });
        })
        .catch((err) => {
          console.error("Could not copy text: ", err);
          toast({
            title: "Failed to copy",
            description: "Could not copy your score to clipboard.",
            variant: "destructive"
          });
        });
    }
  };

  const handleLogin = () => {
    const currentPath = window.location.pathname;
    navigate(`/auth?redirect=${encodeURIComponent(currentPath)}`);
  };

  const saveScore = async () => {
    if (!username.trim()) {
      toast({
        title: "Username required",
        description: "Please enter a username to save your score.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);

    try {
      // Save username in localStorage for future use
      localStorage.setItem("username", username);

      // Map new challenge types to supported types in the database
      let dbChallengeType:
        | "typing"
        | "clicking"
        | "memory"
        | "emoji"
        | "word"
        | "color"
        | "math" = "typing"; // Default

      if (challengeType === "typing" || challengeType === "word") {
        dbChallengeType = "typing";
      } else if (challengeType === "clicking") {
        dbChallengeType = "clicking";
      } else if (challengeType === "math") {
        dbChallengeType = "math";
      } else if (challengeType === "color") {
        dbChallengeType = "color";
      } else if (challengeType === "memory") {
        dbChallengeType = "memory";
      } else if (challengeType === "emoji") {
        dbChallengeType = "emoji";
      }

      // Prepare score data
      const scoreData = {
        challenge_type: dbChallengeType,
        score: score,
        username: username.trim(),
        // If logged in, associate with user
        user_id: userId
      };

      const { error } = await supabase.from("high_scores").insert(scoreData);

      if (error) throw error;

      setSaved(true);
      toast({
        title: "Score saved!",
        description: "Your score has been added to the leaderboard."
      });
    } catch (error: any) {
      console.error("Error saving score:", error);
      toast({
        title: "Error saving score",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto animate-scale-in">
      <div className="flex flex-col items-center text-center p-8 rounded-2xl border border-border shadow-md bg-card">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <Trophy className="w-8 h-8 text-primary" />
        </div>

        <h2 className="text-2xl font-bold mb-1">Challenge Complete!</h2>
        <p className="text-muted-foreground mb-6">
          You finished the one-minute challenge
        </p>

        <div className="w-full mb-8">
          <div className="bg-secondary/70 rounded-xl p-6 flex flex-col items-center">
            <div className="text-sm font-medium text-muted-foreground mb-1">
              {getScoreLabel()}
            </div>
            <div className="text-4xl font-bold mb-2 text-primary">{score}</div>
            <div className="text-sm text-muted-foreground">
              {getScoreDescription()}
            </div>
          </div>
        </div>

        {!isLoggedIn ? (
          <div className="w-full mb-6">
            <div className="p-4 border border-border rounded-md bg-secondary/30">
              <h3 className="font-medium mb-2">
                Save your score to the leaderboard
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                Sign in or create an account to save your scores and compete
                with others!
              </p>
              <Button
                onClick={handleLogin}
                className="w-full flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                Sign In / Sign Up
              </Button>
            </div>
          </div>
        ) : (
          <>
            {!saved ? (
              saving ? (
                <div className="w-full mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-md">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    <span>Auto-saving your score...</span>
                  </div>
                </div>
              ) : null
            ) : (
              <div className="w-full mb-6 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-md text-sm">
                Your score has been saved to the leaderboard! 🎉
              </div>
            )}
          </>
        )}

        <div className="flex flex-col w-full gap-3">
          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors button-click"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>

          <div className="flex gap-3 w-full">
            <Link
              to="/"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 transition-colors button-click flex-1"
            >
              <Home className="w-4 h-4" />
              Home
            </Link>

            <button
              onClick={handleShare}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 transition-colors button-click flex-1"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </div>

          <Link
            to="/leaderboard"
            className="text-center text-sm text-muted-foreground hover:text-foreground underline-offset-4 hover:underline mt-2"
          >
            View Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResultScreen;

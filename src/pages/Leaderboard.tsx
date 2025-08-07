import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Header from "../components/Header";
import { Trophy, Medal, Users, Filter, Search, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "@/components/ui/pagination";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";

type HighScore = {
  id: string;
  challenge_type: "typing" | "clicking" | "memory" | "math" | "emoji" | "colors";
  score: number;
  created_at: string;
  username: string | null;
};

const Leaderboard: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [scores, setScores] = useState<HighScore[]>([]);
  const [myScores, setMyScores] = useState<HighScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMyScores, setLoadingMyScores] = useState(true);
  const [view, setView] = useState<"all" | "my">(
    (searchParams.get("view") as "all" | "my") || "all"
  );
  const [challengeType, setChallengeType] = useState<
    "typing" | "clicking" | "memory" | "math" | "emoji" | "color" | "all"
  >((searchParams.get("type") as any) || "all");
  const [searchTerm, setSearchTerm] = useState(
    searchParams.get("search") || ""
  );
  const [page, setPage] = useState(
    parseInt(searchParams.get("page") || "1", 10)
  );
  const [myPage, setMyPage] = useState(
    parseInt(searchParams.get("myPage") || "1", 10)
  );
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { toast } = useToast();

  const pageSize = 10;

  useEffect(() => {
    checkAuthStatus();
  }, []);

  useEffect(() => {
    if (view === "all") {
      fetchScores();
    } else if (view === "my" && isLoggedIn) {
      fetchMyScores();
    }
  }, [challengeType, page, myPage, searchTerm, view, isLoggedIn]);

  useEffect(() => {
    // Update URL params when filters change
    const params = new URLSearchParams();
    params.set("view", view);
    if (challengeType !== "all") params.set("type", challengeType);
    if (searchTerm) params.set("search", searchTerm);
    if (page > 1 && view === "all") params.set("page", page.toString());
    if (myPage > 1 && view === "my") params.set("myPage", myPage.toString());
    setSearchParams(params);
  }, [challengeType, searchTerm, page, myPage, view, setSearchParams]);

  const checkAuthStatus = async () => {
    const { data } = await supabase.auth.getUser();
    setIsLoggedIn(!!data.user);
  };

  const fetchScores = async () => {
    setLoading(true);

    try {
      let query = supabase
        .from("high_scores")
        .select("*")
        .order("score", { ascending: false });

      // Filter by challenge type if not 'all'
      if (challengeType !== "all") {
        query = query.eq("challenge_type", challengeType);
      }

      // Search by username if search term is provided
      if (searchTerm) {
        query = query.ilike("username", `%${searchTerm}%`);
      }

      // Pagination
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, error } = await query;      

      if (error) {
        throw error;
      }

      setScores(data || []);
    } catch (error: any) {
      console.error("Error fetching scores:", error);
      toast({
        title: "Error fetching leaderboard",
        description: error.message || "Failed to load high scores",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMyScores = async () => {
    setLoadingMyScores(true);

    try {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Not authenticated");
      }

      let query = supabase
        .from("high_scores")
        .select("*")
        .eq("user_id", user.id)
        .order("score", { ascending: false });

      // Filter by challenge type if not 'all'
      if (challengeType !== "all") {
        query = query.eq("challenge_type", challengeType);
      }

      // Pagination
      const from = (myPage - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      const { data, error } = await query;

      if (error) {
        throw error;
      }

      setMyScores(data || []);
    } catch (error: any) {
      console.error("Error fetching personal scores:", error);

      if (error.message !== "Not authenticated") {
        toast({
          title: "Error fetching personal scores",
          description: error.message || "Failed to load your high scores",
          variant: "destructive"
        });
      }
    } finally {
      setLoadingMyScores(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // Reset to first page on new search
    setMyPage(1);
  };

  const handleLogin = () => {
    window.location.href = "/auth?redirect=/leaderboard";
  };

  const getChallengeTypeLabel = (type: string): string => {
    switch (type) {
      case "typing":
        return "Speed Typing";
      case "clicking":
        return "Precision Clicking";
      case "memory":
        return "Pattern Memory";
      case "math":
        return "Quick Math";
      case "emoji": 
       return "Emoji Pictionary";
      case "color": 
       return "Match Colors"
      default:
        return type;
    }
  };

  const getScoreLabel = (type: string): string => {
    switch (type) {
      case "typing":
        return "Words";
      case "clicking":
        return "Targets";
      case "memory":
        return "Points";
      case "math":
        return "Points";
      case "color": 
        return "Points"; 
      case "emoji": 
       return "Score";
      default:
        return "Score";
    }
  };

  const getMedalColor = (index: number): string => {
    switch (index) {
      case 0:
        return "text-yellow-500";
      case 1:
        return "text-gray-400";
      case 2:
        return "text-amber-700";
      default:
        return "text-muted-foreground";
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(date);
  };

  
  // Update your pagination rendering logic
  const shouldShowPagination =
    (view === "all" ? scores.length : myScores.length) > pageSize;
    
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 container px-4 py-8 md:py-12">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
            <div className="flex items-center">
              <div className="bg-primary/10 p-3 rounded-full mr-3">
                <Trophy className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-2xl font-bold">Leaderboard</h1>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="flex-1">
                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search players..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </form>
              </div>

              <div className="flex items-center rounded-md border border-input overflow-hidden">
                <button
                  onClick={() => {
                    setChallengeType("all");
                    setPage(1);
                    setMyPage(1);
                  }}
                  className={`px-3 py-2 text-sm font-medium ${
                    challengeType === "all"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => {
                    setChallengeType("typing");
                    setPage(1);
                    setMyPage(1);
                  }}
                  className={`px-3 py-2 text-sm font-medium ${
                    challengeType === "typing"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  Typing
                </button>
                <button
                  onClick={() => {
                    setChallengeType("clicking");
                    setPage(1);
                    setMyPage(1);
                  }}
                  className={`px-3 py-2 text-sm font-medium ${
                    challengeType === "clicking"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  Clicking
                </button>
                <button
                  onClick={() => {
                    setChallengeType("memory");
                    setPage(1);
                    setMyPage(1);
                  }}
                  className={`px-3 py-2 text-sm font-medium ${
                    challengeType === "memory"
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  Memory
                </button>
              </div>
            </div>
          </div>

          <Tabs
            value={view}
            onValueChange={(value) => setView(value as "all" | "my")}
            className="w-full mb-4"
          >
            <TabsList className="mb-4">
              <TabsTrigger value="all" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                All Players
              </TabsTrigger>
              <TabsTrigger value="my" className="flex items-center gap-2">
                <User className="w-4 h-4" />
                My Scores
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-0">
              <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
                {loading ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin w-6 h-6 border-2 border-primary border-opacity-50 border-t-primary rounded-full mx-auto mb-4"></div>
                    <p className="text-muted-foreground">
                      Loading leaderboard data...
                    </p>
                  </div>
                ) : scores.length === 0 ? (
                  <div className="p-8 text-center">
                    <Users className="w-8 h-8 text-muted-foreground/50 mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-1">
                      No scores found
                    </h3>
                    <p className="text-muted-foreground">
                      {searchTerm
                        ? "Try a different search term"
                        : "Be the first to set a high score!"}
                    </p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[60px] text-center">
                          #
                        </TableHead>
                        <TableHead>Player</TableHead>
                        <TableHead>Challenge</TableHead>
                        <TableHead className="text-right">Score</TableHead>
                        <TableHead className="text-right hidden md:table-cell">
                          Date
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {scores.map((score, index) => (
                        <TableRow key={score.id} className="hover:bg-muted/30">
                          <TableCell className="text-center font-medium">
                            {index < 3 ? (
                              <Medal
                                className={`w-5 h-5 mx-auto ${getMedalColor(
                                  index
                                )}`}
                              />
                            ) : (
                              <span className="text-muted-foreground">
                                {(page - 1) * pageSize + index + 1}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="font-medium">
                            {score.username || "Anonymous"}
                          </TableCell>
                          <TableCell>
                            {getChallengeTypeLabel(score.challenge_type)}
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-semibold text-primary">
                              {score.score}
                            </span>{" "}
                            <span className="text-muted-foreground text-xs">
                              {getScoreLabel(score.challenge_type)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground hidden md:table-cell">
                            {formatDate(score.created_at)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
                <Pagination
                  className={`py-4 ${!shouldShowPagination ? "hidden" : ""}`}
                >
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() =>
                          view === "all"
                            ? setPage((p) => Math.max(1, p - 1))
                            : setMyPage((p) => Math.max(1, p - 1))
                        }
                        className={
                          (view === "all" ? page : myPage) <= 1
                            ? "pointer-events-none opacity-50"
                            : ""
                        }
                      />
                    </PaginationItem>

                    {(view === "all" ? page : myPage) > 2 && (
                      <PaginationItem>
                        <PaginationLink
                          onClick={() =>
                            view === "all" ? setPage(1) : setMyPage(1)
                          }
                        >
                          1
                        </PaginationLink>
                      </PaginationItem>
                    )}

                    {(view === "all" ? page : myPage) > 3 && (
                      <PaginationItem>
                        <PaginationLink className="cursor-default">
                          ...
                        </PaginationLink>
                      </PaginationItem>
                    )}

                    {(view === "all" ? page : myPage) > 1 && (
                      <PaginationItem>
                        <PaginationLink
                          onClick={() =>
                            view === "all"
                              ? setPage(page - 1)
                              : setMyPage(myPage - 1)
                          }
                        >
                          {(view === "all" ? page : myPage) - 1}
                        </PaginationLink>
                      </PaginationItem>
                    )}

                    <PaginationItem>
                      <PaginationLink isActive>
                        {view === "all" ? page : myPage}
                      </PaginationLink>
                    </PaginationItem>

                    <PaginationItem>
                      <PaginationLink
                        onClick={() =>
                          view === "all"
                            ? setPage(page + 1)
                            : setMyPage(myPage + 1)
                        }
                      >
                        {(view === "all" ? page : myPage) + 1}
                      </PaginationLink>
                    </PaginationItem>

                    <PaginationItem>
                      <PaginationNext
                        onClick={() =>
                          view === "all"
                            ? setPage((p) => p + 1)
                            : setMyPage((p) => p + 1)
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
                
              </div>
            </TabsContent>

            <TabsContent value="my" className="mt-0">
              <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
                {!isLoggedIn ? (
                  <div className="p-8 text-center">
                    <User className="w-8 h-8 text-muted-foreground/50 mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">
                      Sign in to view your scores
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Create an account or sign in to track your personal scores
                      and compete on the leaderboard.
                    </p>
                    <Button onClick={handleLogin}>Sign In / Sign Up</Button>
                  </div>
                ) : loadingMyScores ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin w-6 h-6 border-2 border-primary border-opacity-50 border-t-primary rounded-full mx-auto mb-4"></div>
                    <p className="text-muted-foreground">
                      Loading your scores...
                    </p>
                  </div>
                ) : myScores.length === 0 ? (
                  <div className="p-8 text-center">
                    <Trophy className="w-8 h-8 text-muted-foreground/50 mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-1">
                      No personal scores yet
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      Play some games and save your scores to see them here!
                    </p>
                    <Button asChild>
                      <a href="/">Play Now</a>
                    </Button>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[60px] text-center">
                          #
                        </TableHead>
                        <TableHead>Challenge</TableHead>
                        <TableHead className="text-right">Score</TableHead>
                        <TableHead className="text-right hidden md:table-cell">
                          Date
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {myScores.map((score, index) => (
                        <TableRow key={score.id} className="hover:bg-muted/30">
                          <TableCell className="text-center font-medium">
                            <span className="text-muted-foreground">
                              {(myPage - 1) * pageSize + index + 1}
                            </span>
                          </TableCell>
                          <TableCell>
                            {getChallengeTypeLabel(score.challenge_type)}
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-semibold text-primary">
                              {score.score}
                            </span>{" "}
                            <span className="text-muted-foreground text-xs">
                              {getScoreLabel(score.challenge_type)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground hidden md:table-cell">
                            {formatDate(score.created_at)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}

                {/* {isLoggedIn && myScores.length > 0 && (
                  <Pagination className="py-4">
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => setMyPage((p) => Math.max(1, p - 1))}
                          className={
                            myPage <= 1 ? "pointer-events-none opacity-50" : ""
                          }
                        />
                      </PaginationItem>

                      {myPage > 2 && (
                        <PaginationItem>
                          <PaginationLink onClick={() => setMyPage(1)}>
                            1
                          </PaginationLink>
                        </PaginationItem>
                      )}

                      {myPage > 3 && (
                        <PaginationItem>
                          <PaginationLink className="cursor-default">
                            ...
                          </PaginationLink>
                        </PaginationItem>
                      )}

                      {myPage > 1 && (
                        <PaginationItem>
                          <PaginationLink onClick={() => setMyPage(myPage - 1)}>
                            {myPage - 1}
                          </PaginationLink>
                        </PaginationItem>
                      )}

                      <PaginationItem>
                        <PaginationLink isActive>{myPage}</PaginationLink>
                      </PaginationItem>

                      <PaginationItem>
                        <PaginationLink onClick={() => setMyPage(myPage + 1)}>
                          {myPage + 1}
                        </PaginationLink>
                      </PaginationItem>

                      <PaginationItem>
                        <PaginationNext
                          onClick={() => setMyPage((p) => p + 1)}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )} */}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
};

export default Leaderboard;

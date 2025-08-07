import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Header from "@/components/Header";
import { User } from "@supabase/supabase-js";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const signUpSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters" }),
  username: z
    .string()
    .min(3, { message: "Username must be at least 3 characters" })
});

const signInSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address" }),
  password: z.string().min(1, { message: "Please enter your password" })
});

type SignUpFormValues = z.infer<typeof signUpSchema>;
type SignInFormValues = z.infer<typeof signInSchema>;

const Auth: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [showEmailConfirmation, setShowEmailConfirmation] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath =
    new URLSearchParams(location.search).get("redirect") || "/";

  const signUpForm = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: "",
      password: "",
      username: ""
    }
  });

  const signInForm = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setUser(data.user);
        navigate(redirectPath);
      }
    };

    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session?.user) {
          setUser(session.user);
          navigate(redirectPath);
        } else {
          setUser(null);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [navigate, redirectPath]);

  const savePendingScore = async (userId: string, username: string) => {
    const pendingScoreRaw = sessionStorage.getItem("pendingScore");
    if (!pendingScoreRaw) return;

    try {
      const { score, challengeType } = JSON.parse(pendingScoreRaw);

      let dbChallengeType:
        | "typing"
        | "clicking"
        | "memory"
        | "math"
        | "emoji"
        | "color" = "typing";

      if (challengeType === "typing" || challengeType === "word") {
        dbChallengeType = "typing";
      } else if (
        ["clicking", "memory", "math", "emoji", "color"].includes(challengeType)
      ) {
        dbChallengeType = challengeType;
      }

      const { error } = await supabase.from("high_scores").insert({
        user_id: userId,
        username,
        score,
        challenge_type: dbChallengeType
      });

      if (error) throw error;

      sessionStorage.removeItem("pendingScore");

      return true; // indicate success
    } catch (error) {
      console.error("Failed to save pending score", error);
      return false;
    }
  };

  const checkUsernameAvailability = async (username: string) => {
    setCheckingUsername(true);
    setUsernameError("");

    try {
      const { data, error } = await supabase
        .from("high_scores")
        .select("username")
        .eq("username", username)
        .limit(1);

      if (error) throw error;

      if (data && data.length > 0) {
        setUsernameError(
          "This username is already taken. Please choose another one."
        );
        return false;
      }

      return true;
    } catch (error: any) {
      console.error("Error checking username:", error);
      return false;
    } finally {
      setCheckingUsername(false);
    }
  };

  const checkEmailAvailability = async (email: string) => {
    setCheckingEmail(true);
    setEmailError("");

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password: "TemporaryPassword123!",
        options: {
          emailRedirectTo: window.location.origin + "/auth"
        }
      });

      if (signUpError) {
        if (signUpError.message.includes("already registered")) {
          setEmailError(
            "This email is already registered. Please use a different email or sign in."
          );
          return false;
        }
      }

      return true;
    } catch (error: any) {
      console.error("Error checking email:", error);
      return false;
    } finally {
      setCheckingEmail(false);
    }
  };

  const handleSignUp = async (data: SignUpFormValues) => {
    try {
      setLoading(true);
      const { email, password, username } = data;
      if (emailError && usernameError) {
        return;
      }

      const { data: authData, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin + "/auth",
          data: {
            username: username
          }
        }
      });

      if (error) throw error;

      localStorage.setItem("username", username);

      setShowEmailConfirmation(true);

      toast({
        title: "Account created!",
        description: "Please check your email to confirm your account."
      });
    } catch (error: any) {
      toast({
        title: "Error creating account",
        description: error.message || "An error occurred during signup.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (data: SignInFormValues) => {
    try {
      setLoading(true);
      const { email, password } = data;

      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.log("error", error.message);
        toast({
          title: "Sign in failed",
          description: error.message || "Check your credentials and try again.",
          variant: "destructive",
          duration: 2000
        });
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      if (userData.user?.user_metadata?.username) {
        const username = userData.user.user_metadata.username;
        localStorage.setItem("username", username);

        const saved = await savePendingScore(userData.user.id, username);
        if (saved) {
          toast({
            title: "Previous Score Saved!",
            description: "Your score before login has been saved."
          });
        }
      }

      toast({
        title: "Welcome back!",
        description: "You've successfully signed in."
      });
    } catch (error: any) {
      console.log("coming in error", error);

      toast({
        title: "Sign in failed",
        description: error.message || "Check your credentials and try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold">
              Welcome to One-Minute Challenges
            </h1>
            <p className="text-muted-foreground mt-2">
              Sign in or create an account to save your scores and compete on
              the leaderboards!
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
            {showEmailConfirmation && (
              <Alert className="mb-6 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Verify your email</AlertTitle>
                <AlertDescription>
                  Please check your inbox and click the confirmation link to
                  activate your account.
                </AlertDescription>
              </Alert>
            )}

            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <Form {...signInForm}>
                  <form
                    onSubmit={signInForm.handleSubmit(handleSignIn)}
                    className="space-y-4"
                  >
                    <FormField
                      control={signInForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="email@example.com"
                              type="email"
                              autoComplete="email"
                              disabled={loading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={signInForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Password"
                              type="password"
                              autoComplete="current-password"
                              disabled={loading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full mt-6"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                          Signing In...
                        </>
                      ) : (
                        "Sign In"
                      )}
                    </Button>
                  </form>
                </Form>
              </TabsContent>

              <TabsContent value="signup">
                <Form {...signUpForm}>
                  <form
                    onSubmit={signUpForm.handleSubmit(handleSignUp)}
                    className="space-y-4"
                  >
                    <FormField
                      control={signUpForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="email@example.com"
                              type="email"
                              autoComplete="email"
                              disabled={loading}
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                setEmailError("");
                              }}
                              // onBlur={async (e) => {
                              //   field.onBlur();
                              //   if (
                              //     e.target.value.length > 0 &&
                              //     e.target.value.includes("@")
                              //   ) {
                              //     await checkEmailAvailability(e.target.value);
                              //   }
                              // }}
                            />
                          </FormControl>
                          {emailError && (
                            <p className="text-sm font-medium text-destructive">
                              {emailError}
                            </p>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={signUpForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Choose a username"
                              autoComplete="username"
                              disabled={loading || checkingUsername}
                              {...field}
                              onChange={(e) => {
                                field.onChange(e);
                                setUsernameError("");
                              }}
                              onBlur={async (e) => {
                                field.onBlur();
                                if (e.target.value.length >= 3) {
                                  await checkUsernameAvailability(
                                    e.target.value
                                  );
                                }
                              }}
                            />
                          </FormControl>
                          {usernameError && (
                            <p className="text-sm font-medium text-destructive">
                              {usernameError}
                            </p>
                          )}
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={signUpForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Create a password"
                              type="password"
                              autoComplete="new-password"
                              disabled={loading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="w-full mt-6"
                      disabled={
                        loading ||
                        checkingUsername ||
                        checkingEmail ||
                        !!usernameError ||
                        !!emailError
                      }
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                          Creating Account...
                        </>
                      ) : checkingUsername || checkingEmail ? (
                        <>
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                          Checking Availability...
                        </>
                      ) : (
                        "Create Account"
                      )}
                    </Button>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>
          </div>

          <div className="mt-4 text-center text-sm text-muted-foreground">
            <p>
              You can still play all games without an account, but signing in
              allows you to save scores to the leaderboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/context/AuthContext";

const Login = () => {
    const navigate = useNavigate();
    const { user, userProfile, loading: authLoading } = useAuth();

    // Performance: Prefetch dashboard chunks while user is typing
    const prefetchDashboards = () => {
        const p1 = import('../participant/Dashboard');
        const p2 = import('../host/HostDashboard');
        const p3 = import('../../components/host/HostLayout');
    };

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Centralized Redirection Logic
    useEffect(() => {
        // Only redirect if we have a user and auth is done loading
        if (user && !authLoading) {
            // Check for Role
            if (userProfile?.role) {
                if (userProfile.role === 'host') navigate('/host');
                else navigate('/dashboard');
            } else {
                // User logged in but NO role -> Mandatory Onboarding
                navigate('/onboarding');
            }
        }
    }, [user, userProfile, authLoading, navigate]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // Just authenticate. The useEffect above will handle the checks & redirection.
            await signInWithEmailAndPassword(auth, email, password);
            toast.success("Welcome back!");
        } catch (error: any) {
            console.error("Login error:", error);
            toast.error(error.message || "Failed to login");
            setIsSubmitting(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsSubmitting(true);
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
            // Success! The useEffect will handle the rest.
        } catch (error: any) {
            console.error("Google login error:", error);
            toast.error(error.message || "Google login failed");
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
            {/* Background Elements */}
            <div className="absolute inset-0 gradient-hero opacity-20" />
            <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-primary/20 blur-[100px]" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-accent/20 blur-[100px]" />

            <Card className="w-full max-w-md shadow-2xl glass border-white/20 relative z-10 backdrop-blur-xl bg-white/20 dark:bg-black/20">
                <CardHeader className="space-y-1 text-center pb-8">
                    <div className="flex justify-center mb-4">
                        <Logo />
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight">Welcome Back</CardTitle>
                    <CardDescription className="text-foreground/80">
                        Sign in to continue to WorkshopHub
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                value={email}
                                onFocus={prefetchDashboards}
                                onChange={(e) => setEmail(e.target.value)}
                                className="bg-white/30 border-white/20 focus-visible:ring-primary focus-visible:border-primary/50 placeholder:text-muted-foreground/50"
                                placeholder="name@example.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="bg-white/30 border-white/20 focus-visible:ring-primary focus-visible:border-primary/50 placeholder:text-muted-foreground/50"
                                placeholder="••••••••"
                            />
                        </div>
                        <Button
                            type="submit"
                            className="w-full bg-primary hover:bg-teal-600 text-white shadow-lg shadow-primary/20 transition-all duration-300 transform hover:translate-y-[-1px]"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Signing in..." : "Sign in"}
                        </Button>
                    </form>

                    <div className="relative py-2">
                        <div className="relative flex justify-center text-xs uppercase"><span className="bg-transparent px-2 text-muted-foreground font-medium tracking-wider">Or continue with</span></div>
                    </div>

                    <Button
                        variant="outline"
                        className="w-full bg-white/50 border-white/20 text-foreground hover:bg-teal-600 hover:text-white hover:border-[#69B5AE] transition-all duration-300"
                        onClick={handleGoogleLogin}
                        type="button"
                        disabled={isSubmitting}
                    >
                        <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path></svg>
                        Google
                    </Button>
                </CardContent>
                <CardFooter className="flex justify-center pb-8">
                    <div className="text-sm text-muted-foreground">
                        Don't have an account? <Link to="/register" className="text-primary hover:text-teal-500 font-semibold hover:underline">Sign up</Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
};

export default Login;

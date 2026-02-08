import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, setDoc } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";

const Register = () => {
    const navigate = useNavigate();
    const { user, userProfile, setUserProfile, loading: authLoading } = useAuth();
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");

    // Effect to prevent stuck states if auth completes but component remounts
    useEffect(() => {
        if (user && !authLoading) {
            if (userProfile?.role) {
                navigate(userProfile.role === 'host' ? '/host' : '/dashboard');
            } else {
                navigate('/onboarding');
            }
        }
    }, [user, userProfile, authLoading, navigate]);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('[Register] Starting registration...');
        setLoading(true);
        try {
            console.log('[Register] Creating user...');
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            console.log('[Register] User created:', user.uid);

            // Update Auth Profile (this is fast, can await)
            await updateProfile(user, { displayName: name });
            console.log('[Register] Profile updated');

            // Create initial profile object
            const initialProfile = {
                uid: user.uid,
                email: user.email,
                displayName: name,
                createdAt: Date.now(),
            };

            // Set profile in context IMMEDIATELY (don't wait for Firestore)
            console.log('[Register] Setting profile in context...');
            setUserProfile(initialProfile);
            localStorage.setItem(`userProfile_${user.uid}`, JSON.stringify(initialProfile));

            // Navigate IMMEDIATELY
            console.log('[Register] Navigating to onboarding...');
            toast.success("Account created! Let's set up your profile.");
            navigate('/onboarding');

            // Fire-and-forget Firestore write (will sync in background)
            setDoc(doc(db, "users", user.uid), initialProfile)
                .then(() => console.log('[Register] Firestore write complete'))
                .catch((error) => console.error('[Register] Firestore write error:', error));

        } catch (error: any) {
            console.error('[Register] Error:', error);
            toast.error(error.message || "Failed to register");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background py-10">
            {/* Background Elements */}
            <div className="absolute inset-0 gradient-hero opacity-20" />
            <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-primary/20 blur-[100px]" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-accent/20 blur-[100px]" />

            <Card className="w-full max-w-md shadow-2xl glass border-white/20 relative z-10 backdrop-blur-xl bg-white/20 dark:bg-black/20">
                <CardHeader className="space-y-1 text-center pb-6">
                    <div className="flex justify-center mb-4">
                        <Logo />
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight">Create Account</CardTitle>
                    <CardDescription className="text-foreground/80">
                        Join WorkshopHub
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="John Doe"
                                className="bg-white/50 border-white/20 focus-visible:ring-primary focus-visible:border-primary/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="john@example.com"
                                className="bg-white/50 border-white/20 focus-visible:ring-primary focus-visible:border-primary/50"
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
                                className="bg-white/50 border-white/20 focus-visible:ring-primary focus-visible:border-primary/50"
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full bg-primary hover:bg-teal-600 text-white shadow-lg shadow-primary/20 transition-all duration-300 transform hover:translate-y-[-1px] mt-2"
                            disabled={loading}
                        >
                            {loading ? "Creating account..." : "Continue"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-center pb-6">
                    <div className="text-sm text-muted-foreground">
                        Already have an account? <Link to="/login" className="text-primary hover:text-teal-500 font-semibold hover:underline">Log in</Link>
                    </div>
                </CardFooter>
            </Card>
        </div>
    );
};

export default Register;

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { UserProfile } from '@/types';

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    setUserProfile: (profile: UserProfile | null) => void;
    loading: boolean;
    isAdmin: boolean;
    isHost: boolean;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    userProfile: null,
    setUserProfile: () => { },
    loading: true,
    isAdmin: false,
    isHost: false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log('[AuthContext] Setting up onAuthStateChanged listener...');
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            console.log('[AuthContext] onAuthStateChanged triggered, user:', currentUser?.uid || 'null');
            setUser(currentUser);

            if (currentUser) {
                // Set loading to true immediately to show spinner while we fetch profile/check cache
                console.log('[AuthContext] User found, setting loading=true');
                setLoading(true);

                // 1. Try to load from LocalStorage first (Instant Load)
                const cachedProfile = localStorage.getItem(`userProfile_${currentUser.uid}`);
                console.log('[AuthContext] Cached profile:', cachedProfile ? 'found' : 'not found');
                if (cachedProfile) {
                    try {
                        setUserProfile(JSON.parse(cachedProfile));
                        console.log('[AuthContext] Loaded profile from cache, setting loading=false');
                        // If we have a cached profile, we can technically stop "loading" for the UI 
                        // BUT we should verify if the user matches cache to avoid weird stale data issues
                        // Ideally checking uid match (which we do by key name)
                        setLoading(false);
                    } catch (e) {
                        console.error("Error parsing cached profile", e);
                        // If cache fails, we must wait for network
                    }
                }

                // 2. Background Fetch (Stale-While-Revalidate)
                // We don't await this if we already loaded from cache, to ensure speed!
                const fetchProfile = async () => {
                    console.log('[AuthContext] Starting background profile fetch...');
                    try {
                        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
                        console.log('[AuthContext] Profile fetch complete, exists:', userDoc.exists());
                        if (userDoc.exists()) {
                            const profileData = userDoc.data() as UserProfile;

                            // Only update state if data changed to avoid re-renders
                            setUserProfile((prev) => {
                                if (JSON.stringify(prev) === JSON.stringify(profileData)) return prev;
                                return profileData;
                            });

                            // Update cache
                            localStorage.setItem(`userProfile_${currentUser.uid}`, JSON.stringify(profileData));
                        } else {
                            // Profile doesn't exist on server (New user or deleted)
                            console.log('[AuthContext] Profile does not exist in Firestore');
                            setUserProfile(null);
                            localStorage.removeItem(`userProfile_${currentUser.uid}`);
                        }
                    } catch (error) {
                        console.error("[AuthContext] Error fetching user profile:", error);
                        // If no cache and network failed, stop loading so we don't hang
                        if (!cachedProfile) setUserProfile(null);
                    } finally {
                        // Ensure loading is false if we didn't have cache
                        if (!cachedProfile) {
                            console.log('[AuthContext] No cache, setting loading=false in finally');
                            setLoading(false);
                        }
                    }
                };

                // Execute fetch
                fetchProfile();

                // If we had cache, we already set loading=false. 
                // If we didn't, fetchProfile's finally block will do it.
                return;

            } else {
                setUserProfile(null);
                setLoading(false);
            }

        });
        return () => unsubscribe();
    }, []);

    // Session Expiry (Idle Timeout) Logic
    useEffect(() => {
        let timeoutId: NodeJS.Timeout;

        const resetTimer = () => {
            if (user) {
                clearTimeout(timeoutId);
                // Auto-logout after 30 minutes of inactivity
                timeoutId = setTimeout(() => {
                    auth.signOut();
                    localStorage.removeItem(`userProfile_${user.uid}`);
                    alert("Session expired due to inactivity.");
                }, 30 * 60 * 1000);
            }
        };

        const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
        if (user) {
            resetTimer();
            events.forEach(event => window.addEventListener(event, resetTimer));
        }

        return () => {
            clearTimeout(timeoutId);
            events.forEach(event => window.removeEventListener(event, resetTimer));
        };
    }, [user]);

    const value = {
        user,
        userProfile,
        setUserProfile,
        loading,
        isAdmin: userProfile?.role === 'admin',
        isHost: userProfile?.role === 'host',
    };

    return (
        <AuthContext.Provider value={value}>
            {loading ? (
                <div className="h-screen w-full flex items-center justify-center bg-background">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                </div>
            ) : (
                children
            )}
        </AuthContext.Provider>
    );
};

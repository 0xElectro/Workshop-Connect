import { motion } from "framer-motion";
import { BadgeCheck, BookOpen, Sparkles, Users, Video, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { toast } from 'sonner';
import { Button } from "@/components/ui/button";

type Mode = "learn" | "host";

function WorkshopHubMark() {
    return (
        <div className="flex items-center gap-2" data-testid="brand-workshophub">
            <div
                className="grid size-9 place-items-center rounded-xl border bg-white/70 shadow-[0_10px_25px_rgba(16,24,40,0.10)]"
                style={{ borderColor: "hsl(var(--border))" }}
                aria-hidden
            >
                <div className="relative">
                    <div className="absolute -inset-2 rounded-full bg-primary/10 blur-md" />
                    <Sparkles
                        className="relative size-5 text-primary"
                        strokeWidth={2.2}
                    />
                </div>
            </div>
            <div className="leading-none">
                <div className="text-[15px] font-semibold tracking-[-0.02em]">WorkshopHub</div>
                <div className="mt-0.5 text-xs text-muted-foreground">Personalized onboarding</div>
            </div>
        </div>
    );
}

function RoleCard({
    mode,
    selected,
    onSelect,
    onContinue,
    loading,
}: {
    mode: Mode;
    selected: boolean;
    onSelect: (m: Mode) => void;
    onContinue: (m: Mode) => void;
    loading: boolean;
}) {
    const config = useMemo(() => {
        if (mode === "learn") {
            return {
                label: "I want to Learn",
                subtitle: "Discover workshops, book tickets, and earn certificates",
                icon: BookOpen,
                bulletIcon: BadgeCheck,
                bullets: ["Browse thousands of workshops", "Track your learning journey", "Get verified certificates"],
                tone: "primary" as const,
                cta: "Continue as Participant",
            };
        }
        return {
            label: "I want to Host",
            subtitle: "Create workshops, manage attendees, and earn revenue",
            icon: Video,
            bulletIcon: Wallet,
            bullets: ["Publish workshops in minutes", "Real-time participant tracking", "Automated payouts & analytics"],
            tone: "accent" as const,
            cta: "Continue as Host",
        };
    }, [mode]);

    const Icon = config.icon;
    const BulletIcon = config.bulletIcon;
    const toneColor = config.tone === "primary" ? "hsl(var(--primary))" : "hsl(var(--accent))";

    return (
        <motion.button
            type="button"
            onClick={() => onSelect(mode)}
            className={[
                "group relative w-full overflow-hidden rounded-3xl border bg-white/60 p-6 text-left",
                "card-sheen soft-shadow transition-transform duration-200",
                "hover:-translate-y-0.5 active:translate-y-0",
                selected ? "ring-2" : "ring-0",
            ].join(" ")}
            style={{
                borderColor: selected ? toneColor : "hsl(var(--border))",
                // @ts-ignore - ringColor is valid for styling
                "--tw-ring-color": toneColor,
            } as React.CSSProperties}
            data-testid={`card-role-${mode}`}
        >
            <div className="pointer-events-none absolute -inset-24 opacity-80">
                <div
                    className="absolute left-10 top-10 size-56 rounded-full blur-3xl"
                    style={{ background: `${toneColor}20` }}
                />
                <div
                    className="absolute bottom-0 right-6 size-64 rounded-full blur-3xl"
                    style={{ background: `${toneColor}14` }}
                />
            </div>

            <div className="relative">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                        <div
                            className="grid size-12 place-items-center rounded-2xl border bg-white/70"
                            style={{ borderColor: "hsl(var(--border))" }}
                            aria-hidden
                        >
                            <Icon className="size-6" style={{ color: toneColor }} strokeWidth={2.1} />
                        </div>
                        <div>
                            <div className="font-['Fraunces'] text-[22px] font-semibold tracking-[-0.02em]">
                                {config.label}
                            </div>
                            <div className="mt-1 text-sm text-muted-foreground">{config.subtitle}</div>
                        </div>
                    </div>

                    <div className="hidden items-center gap-2 rounded-full border bg-white/70 px-3 py-1.5 text-xs text-muted-foreground md:flex">
                        <Users className="size-3.5" style={{ color: toneColor }} strokeWidth={2.2} />
                        Personalized
                    </div>
                </div>

                <div className="mt-5 grid gap-3">
                    {config.bullets.map((b, idx) => (
                        <div
                            key={b}
                            className="flex items-start gap-2 text-sm text-muted-foreground"
                            data-testid={`text-bullet-${mode}-${idx}`}
                        >
                            <div className="mt-0.5 grid size-5 place-items-center rounded-full bg-black/5">
                                <BulletIcon className="size-3.5" style={{ color: toneColor }} strokeWidth={2.4} />
                            </div>
                            <div className="leading-snug">{b}</div>
                        </div>
                    ))}
                </div>

                <div className="mt-6">
                    <Button
                        type="button"
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onContinue(mode);
                        }}
                        disabled={loading}
                        className="w-full rounded-2xl py-6 text-[13px] font-semibold tracking-wide"
                        style={{
                            background: toneColor,
                            color: config.tone === "primary" ? "hsl(var(--primary-foreground))" : "hsl(var(--accent-foreground))",
                        }}
                        data-testid={`button-continue-${mode}`}
                    >
                        {config.cta}
                    </Button>
                </div>

                <div
                    className={[
                        "mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground",
                        "transition-opacity duration-200",
                        selected ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                    ].join(" ")}
                    data-testid={`status-selected-${mode}`}
                >
                    <span
                        className="inline-block size-2 rounded-full"
                        style={{ background: toneColor }}
                        aria-hidden
                    />
                    Selected
                </div>
            </div>
        </motion.button>
    );
}

export default function Onboarding() {
    const [mode, setMode] = useState<Mode>("learn");
    const { user, setUserProfile } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleRoleSelection = async (selectedMode: Mode) => {
        const role = selectedMode === 'learn' ? 'participant' : 'host';

        if (!user) {
            console.error("No user found!");
            toast.error("You must be logged in to continue.");
            navigate('/login');
            return;
        }

        setLoading(true);
        console.log("[Onboarding] Setting role:", role, "for user:", user.uid);

        const updatedProfile = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            role: role,
            createdAt: Date.now()
        };

        console.log('[Onboarding] Updating local state...');
        setUserProfile(updatedProfile);
        localStorage.setItem(`userProfile_${user.uid}`, JSON.stringify(updatedProfile));

        const destination = role === 'host' ? '/host' : '/dashboard';
        console.log('[Onboarding] Navigating to:', destination);
        toast.success(`Welcome to WorkshopHub as a ${role === 'host' ? 'Host' : 'Participant'}!`);
        navigate(destination);

        setDoc(doc(db, 'users', user.uid), updatedProfile, { merge: true })
            .then(() => console.log('[Onboarding] Firestore write complete'))
            .catch((error) => console.error('[Onboarding] Firestore write error:', error));
    };

    return (
        <div className="min-h-screen bg-background grain">
            <div className="mx-auto max-w-6xl px-4 pb-14 pt-10 md:px-8 md:pt-14">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center"
                >
                    <WorkshopHubMark />

                    <h1
                        className="mt-6 text-center font-['Fraunces'] text-3xl font-semibold tracking-[-0.03em] md:text-5xl"
                        data-testid="text-title"
                    >
                        How do you want to use WorkshopHub?
                    </h1>
                    <p
                        className="mt-3 max-w-2xl text-center text-sm text-muted-foreground md:text-base"
                        data-testid="text-subtitle"
                    >
                        Select your primary goal to get a personalized experience.
                    </p>

                    <div className="mt-7 flex items-center gap-2" data-testid="status-choice">
                        <span className="text-xs text-muted-foreground">Current selection:</span>
                        <span
                            className="inline-flex items-center gap-2 rounded-full border bg-white/60 px-3 py-1.5 text-xs"
                            style={{ borderColor: "hsl(var(--border))" }}
                            data-testid="text-current-selection"
                        >
                            <span
                                className="inline-block size-2 rounded-full"
                                style={{ background: mode === "learn" ? "hsl(var(--primary))" : "hsl(var(--accent))" }}
                                aria-hidden
                            />
                            {mode === "learn" ? "Learner" : "Host"}
                        </span>
                    </div>

                    <div className="mt-10 grid w-full gap-6 md:grid-cols-2" data-testid="grid-roles">
                        <RoleCard
                            mode="learn"
                            selected={mode === "learn"}
                            onSelect={setMode}
                            onContinue={handleRoleSelection}
                            loading={loading}
                        />
                        <RoleCard
                            mode="host"
                            selected={mode === "host"}
                            onSelect={setMode}
                            onContinue={handleRoleSelection}
                            loading={loading}
                        />
                    </div>

                    <div
                        className="mt-10 flex w-full flex-col items-center justify-between gap-3 rounded-3xl border bg-white/50 px-5 py-4 text-sm md:flex-row"
                        style={{ borderColor: "hsl(var(--border))" }}
                        data-testid="panel-helper"
                    >
                        <div className="text-muted-foreground" data-testid="text-helper">
                            You can change this later in settings.
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground" data-testid="text-tip">
                                Tip:
                            </span>
                            <span className="text-xs" data-testid="text-tip-content">
                                Pick the option you'll use most.
                            </span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

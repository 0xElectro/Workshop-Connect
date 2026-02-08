import { Loader2 } from "lucide-react";

export const LoadingSpinner = () => {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="relative flex flex-col items-center justify-center">
                {/* Outer Ring */}
                <div className="absolute h-24 w-24 rounded-full border-t-4 border-l-4 border-[#14b8a6] animate-spin" style={{ animationDuration: '1.5s' }}></div>
                {/* Inner Ring */}
                <div className="absolute h-16 w-16 rounded-full border-r-4 border-b-4 border-[#f97316] animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
                {/* Center Logo/Icon Pulse */}
                <div className="h-4 w-4 rounded-full bg-primary animate-ping"></div>

                <div className="mt-32 flex flex-col items-center gap-2">
                    <h3 className="text-2xl font-bold text-foreground tracking-widest font-display uppercase animate-pulse">WorkshopHub</h3>
                    <p className="text-[#14b8a6] text-sm tracking-wide">Connecting Learners & Experts</p>
                </div>
            </div>
        </div>
    );
};

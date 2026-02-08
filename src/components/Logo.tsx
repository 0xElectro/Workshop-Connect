import { Link } from "react-router-dom";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: "sm" | "md" | "lg";
}

export function Logo({ className, showText = true, size = "md" }: LogoProps) {
  const sizeClasses = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10",
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <Link to="/" className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        <div className={cn(
          "rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-glow",
          sizeClasses[size]
        )}>
          <Zap className={cn("text-primary-foreground", size === "sm" ? "h-4 w-4" : size === "md" ? "h-5 w-5" : "h-6 w-6")} />
        </div>
        <div className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-accent animate-pulse" />
      </div>
      {showText && (
        <span className={cn("font-display font-bold text-foreground", textSizeClasses[size])}>
          Workshop<span className="text-primary">Hub</span>
        </span>
      )}
    </Link>
  );
}

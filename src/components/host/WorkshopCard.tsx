import { format } from "date-fns";
import { Link } from "react-router-dom";
import { Eye, Users, MoreHorizontal, Edit, Copy, Trash2, ExternalLink } from "lucide-react";
import { Workshop, CATEGORY_LABELS } from "@/types/workshop";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface WorkshopCardProps {
  workshop: Workshop;
  onEdit?: (workshop: Workshop) => void;
  onDelete?: (workshop: Workshop) => void;
}

const statusConfig = {
  draft: { label: "Draft", className: "bg-muted text-muted-foreground" },
  pending_approval: { label: "Pending", className: "bg-amber-100 text-amber-700" },
  approved: { label: "Approved", className: "bg-blue-100 text-blue-700" },
  live: { label: "Live", className: "bg-emerald-100 text-emerald-700" },
  completed: { label: "Completed", className: "bg-primary/10 text-primary" },
  cancelled: { label: "Cancelled", className: "bg-destructive/10 text-destructive" },
};

const modeConfig = {
  online: { label: "Online", className: "border-blue-500 text-blue-600" },
  offline: { label: "Offline", className: "border-amber-500 text-amber-600" },
  hybrid: { label: "Hybrid", className: "border-primary text-primary" },
};

export function WorkshopCard({ workshop, onEdit, onDelete }: WorkshopCardProps) {
  const capacityPercent = (workshop.currentRegistrations / workshop.maxCapacity) * 100;
  const status = statusConfig[workshop.status];
  const mode = modeConfig[workshop.mode];



  return (
    <Card className="group overflow-hidden border-border/50 transition-all duration-300 hover:shadow-xl hover:border-primary/30 hover:-translate-y-1">
      {/* Cover Image - Clickable */}
      <div className="relative h-48 overflow-hidden">
        <Link to={`/host/workshops/${workshop.id}`} state={{ workshop }} className="block h-full w-full">
          <img
            src={workshop.coverImage}
            alt={workshop.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className={cn("text-xs font-medium", status.className)}>
            {status.label}
          </Badge>
          {workshop.featured && (
            <Badge className="bg-accent text-accent-foreground text-xs font-medium">
              Featured
            </Badge>
          )}
        </div>

        {/* Actions */}
        <div className="absolute top-3 right-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 bg-black/30 hover:bg-black/50 text-white"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link to={`/host/workshops/${workshop.id}`} state={{ workshop }}>
                  <Edit className="mr-2 h-4 w-4" /> Edit / Details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy className="mr-2 h-4 w-4" /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={`/host/workshops/${workshop.id}`} state={{ workshop }}>
                  <ExternalLink className="mr-2 h-4 w-4" /> View Details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => onDelete?.(workshop)}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Category & Mode */}
        <div className="absolute bottom-3 left-3 flex gap-2 pointer-events-none">
          <Badge variant="secondary" className="bg-white/90 text-foreground text-xs">
            {CATEGORY_LABELS[workshop.category]}
          </Badge>
          <Badge variant="outline" className={cn("bg-white/90 text-xs", mode.className)}>
            {mode.label}
          </Badge>
        </div>
      </div>

      <CardContent className="p-5 space-y-4">
        {/* Title & Description */}
        <div>
          <Link to={`/host/workshops/${workshop.id}`} state={{ workshop }} className="block">
            <h3 className="font-semibold text-lg leading-tight line-clamp-1 group-hover:text-primary transition-colors">
              {workshop.title}
            </h3>
          </Link>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {workshop.shortDescription}
          </p>
        </div>

        {/* Date & Location */}
        <div className="text-sm text-muted-foreground">
          <p className="font-medium text-foreground">
            {format(workshop.startDate, "MMM d, yyyy")} • {format(workshop.startDate, "h:mm a")}
          </p>
          {workshop.city && <p>{workshop.city}, {workshop.state}</p>}
        </div>

        {/* Capacity Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Registrations</span>
            <span className="font-medium">
              {workshop.currentRegistrations} / {workshop.maxCapacity}
            </span>
          </div>
          <Progress
            value={capacityPercent}
            className="h-2"
          />
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Eye className="h-4 w-4" /> {(workshop.views || 0).toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" /> {workshop.currentRegistrations || 0}
            </span>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-primary">
              {(workshop.price === 0 || !workshop.price) ? 'Free' : `₹${workshop.price.toLocaleString()}`}
            </p>
            {/* Logic: if earlyBirdPrice exists AND is less than price */}
            {workshop.earlyBirdPrice && (workshop.price || 0) > 0 && workshop.earlyBirdPrice < (workshop.price || 0) && (
              <p className="text-xs text-muted-foreground line-through">
                ₹{workshop.earlyBirdPrice.toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card >
  );
}

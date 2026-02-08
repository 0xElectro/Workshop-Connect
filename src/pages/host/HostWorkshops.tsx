import { useState, useEffect } from "react";
import { Plus, Search, Filter, Grid3X3, List, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkshopCard } from "@/components/host/WorkshopCard";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Workshop, WorkshopStatus } from "@/types/workshop";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";

const statusFilters: { value: WorkshopStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "live", label: "Live" },
  { value: "approved", label: "Approved" },
  { value: "pending_approval", label: "Pending" },
  { value: "draft", label: "Drafts" },
  { value: "completed", label: "Completed" },
];

export default function HostWorkshops() {
  const { user } = useAuth();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<WorkshopStatus | "all">("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    // 1. Loading cached data
    const cachedWorkshops = localStorage.getItem(`host_workshops_${user.uid}`);
    if (cachedWorkshops) {
      try {
        const parsed = JSON.parse(cachedWorkshops);
        const hydrated = parsed.map((w: any) => ({
          ...w,
          startDate: new Date(w.startDate),
          endDate: new Date(w.endDate),
          createdAt: new Date(w.createdAt),
          updatedAt: new Date(w.updatedAt),
        }));
        setWorkshops(hydrated);
        setLoading(false);
      } catch (e) {
        console.error("Failed to parse cached workshops", e);
      }
    }

    const q = query(
      collection(db, "workshops"),
      where("hostId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const workshopsData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          coverImage: data.image || data.coverImage, // Map 'image' from Firestore to 'coverImage' for UI
          startDate: data.startDate?.toDate?.() || new Date(data.startDate),
          endDate: data.endDate?.toDate?.() || new Date(data.endDate),
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
        };
      }) as Workshop[];

      // Sort client-side to avoid Firestore index requirement
      workshopsData.sort((a, b) => {
        const dateA = a.updatedAt instanceof Date ? a.updatedAt.getTime() : 0;
        const dateB = b.updatedAt instanceof Date ? b.updatedAt.getTime() : 0;
        return dateB - dateA;
      });

      setWorkshops(workshopsData);
      setLoading(false);

      // Update Cache
      localStorage.setItem(`host_workshops_${user.uid}`, JSON.stringify(workshopsData));

    }, (error) => {
      console.error("Error fetching workshops:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredWorkshops = workshops.filter((workshop) => {
    const matchesSearch = workshop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      workshop.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || workshop.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusCount = (status: WorkshopStatus | "all") => {
    if (status === "all") return workshops.length;
    return workshops.filter(w => w.status === status).length;
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">My Workshops</h1>
          <p className="text-muted-foreground mt-1">
            Create, manage, and track all your workshops
          </p>
        </div>
        <Link to="/host/workshops/new">
          <Button className="gradient-primary text-primary-foreground shadow-glow hover:shadow-glow transition-all">
            <Plus className="mr-2 h-4 w-4" /> Create Workshop
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search workshops..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Status Tabs */}
        <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as WorkshopStatus | "all")}>
          <TabsList className="bg-muted/50">
            {statusFilters.map((filter) => (
              <TabsTrigger
                key={filter.value}
                value={filter.value}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                {filter.label}
                <Badge
                  variant="secondary"
                  className="ml-2 h-5 px-1.5 text-xs bg-background/50"
                >
                  {getStatusCount(filter.value)}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* View Toggle */}
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "ghost"}
            size="icon"
            onClick={() => setViewMode("grid")}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="icon"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Workshop Grid */}
      {filteredWorkshops.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="rounded-full bg-muted p-6 mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No workshops found</h3>
          <p className="text-muted-foreground mt-1 max-w-sm">
            {searchQuery
              ? "Try adjusting your search or filters"
              : "Create your first workshop to get started"
            }
          </p>
          {!searchQuery && (
            <Link to="/host/workshops/new" className="mt-4">
              <Button className="gradient-primary text-primary-foreground">
                <Plus className="mr-2 h-4 w-4" /> Create Workshop
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className={viewMode === "grid"
          ? "grid gap-6 md:grid-cols-2 xl:grid-cols-3"
          : "space-y-4"
        }>
          {filteredWorkshops.map((workshop, idx) => (
            <div
              key={workshop.id}
              className="animate-fade-in"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <WorkshopCard workshop={workshop} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

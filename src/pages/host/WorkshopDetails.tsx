import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
    ArrowLeft,
    MapPin,
    Calendar,
    Clock,
    Users,
    Edit,
    Share2,
    Trash2,
    MoreVertical,
    CheckCircle,
    AlertCircle,
    Video,
    Globe
} from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc, updateDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { Workshop, CATEGORY_LABELS } from "@/types/workshop";

// Schema for quick edits
const editSchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters"),
    description: z.string().min(20, "Description must be at least 20 characters"),
    price: z.number().min(0),
    maxCapacity: z.number().min(1),
});

// Helper to hydrate dates from JSON/Strings
const hydrateWorkshop = (data: any): Workshop => {
    return {
        ...data,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        registrationDeadline: new Date(data.registrationDeadline),
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
        // Handle optional dates if they exist
        earlywoodDeadline: data.earlyBirdDeadline ? new Date(data.earlyBirdDeadline) : undefined,
    } as Workshop;
};

export default function WorkshopDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const { toast } = useToast();

    // Init state from router state OR localStorage if available
    const [workshop, setWorkshop] = useState<Workshop | null>(() => {
        if (location.state?.workshop) {
            return location.state.workshop; // Already hydrated objects if passed directly, but careful if via serialization
        }
        if (id) {
            const cached = localStorage.getItem(`workshop_details_${id}`);
            if (cached) {
                try {
                    return hydrateWorkshop(JSON.parse(cached));
                } catch (e) {
                    console.error("Failed to parse cached workshop", e);
                    return null;
                }
            }
        }
        return null;
    });

    const [loading, setLoading] = useState(!workshop);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");

    const form = useForm<z.infer<typeof editSchema>>({
        resolver: zodResolver(editSchema),
        defaultValues: {
            title: workshop?.title || "",
            description: workshop?.description || "",
            price: workshop?.price || 0,
            maxCapacity: workshop?.maxCapacity || 0,
        },
    });

    // Reset form when workshop data changes (e.g. after fetch)
    useEffect(() => {
        if (workshop) {
            form.reset({
                title: workshop.title,
                description: workshop.description,
                price: workshop.price,
                maxCapacity: workshop.maxCapacity,
            });
        }
    }, [workshop, form]);

    useEffect(() => {
        const fetchWorkshop = async () => {
            if (!id || !user) return;

            try {
                const docRef = doc(db, "workshops", id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    // Verify ownership
                    if (data.hostId !== user.uid) {
                        toast({
                            title: "Unauthorized",
                            description: "You do not have permission to view this workshop.",
                            variant: "destructive"
                        });
                        navigate("/host/workshops");
                        return;
                    }

                    const fetchedWorkshop = {
                        id: docSnap.id,
                        ...data,
                        coverImage: data.image || data.coverImage,
                        startDate: data.startDate?.toDate?.() || new Date(data.startDate),
                        endDate: data.endDate?.toDate?.() || new Date(data.endDate),
                        createdAt: data.createdAt?.toDate?.() || new Date(),
                        updatedAt: data.updatedAt?.toDate?.() || new Date(),
                    } as Workshop;

                    // Update state only if different? For now just update to ensure freshness
                    setWorkshop(fetchedWorkshop);

                    // Update Cache
                    localStorage.setItem(`workshop_details_${id}`, JSON.stringify(fetchedWorkshop));

                } else {
                    toast({
                        title: "Not Found",
                        description: "Workshop not found",
                        variant: "destructive"
                    });
                    navigate("/host/workshops");
                }
            } catch (error) {
                console.error("Error fetching workshop:", error);
                toast({
                    title: "Error",
                    description: "Failed to load workshop details.",
                    variant: "destructive"
                });
            } finally {
                setLoading(false);
            }
        };

        // Always fetch to ensure data is fresh, even if we showed cached data
        fetchWorkshop();
    }, [id, user, navigate, toast]);

    const handleUpdate = async (values: z.infer<typeof editSchema>) => {
        if (!workshop || !id) return;

        setSaving(true);
        try {
            const docRef = doc(db, "workshops", id);
            await updateDoc(docRef, {
                ...values,
                updatedAt: serverTimestamp(),
            });

            setWorkshop({ ...workshop, ...values });
            toast({ title: "Success", description: "Workshop updated successfully." });
        } catch (error) {
            console.error("Error updating workshop:", error);
            toast({ title: "Error", description: "Failed to update workshop.", variant: "destructive" });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!id || !confirm("Are you sure you want to delete this workshop? This cannot be undone.")) return;

        try {
            await deleteDoc(doc(db, "workshops", id));
            toast({ title: "Deleted", description: "Workshop deleted successfully." });
            navigate("/host/workshops");
        } catch (error) {
            console.error("Error deleting workshop:", error);
            toast({ title: "Error", description: "Failed to delete workshop.", variant: "destructive" });
        }
    };

    if (loading) return <LoadingSpinner />;
    if (!workshop) return null;

    const isOnline = workshop.mode === 'online' || workshop.mode === 'hybrid';
    const isOffline = workshop.mode === 'offline' || workshop.mode === 'hybrid';

    return (
        <div className="space-y-6 animate-fade-in pb-10">
            {/* Header */}
            <div className="flex flex-col gap-4">
                <Button
                    variant="ghost"
                    className="w-fit pl-0 hover:bg-transparent hover:text-primary"
                    onClick={() => navigate("/host/workshops")}
                >
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back to Workshops
                </Button>

                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold font-display">{workshop.title}</h1>
                            <Badge variant={workshop.status === 'live' ? "default" : "secondary"}>
                                {workshop.status.replace("_", " ")}
                            </Badge>
                        </div>
                        <p className="text-muted-foreground flex items-center gap-2">
                            <span className="capitalize">{workshop.category.replace("-", " ")}</span>
                            <span>•</span>
                            <span className="capitalize">{workshop.mode}</span>
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setActiveTab("settings")}>
                            <Edit className="mr-2 h-4 w-4" /> Edit
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => navigator.clipboard.writeText(window.location.href)}>
                                    <Share2 className="mr-2 h-4 w-4" /> Share Link
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive" onClick={handleDelete}>
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete Workshop
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="participants">Participants</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>

                {/* OVERVIEW TAB */}
                <TabsContent value="overview" className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-3">
                        {/* Main Details */}
                        <div className="md:col-span-2 space-y-6">
                            {/* Cover Image */}
                            <div className="relative aspect-video rounded-xl overflow-hidden border border-border/50 shadow-sm">
                                <img src={workshop.coverImage} alt={workshop.title} className="w-full h-full object-cover" />
                            </div>

                            {/* Description */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Description</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="whitespace-pre-wrap break-words text-muted-foreground leading-relaxed">
                                        {workshop.description}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar Stats */}
                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Quick Stats</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex justify-between items-center py-2 border-b">
                                        <span className="text-muted-foreground">Registrations</span>
                                        <span className="font-semibold">{workshop.currentRegistrations} / {workshop.maxCapacity}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b">
                                        <span className="text-muted-foreground">Views</span>
                                        <span className="font-semibold">{workshop.views || 0}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b">
                                        <span className="text-muted-foreground">Price</span>
                                        <span className="font-semibold text-primary">
                                            {workshop.price === 0 ? "Free" : `₹${workshop.price}`}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Date & Location</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 text-sm">
                                    <div className="flex gap-3">
                                        <Calendar className="h-4 w-4 text-primary shrink-0" />
                                        <div>
                                            <p className="font-medium">Start Date</p>
                                            <p className="text-muted-foreground">{format(workshop.startDate, "PPP")}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <Clock className="h-4 w-4 text-primary shrink-0" />
                                        <div>
                                            <p className="font-medium">Time</p>
                                            <p className="text-muted-foreground">{format(workshop.startDate, "p")} - {format(workshop.endDate, "p")}</p>
                                        </div>
                                    </div>
                                    {isOffline && (
                                        <div className="flex gap-3">
                                            <MapPin className="h-4 w-4 text-primary shrink-0" />
                                            <div>
                                                <p className="font-medium">Location</p>
                                                <p className="text-muted-foreground">{workshop.venue || "TBD"}, {workshop.city}</p>
                                            </div>
                                        </div>
                                    )}
                                    {isOnline && (
                                        <div className="flex gap-3">
                                            <Video className="h-4 w-4 text-primary shrink-0" />
                                            <div>
                                                <p className="font-medium">Online Link</p>
                                                <a href={workshop.onlineLink} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline truncate block max-w-[200px]">
                                                    {workshop.onlineLink || "Not set yet"}
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>

                {/* PARTICIPANTS TAB */}
                <TabsContent value="participants">
                    <Card>
                        <CardHeader>
                            <CardTitle>Participants</CardTitle>
                            <CardDescription>Manage your registered attendees here.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground border-2 border-dashed rounded-xl">
                                <Users className="h-10 w-10 mb-2 opacity-50" />
                                <p className="font-medium">No registrations yet</p>
                                <p className="text-sm">When users participate, they will appear here.</p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* SETTINGS TAB */}
                <TabsContent value="settings">
                    <Card>
                        <CardHeader>
                            <CardTitle>Edit Workshop Details</CardTitle>
                            <CardDescription>Update the core information for this workshop.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(handleUpdate)} className="space-y-6">
                                    <FormField
                                        control={form.control}
                                        name="title"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Title</FormLabel>
                                                <FormControl>
                                                    <Input {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="description"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Description</FormLabel>
                                                <FormControl>
                                                    <Textarea {...field} className="min-h-[150px]" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <FormField
                                            control={form.control}
                                            name="price"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Price (₹)</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        <FormField
                                            control={form.control}
                                            name="maxCapacity"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Capacity</FormLabel>
                                                    <FormControl>
                                                        <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>

                                    <div className="flex justify-end pt-4">
                                        <Button type="submit" disabled={saving}>
                                            {saving ? "Saving..." : "Save Changes"}
                                        </Button>
                                    </div>
                                </form>
                            </Form>
                        </CardContent>
                    </Card>

                    <div className="mt-8 border border-destructive/20 rounded-xl p-6 bg-destructive/5">
                        <h3 className="text-lg font-semibold text-destructive mb-2">Danger Zone</h3>
                        <p className="text-sm text-muted-foreground mb-4">Deleting a workshop is permanent and cannot be undone.</p>
                        <Button variant="destructive" onClick={handleDelete}>Delete Workshop</Button>
                    </div>
                </TabsContent>

            </Tabs>
        </div>
    );
}

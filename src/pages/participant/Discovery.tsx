import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/common/Navbar";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Workshop } from "@/types";
import { useNavigate } from "react-router-dom";
import { CalendarIcon, MapPinIcon } from "lucide-react";
import { format } from "date-fns";

const Discovery = () => {
    const navigate = useNavigate();
    const [workshops, setWorkshops] = useState<Workshop[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    // Filters
    const [mode, setMode] = useState<string[]>([]);
    const [priceRange, setPriceRange] = useState([10000]); // Max price

    useEffect(() => {
        fetchWorkshops();
    }, []);

    const fetchWorkshops = async () => {
        try {
            const q = query(collection(db, "workshops"), orderBy("date", "asc"));
            const querySnapshot = await getDocs(q);
            const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Workshop));
            setWorkshops(data);
        } catch (error) {
            console.error("Error fetching workshops:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredWorkshops = workshops.filter(ws => {
        const matchesSearch = ws.title.toLowerCase().includes(search.toLowerCase()) ||
            ws.description.toLowerCase().includes(search.toLowerCase());
        const matchesMode = mode.length === 0 || mode.includes(ws.mode);
        const matchesPrice = ws.price <= priceRange[0];
        return matchesSearch && matchesMode && matchesPrice;
    });

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="container px-4 py-8">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar Filters */}
                    <aside className="w-full md:w-64 space-y-6">
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Filters</h3>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Search</label>
                                <Input
                                    placeholder="React, AI, Design..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Mode</label>
                                <div className="flex items-center space-x-2">
                                    <Checkbox id="online"
                                        checked={mode.includes('online')}
                                        onCheckedChange={(checked) => {
                                            if (checked) setMode([...mode, 'online']);
                                            else setMode(mode.filter(m => m !== 'online'));
                                        }}
                                    />
                                    <label htmlFor="online" className="text-sm">Online</label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox id="offline"
                                        checked={mode.includes('offline')}
                                        onCheckedChange={(checked) => {
                                            if (checked) setMode([...mode, 'offline']);
                                            else setMode(mode.filter(m => m !== 'offline'));
                                        }}
                                    />
                                    <label htmlFor="offline" className="text-sm">Offline</label>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Max Price: ₹{priceRange[0]}</label>
                                <Slider
                                    max={10000}
                                    step={100}
                                    value={priceRange}
                                    onValueChange={setPriceRange}
                                />
                            </div>
                        </div>
                    </aside>

                    {/* Main Grid */}
                    <main className="flex-1">
                        <div className="flex justify-between items-center mb-6">
                            <h1 className="text-3xl font-bold">Explore Workshops</h1>
                            <p className="text-muted-foreground">{filteredWorkshops.length} results</p>
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-64 bg-muted animate-pulse rounded-lg"></div>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredWorkshops.map((workshop) => (
                                    <Card key={workshop.id} className="flex flex-col hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(`/workshops/${workshop.id}`)}>
                                        <div className="aspect-video bg-muted relative rounded-t-lg overflow-hidden">
                                            {workshop.imageUrl ? (
                                                <img src={workshop.imageUrl} alt={workshop.title} className="object-cover w-full h-full" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                                                    No Image
                                                </div>
                                            )}
                                            <Badge className="absolute top-2 right-2">{workshop.mode}</Badge>
                                        </div>
                                        <CardHeader>
                                            <CardTitle className="line-clamp-1">{workshop.title}</CardTitle>
                                            <CardDescription className="flex items-center gap-1">
                                                <CalendarIcon className="w-3 h-3" />
                                                {format(new Date(workshop.date), "PPP")}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex-1">
                                            <p className="text-sm text-muted-foreground line-clamp-2">
                                                {workshop.description}
                                            </p>
                                            <div className="mt-4 flex items-center gap-2 text-sm">
                                                <MapPinIcon className="w-4 h-4 text-muted-foreground" />
                                                <span>{workshop.mode === 'online' ? 'Zoom/Meet' : workshop.location || 'TBA'}</span>
                                            </div>
                                        </CardContent>
                                        <CardFooter className="flex justify-between items-center border-t pt-4">
                                            <span className="font-bold text-lg">
                                                {workshop.price === 0 ? "Free" : `₹${workshop.price}`}
                                            </span>
                                            <Button size="sm">View Details</Button>
                                        </CardFooter>
                                    </Card>
                                ))}

                                {filteredWorkshops.length === 0 && (
                                    <div className="col-span-full text-center py-12 text-muted-foreground">
                                        No workshops found matching your filters.
                                    </div>
                                )}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Discovery;

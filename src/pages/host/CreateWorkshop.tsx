import { useState } from "react";
import { ArrowLeft, Upload, Calendar, Clock, MapPin, Video, IndianRupee, Users, Plus, Trash2, Loader2, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { CATEGORY_LABELS, WorkshopCategory, WorkshopMode } from "@/types/workshop";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

const workshopSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100),
  shortDescription: z.string().min(20, "Short description must be at least 20 characters").max(200),
  description: z.string().min(50, "Description must be at least 50 characters"),
  category: z.string().min(1, "Please select a category"),
  mode: z.enum(["online", "offline", "hybrid"]),
  startDate: z.date({ required_error: "Start date is required" }),
  endDate: z.date({ required_error: "End date is required" }),
  price: z.number().min(0, "Price cannot be negative"),
  earlyBirdPrice: z.number().optional(),
  maxCapacity: z.number().min(1, "Capacity must be at least 1"),
  venue: z.string().optional(),
  city: z.string().optional(),
  onlineLink: z.string().url().optional().or(z.literal("")),
});

type WorkshopFormData = z.infer<typeof workshopSchema>;

export default function CreateWorkshop() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isFree, setIsFree] = useState(false);
  const [hasEarlyBird, setHasEarlyBird] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const form = useForm<WorkshopFormData>({
    resolver: zodResolver(workshopSchema),
    defaultValues: {
      title: "",
      shortDescription: "",
      description: "",
      category: "",
      mode: "offline",
      price: 0,
      earlyBirdPrice: 0, // Initialize to avoid uncontrolled input
      maxCapacity: 50,
      venue: "",
      city: "",
      onlineLink: "",
      // startDate and endDate can remain undefined initially for the date picker, 
      // but explicitly setting them helps clarify structure.
      startDate: undefined,
      endDate: undefined,
    },
  });

  const watchMode = form.watch("mode");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Image size should be less than 5MB.",
          variant: "destructive",
        });
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
  };

  const onSubmit = async (data: WorkshopFormData, isDraft: boolean = false) => {
    console.log("Starting workshop creation...", { isDraft, data });

    if (!user) {
      console.error("No user found");
      toast({
        title: "Error",
        description: "You must be logged in to create a workshop.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      let imageUrl = "";

      // Upload image if selected
      if (imageFile) {
        console.log("Uploading image...", imageFile.name);
        try {
          const timestamp = Date.now();
          const storageRef = ref(storage, `workshops/${user.uid}/${timestamp}_${imageFile.name}`);
          const uploadResult = await uploadBytes(storageRef, imageFile);
          imageUrl = await getDownloadURL(uploadResult.ref);
          console.log("Image uploaded, URL:", imageUrl);
        } catch (uploadError) {
          console.error("Image upload failed:", uploadError);
          // Don't block creation, just warn
          toast({
            title: "Image Upload Failed",
            description: "Continuing without custom image.",
            variant: "destructive"
          });
        }
      }

      // Prepare workshop data
      // Handle optional numbers carefully: 0 is falsy but valid
      const safeEarlyBirdPrice = hasEarlyBird
        ? (data.earlyBirdPrice !== undefined && data.earlyBirdPrice !== null ? data.earlyBirdPrice : null)
        : null;

      const workshopData = {
        ...data,
        hostId: user.uid,
        image: imageUrl || "https://images.unsplash.com/photo-1544531586-fde5298cdd40?q=80&w=2670&auto=format&fit=crop",
        status: isDraft ? "draft" : "pending_approval",
        currentRegistrations: 0,
        views: 0, // Initialize views
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        // Normalize optional fields
        venue: data.venue || null,
        city: data.city || null,
        onlineLink: data.onlineLink || null,
        earlyBirdPrice: safeEarlyBirdPrice,
        price: isFree ? 0 : (data.price ?? 0),
        maxCapacity: data.maxCapacity ?? 50,
      };

      console.log("Saving workshop to Firestore...", workshopData);
      console.log("Saving workshop to Firestore...", workshopData);

      // OPTIMISTIC UPDATE PATTERN
      // We race the Firestore write against a timeout.
      // If the write is fast (online/cache working), great.
      // If it's slow (offline/network lag), we proceed anyway assuming the SDK will handle the queue.
      const savePromise = addDoc(collection(db, "workshops"), workshopData);

      const timeoutPromise = new Promise((resolve) => {
        setTimeout(() => resolve("timeout"), 2500); // 2.5s timeout
      });

      const result = await Promise.race([savePromise, timeoutPromise]);

      if (result === "timeout") {
        console.warn("Firestore write timed out (likely offline), proceeding optimistically.");
        toast({
          title: "Saved Offline",
          description: "Workshop saved to device. Syncing when online.",
        });
      } else {
        console.log("Workshop saved successfully to server/cache");
        toast({
          title: isDraft ? "Draft Saved" : "Workshop Created!",
          description: isDraft
            ? "Your workshop has been saved as a draft."
            : "Your workshop has been created and submitted for approval.",
        });
      }

      navigate("/host/workshops");
    } catch (error) {
      console.error("Error creating workshop:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create workshop. Please try again.",
        variant: "destructive",
      });
    } finally {
      // Only clear loading if we haven't navigated (though navigate usually unmounts)
      console.log("Workshop creation process finished");
      if (window.location.pathname.includes("/new")) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/host/workshops">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold font-display">Create Workshop</h1>
          <p className="text-muted-foreground">Fill in the details to create a new workshop</p>
        </div>
      </div>

      <Form {...form}>
        <div className="space-y-8">
          {/* Basic Info */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold">1</span>
                </div>
                Basic Information
              </CardTitle>
              <CardDescription>General details about your workshop</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Cover Image */}
              <div className="space-y-2">
                <Label>Cover Image</Label>
                {!imagePreview ? (
                  <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer relative">
                    <Input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={handleImageChange}
                    />
                    <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
                    <p className="font-medium">Drop your image here, or click to browse</p>
                    <p className="text-sm text-muted-foreground mt-1">Recommended: 1200x630px, JPG or PNG</p>
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden aspect-video border border-border group">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Button variant="destructive" size="sm" onClick={removeImage}>
                        <Trash2 className="h-4 w-4 mr-2" /> Remove Image
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workshop Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Advanced Machine Learning Workshop" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="shortDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Short Description</FormLabel>
                    <FormControl>
                      <Input placeholder="Brief tagline for your workshop (shown in cards)" {...field} value={field.value || ""} />
                    </FormControl>
                    <FormDescription>Max 200 characters</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Detailed description of your workshop, what participants will learn, etc."
                        className="min-h-[150px]"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                          <SelectItem key={value} value={value}>{label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Mode & Location */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold">2</span>
                </div>
                Mode & Location
              </CardTitle>
              <CardDescription>How will participants attend?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="mode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workshop Mode</FormLabel>
                    <div className="grid grid-cols-3 gap-4">
                      {(["offline", "online", "hybrid"] as WorkshopMode[]).map((mode) => (
                        <div
                          key={mode}
                          onClick={() => field.onChange(mode)}
                          className={cn(
                            "border-2 rounded-xl p-4 cursor-pointer transition-all text-center",
                            field.value === mode
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50"
                          )}
                        >
                          {mode === "offline" && <MapPin className="h-6 w-6 mx-auto mb-2 text-amber-500" />}
                          {mode === "online" && <Video className="h-6 w-6 mx-auto mb-2 text-blue-500" />}
                          {mode === "hybrid" && <Users className="h-6 w-6 mx-auto mb-2 text-primary" />}
                          <p className="font-medium capitalize">{mode}</p>
                        </div>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {(watchMode === "offline" || watchMode === "hybrid") && (
                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="venue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Venue</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Main Auditorium, Building A" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Bangalore" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {(watchMode === "online" || watchMode === "hybrid") && (
                <FormField
                  control={form.control}
                  name="onlineLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Online Meeting Link</FormLabel>
                      <FormControl>
                        <Input placeholder="https://meet.google.com/..." {...field} value={field.value || ""} />
                      </FormControl>
                      <FormDescription>Zoom, Google Meet, or any other platform</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </CardContent>
          </Card>

          {/* Date & Time */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold">3</span>
                </div>
                Date & Time
              </CardTitle>
              <CardDescription>When will the workshop take place?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Start Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? format(field.value, "PPP") : "Pick a date"}
                              <Calendar className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>End Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? format(field.value, "PPP") : "Pick a date"}
                              <Calendar className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-bold">4</span>
                </div>
                Pricing & Capacity
              </CardTitle>
              <CardDescription>Set your pricing and participant limits</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Free Workshop</Label>
                  <p className="text-sm text-muted-foreground">Make this workshop free for all participants</p>
                </div>
                <Switch checked={isFree} onCheckedChange={setIsFree} />
              </div>

              {!isFree && (
                <>
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Regular Price (₹)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              type="number"
                              className="pl-10"
                              placeholder="2999"
                              {...field}
                              value={field.value ?? ""} // Ensure 0 is shown if user typed 0, "" if undefined
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Early Bird Pricing</Label>
                      <p className="text-sm text-muted-foreground">Offer a discount for early registrations</p>
                    </div>
                    <Switch checked={hasEarlyBird} onCheckedChange={setHasEarlyBird} />
                  </div>

                  {hasEarlyBird && (
                    <FormField
                      control={form.control}
                      name="earlyBirdPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Early Bird Price (₹)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                type="number"
                                className="pl-10"
                                placeholder="2499"
                                {...field}
                                value={field.value ?? ""}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </>
              )}

              <Separator />

              <FormField
                control={form.control}
                name="maxCapacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Maximum Capacity</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="number"
                          className="pl-10"
                          placeholder="50"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </div>
                    </FormControl>
                    <FormDescription>Maximum number of participants allowed</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex items-center justify-end gap-4 pt-4">
            <Button type="button" variant="outline" onClick={() => navigate("/host/workshops")} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => form.handleSubmit((data) => onSubmit(data, true))()}
              disabled={loading}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Save as Draft
            </Button>
            <Button
              type="button"
              className="gradient-primary text-primary-foreground shadow-glow"
              onClick={() => form.handleSubmit((data) => onSubmit(data, false))()}
              disabled={loading}
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Create Workshop
            </Button>
          </div>
        </div>
      </Form>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from 'sonner';
import { doc, updateDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { db, storage } from '@/lib/firebase';
import { Loader2, Building2, GraduationCap } from 'lucide-react';
import { AvatarUpload } from '@/components/common/AvatarUpload';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export const ProfileForm = () => {
    const { user, userProfile } = useAuth();
    const [loading, setLoading] = useState(false);

    // Common Form states
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [bio, setBio] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState('');

    // Host specific states
    const [organizationName, setOrganizationName] = useState('');
    const [department, setDepartment] = useState('');
    const [contactEmail, setContactEmail] = useState('');

    // Participant specific states
    const [college, setCollege] = useState('');
    const [year, setYear] = useState('');
    const [branch, setBranch] = useState('');
    const [city, setCity] = useState('');

    // Avatar state
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imageRemoved, setImageRemoved] = useState(false);

    useEffect(() => {
        if (userProfile) {
            setDisplayName(userProfile.displayName || '');
            setEmail(userProfile.email || '');
            setRole(userProfile.role || '');

            // @ts-ignore
            setBio(userProfile.bio || '');
            // @ts-ignore
            setPhone(userProfile.phone || '');

            if (userProfile.role === 'host') {
                // @ts-ignore
                setOrganizationName(userProfile.organizationName || '');
                // @ts-ignore
                setDepartment(userProfile.department || '');
                // @ts-ignore
                setContactEmail(userProfile.contactEmail || '');
            } else if (userProfile.role === 'participant') {
                // @ts-ignore
                setCollege(userProfile.college || '');
                // @ts-ignore
                setYear(userProfile.year || '');
                // @ts-ignore
                setBranch(userProfile.branch || '');
                // @ts-ignore
                setCity(userProfile.city || '');
            }
        } else if (user) {
            setDisplayName(user.displayName || '');
            setEmail(user.email || '');
        }
    }, [userProfile, user]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setLoading(true);
        try {
            let photoURL = user.photoURL;

            // 1. Handle Image Upload / Removal
            if (imageRemoved) {
                photoURL = null;
            } else if (selectedImage) {
                const storageRef = ref(storage, `avatars/${user.uid}`);
                const snapshot = await uploadBytes(storageRef, selectedImage);
                photoURL = await getDownloadURL(snapshot.ref);
            }

            // 2. Update Firebase Auth Profile
            if (user.displayName !== displayName || user.photoURL !== photoURL) {
                await updateProfile(user, {
                    displayName: displayName,
                    photoURL: photoURL
                });
            }

            // 3. Update Firestore Document
            const userRef = doc(db, 'users', user.uid);

            const commonData = {
                displayName,
                photoURL,
                bio,
                phone,
                updatedAt: Date.now()
            };

            let roleSpecificData = {};
            if (role === 'host') {
                roleSpecificData = {
                    organizationName,
                    department,
                    contactEmail
                };
            } else if (role === 'participant') {
                roleSpecificData = {
                    college,
                    year,
                    branch,
                    city
                };
            }

            await updateDoc(userRef, {
                ...commonData,
                ...roleSpecificData
            });

            // Reset image state
            setSelectedImage(null);
            setImageRemoved(false);

            toast.success("Profile updated successfully!");
        } catch (error: any) {
            console.error("Error updating profile:", error);
            toast.error(error.message || "Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

    return (
        <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-8">

                {/* Avatar Upload Section */}
                <AvatarUpload
                    displayName={displayName}
                    currentImageUrl={imageRemoved ? null : (selectedImage ? URL.createObjectURL(selectedImage) : user?.photoURL)}
                    onImageChange={(file) => {
                        setSelectedImage(file);
                        setImageRemoved(false);
                    }}
                    onImageRemove={() => {
                        setImageRemoved(true);
                        setSelectedImage(null);
                    }}
                />

                <div className="grid gap-6 md:grid-cols-2">
                    {/* Identity Fields */}
                    <div className="space-y-2">
                        <Label htmlFor="displayName">Display Name</Label>
                        <Input
                            id="displayName"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="Your full name"
                            maxLength={50}
                        />
                        <p className="text-[10px] text-muted-foreground text-right">
                            {displayName.length}/50
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                            id="phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                        />
                        <p className="text-[10px] text-muted-foreground">
                            Used for notifications (OTP verification coming soon)
                        </p>
                    </div>
                </div>

                {/* Bio Field */}
                <div className="space-y-2">
                    <Label htmlFor="bio">Short Bio</Label>
                    <Textarea
                        id="bio"
                        className="min-h-[100px] resize-none"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell us a little about yourself (max 300 chars)"
                        maxLength={300}
                    />
                    <p className="text-[10px] text-muted-foreground text-right">
                        {bio.length}/300
                    </p>
                </div>

                {/* HOST SPECIFIC FIELDS */}
                {role === 'host' && (
                    <div className="rounded-lg border bg-card p-4 space-y-4">
                        <h3 className="text-sm font-medium flex items-center gap-2 text-primary">
                            <Building2 className="h-4 w-4" />
                            Organization Details
                        </h3>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="orgName">Organization / College Name</Label>
                                <Input
                                    id="orgName"
                                    value={organizationName}
                                    onChange={(e) => setOrganizationName(e.target.value)}
                                    placeholder="e.g. Tech Innovation College"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="dept">Department / Club Name</Label>
                                <Input
                                    id="dept"
                                    value={department}
                                    onChange={(e) => setDepartment(e.target.value)}
                                    placeholder="e.g. Computer Science Dept"
                                />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="contactEmail">Public Contact Email (Optional)</Label>
                                <Input
                                    id="contactEmail"
                                    type="email"
                                    value={contactEmail}
                                    onChange={(e) => setContactEmail(e.target.value)}
                                    placeholder="contact@organization.com"
                                />
                                <p className="text-[10px] text-muted-foreground">
                                    This will be visible on your workshop pages.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* PARTICIPANT SPECIFIC FIELDS */}
                {role === 'participant' && (
                    <div className="rounded-lg border bg-card p-4 space-y-4">
                        <h3 className="text-sm font-medium flex items-center gap-2 text-primary">
                            <GraduationCap className="h-4 w-4" />
                            Academic & Location
                        </h3>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="college">College / Institution</Label>
                                <Input
                                    id="college"
                                    value={college}
                                    onChange={(e) => setCollege(e.target.value)}
                                    placeholder="Where do you study?"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="year">Year of Study</Label>
                                <Select value={year} onValueChange={setYear}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Year" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1st Year</SelectItem>
                                        <SelectItem value="2">2nd Year</SelectItem>
                                        <SelectItem value="3">3rd Year</SelectItem>
                                        <SelectItem value="4">4th Year</SelectItem>
                                        <SelectItem value="5">5th Year / Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="branch">Branch / Major</Label>
                                <Input
                                    id="branch"
                                    value={branch}
                                    onChange={(e) => setBranch(e.target.value)}
                                    placeholder="e.g. CS, IT, ECE"
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="city">City / Location</Label>
                                <Input
                                    id="city"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="e.g. Mumbai, Bangalore"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Read-Only Account Info */}
                <div className="rounded-lg bg-muted/50 p-4 space-y-4 border">
                    <h3 className="text-sm font-medium flex items-center gap-2">
                        🔒 Account Information
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-muted-foreground">Email Address</Label>
                            <Input
                                id="email"
                                value={email}
                                disabled
                                className="bg-background text-muted-foreground cursor-not-allowed"
                            />
                            <p className="text-[10px] text-muted-foreground">
                                Contact support to change email.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="role" className="text-muted-foreground">Account Role</Label>
                            <div className="flex h-10 w-full items-center rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground cursor-not-allowed">
                                {role ? (
                                    <Badge variant="secondary" className="uppercase text-[10px]">
                                        {role}
                                    </Badge>
                                ) : (
                                    <span className="text-muted-foreground">No role</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={loading} className="min-w-[120px]">
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            "Save Changes"
                        )}
                    </Button>
                </div>
            </form>
        </CardContent>
    );
};

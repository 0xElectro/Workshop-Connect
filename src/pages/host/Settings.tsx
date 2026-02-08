import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProfileForm } from '@/components/common/ProfileForm';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { Loader2, Moon, Sun, Monitor, Bell, Shield, User } from 'lucide-react';

export default function Settings() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-display">Settings</h1>
                <p className="text-muted-foreground">
                    Manage your account settings and preferences.
                </p>
            </div>

            <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 lg:w-[600px]">
                    <TabsTrigger value="general" className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        General
                    </TabsTrigger>
                    <TabsTrigger value="security" className="flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Security
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="flex items-center gap-2">
                        <Bell className="h-4 w-4" />
                        Notifications
                    </TabsTrigger>
                    <TabsTrigger value="appearance" className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        Appearance
                    </TabsTrigger>
                </TabsList>

                {/* General Tab (Profile) */}
                <TabsContent value="general">
                    <Card>
                        <CardHeader>
                            <CardTitle>Profile Information</CardTitle>
                            <CardDescription>
                                Update your public profile and role details.
                            </CardDescription>
                        </CardHeader>
                        <ProfileForm />
                    </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security">
                    <SecuritySettings />
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications">
                    <NotificationSettings />
                </TabsContent>

                {/* Appearance Tab */}
                <TabsContent value="appearance">
                    <AppearanceSettings />
                </TabsContent>
            </Tabs>
        </div>
    );
}

// Subcomponents for clearer structure

const SecuritySettings = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !user.email) return;

        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters long.");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }

        setLoading(true);
        try {
            // Re-authenticate user
            const credential = EmailAuthProvider.credential(user.email, currentPassword);
            await reauthenticateWithCredential(user, credential);

            // Update password
            await updatePassword(user, newPassword);

            toast.success("Password updated successfully!");
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            console.error(error);
            if (error.code === 'auth/wrong-password') {
                toast.error("Incorrect current password.");
            } else {
                toast.error("Failed to update password. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>
                    Manage your password and account security.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="current">Current Password</Label>
                        <Input
                            id="current"
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="new">New Password</Label>
                        <Input
                            id="new"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="confirm">Confirm New Password</Label>
                        <Input
                            id="confirm"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>
                    <Button type="submit" disabled={loading}>
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Update Password"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
};

const NotificationSettings = () => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>
                    Choose what you want to be notified about.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between space-x-2">
                    <Label htmlFor="email-digest" className="flex flex-col space-y-1">
                        <span>Email Digest</span>
                        <span className="font-normal text-xs text-muted-foreground">Receive a weekly summary of your workshop activity.</span>
                    </Label>
                    <Switch id="email-digest" defaultChecked />
                </div>
                <div className="flex items-center justify-between space-x-2">
                    <Label htmlFor="new-participants" className="flex flex-col space-y-1">
                        <span>New Participants</span>
                        <span className="font-normal text-xs text-muted-foreground">Get notified when someone registers for your workshop.</span>
                    </Label>
                    <Switch id="new-participants" defaultChecked />
                </div>
                <div className="flex items-center justify-between space-x-2">
                    <Label htmlFor="marketing" className="flex flex-col space-y-1">
                        <span>Marketing Emails</span>
                        <span className="font-normal text-xs text-muted-foreground">Receive emails about new features and promotions.</span>
                    </Label>
                    <Switch id="marketing" />
                </div>
            </CardContent>
        </Card>
    );
};

const AppearanceSettings = () => {
    // Note: Actual theme implementation would require a ThemeProvider context
    // This is just UI for now as per plan
    return (
        <Card>
            <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>
                    Customize the look and feel of the application.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Theme</Label>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="flex flex-col items-center gap-2">
                            <div className="border-2 border-muted bg-background hover:bg-accent hover:text-accent-foreground p-1 rounded-md cursor-pointer w-full aspect-video flex items-center justify-center">
                                <Sun className="h-6 w-6" />
                            </div>
                            <span className="text-sm font-medium">Light</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className="border-2 border-primary bg-background p-1 rounded-md cursor-pointer w-full aspect-video flex items-center justify-center">
                                <Moon className="h-6 w-6" />
                            </div>
                            <span className="text-sm font-medium">Dark</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <div className="border-2 border-muted bg-background hover:bg-accent hover:text-accent-foreground p-1 rounded-md cursor-pointer w-full aspect-video flex items-center justify-center">
                                <Monitor className="h-6 w-6" />
                            </div>
                            <span className="text-sm font-medium">System</span>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

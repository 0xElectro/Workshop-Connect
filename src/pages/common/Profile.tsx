import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Navbar from '@/components/common/Navbar';
import { ProfileForm } from '@/components/common/ProfileForm';

const Profile = () => {
    return (
        <div className="min-h-screen bg-muted/30">
            <Navbar />
            <div className="container max-w-3xl mx-auto px-4 py-8">
                <Card className="border-none shadow-md">
                    <CardHeader>
                        <CardTitle className="text-2xl">Profile Settings</CardTitle>
                        <CardDescription>
                            Manage your personal information and account details.
                        </CardDescription>
                    </CardHeader>
                    <ProfileForm />
                </Card>
            </div>
        </div>
    );
};

export default Profile;

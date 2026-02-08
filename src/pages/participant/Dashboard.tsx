import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Ticket, Calendar, Award, LogOut } from "lucide-react";
import Navbar from "@/components/common/Navbar";
import { auth } from "@/lib/firebase";
import { useNavigate } from "react-router-dom";

const ParticipantDashboard = () => {
    const { userProfile, isHost } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (isHost) {
            navigate('/host');
        }
    }, [isHost, navigate]);

    const handleLogout = async () => {
        await auth.signOut();
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-muted/30">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold font-display text-gradient-primary">
                            Welcome back, {userProfile?.displayName?.split(' ')[0] || 'Learner'}!
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Track your workshops, tickets, and certificates here.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Upcoming Workshops</CardTitle>
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">0</div>
                            <p className="text-xs text-muted-foreground">Registered workshops</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Completed</CardTitle>
                            <Award className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">0</div>
                            <p className="text-xs text-muted-foreground">Certified workshops</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                            <Ticket className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">₹0</div>
                            <p className="text-xs text-muted-foreground">Lifetime investment</p>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="upcoming" className="w-full">
                    <TabsList>
                        <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                        <TabsTrigger value="past">Past Workshops</TabsTrigger>
                        <TabsTrigger value="certificates">Certificates</TabsTrigger>
                    </TabsList>
                    <TabsContent value="upcoming" className="mt-6">
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                                <Calendar className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                <h3 className="text-lg font-semibold">No upcoming workshops</h3>
                                <p className="text-muted-foreground mb-4">You haven't registered for any workshops yet.</p>
                                <Button onClick={() => navigate('/workshops')}>Browse Workshops</Button>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="past" className="mt-6">
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                                <h3 className="text-lg font-semibold">No past workshops</h3>
                                <p className="text-muted-foreground">You haven't attended any workshops yet.</p>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="certificates" className="mt-6">
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                                <Award className="h-12 w-12 text-muted-foreground/50 mb-4" />
                                <h3 className="text-lg font-semibold">No certificates earned</h3>
                                <p className="text-muted-foreground">Complete workshops to earn certificates.</p>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
};

export default ParticipantDashboard;

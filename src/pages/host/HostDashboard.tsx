import { useState, useEffect } from "react";
import {
  Calendar,
  Users,
  IndianRupee,
  TrendingUp,
  Star,
  Clock,
  ArrowUpRight,
  Plus,
  Eye,
  Loader2
} from "lucide-react";
import { Link } from "react-router-dom";
import { format, subMonths, isSameMonth } from "date-fns";
import { StatsCard } from "@/components/host/StatsCard";
import { WorkshopCard } from "@/components/host/WorkshopCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { useAuth } from '@/context/AuthContext';
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, getDocs, orderBy, limit } from "firebase/firestore";
import { Workshop } from "@/types/workshop";

export default function HostDashboard() {
  const { user } = useAuth();
  const displayName = user?.displayName?.split(' ')[0] || 'Host';

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalWorkshops: 0,
    totalRegistrations: 0,
    totalRevenue: 0,
    averageRating: 0 // Placeholder as we don't have reviews yet
  });
  const [upcomingWorkshops, setUpcomingWorkshops] = useState<Workshop[]>([]);
  const [revenueData, setRevenueData] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    // 1. Instant Load from Cache
    const cachedData = localStorage.getItem(`dashboard_stats_${user.uid}`);
    if (cachedData) {
      try {
        const parsed = JSON.parse(cachedData);
        setStats(parsed.stats);
        setUpcomingWorkshops(parsed.upcomingWorkshops.map((w: any) => ({
          ...w,
          startDate: new Date(w.startDate),
          endDate: new Date(w.endDate),
          createdAt: new Date(w.createdAt),
          updatedAt: new Date(w.updatedAt)
        })));
        setRevenueData(parsed.revenueData);
        setLoading(false); // Show cached data immediately
      } catch (e) {
        console.error("Failed to load cached dashboard data", e);
      }
    }

    // 2. Fetch Fresh Data (Background)
    const q = query(
      collection(db, "workshops"),
      where("hostId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const workshops = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          coverImage: data.image || data.coverImage, // Map 'image' to 'coverImage'
          // Safely convert Timestamps
          startDate: data.startDate?.toDate?.() || new Date(data.startDate),
          endDate: data.endDate?.toDate?.() || new Date(data.endDate),
          createdAt: data.createdAt?.toDate?.() || new Date(),
          updatedAt: data.updatedAt?.toDate?.() || new Date(),
        };
      }) as Workshop[];

      // Calculate Stats
      const totalWorkshops = workshops.length;
      const totalRegistrations = workshops.reduce((acc, w) => acc + (w.currentRegistrations || 0), 0);
      const totalRevenue = workshops.reduce((acc, w) => acc + ((w.currentRegistrations || 0) * (w.price || 0)), 0);

      const newStats = {
        totalWorkshops,
        totalRegistrations,
        totalRevenue,
        averageRating: 0
      };

      setStats(newStats);

      // Filter Upcoming/Active Workshops
      const active = workshops
        .filter(w => w.status === 'live' || w.status === 'approved' || w.status === 'pending_approval')
        .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
        .slice(0, 2);

      setUpcomingWorkshops(active);

      // Generate Revenue Chart Data (Last 6 Months)
      const last6Months = Array.from({ length: 6 }, (_, i) => {
        const d = subMonths(new Date(), i);
        return {
          date: d,
          month: format(d, 'MMM'),
          revenue: 0,
          registrations: 0
        };
      }).reverse();

      workshops.forEach(w => {
        const created = w.createdAt;
        const revenue = (w.currentRegistrations || 0) * (w.price || 0);
        const regs = w.currentRegistrations || 0;

        last6Months.forEach(m => {
          if (isSameMonth(created, m.date)) {
            m.revenue += revenue;
            m.registrations += regs;
          }
        });
      });

      setRevenueData(last6Months);
      setLoading(false);

      // Update Cache
      localStorage.setItem(`dashboard_stats_${user.uid}`, JSON.stringify({
        stats: newStats,
        upcomingWorkshops: active,
        revenueData: last6Months
      }));

    });

    return () => unsubscribe();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">
            Welcome back, {displayName}! 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your workshops.
          </p>
        </div>
        <Link to="/host/workshops/new">
          <Button className="gradient-primary text-primary-foreground shadow-glow hover:shadow-glow transition-all">
            <Plus className="mr-2 h-4 w-4" /> Create Workshop
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Workshops"
          value={stats.totalWorkshops}
          change="Lifetime"
          changeType="neutral"
          icon={Calendar}
        />
        <StatsCard
          title="Total Registrations"
          value={stats.totalRegistrations}
          change="Across all events"
          changeType="positive"
          icon={Users}
        />
        <StatsCard
          title="Total Revenue"
          value={`₹${(stats.totalRevenue).toLocaleString()}`}
          change="Gross Earnings"
          changeType="positive"
          icon={IndianRupee}
          iconColor="text-emerald-600"
        />
        <StatsCard
          title="Average Rating"
          value="-" // Placeholder
          change="No reviews yet"
          changeType="neutral"
          icon={Star}
          iconColor="text-accent"
        />
      </div>

      {/* Charts & Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-display">Revenue Overview</CardTitle>
              <p className="text-sm text-muted-foreground">Monthly revenue trend</p>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(174 72% 40%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(174 72% 40%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(180 20% 90%)" />
                <XAxis
                  dataKey="month"
                  stroke="hsl(180 10% 45%)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="hsl(180 10% 45%)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `₹${value >= 1000 ? value / 1000 + 'K' : value}`}
                />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(0 0% 100%)',
                    border: '1px solid hsl(180 20% 90%)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'revenue' ? `₹${value.toLocaleString()}` : value,
                    name === 'revenue' ? 'Revenue' : 'Registrations'
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(174 72% 40%)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity - Placeholder/Empty State for now as registrations collection doesn't exist */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Recent Registrations</CardTitle>
            <p className="text-sm text-muted-foreground">Latest participants</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Empty State */}
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
              <Users className="h-10 w-10 mb-2 opacity-20" />
              <p>No registrations yet</p>
              <p className="text-xs">Share your workshops to get started!</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Workshops */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold font-display">Active Workshops</h2>
            <p className="text-sm text-muted-foreground">Your recent workshops</p>
          </div>
          <Link to="/host/workshops">
            <Button variant="outline">
              View All <ArrowUpRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </div>
        {upcomingWorkshops.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {upcomingWorkshops.map((workshop) => (
              <WorkshopCard key={workshop.id} workshop={workshop} />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-muted/30 rounded-xl border border-dashed">
            <p className="text-muted-foreground">No active workshops found.</p>
            <Link to="/host/workshops/new">
              <Button variant="link" className="text-primary mt-2">Create one now</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

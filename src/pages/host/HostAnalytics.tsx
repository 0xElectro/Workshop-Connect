import { TrendingUp, TrendingDown, Users, Eye, Calendar, Star, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StatsCard } from "@/components/host/StatsCard";
import { mockWorkshops, revenueChartData } from "@/data/mockData";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

const conversionData = [
  { name: "Views", value: 8500 },
  { name: "Registrations", value: 520 },
  { name: "Completed", value: 480 },
];

const categoryData = [
  { name: "AI & ML", value: 35, color: "hsl(174 72% 40%)" },
  { name: "Web Dev", value: 28, color: "hsl(16 85% 60%)" },
  { name: "Cybersecurity", value: 20, color: "hsl(210 80% 55%)" },
  { name: "Cloud", value: 12, color: "hsl(280 70% 55%)" },
  { name: "Other", value: 5, color: "hsl(180 10% 70%)" },
];

const workshopPerformance = mockWorkshops.map((w) => ({
  name: w.title.slice(0, 20) + "...",
  views: w.views,
  registrations: w.currentRegistrations,
  conversion: ((w.currentRegistrations / w.views) * 100).toFixed(1),
  rating: w.rating || 0,
}));

export default function HostAnalytics() {
  const totalViews = mockWorkshops.reduce((acc, w) => acc + w.views, 0);
  const totalRegistrations = mockWorkshops.reduce((acc, w) => acc + w.currentRegistrations, 0);
  const avgConversion = ((totalRegistrations / totalViews) * 100).toFixed(1);
  const avgRating = (mockWorkshops.filter(w => w.rating).reduce((acc, w) => acc + (w.rating || 0), 0) / mockWorkshops.filter(w => w.rating).length).toFixed(1);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Insights and performance metrics for your workshops
          </p>
        </div>
        <Button variant="outline">
          Download Report <ArrowUpRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Views"
          value={totalViews.toLocaleString()}
          change="+24% from last month"
          changeType="positive"
          icon={Eye}
        />
        <StatsCard
          title="Total Registrations"
          value={totalRegistrations}
          change="+18% from last month"
          changeType="positive"
          icon={Users}
        />
        <StatsCard
          title="Conversion Rate"
          value={`${avgConversion}%`}
          change="+2.3% improvement"
          changeType="positive"
          icon={TrendingUp}
          iconColor="text-emerald-600"
        />
        <StatsCard
          title="Average Rating"
          value={avgRating}
          change="Based on 127 reviews"
          changeType="neutral"
          icon={Star}
          iconColor="text-accent"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Registration Trend */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Registration Trend</CardTitle>
            <CardDescription>Monthly registrations over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={revenueChartData}>
                <defs>
                  <linearGradient id="registrationGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(174 72% 40%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(174 72% 40%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(180 20% 90%)" />
                <XAxis dataKey="month" stroke="hsl(180 10% 45%)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(180 10% 45%)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'hsl(0 0% 100%)',
                    border: '1px solid hsl(180 20% 90%)',
                    borderRadius: '8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  stroke="hsl(174 72% 40%)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#registrationGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category Distribution */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Category Distribution</CardTitle>
            <CardDescription>Registrations by workshop category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-8">
              <ResponsiveContainer width="50%" height={200}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {categoryData.map((category) => (
                  <div key={category.name} className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: category.color }} />
                    <span className="text-sm flex-1">{category.name}</span>
                    <span className="text-sm font-medium">{category.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workshop Performance */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="font-display">Workshop Performance</CardTitle>
          <CardDescription>Views vs registrations comparison</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={workshopPerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(180 20% 90%)" />
              <XAxis type="number" stroke="hsl(180 10% 45%)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="hsl(180 10% 45%)" fontSize={11} tickLine={false} axisLine={false} width={120} />
              <Tooltip
                contentStyle={{
                  background: 'hsl(0 0% 100%)',
                  border: '1px solid hsl(180 20% 90%)',
                  borderRadius: '8px',
                }}
              />
              <Bar dataKey="views" fill="hsl(174 72% 40%)" radius={[0, 4, 4, 0]} name="Views" />
              <Bar dataKey="registrations" fill="hsl(16 85% 60%)" radius={[0, 4, 4, 0]} name="Registrations" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Conversion Funnel */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="font-display">Conversion Funnel</CardTitle>
          <CardDescription>From views to completed workshops</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {[
            { label: "Total Views", value: 8500, percent: 100 },
            { label: "Workshop Page Visits", value: 2400, percent: 28 },
            { label: "Started Registration", value: 680, percent: 8 },
            { label: "Completed Payment", value: 520, percent: 6.1 },
            { label: "Attended Workshop", value: 480, percent: 5.6 },
          ].map((step, idx) => (
            <div key={step.label} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{step.label}</span>
                <span className="text-muted-foreground">
                  {step.value.toLocaleString()} ({step.percent}%)
                </span>
              </div>
              <Progress value={step.percent} className="h-3" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

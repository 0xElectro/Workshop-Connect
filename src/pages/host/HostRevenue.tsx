import { IndianRupee, TrendingUp, Clock, CheckCircle, AlertCircle, Download, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatsCard } from "@/components/host/StatsCard";
import { mockDashboardStats, mockWorkshops, revenueChartData } from "@/data/mockData";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const payoutHistory = [
  { id: 1, workshop: "Advanced ML Workshop", gross: 233922, commission: 23392, net: 210530, status: "completed", date: "2025-01-15" },
  { id: 2, workshop: "Web Dev Bootcamp", gross: 167916, commission: 16792, net: 151124, status: "completed", date: "2025-01-08" },
  { id: 3, workshop: "Cybersecurity Fundamentals", gross: 125000, commission: 12500, net: 112500, status: "pending", date: "2025-01-22" },
];

export default function HostRevenue() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Revenue & Payouts</h1>
          <p className="text-muted-foreground mt-1">
            Track your earnings and manage payouts
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" /> Download Report
          </Button>
          <Button className="gradient-accent text-accent-foreground shadow-accent-glow">
            Request Payout
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value={`₹${(mockDashboardStats.totalRevenue / 1000).toFixed(0)}K`}
          change="+18% from last month"
          changeType="positive"
          icon={IndianRupee}
          iconColor="text-emerald-600"
        />
        <StatsCard
          title="Pending Payout"
          value={`₹${(mockDashboardStats.pendingPayouts / 1000).toFixed(0)}K`}
          change="Ready for withdrawal"
          changeType="neutral"
          icon={Clock}
          iconColor="text-amber-600"
        />
        <StatsCard
          title="Platform Commission"
          value="10%"
          change="Standard rate"
          changeType="neutral"
          icon={TrendingUp}
        />
        <StatsCard
          title="Completed Payouts"
          value="₹360K"
          change="8 payouts completed"
          changeType="positive"
          icon={CheckCircle}
          iconColor="text-primary"
        />
      </div>

      {/* Revenue Chart */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="font-display">Revenue Trend</CardTitle>
          <CardDescription>Monthly gross revenue over the past 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueChartData}>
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
                tickFormatter={(value) => `₹${value / 1000}K`}
              />
              <Tooltip
                contentStyle={{
                  background: 'hsl(0 0% 100%)',
                  border: '1px solid hsl(180 20% 90%)',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
              />
              <Bar
                dataKey="revenue"
                fill="hsl(174 72% 40%)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Pending Payout */}
      <Card className="border-border/50 bg-gradient-to-br from-primary/5 via-transparent to-accent/5">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                <span className="font-medium text-amber-700">Pending Payout</span>
              </div>
              <h3 className="text-3xl font-bold">₹{mockDashboardStats.pendingPayouts.toLocaleString()}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                From 2 completed workshops • Escrow period complete
              </p>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">
                <div className="flex justify-between gap-8 mb-1">
                  <span>Gross Revenue</span>
                  <span className="font-medium text-foreground">₹138,889</span>
                </div>
                <div className="flex justify-between gap-8 mb-1">
                  <span>Platform Commission (10%)</span>
                  <span className="font-medium text-destructive">-₹13,889</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between gap-8">
                  <span>Net Payout</span>
                  <span className="font-bold text-foreground">₹125,000</span>
                </div>
              </div>
            </div>
            <Button className="gradient-accent text-accent-foreground shadow-accent-glow md:self-center">
              Request Payout <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payout History */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="font-display">Payout History</CardTitle>
          <CardDescription>Your past payouts and their status</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workshop</TableHead>
                <TableHead>Gross Revenue</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Net Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payoutHistory.map((payout) => (
                <TableRow key={payout.id}>
                  <TableCell className="font-medium">{payout.workshop}</TableCell>
                  <TableCell>₹{payout.gross.toLocaleString()}</TableCell>
                  <TableCell className="text-destructive">-₹{payout.commission.toLocaleString()}</TableCell>
                  <TableCell className="font-semibold">₹{payout.net.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge className={payout.status === "completed" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>
                      {payout.status === "completed" ? "Completed" : "Pending"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{payout.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

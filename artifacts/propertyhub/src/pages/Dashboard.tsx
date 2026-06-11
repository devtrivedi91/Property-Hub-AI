import { useAuth } from "@/hooks/use-auth";
import { useGetDashboardStats, useGetAgentStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { Loader2, Users, Building, Calendar, MessageSquare, TrendingUp } from "lucide-react";
import { format } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isAgent = user?.role === "agent";

  const { data: adminStats, isLoading: adminLoading } = useGetDashboardStats({
    query: { enabled: isAdmin }
  });

  const { data: agentStats, isLoading: agentLoading } = useGetAgentStats({
    query: { enabled: isAgent }
  });

  const isLoading = isAdmin ? adminLoading : agentLoading;

  if (!isAdmin && !isAgent) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold mb-4">Access Denied</h1>
        <p className="text-muted-foreground">Only agents and admins can view the dashboard.</p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold mb-2">Welcome back, {user?.name}</h1>
        <p className="text-muted-foreground text-sm uppercase tracking-wider font-semibold">{user?.role} Dashboard</p>
      </div>

      {isAdmin && adminStats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Users" value={adminStats.totalUsers} icon={<Users className="w-5 h-5 text-blue-500" />} />
            <StatCard title="Properties" value={adminStats.totalProperties} icon={<Building className="w-5 h-5 text-indigo-500" />} />
            <StatCard title="Total Visits" value={adminStats.totalVisits} icon={<Calendar className="w-5 h-5 text-green-500" />} />
            <StatCard title="AI Interactions" value={adminStats.totalAiMessages} icon={<MessageSquare className="w-5 h-5 text-amber-500" />} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {adminStats.recentActivity.map((activity, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-slate-50 border">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(activity.createdAt), 'PP p')}</p>
                      </div>
                      <Badge type={activity.type} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {isAgent && agentStats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Listings" value={agentStats.totalListings} icon={<Building className="w-5 h-5 text-blue-500" />} />
            <StatCard title="Active Listings" value={agentStats.activeListings} icon={<TrendingUp className="w-5 h-5 text-indigo-500" />} />
            <StatCard title="Pending Visits" value={agentStats.pendingVisits} icon={<Calendar className="w-5 h-5 text-amber-500" />} />
            <StatCard title="Confirmed Visits" value={agentStats.confirmedVisits} icon={<Calendar className="w-5 h-5 text-green-500" />} />
          </div>

          <Card className="col-span-full">
            <CardHeader>
              <CardTitle>Monthly Visits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={agentStats.monthlyVisits || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <RechartsTooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string, value: number, icon: React.ReactNode }) {
  return (
    <Card className="border shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="p-2 bg-slate-50 rounded-md">{icon}</div>
        </div>
        <h3 className="text-3xl font-bold font-serif">{value}</h3>
      </CardContent>
    </Card>
  );
}

function Badge({ type }: { type: string }) {
  const getColors = () => {
    switch(type) {
      case 'user': return 'bg-blue-100 text-blue-700';
      case 'property': return 'bg-indigo-100 text-indigo-700';
      case 'visit': return 'bg-amber-100 text-amber-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };
  return <span className={`text-xs px-2 py-1 rounded-full font-medium ${getColors()}`}>{type}</span>;
}

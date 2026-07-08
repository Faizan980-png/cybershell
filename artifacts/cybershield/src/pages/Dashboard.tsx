import { useGetDashboardStats, useGetRecentScans } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "wouter";
import { Activity, AlertTriangle, ShieldCheck, Search, Key, Link as LinkIcon, Hash, Globe, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recentScans, isLoading: scansLoading } = useGetRecentScans();

  const tools = [
    { title: "Password Analyzer", path: "/password", icon: Key, description: "Check password strength and crack time" },
    { title: "URL Scanner", path: "/url-scanner", icon: LinkIcon, description: "Detect phishing and malicious links" },
    { title: "Hash Tools", path: "/hash-tools", icon: Hash, description: "Generate and identify cryptographic hashes" },
    { title: "IP & Domain Lookup", path: "/lookup", icon: Globe, description: "Gather intelligence on hosts" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-primary font-mono">&gt; SEC_OPS DASHBOARD</h1>
        <p className="text-muted-foreground">Overview of current operations and threat intelligence.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card/50 border-primary/20 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium font-mono">TOTAL_SCANS</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-20 bg-muted" /> : (
              <div className="text-2xl font-bold">{stats?.totalScans || 0}</div>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 border-primary/20 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium font-mono text-destructive">THREATS_DETECTED</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-20 bg-muted" /> : (
              <div className="text-2xl font-bold text-destructive">{stats?.threatsDetected || 0}</div>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card/50 border-primary/20 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium font-mono text-success">SAFE_SCANS</CardTitle>
            <ShieldCheck className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
             {statsLoading ? <Skeleton className="h-8 w-20 bg-muted" /> : (
              <div className="text-2xl font-bold text-success">{stats?.safeScans || 0}</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-primary/20 shadow-none">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium font-mono">INTEL_GATHERED</CardTitle>
            <Search className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {statsLoading ? <Skeleton className="h-8 w-20 bg-muted" /> : (
              <div className="text-2xl font-bold">{stats?.lookupScans || 0}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight font-mono text-primary/80">// ACTIVE_TOOLS</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link key={tool.path} href={tool.path}>
                  <Card className="group cursor-pointer bg-card/40 border-border hover:border-primary/50 transition-colors h-full">
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-center justify-between">
                        <Icon className="h-5 w-5 text-primary group-hover:text-primary transition-colors" />
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0" />
                      </div>
                      <CardTitle className="text-base mt-3">{tool.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground">{tool.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight font-mono text-primary/80">// RECENT_ACTIVITY</h2>
          <Card className="bg-card/40 border-border">
            <CardContent className="p-0">
              {scansLoading ? (
                <div className="p-6 space-y-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32 bg-muted" />
                        <Skeleton className="h-3 w-48 bg-muted" />
                      </div>
                      <Skeleton className="h-6 w-16 bg-muted" />
                    </div>
                  ))}
                </div>
              ) : recentScans && recentScans.length > 0 ? (
                <div className="divide-y divide-border">
                  {recentScans.slice(0, 5).map((scan) => (
                    <div key={scan.id} className="flex items-center justify-between p-4 hover:bg-muted/10 transition-colors">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs text-primary px-2 py-0.5 rounded bg-primary/10 border border-primary/20 uppercase">
                            {scan.type}
                          </span>
                          <span className="text-sm font-medium truncate max-w-[200px] sm:max-w-[300px]">
                            {scan.target}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {format(new Date(scan.timestamp), "MMM d, yyyy HH:mm:ss")}
                        </div>
                      </div>
                      <div className="text-right">
                        {scan.riskLevel && (
                          <div className={`text-xs font-mono font-bold ${
                            scan.riskLevel.toLowerCase() === 'critical' || scan.riskLevel.toLowerCase() === 'high' ? 'text-destructive' :
                            scan.riskLevel.toLowerCase() === 'safe' || scan.riskLevel.toLowerCase() === 'low' ? 'text-success' : 'text-warning'
                          }`}>
                            [{scan.riskLevel.toUpperCase()}]
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
                  <Activity className="h-8 w-8 mb-3 opacity-20" />
                  <p>No recent activity detected.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

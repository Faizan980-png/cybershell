import { useState } from "react";
import { useScanUrl } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ShieldAlert, ShieldCheck, ShieldQuestion, Globe, Lock, AlertTriangle, Link as LinkIcon, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function UrlScanner() {
  const [url, setUrl] = useState("");
  const scanMutation = useScanUrl();

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    scanMutation.mutate({ data: { url } });
  };

  const result = scanMutation.data;
  
  const getRiskColor = (level: string | undefined) => {
    if (!level) return "text-muted-foreground";
    const l = level.toLowerCase();
    if (l === 'safe' || l === 'low') return "text-success border-success/30 bg-success/10";
    if (l === 'medium') return "text-warning border-warning/30 bg-warning/10";
    if (l === 'high' || l === 'critical') return "text-destructive border-destructive/30 bg-destructive/10";
    return "text-muted-foreground border-border bg-muted/10";
  };

  const getSeverityIcon = (severity: string) => {
    const s = severity.toLowerCase();
    if (s === 'critical' || s === 'high') return <ShieldAlert className="h-5 w-5 text-destructive" />;
    if (s === 'medium') return <AlertTriangle className="h-5 w-5 text-warning" />;
    if (s === 'info') return <Info className="h-5 w-5 text-primary" />;
    return <ShieldQuestion className="h-5 w-5 text-muted-foreground" />;
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-primary font-mono">&gt; URL_SCANNER</h1>
        <p className="text-muted-foreground">Analyze links for phishing, malware, and suspicious characteristics.</p>
      </div>

      <Card className="bg-card/40 border-primary/20">
        <CardContent className="pt-6">
          <form onSubmit={handleScan} className="flex gap-4">
            <div className="relative flex-1">
              <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pl-12 text-lg font-mono h-14 bg-background/50 focus-visible:ring-primary/50"
              />
            </div>
            <Button 
              type="submit" 
              className="h-14 px-8 font-mono tracking-wider font-bold"
              disabled={scanMutation.isPending || !url}
            >
              {scanMutation.isPending ? "SCANNING..." : "SCAN"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {scanMutation.isPending && (
        <div className="flex flex-col items-center justify-center p-20 border border-dashed border-primary/30 rounded-lg bg-primary/5">
          <Search className="h-10 w-10 text-primary animate-pulse mb-4" />
          <p className="font-mono text-primary tracking-widest text-sm animate-pulse">ANALYZING_TARGET...</p>
        </div>
      )}

      {result && !scanMutation.isPending && (
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-1 space-y-6">
            <Card className={`border ${getRiskColor(result.riskLevel)}`}>
              <CardContent className="pt-6 flex flex-col items-center justify-center p-8 text-center space-y-4">
                {result.isSafe ? (
                  <ShieldCheck className="h-20 w-20 text-success" />
                ) : (
                  <ShieldAlert className="h-20 w-20 text-destructive" />
                )}
                
                <div>
                  <div className="text-4xl font-bold font-mono tracking-tighter mb-1">{result.riskScore}/100</div>
                  <div className="text-sm font-mono tracking-widest uppercase opacity-80">RISK_SCORE</div>
                </div>
                
                <Badge variant="outline" className={`text-sm px-4 py-1 uppercase tracking-widest font-mono ${getRiskColor(result.riskLevel)}`}>
                  {result.riskLevel}
                </Badge>
              </CardContent>
            </Card>

            <Card className="bg-card/40 border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono text-muted-foreground">TARGET_DETAILS</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1"><Globe className="h-3 w-3"/> Domain</div>
                  <div className="font-mono text-sm break-all bg-background/50 p-2 rounded border border-border">{result.domain || "N/A"}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground flex items-center gap-1"><Lock className="h-3 w-3"/> Protocol</div>
                  <div className="font-mono text-sm bg-background/50 p-2 rounded border border-border">{result.protocol || "N/A"}</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-2 space-y-6">
            <Card className="bg-card/40 border-border h-full">
              <CardHeader>
                <CardTitle className="text-lg">Analysis Summary</CardTitle>
                <CardDescription>{result.summary}</CardDescription>
              </CardHeader>
              <CardContent>
                <h3 className="text-sm font-semibold mb-4 font-mono text-muted-foreground">THREAT_INDICATORS</h3>
                
                {result.indicators.length > 0 ? (
                  <div className="space-y-3">
                    {result.indicators.map((indicator, i) => (
                      <div key={i} className="flex gap-4 p-4 rounded-md border border-border bg-background/30">
                        <div className="mt-0.5 flex-shrink-0">
                          {getSeverityIcon(indicator.severity)}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{indicator.type}</span>
                            <Badge variant="outline" className="text-[10px] h-5 px-1.5 font-mono uppercase">
                              {indicator.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{indicator.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground bg-background/30 rounded-md border border-dashed border-border">
                    <ShieldCheck className="h-8 w-8 mx-auto mb-2 opacity-50 text-success" />
                    <p>No suspicious indicators detected.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

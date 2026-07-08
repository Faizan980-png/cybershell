import { useState } from "react";
import { useLookupDomain, useLookupIp } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, MapPin, Server, Shield, Flag, Database, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function LookupTool() {
  const [domain, setDomain] = useState("");
  const [ip, setIp] = useState("");
  
  const domainMutation = useLookupDomain();
  const ipMutation = useLookupIp();

  const handleDomainSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;
    domainMutation.mutate({ data: { domain } });
  };

  const handleIpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ip) return;
    ipMutation.mutate({ data: { ip } });
  };

  const dResult = domainMutation.data;
  const iResult = ipMutation.data;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-primary font-mono">&gt; NETWORK_INTEL</h1>
        <p className="text-muted-foreground">Gather OSINT data on domains, IP addresses, and infrastructure.</p>
      </div>

      <Tabs defaultValue="domain" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 bg-card/50 border border-border p-1">
          <TabsTrigger value="domain" className="font-mono">DOMAIN_LOOKUP</TabsTrigger>
          <TabsTrigger value="ip" className="font-mono">IP_LOOKUP</TabsTrigger>
        </TabsList>
        
        <TabsContent value="domain" className="space-y-6 mt-0">
          <Card className="bg-card/40 border-primary/20">
            <CardContent className="pt-6">
              <form onSubmit={handleDomainSubmit} className="flex gap-4">
                <div className="relative flex-1">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="example.com"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    className="pl-12 font-mono h-14 bg-background/50 focus-visible:ring-primary/50 text-lg"
                  />
                </div>
                <Button 
                  type="submit" 
                  disabled={!domain || domainMutation.isPending}
                  className="h-14 font-mono tracking-wide px-8"
                >
                  <Search className="mr-2 h-4 w-4" />
                  {domainMutation.isPending ? "QUERYING..." : "LOOKUP"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {dResult && (
            <div className="grid gap-6 md:grid-cols-2 animate-in slide-in-from-bottom-4 duration-300">
              <Card className="bg-card/40 border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    Domain Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <InfoRow label="Domain" value={dResult.domain} mono />
                  <InfoRow label="Valid Format" value={dResult.isValid ? "Yes" : "No"} />
                  {dResult.registrar && <InfoRow label="Registrar" value={dResult.registrar} />}
                  {dResult.createdDate && <InfoRow label="Created" value={new Date(dResult.createdDate).toLocaleDateString()} />}
                  {dResult.expiresDate && <InfoRow label="Expires" value={new Date(dResult.expiresDate).toLocaleDateString()} />}
                </CardContent>
              </Card>

              <div className="space-y-6">
                <Card className="bg-card/40 border-border">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Server className="h-5 w-5 text-primary" />
                      Infrastructure
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="text-sm text-muted-foreground mb-2">Resolved IPs</div>
                      <div className="flex flex-wrap gap-2">
                        {dResult.ipAddresses.map(ip => (
                          <Badge key={ip} variant="secondary" className="font-mono bg-secondary/50 hover:bg-secondary/50">
                            {ip}
                          </Badge>
                        ))}
                        {dResult.ipAddresses.length === 0 && <span className="text-sm text-muted-foreground italic">None found</span>}
                      </div>
                    </div>
                    {dResult.nameservers && dResult.nameservers.length > 0 && (
                      <div>
                        <div className="text-sm text-muted-foreground mb-2">Nameservers</div>
                        <ul className="space-y-1">
                          {dResult.nameservers.map(ns => (
                            <li key={ns} className="font-mono text-sm text-muted-foreground bg-background/50 p-1.5 px-3 rounded border border-border">
                              {ns}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {dResult.securityFlags && dResult.securityFlags.length > 0 && (
                  <Card className="bg-card/40 border-warning/30">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center gap-2 text-warning">
                        <Shield className="h-5 w-5" />
                        Security Flags
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        {dResult.securityFlags.map(flag => (
                          <li key={flag} className="flex gap-2 text-sm">
                            <Flag className="h-4 w-4 text-warning mt-0.5 shrink-0" />
                            <span>{flag}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="ip" className="space-y-6 mt-0">
          <Card className="bg-card/40 border-primary/20">
            <CardContent className="pt-6">
              <form onSubmit={handleIpSubmit} className="flex gap-4">
                <div className="relative flex-1">
                  <Database className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="8.8.8.8"
                    value={ip}
                    onChange={(e) => setIp(e.target.value)}
                    className="pl-12 font-mono h-14 bg-background/50 focus-visible:ring-primary/50 text-lg"
                  />
                </div>
                <Button 
                  type="submit" 
                  disabled={!ip || ipMutation.isPending}
                  className="h-14 font-mono tracking-wide px-8"
                >
                  <Search className="mr-2 h-4 w-4" />
                  {ipMutation.isPending ? "QUERYING..." : "LOOKUP"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {iResult && (
            <div className="grid gap-6 md:grid-cols-2 animate-in slide-in-from-bottom-4 duration-300">
              <Card className="bg-card/40 border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    Geolocation & Network
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <InfoRow label="IP Address" value={iResult.ip} mono />
                  <InfoRow label="Valid Format" value={iResult.isValid ? "Yes" : "No"} />
                  {iResult.country && <InfoRow label="Country" value={iResult.country} />}
                  {iResult.city && <InfoRow label="City" value={iResult.city} />}
                  {iResult.isp && <InfoRow label="ISP/ASN" value={iResult.isp} />}
                  {iResult.latitude && iResult.longitude && (
                    <InfoRow label="Coordinates" value={`${iResult.latitude}, ${iResult.longitude}`} mono />
                  )}
                </CardContent>
              </Card>

              <Card className="bg-card/40 border-border h-max">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Threat Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {iResult.riskScore !== undefined && iResult.riskScore !== null && (
                    <div className="mb-6 p-4 rounded bg-background/50 border border-border flex justify-between items-center">
                      <span className="text-sm text-muted-foreground font-mono">RISK_SCORE</span>
                      <span className={`text-xl font-bold font-mono ${
                        iResult.riskScore > 70 ? 'text-destructive' : 
                        iResult.riskScore > 30 ? 'text-warning' : 'text-success'
                      }`}>
                        {iResult.riskScore}/100
                      </span>
                    </div>
                  )}

                  <div className="space-y-3">
                    <BooleanFlag label="Known VPN Node" value={!!iResult.isVpn} />
                    <BooleanFlag label="Tor Exit Node" value={!!iResult.isTor} />
                    <BooleanFlag label="Proxy Server" value={!!iResult.isProxy} />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InfoRow({ label, value, mono = false }: { label: string; value: string | number; mono?: boolean }) {
  return (
    <div className="flex justify-between items-start py-2 border-b border-border/50 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`text-sm text-right ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  );
}

function BooleanFlag({ label, value }: { label: string; value: boolean }) {
  return (
    <div className="flex justify-between items-center p-3 rounded-md bg-background/30 border border-border">
      <span className="text-sm">{label}</span>
      <Badge variant={value ? "destructive" : "outline"} className={value ? "" : "text-muted-foreground"}>
        {value ? "TRUE" : "FALSE"}
      </Badge>
    </div>
  );
}

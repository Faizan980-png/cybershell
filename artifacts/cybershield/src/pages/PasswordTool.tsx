import { useState, useEffect, useRef } from "react";
import { useAnalyzePassword } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, ShieldAlert, ShieldCheck, Shield, Clock, CheckCircle2, XCircle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function PasswordTool() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const analyzeMutation = useAnalyzePassword();
  
  const debouncedAnalysis = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!password) return;
    
    if (debouncedAnalysis.current) {
      clearTimeout(debouncedAnalysis.current);
    }
    
    debouncedAnalysis.current = setTimeout(() => {
      analyzeMutation.mutate({ data: { password } });
    }, 300);
    
    return () => {
      if (debouncedAnalysis.current) clearTimeout(debouncedAnalysis.current);
    };
  }, [password]);

  const result = analyzeMutation.data;
  
  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-success";
    if (score >= 60) return "bg-primary";
    if (score >= 40) return "bg-warning";
    return "bg-destructive";
  };

  const getScoreTextColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-primary";
    if (score >= 40) return "text-warning";
    return "text-destructive";
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-primary font-mono">&gt; PASSWORD_ANALYZER</h1>
        <p className="text-muted-foreground">Evaluate password entropy, crack time, and common vulnerabilities.</p>
      </div>

      <Card className="bg-card/40 border-primary/20">
        <CardContent className="pt-6">
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Enter password to analyze..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-12 text-lg font-mono h-14 bg-background/50 focus-visible:ring-primary/50"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1 h-12 w-12 text-muted-foreground hover:text-primary"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </Button>
          </div>
        </CardContent>
      </Card>

      {password && result && (
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <Card className="bg-card/40 border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>Strength Analysis</span>
                  <span className={`font-mono ${getScoreTextColor(result.score)}`}>
                    [{result.label.toUpperCase()}]
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Score</span>
                    <span className="font-mono">{result.score}/100</span>
                  </div>
                  <Progress 
                    value={result.score} 
                    className="h-2 bg-muted/50" 
                    indicatorClassName={getScoreColor(result.score)} 
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-md border border-border bg-background/30">
                    <div className="text-sm text-muted-foreground mb-1">Entropy</div>
                    <div className="text-xl font-mono text-primary">{result.entropy.toFixed(1)} bits</div>
                  </div>
                  <div className="p-4 rounded-md border border-border bg-background/30">
                    <div className="text-sm text-muted-foreground mb-1">Length</div>
                    <div className="text-xl font-mono text-primary">{result.length} chars</div>
                  </div>
                </div>

                <div className="p-4 rounded-md border border-primary/20 bg-primary/5 flex items-center gap-4">
                  <Clock className="h-8 w-8 text-primary opacity-80" />
                  <div>
                    <div className="text-sm text-primary/80 font-medium">Estimated Crack Time</div>
                    <div className="text-xl font-mono text-primary">{result.crackTime}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {result.suggestions.length > 0 && (
              <Card className="bg-card/40 border-warning/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-warning flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5" />
                    Vulnerabilities & Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {result.suggestions.map((sugg, i) => (
                      <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                        <span className="text-warning mt-0.5">•</span>
                        <span>{sugg}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card className="bg-card/40 border-border h-full">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Characteristics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <CheckItem label="Lowercase Letters" passed={result.checks.hasLowercase} />
                  <CheckItem label="Uppercase Letters" passed={result.checks.hasUppercase} />
                  <CheckItem label="Numbers" passed={result.checks.hasNumbers} />
                  <CheckItem label="Special Symbols" passed={result.checks.hasSymbols} />
                  <div className="h-px bg-border my-2" />
                  <CheckItem label="Not a Common Password" passed={!result.checks.isCommon} />
                  <CheckItem label="No Repetitive Patterns" passed={!result.checks.hasRepetition} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {!password && (
        <div className="flex flex-col items-center justify-center p-12 text-muted-foreground border border-dashed border-border rounded-lg bg-card/20">
          <Shield className="h-12 w-12 mb-4 opacity-20" />
          <p className="font-mono text-sm">AWAITING_INPUT</p>
        </div>
      )}
    </div>
  );
}

function CheckItem({ label, passed }: { label: string; passed: boolean }) {
  return (
    <div className="flex items-center gap-3">
      {passed ? (
        <CheckCircle2 className="h-5 w-5 text-success" />
      ) : (
        <XCircle className="h-5 w-5 text-muted-foreground/50" />
      )}
      <span className={`text-sm ${passed ? "text-foreground" : "text-muted-foreground"}`}>
        {label}
      </span>
    </div>
  );
}

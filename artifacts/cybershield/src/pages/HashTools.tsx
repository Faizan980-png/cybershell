import { useState } from "react";
import { useGenerateHash, useIdentifyHash } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Hash, Copy, Search, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function HashTools() {
  const [textToHash, setTextToHash] = useState("");
  const [hashToIdentify, setHashToIdentify] = useState("");
  const { toast } = useToast();
  
  const generateMutation = useGenerateHash();
  const identifyMutation = useIdentifyHash();

  const handleGenerate = () => {
    if (!textToHash) return;
    generateMutation.mutate({ data: { text: textToHash } });
  };

  const handleIdentify = () => {
    if (!hashToIdentify) return;
    identifyMutation.mutate({ data: { hash: hashToIdentify } });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: `${label} hash copied successfully.`,
    });
  };

  const genResult = generateMutation.data;
  const idResult = identifyMutation.data;

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2 text-primary font-mono">&gt; CRYPTO_HASH_TOOLS</h1>
        <p className="text-muted-foreground">Generate hashes from text or identify unknown hash signatures.</p>
      </div>

      <Tabs defaultValue="generate" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 bg-card/50 border border-border p-1">
          <TabsTrigger value="generate" className="font-mono">GENERATE</TabsTrigger>
          <TabsTrigger value="identify" className="font-mono">IDENTIFY</TabsTrigger>
        </TabsList>
        
        <TabsContent value="generate" className="space-y-6 mt-0">
          <Card className="bg-card/40 border-primary/20">
            <CardContent className="pt-6 space-y-4">
              <Textarea 
                placeholder="Enter text to hash..."
                value={textToHash}
                onChange={(e) => setTextToHash(e.target.value)}
                className="min-h-[120px] font-mono bg-background/50 focus-visible:ring-primary/50 text-sm"
              />
              <div className="flex justify-end">
                <Button 
                  onClick={handleGenerate}
                  disabled={!textToHash || generateMutation.isPending}
                  className="font-mono tracking-wide px-8"
                >
                  <Hash className="mr-2 h-4 w-4" />
                  {generateMutation.isPending ? "COMPUTING..." : "GENERATE_HASHES"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {genResult && (
            <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
              <HashOutput label="MD5" value={genResult.md5} onCopy={() => copyToClipboard(genResult.md5, "MD5")} />
              <HashOutput label="SHA-1" value={genResult.sha1} onCopy={() => copyToClipboard(genResult.sha1, "SHA-1")} />
              <HashOutput label="SHA-256" value={genResult.sha256} onCopy={() => copyToClipboard(genResult.sha256, "SHA-256")} />
              <HashOutput label="SHA-512" value={genResult.sha512} onCopy={() => copyToClipboard(genResult.sha512, "SHA-512")} />
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="identify" className="space-y-6 mt-0">
          <Card className="bg-card/40 border-primary/20">
            <CardContent className="pt-6 space-y-4">
              <div className="flex gap-4">
                <Input 
                  placeholder="Paste hash signature here..."
                  value={hashToIdentify}
                  onChange={(e) => setHashToIdentify(e.target.value)}
                  className="font-mono h-12 bg-background/50 focus-visible:ring-primary/50 text-sm"
                />
                <Button 
                  onClick={handleIdentify}
                  disabled={!hashToIdentify || identifyMutation.isPending}
                  className="h-12 font-mono tracking-wide px-8"
                >
                  <Search className="mr-2 h-4 w-4" />
                  {identifyMutation.isPending ? "ANALYZING..." : "IDENTIFY"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {idResult && (
            <Card className="bg-card/40 border-border animate-in slide-in-from-bottom-4 duration-300">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg">Analysis Results</CardTitle>
                  <div className="font-mono text-sm px-3 py-1 rounded bg-primary/10 text-primary border border-primary/20">
                    CONFIDENCE: {idResult.confidence.toUpperCase()}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-6 space-y-1">
                  <div className="text-xs text-muted-foreground font-mono">INPUT_HASH:</div>
                  <div className="font-mono text-sm break-all text-primary bg-primary/5 p-3 rounded border border-primary/10">
                    {idResult.hash}
                  </div>
                </div>

                <h3 className="text-sm font-semibold mb-3 font-mono text-muted-foreground">POSSIBLE_ALGORITHMS</h3>
                
                {idResult.possibleTypes.length > 0 ? (
                  <div className="grid gap-3">
                    {idResult.possibleTypes.map((type, i) => (
                      <div key={i} className="flex items-start gap-4 p-4 rounded-md border border-border bg-background/30">
                        <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="font-mono font-bold text-foreground mb-1">{type.name}</div>
                          <p className="text-sm text-muted-foreground">{type.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground bg-background/30 rounded-md border border-dashed border-border">
                    <p>No matching algorithms found for this hash length/format.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function HashOutput({ label, value, onCopy }: { label: string; value: string; onCopy: () => void }) {
  return (
    <Card className="bg-card/30 border-border overflow-hidden">
      <div className="flex items-stretch">
        <div className="w-24 shrink-0 flex items-center justify-center bg-secondary/50 border-r border-border">
          <span className="font-mono text-xs font-bold tracking-widest">{label}</span>
        </div>
        <div className="flex-1 p-3 overflow-x-auto">
          <code className="text-sm text-muted-foreground break-all">{value}</code>
        </div>
        <Button 
          variant="ghost" 
          className="rounded-none h-auto px-4 hover:bg-primary/10 hover:text-primary border-l border-border"
          onClick={onCopy}
        >
          <Copy className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}

import { Link, useLocation } from "wouter";
import { 
  Shield, 
  Key, 
  Link as LinkIcon, 
  Hash, 
  Globe,
  TerminalSquare
} from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: Shield },
    { href: "/password", label: "Password Analyzer", icon: Key },
    { href: "/url-scanner", label: "URL Scanner", icon: LinkIcon },
    { href: "/hash-tools", label: "Hash Tools", icon: Hash },
    { href: "/lookup", label: "Lookup & DNS", icon: Globe },
  ];

  return (
    <div className="min-h-screen flex w-full bg-background flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-border bg-card/50 flex-shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-3 text-primary">
            <TerminalSquare className="w-8 h-8" />
            <span className="font-mono text-xl font-bold tracking-tight">CyberShield</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2 font-mono">v1.0.0-beta // SEC_OPS</p>
        </div>
        
        <nav className="px-4 py-2 flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors text-sm font-medium ${
                  isActive 
                    ? "bg-primary/10 text-primary border border-primary/20" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

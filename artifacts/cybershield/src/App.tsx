import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/Layout";

// Page placeholders
import Dashboard from "@/pages/Dashboard";
import PasswordTool from "@/pages/PasswordTool";
import UrlScanner from "@/pages/UrlScanner";
import HashTools from "@/pages/HashTools";
import LookupTool from "@/pages/LookupTool";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/password" component={PasswordTool} />
        <Route path="/url-scanner" component={UrlScanner} />
        <Route path="/hash-tools" component={HashTools} />
        <Route path="/lookup" component={LookupTool} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

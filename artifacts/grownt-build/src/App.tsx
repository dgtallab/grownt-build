import { Switch, Route, Router as WouterRouter } from "wouter";
import type { ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import { KeycloakProvider, useKeycloak } from "@/hooks/use-keycloak";
import { Spinner } from "@/components/ui/spinner";
import AppShell from "@/components/layout/app-shell";

const queryClient = new QueryClient();

interface ProtectedRouteProps {
  path: string;
  component: ComponentType;
}

function ProtectedRoute({ component: Component, path }: ProtectedRouteProps) {
  const { authenticated, login } = useKeycloak();

  if (!authenticated) {
    login();
    return null;
  }

  return <Route path={path} component={Component} />;
}

function Router() {
  const { initialized } = useKeycloak();

  if (!initialized) {
    return (
      <div className="min-h-[100dvh] w-full flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="h-8 w-8 text-primary" data-testid="loading-spinner" />
          <p className="text-sm text-muted-foreground font-medium">Initializing session...</p>
        </div>
      </div>
    );
  }

  return (
    <AppShell>
      <Switch>
        <ProtectedRoute path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <KeycloakProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </KeycloakProvider>
  );
}

export default App;

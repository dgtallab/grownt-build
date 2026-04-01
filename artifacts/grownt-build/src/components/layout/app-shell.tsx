import { ReactNode } from "react";
import { useKeycloak } from "@/hooks/use-keycloak";
import { Button } from "@/components/ui/button";
import { HardHat, LogOut, Construction, Calendar, Users, Settings } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const { userName, userEmail, logout, authenticated } = useKeycloak();
  const [location] = useLocation();

  if (!authenticated) {
    return <>{children}</>;
  }

  const navItems = [
    { href: "/", label: "Dashboard", icon: Construction },
    { href: "/projects", label: "Projects", icon: HardHat },
    { href: "/schedule", label: "Schedule", icon: Calendar },
    { href: "/team", label: "Team", icon: Users },
  ];

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 group" data-testid="link-home">
              <div className="bg-primary p-1.5 rounded-md flex items-center justify-center group-hover:bg-primary/90 transition-colors">
                <HardHat className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl tracking-tight hidden sm:inline-block">Grownt</span>
            </Link>

            <nav className="hidden md:flex gap-1 ml-6">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    location === item.href
                      ? "bg-secondary text-secondary-foreground"
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-secondary-foreground"
                  )}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-medium leading-none" data-testid="text-username">{userName}</span>
              <span className="text-xs text-muted-foreground" data-testid="text-useremail">{userEmail}</span>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => logout()}
              data-testid="button-logout"
              title="Log out"
            >
              <LogOut className="h-4 w-4" />
              <span className="sr-only">Log out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}

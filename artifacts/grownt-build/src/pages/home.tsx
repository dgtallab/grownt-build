import { useState, useEffect } from "react";
import { useKeycloak } from "@/hooks/use-keycloak";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, CheckCircle2, Clock, AlertTriangle, ArrowRight, Database } from "lucide-react";

type SupabaseStatus = "checking" | "connected" | "error";

function useSupabaseStatus() {
  const [status, setStatus] = useState<SupabaseStatus>("checking");

  useEffect(() => {
    supabase
      .from("_health_check_dummy")
      .select("*")
      .limit(1)
      .then(({ error }) => {
        if (error && error.code === "PGRST116") {
          setStatus("connected");
        } else if (error && error.message?.includes("fetch")) {
          setStatus("error");
        } else {
          setStatus("connected");
        }
      })
      .catch(() => {
        setStatus("error");
      });
  }, []);

  return status;
}

export default function Home() {
  const { userName } = useKeycloak();
  const supabaseStatus = useSupabaseStatus();

  const activeProjects = [
    {
      id: "PRJ-001",
      name: "Downtown Office Complex",
      status: "In Progress",
      completion: 45,
      dueDate: "Oct 2024",
      alert: false,
    },
    {
      id: "PRJ-002",
      name: "Riverside Apartments",
      status: "Delayed",
      completion: 22,
      dueDate: "Dec 2024",
      alert: true,
    },
    {
      id: "PRJ-003",
      name: "Westside Retail Center",
      status: "Planning",
      completion: 5,
      dueDate: "Mar 2025",
      alert: false,
    },
  ];

  return (
    <div className="container max-w-7xl mx-auto p-4 md:p-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-welcome">Welcome back, {userName}</h1>
          <p className="text-muted-foreground mt-1">Here is the overview of your active building projects.</p>
        </div>
        <Button data-testid="button-new-project">
          <Plus className="mr-2 h-4 w-4" /> New Project
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Active Projects</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="metric-active-projects">12</div>
            <p className="text-xs text-muted-foreground mt-1">+2 from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Pending Inspections</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="metric-inspections">4</div>
            <p className="text-xs text-muted-foreground mt-1">2 scheduled for this week</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive" data-testid="metric-alerts">1</div>
            <p className="text-xs text-muted-foreground mt-1">Materials delayed for PRJ-002</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-dashed">
        <CardContent className="flex items-center gap-3 py-3">
          <Database className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Supabase</span>
          {supabaseStatus === "checking" && (
            <Badge variant="secondary" data-testid="status-supabase">Checking...</Badge>
          )}
          {supabaseStatus === "connected" && (
            <Badge variant="default" className="bg-green-600 hover:bg-green-600" data-testid="status-supabase">Connected</Badge>
          )}
          {supabaseStatus === "error" && (
            <Badge variant="destructive" data-testid="status-supabase">Connection Error</Badge>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Featured Projects</h2>
          <Button variant="ghost" size="sm" className="text-muted-foreground">
            View all <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeProjects.map((project) => (
            <Card key={project.id} className="flex flex-col hover:border-primary/50 transition-colors cursor-pointer" data-testid={`card-project-${project.id}`}>
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className="text-xs text-muted-foreground bg-muted/50 font-mono">
                    {project.id}
                  </Badge>
                  {project.alert && (
                    <Badge variant="destructive" className="h-5 px-1.5 flex items-center gap-1 text-[10px]">
                      <AlertTriangle className="h-3 w-3" /> Action Needed
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg leading-tight">{project.name}</CardTitle>
                <CardDescription className="flex items-center gap-1.5 pt-1">
                  <span className="w-2 h-2 rounded-full bg-primary inline-block"></span>
                  {project.status} • Due {project.dueDate}
                </CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-muted-foreground">Progress</span>
                    <span className="font-medium">{project.completion}%</span>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-500 ease-in-out" 
                      style={{ width: `${project.completion}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

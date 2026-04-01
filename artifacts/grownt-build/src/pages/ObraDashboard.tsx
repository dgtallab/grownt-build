import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function ObraDashboard() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md rounded-3xl shadow-sm" data-testid="card-obra-dashboard">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-[#1a2437]">
            <BarChart3 className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-xl font-bold text-[#1a2437]">
            Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-sm text-muted-foreground">
            Dashboard da obra <span className="font-mono font-medium">{id}</span>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

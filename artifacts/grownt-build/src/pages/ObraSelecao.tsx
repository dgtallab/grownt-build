import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HardHat } from "lucide-react";

export default function ObraSelecao() {
  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md rounded-3xl shadow-sm" data-testid="card-obra-selecao">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-[#1a2437]">
            <HardHat className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-xl font-bold text-[#1a2437]">
            Selecao de Obra
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-sm text-muted-foreground">
            Selecione uma obra para continuar.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

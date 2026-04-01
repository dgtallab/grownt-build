import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldX, ArrowLeft } from "lucide-react";

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-[100dvh] w-full flex items-center justify-center p-4"
      style={{ backgroundColor: "#dfdecb" }}
      data-testid="unauthorized-page"
    >
      <Card className="w-full max-w-md rounded-3xl shadow-sm">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-[#ef4444]">
            <ShieldX className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-xl font-bold text-[#1a2437]">
            Acesso Negado
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            Voce nao possui permissao para acessar esta pagina.
          </p>
          <Button
            onClick={() => navigate("/obras")}
            className="rounded-full w-full bg-[#1a2437] hover:bg-[#0f1620] text-white"
            data-testid="button-back"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Obras
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

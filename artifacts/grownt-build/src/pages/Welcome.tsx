import { useAuth } from "@/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, ShieldAlert } from "lucide-react";

export default function Welcome() {
  const { userName, userEmail, logout } = useAuth();

  return (
    <div
      className="min-h-[100dvh] w-full flex items-center justify-center p-4"
      style={{ backgroundColor: "#dfdecb" }}
      data-testid="welcome-page"
    >
      <Card className="w-full max-w-md rounded-3xl shadow-sm">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-[#1a2437]">
            <ShieldAlert className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-xl font-bold text-[#1a2437]">
            Acesso Restrito
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-[#1a2437]" data-testid="text-username">
              {userName}
            </p>
            <p className="text-xs text-muted-foreground" data-testid="text-useremail">
              {userEmail}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            Sua conta ainda nao possui permissoes para acessar o sistema.
            Entre em contato com o administrador para solicitar acesso.
          </p>
          <Button
            onClick={() => logout()}
            className="rounded-full w-full bg-[#f15f38] hover:bg-[#d94e2a] text-white"
            data-testid="button-logout"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

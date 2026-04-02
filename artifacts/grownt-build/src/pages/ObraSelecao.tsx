import { useNavigate } from "react-router-dom";
import { useObras } from "@/hooks/useObras";
import { useAuth } from "@/providers/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LogOut, TrendingUp, TrendingDown, Minus, Loader2 } from "lucide-react";
import { StatusObra, TipoObra } from "@/lib/types";
import type { ResumoObra } from "@/lib/types";

function statusLabel(status: StatusObra): string {
  const map: Record<StatusObra, string> = {
    [StatusObra.PLANEJAMENTO]: "Planejamento",
    [StatusObra.EM_ANDAMENTO]: "Em Andamento",
    [StatusObra.PARALISADA]: "Paralisada",
    [StatusObra.CONCLUIDA]: "Concluida",
  };
  return map[status] ?? status;
}

function statusColor(status: StatusObra): string {
  const map: Record<StatusObra, string> = {
    [StatusObra.PLANEJAMENTO]: "bg-blue-100 text-blue-700",
    [StatusObra.EM_ANDAMENTO]: "bg-emerald-100 text-emerald-700",
    [StatusObra.PARALISADA]: "bg-amber-100 text-amber-700",
    [StatusObra.CONCLUIDA]: "bg-gray-100 text-gray-600",
  };
  return map[status] ?? "bg-gray-100 text-gray-600";
}

function tipoLabel(tipo: TipoObra): string {
  return tipo === TipoObra.VERTICAL ? "Vertical" : "Horizontal";
}

function desvioInfo(desvio: number | null | undefined) {
  const val = desvio ?? 0;
  if (val > 5) {
    return { label: `+${val.toFixed(1)}%`, color: "bg-red-100 text-red-700", icon: TrendingUp };
  }
  if (val < -5) {
    return { label: `${val.toFixed(1)}%`, color: "bg-emerald-100 text-emerald-700", icon: TrendingDown };
  }
  return { label: `${val.toFixed(1)}%`, color: "bg-gray-100 text-gray-600", icon: Minus };
}

function ObraCard({ obra }: { obra: ResumoObra }) {
  const navigate = useNavigate();
  const desvio = desvioInfo(obra.desvio);
  const DesvioIcon = desvio.icon;

  return (
    <Card
      className="rounded-3xl shadow-sm cursor-pointer transition-all hover:shadow-md hover:scale-[1.01] active:scale-[0.99]"
      onClick={() => navigate(`/obras/${obra.id}/dashboard`)}
      data-testid={`card-obra-${obra.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base font-bold text-[#1a2437] leading-tight">
            {obra.nome}
          </CardTitle>
          <Badge
            variant="outline"
            className={`text-[10px] font-semibold shrink-0 ${statusColor(obra.status)}`}
          >
            {statusLabel(obra.status)}
          </Badge>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant="secondary" className="text-[10px] font-medium rounded-full px-2 py-0.5">
            {tipoLabel(obra.tipo)}
          </Badge>
          {obra.cidade && obra.uf && (
            <span className="text-xs text-muted-foreground">
              {obra.cidade}/{obra.uf}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">Fisico</span>
            <span className="font-semibold text-[#1a2437]" style={{ fontFamily: "var(--app-font-display)" }}>
              {(obra.percentual_fisico ?? 0).toFixed(1)}%
            </span>
          </div>
          <div className="h-2 w-full bg-[#dfdecb] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(obra.percentual_fisico ?? 0, 100)}%`,
                backgroundColor: "#1a2437",
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">Financeiro</span>
            <span className="font-semibold text-[#f15f38]" style={{ fontFamily: "var(--app-font-display)" }}>
              {(obra.percentual_financeiro ?? 0).toFixed(1)}%
            </span>
          </div>
          <div className="h-2 w-full bg-[#dfdecb] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(obra.percentual_financeiro ?? 0, 100)}%`,
                backgroundColor: "#f15f38",
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-1">
          <Badge variant="outline" className={`text-[10px] font-semibold gap-1 ${desvio.color}`}>
            <DesvioIcon className="h-3 w-3" />
            Desvio {desvio.label}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ObraSelecao() {
  const { data: obras, isLoading, error } = useObras();
  const { userName, logout } = useAuth();

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 max-w-4xl mx-auto">
          <div className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}assets/logo-grownt.png`} alt="Grownt" className="h-7 hidden sm:block" />
            <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="Grownt" className="h-8 sm:hidden" />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {userName}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => logout()}
              className="h-8 w-8"
              data-testid="button-logout"
              title="Sair"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container max-w-4xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1
            className="text-2xl font-bold text-[#1a2437]"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            Minhas Obras
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Selecione uma obra para acessar o painel de controle.
          </p>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-20" data-testid="loading-obras">
            <Loader2 className="h-8 w-8 animate-spin text-[#f15f38]" />
          </div>
        )}

        {error && (
          <Card className="rounded-3xl shadow-sm" data-testid="error-obras">
            <CardContent className="py-8 text-center">
              <p className="text-sm text-destructive font-medium">
                Erro ao carregar obras. Verifique sua conexao.
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {(error as Error).message}
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && obras && obras.length === 0 && (
          <Card className="rounded-3xl shadow-sm" data-testid="empty-obras">
            <CardContent className="py-12 text-center">
              <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-[#dfdecb]">
                <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="Grownt" className="h-7 w-7" />
              </div>
              <p className="text-sm font-medium text-[#1a2437]">
                Nenhuma obra encontrada
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Voce ainda nao e membro de nenhuma obra.
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && !error && obras && obras.length > 0 && (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            data-testid="grid-obras"
          >
            {obras.map((obra) => (
              <ObraCard key={obra.id} obra={obra} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, HardHat, LogOut, Loader2, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/AuthProvider";
import { useObra, ObraProvider } from "@/providers/ObraContext";
import { useEtapas } from "@/hooks/useEtapas";
import { StatusEtapa } from "@/lib/types";
import type { Etapa } from "@/lib/types";
import type { Task } from "frappe-gantt";
import GanttChart from "@/components/GanttChart";
import type { ViewMode } from "@/components/GanttChart";
import { differenceInDays, parseISO, format } from "date-fns";

function getCustomClass(etapa: Etapa): string {
  if (etapa.status === StatusEtapa.CONCLUIDA) return "gantt-concluida";
  if (etapa.status === StatusEtapa.NAO_INICIADA) return "gantt-nao-iniciada";

  if (etapa.data_fim_prevista) {
    const hoje = new Date();
    const fim = parseISO(etapa.data_fim_prevista);
    const atraso = differenceInDays(hoje, fim);
    if (atraso > 15) return "gantt-atrasada";
    if (atraso > 0) return "gantt-atencao";
  }

  return "gantt-em-andamento";
}

function etapasToTasks(etapas: Etapa[]): Task[] {
  const hoje = format(new Date(), "yyyy-MM-dd");
  const trintaDias = format(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    "yyyy-MM-dd"
  );

  return etapas
    .filter((e) => !e.etapa_pai_id)
    .sort((a, b) => a.ordem - b.ordem)
    .map((e) => ({
      id: e.id,
      name: e.codigo_eap ? `${e.codigo_eap} - ${e.nome}` : e.nome,
      start: e.data_inicio_prevista ?? hoje,
      end: e.data_fim_prevista ?? trintaDias,
      progress: 0,
      custom_class: getCustomClass(e),
    }));
}

function GanttContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { setObraId } = useObra();
  const [viewMode, setViewMode] = useState<ViewMode>("Week");

  useEffect(() => {
    if (id) setObraId(id);
  }, [id, setObraId]);

  const { etapas, isLoading } = useEtapas(id);

  const tasks = etapasToTasks(etapas);

  const viewModes: { label: string; value: ViewMode }[] = [
    { label: "Dia", value: "Day" },
    { label: "Semana", value: "Week" },
    { label: "Mes", value: "Month" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-[#f15f38]" />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => navigate(`/obras/${id}/dashboard`)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#1a2437]">
                <HardHat className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-lg text-[#1a2437] tracking-tight hidden sm:inline">
                Grownt Build
              </span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => logout()}
            className="h-8 w-8"
            title="Sair"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-4 py-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#1a2437]" />
            <h1
              className="text-xl md:text-2xl font-bold text-[#1a2437]"
              style={{ fontFamily: "var(--app-font-display)" }}
            >
              Cronograma Gantt
            </h1>
          </div>

          <div className="flex items-center gap-1 bg-muted rounded-full p-1">
            {viewModes.map((vm) => (
              <button
                key={vm.value}
                onClick={() => setViewMode(vm.value)}
                className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors ${
                  viewMode === vm.value
                    ? "bg-[#1a2437] text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {vm.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-gray-400" />
            <span className="text-muted-foreground">Nao iniciada</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#1a2437]" />
            <span className="text-muted-foreground">Em andamento</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-amber-400" />
            <span className="text-muted-foreground">Atencao (&lt; 15 dias)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-red-500" />
            <span className="text-muted-foreground">Atrasada (&gt; 15 dias)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-emerald-500" />
            <span className="text-muted-foreground">Concluida</span>
          </div>
        </div>

        {tasks.length === 0 ? (
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="p-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Nenhuma etapa com datas encontrada.
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Defina datas de inicio e fim nas etapas para visualizar o cronograma.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="rounded-3xl shadow-sm overflow-hidden">
            <CardContent className="p-0">
              <GanttChart tasks={tasks} viewMode={viewMode} />
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

export default function GanttPage() {
  return (
    <ObraProvider>
      <GanttContent />
    </ObraProvider>
  );
}

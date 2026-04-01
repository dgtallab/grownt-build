import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  HardHat,
  LogOut,
  Loader2,
  ChevronDown,
  ChevronRight,
  Clock,
  Camera,
  FileText,
  DollarSign,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { useObra, ObraProvider } from "@/providers/ObraContext";
import {
  useDashboardResumo,
  useDashboardEtapas,
  useDashboardTimeline,
  useDashboardSolicitacoesPendentes,
} from "@/hooks/useDashboard";
import { useCurvaS } from "@/hooks/useCurvaS";
import { StatusObra, StatusEtapa, RoleObra } from "@/lib/types";
import type { DetalheEtapa, AvancoTimeline } from "@/lib/types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

function formatBRL(value: number | null | undefined): string {
  if (value == null) return "R$ 0,00";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function statusObraLabel(status: StatusObra): string {
  const map: Record<StatusObra, string> = {
    [StatusObra.PLANEJAMENTO]: "Planejamento",
    [StatusObra.EM_ANDAMENTO]: "Em Andamento",
    [StatusObra.PARALISADA]: "Paralisada",
    [StatusObra.CONCLUIDA]: "Concluida",
  };
  return map[status] ?? status;
}

function statusObraColor(status: StatusObra): string {
  const map: Record<StatusObra, string> = {
    [StatusObra.PLANEJAMENTO]: "bg-blue-100 text-blue-700",
    [StatusObra.EM_ANDAMENTO]: "bg-emerald-100 text-emerald-700",
    [StatusObra.PARALISADA]: "bg-amber-100 text-amber-700",
    [StatusObra.CONCLUIDA]: "bg-gray-100 text-gray-600",
  };
  return map[status] ?? "bg-gray-100 text-gray-600";
}

function statusEtapaLabel(status: StatusEtapa): string {
  const map: Record<StatusEtapa, string> = {
    [StatusEtapa.NAO_INICIADA]: "Nao Iniciada",
    [StatusEtapa.EM_ANDAMENTO]: "Em Andamento",
    [StatusEtapa.CONCLUIDA]: "Concluida",
    [StatusEtapa.ATRASADA]: "Atrasada",
  };
  return map[status] ?? status;
}

function statusEtapaColor(status: StatusEtapa): string {
  const map: Record<StatusEtapa, string> = {
    [StatusEtapa.NAO_INICIADA]: "bg-gray-100 text-gray-600",
    [StatusEtapa.EM_ANDAMENTO]: "bg-blue-100 text-blue-700",
    [StatusEtapa.CONCLUIDA]: "bg-emerald-100 text-emerald-700",
    [StatusEtapa.ATRASADA]: "bg-red-100 text-red-700",
  };
  return map[status] ?? "bg-gray-100 text-gray-600";
}

function desvioColor(desvio: number): string {
  if (desvio <= 5) return "text-emerald-600";
  if (desvio <= 15) return "text-amber-500";
  return "text-red-600";
}

function desvioColorBg(desvio: number): string {
  if (desvio <= 5) return "bg-emerald-100 text-emerald-700";
  if (desvio <= 15) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

function ProgressRing({
  value,
  color,
  size = 120,
  stroke = 10,
}: {
  value: number;
  color: string;
  size?: number;
  stroke?: number;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(value, 0), 100);
  const offset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#dfdecb"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-all duration-700 ease-out"
      />
    </svg>
  );
}

function KpiCard({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="rounded-3xl shadow-sm">
      <CardContent className="p-4 md:p-6 flex flex-col items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
        {children}
      </CardContent>
    </Card>
  );
}

function EtapaRow({ etapa, level = 0 }: { etapa: DetalheEtapa; level?: number }) {
  const [expanded, setExpanded] = useState(false);
  const hasSubs = etapa.sub_etapas && etapa.sub_etapas.length > 0;
  const absDesvio = Math.abs(etapa.desvio_percentual);

  return (
    <>
      <tr
        className="border-b border-border hover:bg-muted/30 cursor-pointer transition-colors"
        onClick={() => hasSubs && setExpanded(!expanded)}
      >
        <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground whitespace-nowrap">
          <span style={{ paddingLeft: `${level * 16}px` }} className="flex items-center gap-1">
            {hasSubs && (
              expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />
            )}
            {etapa.codigo_eap ?? etapa.ordem}
          </span>
        </td>
        <td className="px-3 py-2.5 text-sm font-medium">{etapa.nome}</td>
        <td className="px-3 py-2.5 text-xs text-right font-mono">{formatBRL(etapa.custo_planejado)}</td>
        <td className="px-3 py-2.5 text-xs text-right font-mono">{formatBRL(etapa.custo_realizado)}</td>
        <td className="px-3 py-2.5 text-xs text-right">{etapa.percentual_fisico.toFixed(1)}%</td>
        <td className={`px-3 py-2.5 text-xs text-right font-semibold ${desvioColor(absDesvio)}`}>
          {formatBRL(etapa.desvio_valor)}
        </td>
        <td className="px-3 py-2.5">
          <Badge variant="outline" className={`text-[10px] ${statusEtapaColor(etapa.status)}`}>
            {statusEtapaLabel(etapa.status)}
          </Badge>
        </td>
      </tr>
      {expanded &&
        etapa.sub_etapas.map((sub) => (
          <EtapaRow key={sub.id} etapa={sub} level={level + 1} />
        ))}
    </>
  );
}

function EtapaMobileCard({ etapa }: { etapa: DetalheEtapa }) {
  const [expanded, setExpanded] = useState(false);
  const absDesvio = Math.abs(etapa.desvio_percentual);
  const hasSubs = etapa.sub_etapas && etapa.sub_etapas.length > 0;

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent
        className="p-3 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              {hasSubs && (
                expanded ? <ChevronDown className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 shrink-0" />
              )}
              <span className="text-[10px] font-mono text-muted-foreground">
                {etapa.codigo_eap ?? etapa.ordem}
              </span>
            </div>
            <p className="text-sm font-medium mt-0.5 truncate">{etapa.nome}</p>
          </div>
          <Badge variant="outline" className={`text-[10px] shrink-0 ${statusEtapaColor(etapa.status)}`}>
            {statusEtapaLabel(etapa.status)}
          </Badge>
        </div>

        {expanded && (
          <div className="mt-3 pt-3 border-t space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Planejado</span>
              <span className="font-mono">{formatBRL(etapa.custo_planejado)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Realizado</span>
              <span className="font-mono">{formatBRL(etapa.custo_realizado)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fisico</span>
              <span>{etapa.percentual_fisico.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Desvio</span>
              <span className={`font-semibold ${desvioColor(absDesvio)}`}>
                {formatBRL(etapa.desvio_valor)}
              </span>
            </div>
            {hasSubs && (
              <div className="pt-2 space-y-2">
                {etapa.sub_etapas.map((sub) => (
                  <EtapaMobileCard key={sub.id} etapa={sub} />
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TimelineCard({ avanco }: { avanco: AvancoTimeline }) {
  const dateStr = (() => {
    try {
      return format(new Date(avanco.data_registro), "dd MMM yyyy", { locale: ptBR });
    } catch {
      return avanco.data_registro;
    }
  })();

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="p-3 flex gap-3">
        {avanco.foto_url ? (
          <img
            src={avanco.foto_url}
            alt="Foto do avanco"
            className="w-14 h-14 rounded-xl object-cover shrink-0 bg-muted"
          />
        ) : (
          <div className="w-14 h-14 rounded-xl bg-[#dfdecb] flex items-center justify-center shrink-0">
            <Camera className="h-5 w-5 text-[#1a2437]/40" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{avanco.etapa_nome}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className="text-lg font-bold text-[#1a2437]"
              style={{ fontFamily: "var(--app-font-display)" }}
            >
              {avanco.percentual.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-0.5">
              <Clock className="h-3 w-3" />
              {dateStr}
            </span>
            <span>{avanco.registrado_por_nome}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { setObraId, roleObra } = useObra();

  useEffect(() => {
    if (id) setObraId(id);
  }, [id, setObraId]);

  const { data: resumo, isLoading: loadingResumo } = useDashboardResumo(id);
  const { data: etapas, isLoading: loadingEtapas } = useDashboardEtapas(id);
  const { data: timeline } = useDashboardTimeline(id);
  const { data: solicitacoesPendentes } = useDashboardSolicitacoesPendentes(id);
  const { data: curvaS } = useCurvaS(id);

  const isGestor =
    roleObra === RoleObra.ENGENHEIRO_RESPONSAVEL ||
    roleObra === RoleObra.DIRETOR ||
    roleObra === RoleObra.ADMINISTRATIVO;

  const isLoading = loadingResumo || loadingEtapas;

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-[#f15f38]" />
      </div>
    );
  }

  const percentFisico = resumo?.percentual_fisico ?? 0;
  const percentFinanceiro = resumo?.percentual_financeiro ?? 0;
  const desvioVal = resumo?.desvio ?? 0;
  const absDesvio = Math.abs(desvioVal);
  const saldoRestante = (resumo?.orcamento_previsto ?? 0) - (resumo?.total_gasto ?? 0);

  const sortedEtapas = [...(etapas ?? [])].sort(
    (a, b) => Math.abs(b.desvio_valor) - Math.abs(a.desvio_valor)
  );

  const chartData = (etapas ?? []).map((e) => ({
    name: e.codigo_eap ?? `E${e.ordem}`,
    planejado: e.custo_planejado,
    realizado: e.custo_realizado,
    desvioPercent: e.desvio_percentual,
  }));

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 max-w-6xl mx-auto">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => navigate("/obras")}
              data-testid="button-back"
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
            data-testid="button-logout"
            title="Sair"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <main className="container max-w-6xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1
              className="text-xl md:text-2xl font-bold text-[#1a2437]"
              style={{ fontFamily: "var(--app-font-display)" }}
              data-testid="obra-nome"
            >
              {resumo?.nome ?? "Obra"}
            </h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {resumo?.status && (
                <Badge
                  variant="outline"
                  className={`text-[10px] ${statusObraColor(resumo.status)}`}
                >
                  {statusObraLabel(resumo.status)}
                </Badge>
              )}
              {resumo?.engenheiro_responsavel && (
                <span className="text-xs text-muted-foreground">
                  Eng. {resumo.engenheiro_responsavel}
                </span>
              )}
            </div>
          </div>
          {isGestor && solicitacoesPendentes != null && solicitacoesPendentes > 0 && (
            <Badge className="bg-[#f15f38] text-white rounded-full px-3 py-1 gap-1 self-start">
              <FileText className="h-3 w-3" />
              {solicitacoesPendentes} solicitacao(oes) pendente(s)
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <KpiCard label="Fisico">
            <div className="relative flex items-center justify-center">
              <ProgressRing value={percentFisico} color="#1a2437" size={100} stroke={8} />
              <span
                className="absolute text-2xl md:text-3xl font-bold text-[#1a2437]"
                style={{ fontFamily: "var(--app-font-display)" }}
                data-testid="kpi-fisico"
              >
                {percentFisico.toFixed(1)}%
              </span>
            </div>
          </KpiCard>

          <KpiCard label="Financeiro">
            <div className="relative flex items-center justify-center">
              <ProgressRing value={percentFinanceiro} color="#f15f38" size={100} stroke={8} />
              <span
                className="absolute text-2xl md:text-3xl font-bold text-[#f15f38]"
                style={{ fontFamily: "var(--app-font-display)" }}
                data-testid="kpi-financeiro"
              >
                {percentFinanceiro.toFixed(1)}%
              </span>
            </div>
          </KpiCard>

          <KpiCard label="Desvio">
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                {absDesvio > 5 && <AlertTriangle className={`h-5 w-5 ${desvioColor(absDesvio)}`} />}
                <span
                  className={`text-2xl md:text-3xl font-bold ${desvioColor(absDesvio)}`}
                  style={{ fontFamily: "var(--app-font-display)" }}
                  data-testid="kpi-desvio"
                >
                  {desvioVal >= 0 ? "+" : ""}{desvioVal.toFixed(1)}%
                </span>
              </div>
              <Badge variant="outline" className={`text-[10px] ${desvioColorBg(absDesvio)}`}>
                {absDesvio <= 5 ? "Normal" : absDesvio <= 15 ? "Atencao" : "Critico"}
              </Badge>
            </div>
          </KpiCard>

          <KpiCard label="Saldo Restante">
            <div className="flex flex-col items-center gap-1">
              <DollarSign className="h-5 w-5 text-muted-foreground" />
              <span
                className={`text-lg md:text-2xl font-bold ${saldoRestante < 0 ? "text-red-600" : "text-[#1a2437]"}`}
                style={{ fontFamily: "var(--app-font-display)" }}
                data-testid="kpi-saldo"
              >
                {formatBRL(saldoRestante)}
              </span>
            </div>
          </KpiCard>
        </div>

        {chartData.length > 0 && (
          <Card className="rounded-3xl shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-[#1a2437]">
                Custo Planejado vs Realizado
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} barGap={2} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#dfdecb" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
                    }
                  />
                  <Tooltip
                    formatter={(value: number) => formatBRL(value)}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #dfdecb",
                      fontSize: "12px",
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px" }}
                    formatter={(value: string) =>
                      value === "planejado" ? "Planejado" : "Realizado"
                    }
                  />
                  <Bar dataKey="planejado" name="planejado" fill="#1a2437" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="realizado" name="realizado" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.desvioPercent > 10 ? "#ef4444" : "#f15f38"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {curvaS && curvaS.length > 1 && (
          <Card className="rounded-3xl shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-[#1a2437]">
                Curva S
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={curvaS}>
                  <defs>
                    <linearGradient id="desvioFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f15f38" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#f15f38" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dfdecb" />
                  <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    domain={[0, "auto"]}
                    tickFormatter={(v: number) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #dfdecb",
                      fontSize: "12px",
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === "bandUpper" || name === "bandLower") return [null, null];
                      return [
                        `${value.toFixed(1)}%`,
                        name === "fisicoAcumulado" ? "Fisico" : "Financeiro",
                      ];
                    }}
                    labelFormatter={(label: string) => `Mes: ${label}`}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px" }}
                    payload={[
                      { value: "% Fisico Acumulado", type: "line", color: "#1a2437" },
                      { value: "% Financeiro Acumulado", type: "line", color: "#f15f38" },
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="bandUpper"
                    stroke="none"
                    fill="url(#desvioFill)"
                    fillOpacity={1}
                  />
                  <Area
                    type="monotone"
                    dataKey="bandLower"
                    stroke="none"
                    fill="hsl(var(--background))"
                    fillOpacity={1}
                  />
                  <Line
                    type="monotone"
                    dataKey="fisicoAcumulado"
                    stroke="#1a2437"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#1a2437" }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="financeiroAcumulado"
                    stroke="#f15f38"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: "#f15f38" }}
                    activeDot={{ r: 5 }}
                    strokeDasharray="6 3"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {sortedEtapas.length > 0 && (
          <>
            <Card className="rounded-3xl shadow-sm hidden md:block">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-[#1a2437]">
                  Detalhamento de Etapas
                </CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-2">
                <div className="overflow-x-auto">
                  <table className="w-full text-left" data-testid="tabela-etapas">
                    <thead>
                      <tr className="border-b-2 border-border">
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Codigo
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Nome
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-right">
                          Planejado
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-right">
                          Realizado
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-right">
                          % Fisico
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-right">
                          Desvio R$
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedEtapas.map((etapa) => (
                        <EtapaRow key={etapa.id} etapa={etapa} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="md:hidden space-y-2">
              <h2 className="text-sm font-semibold text-[#1a2437] px-1">
                Detalhamento de Etapas
              </h2>
              {sortedEtapas.map((etapa) => (
                <EtapaMobileCard key={etapa.id} etapa={etapa} />
              ))}
            </div>
          </>
        )}

        {timeline && timeline.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <TrendingUp className="h-4 w-4 text-[#1a2437]" />
              <h2 className="text-sm font-semibold text-[#1a2437]">
                Ultimos Avancos
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {timeline.map((avanco) => (
                <TimelineCard key={avanco.id} avanco={avanco} />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function ObraDashboard() {
  return (
    <ObraProvider>
      <DashboardContent />
    </ObraProvider>
  );
}

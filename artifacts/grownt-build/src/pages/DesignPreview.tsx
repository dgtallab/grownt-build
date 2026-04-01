import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import PageHeader from "@/components/layout/PageHeader";
import KpiCard from "@/components/ui/KpiCard";
import StatusBadge from "@/components/ui/StatusBadge";
import type { StatusType } from "@/components/ui/StatusBadge";
import {
  HardHat,
  DollarSign,
  AlertTriangle,
  Search,
  Plus,
  Download,
  Edit,
  Trash2,
  Calendar,
  CheckCircle,
} from "lucide-react";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium text-grownt-navy border-b border-grownt-silver/30 pb-2">
        {title}
      </h2>
      {children}
    </div>
  );
}

export default function DesignPreview() {
  const [inputValue, setInputValue] = useState("");

  const statuses: StatusType[] = [
    "em_andamento",
    "concluida",
    "atrasada",
    "pendente",
    "nao_iniciada",
    "aprovada",
    "recusada",
    "rascunho",
    "comprada",
  ];

  const tableData = [
    { codigo: "1.0", nome: "Fundacao", planejado: 120000, realizado: 115000, fisico: 95.0, status: "concluida" as StatusType },
    { codigo: "2.0", nome: "Estrutura", planejado: 350000, realizado: 280000, fisico: 72.5, status: "em_andamento" as StatusType },
    { codigo: "3.0", nome: "Alvenaria", planejado: 180000, realizado: 210000, fisico: 45.0, status: "atrasada" as StatusType },
    { codigo: "4.0", nome: "Instalacoes Eletricas", planejado: 95000, realizado: 0, fisico: 0, status: "nao_iniciada" as StatusType },
    { codigo: "5.0", nome: "Acabamento", planejado: 220000, realizado: 50000, fisico: 15.0, status: "pendente" as StatusType },
  ];

  function formatBRL(value: number): string {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  }

  return (
    <div className="min-h-[100dvh] bg-grownt-sand">
      <header className="sticky top-0 z-50 w-full border-b bg-grownt-sand/95 backdrop-blur">
        <div className="container flex h-14 items-center px-4 max-w-7xl mx-auto gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-grownt-navy">
            <HardHat className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg text-grownt-navy tracking-tight">
            Design Preview
          </span>
        </div>
      </header>

      <main className="container max-w-7xl mx-auto px-4 py-8 space-y-10">
        <PageHeader
          title="Design System"
          subtitle="Todos os componentes da identidade visual Grownt"
          breadcrumbs={[
            { label: "Obras", href: "/obras" },
            { label: "Obra Exemplo" },
            { label: "Design Preview" },
          ]}
        />

        <Section title="Tipografia">
          <div className="glass-solid rounded-3xl p-6 space-y-4">
            <h1 className="text-2xl">H1 - DM Sans Black Uppercase</h1>
            <h2 className="text-xl">H2 - DM Sans Medium</h2>
            <h3 className="text-lg">H3 - DM Sans Medium</h3>
            <p className="text-grownt-navy">
              Corpo - DM Sans Regular, cor Navy. Lorem ipsum dolor sit amet, consectetur
              adipiscing elit.
            </p>
            <p className="text-grownt-slate text-sm">
              Texto secundario - DM Sans Regular, cor Slate
            </p>
            <div className="flex items-center gap-4">
              <span className="font-kpi text-4xl font-bold text-grownt-navy">
                R$ 1.250.000
              </span>
              <span className="font-kpi text-4xl font-bold text-grownt-orange">
                78,5%
              </span>
            </div>
            <p className="text-xs text-grownt-slate">
              Valores acima em Bricolage Grotesque (font-kpi)
            </p>
          </div>
        </Section>

        <Section title="Paleta de Cores">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { name: "Orange", color: "#f15f38", textColor: "white" },
              { name: "Navy", color: "#1a2437", textColor: "white" },
              { name: "Sand", color: "#dfdecb", textColor: "#1a2437" },
              { name: "White", color: "#ffffff", textColor: "#1a2437" },
              { name: "Slate", color: "#697480", textColor: "white" },
              { name: "Silver", color: "#b8c9d3", textColor: "#1a2437" },
              { name: "Ice", color: "#99c5c8", textColor: "#1a2437" },
              { name: "Black", color: "#000000", textColor: "white" },
            ].map((c) => (
              <div key={c.name} className="space-y-1">
                <div
                  className="h-16 rounded-xl border border-grownt-silver/30"
                  style={{ backgroundColor: c.color }}
                />
                <p className="text-xs font-medium text-grownt-navy">{c.name}</p>
                <p className="text-[10px] text-grownt-slate font-mono">
                  {c.color}
                </p>
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-4">
            <div className="flex-1 h-12 rounded-xl bg-grownt-gradient flex items-center justify-center">
              <span className="text-white text-sm font-medium">
                Gradiente Principal (CTA)
              </span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-3">
            <div className="h-10 rounded-xl bg-status-success/20 flex items-center justify-center">
              <span className="text-status-success text-xs font-medium">Success</span>
            </div>
            <div className="h-10 rounded-xl bg-status-warning/20 flex items-center justify-center">
              <span className="text-status-warning text-xs font-medium">Warning</span>
            </div>
            <div className="h-10 rounded-xl bg-status-danger/20 flex items-center justify-center">
              <span className="text-status-danger text-xs font-medium">Danger</span>
            </div>
          </div>
        </Section>

        <Section title="Botoes">
          <div className="glass-solid rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap gap-3 items-center">
              <button className="bg-grownt-orange text-white rounded-full px-6 py-3 text-sm font-medium hover:brightness-110 transition">
                Primario
              </button>
              <button className="bg-grownt-gradient text-white rounded-full px-6 py-3 text-sm font-medium hover:brightness-110 transition">
                Gradiente CTA
              </button>
              <button className="border-2 border-grownt-orange text-grownt-orange rounded-full px-6 py-3 text-sm font-medium hover:bg-grownt-orange hover:text-white transition">
                Secundario
              </button>
              <button className="bg-status-danger text-white rounded-full px-6 py-3 text-sm font-medium hover:brightness-110 transition">
                Destructivo
              </button>
              <button className="bg-grownt-silver text-grownt-slate rounded-full px-6 py-3 text-sm font-medium cursor-not-allowed">
                Desabilitado
              </button>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <Button className="rounded-full bg-grownt-orange hover:bg-grownt-orange/90 gap-2">
                <Plus className="h-4 w-4" /> shadcn Primary
              </Button>
              <Button variant="outline" className="rounded-full border-grownt-orange text-grownt-orange hover:bg-grownt-orange hover:text-white">
                <Download className="h-4 w-4" /> shadcn Outline
              </Button>
              <Button variant="ghost" className="rounded-full text-grownt-slate hover:text-grownt-navy">
                <Edit className="h-4 w-4" /> Ghost
              </Button>
              <Button variant="destructive" className="rounded-full gap-2">
                <Trash2 className="h-4 w-4" /> Excluir
              </Button>
            </div>
          </div>
        </Section>

        <Section title="Cards">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass-solid rounded-3xl shadow-sm p-6 hover:shadow-md transition-shadow">
              <h3 className="text-sm font-medium text-grownt-navy mb-2">
                Glass Solid Card
              </h3>
              <p className="text-xs text-grownt-slate">
                Fundo branco 80% com blur. Usado sobre fundo Sand.
              </p>
            </div>
            <div className="glass rounded-3xl shadow-sm p-6 hover:shadow-md transition-shadow">
              <h3 className="text-sm font-medium text-grownt-navy mb-2">
                Glass Card
              </h3>
              <p className="text-xs text-grownt-slate">
                Fundo branco 20% com blur. Usado para destaque.
              </p>
            </div>
            <Card className="rounded-3xl shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-grownt-navy">
                  shadcn Card
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-grownt-slate">
                  Card padrao shadcn com rounded-3xl.
                </p>
              </CardContent>
            </Card>
          </div>
        </Section>

        <Section title="Inputs">
          <div className="glass-solid rounded-3xl p-6 space-y-4 max-w-xl">
            <div>
              <label className="text-xs font-medium text-grownt-navy mb-1 block">
                Input padrao
              </label>
              <input
                type="text"
                placeholder="Placeholder text..."
                className="w-full border border-grownt-silver rounded-xl px-4 py-2.5 text-sm bg-white text-grownt-navy placeholder:text-grownt-slate focus:border-grownt-orange focus:ring-2 focus:ring-grownt-orange/20 outline-none transition"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-grownt-navy mb-1 block">
                Input com icone
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-grownt-slate" />
                <input
                  type="search"
                  placeholder="Buscar fornecedor..."
                  className="w-full border border-grownt-silver rounded-xl pl-10 pr-4 py-2.5 text-sm bg-white text-grownt-navy placeholder:text-grownt-slate focus:border-grownt-orange focus:ring-2 focus:ring-grownt-orange/20 outline-none transition"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-grownt-navy mb-1 block">
                shadcn Input
              </label>
              <Input
                placeholder="shadcn input component"
                className="rounded-xl"
              />
            </div>
          </div>
        </Section>

        <Section title="Badges / Status">
          <div className="glass-solid rounded-3xl p-6">
            <div className="flex flex-wrap gap-3">
              {statuses.map((s) => (
                <StatusBadge key={s} status={s} />
              ))}
            </div>
            <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-grownt-silver/30">
              <Badge className="rounded-full bg-grownt-orange text-white">
                Badge Orange
              </Badge>
              <Badge className="rounded-full bg-grownt-navy text-white">
                Badge Navy
              </Badge>
              <Badge variant="outline" className="rounded-full border-grownt-orange text-grownt-orange">
                Outline Orange
              </Badge>
              <Badge variant="outline" className="rounded-full">
                Outline Default
              </Badge>
            </div>
          </div>
        </Section>

        <Section title="KPI Cards">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard
              label="Fisico"
              value="78,5%"
              ringValue={78.5}
              ringColor="navy"
            />
            <KpiCard
              label="Financeiro"
              value="62,3%"
              ringValue={62.3}
              ringColor="orange"
            />
            <KpiCard
              label="Desvio"
              value="+5,2%"
              icon={<AlertTriangle className="h-5 w-5 text-status-warning" />}
            />
            <KpiCard
              label="Saldo"
              value="R$ 485k"
              icon={<DollarSign className="h-5 w-5 text-grownt-slate" />}
            />
          </div>
        </Section>

        <Section title="Tabela">
          <div className="glass-solid rounded-3xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-grownt-navy/5">
                    <th className="px-4 py-3 text-[10px] font-semibold text-grownt-navy uppercase tracking-wider">
                      Codigo
                    </th>
                    <th className="px-4 py-3 text-[10px] font-semibold text-grownt-navy uppercase tracking-wider">
                      Nome
                    </th>
                    <th className="px-4 py-3 text-[10px] font-semibold text-grownt-navy uppercase tracking-wider text-right">
                      Planejado
                    </th>
                    <th className="px-4 py-3 text-[10px] font-semibold text-grownt-navy uppercase tracking-wider text-right">
                      Realizado
                    </th>
                    <th className="px-4 py-3 text-[10px] font-semibold text-grownt-navy uppercase tracking-wider text-right">
                      % Fisico
                    </th>
                    <th className="px-4 py-3 text-[10px] font-semibold text-grownt-navy uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row) => (
                    <tr
                      key={row.codigo}
                      className="border-b border-grownt-silver/30 hover:bg-grownt-orange/5 transition-colors"
                    >
                      <td className="px-4 py-3 text-xs font-mono text-grownt-slate">
                        {row.codigo}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-grownt-navy">
                        {row.nome}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-grownt-navy text-right">
                        {formatBRL(row.planejado)}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-grownt-navy text-right">
                        {formatBRL(row.realizado)}
                      </td>
                      <td className="px-4 py-3 text-xs text-grownt-navy text-right">
                        {row.fisico.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Section>

        <Section title="Glassmorphism">
          <div
            className="relative rounded-3xl overflow-hidden p-8"
            style={{
              background:
                "linear-gradient(135deg, #1a2437 0%, #2a3a57 50%, #f15f38 100%)",
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass rounded-2xl p-6">
                <h3 className="text-white font-medium text-sm mb-2">
                  Glass sobre fundo escuro
                </h3>
                <p className="text-white/70 text-xs">
                  Background rgba(255,255,255,0.20) com backdrop-blur.
                </p>
              </div>
              <div className="glass-solid rounded-2xl p-6">
                <h3 className="text-grownt-navy font-medium text-sm mb-2">
                  Glass Solid
                </h3>
                <p className="text-grownt-slate text-xs">
                  Background rgba(255,255,255,0.80) com backdrop-blur.
                </p>
              </div>
            </div>
          </div>
        </Section>

        <Section title="Icones (Lucide)">
          <div className="glass-solid rounded-3xl p-6">
            <div className="flex flex-wrap gap-6 items-end">
              {[
                { Icon: HardHat, label: "20px nav", size: 20, color: "text-grownt-navy" },
                { Icon: Calendar, label: "24px acao", size: 24, color: "text-grownt-orange" },
                { Icon: CheckCircle, label: "40px destaque", size: 40, color: "text-grownt-orange" },
                { Icon: DollarSign, label: "20px slate", size: 20, color: "text-grownt-slate" },
                { Icon: AlertTriangle, label: "24px danger", size: 24, color: "text-status-danger" },
              ].map(({ Icon, label, size, color }, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <Icon className={`${color}`} style={{ width: size, height: size }} />
                  <span className="text-[10px] text-grownt-slate">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </Section>
      </main>
    </div>
  );
}

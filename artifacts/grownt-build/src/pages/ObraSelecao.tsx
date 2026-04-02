import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useObras, useCreateObra } from "@/hooks/useObras";
import { useAuth } from "@/providers/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TrendingUp, TrendingDown, Minus, Loader2, Plus } from "lucide-react";
import { StatusObra, TipoObra } from "@/lib/types";
import type { ResumoObra } from "@/lib/types";
import type { CreateObraInput } from "@/hooks/useObras";

const UF_LIST = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG",
  "PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];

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
          {obra.cidade && obra.estado && (
            <span className="text-xs text-muted-foreground">
              {obra.cidade}/{obra.estado}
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

const EMPTY_FORM: CreateObraInput = {
  nome: "",
  tipo: "VERTICAL",
  subtipo: "RESIDENCIAL",
  endereco: "",
  cidade: "",
  estado: "",
  area_total_m2: undefined,
  num_unidades: undefined,
  num_pavimentos: undefined,
  cnpj_spe: "",
  orcamento_total_planejado: 0,
  data_inicio_prevista: "",
  data_fim_prevista: "",
};

export default function ObraSelecao() {
  const { data: obras, isLoading, error } = useObras();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const createObra = useCreateObra();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<CreateObraInput>({ ...EMPTY_FORM });
  const [formError, setFormError] = useState<string | null>(null);

  function openDialog() {
    setForm({ ...EMPTY_FORM });
    setFormError(null);
    setDialogOpen(true);
  }

  async function handleSubmit() {
    if (!form.nome.trim()) {
      setFormError("O nome da obra e obrigatorio.");
      return;
    }
    setFormError(null);
    try {
      const created = await createObra.mutateAsync(form);
      setDialogOpen(false);
      navigate(`/obras/${created.id}/dashboard`);
    } catch (err) {
      setFormError((err as Error).message);
    }
  }

  return (
    <div className="bg-background min-h-full">
      <main className="container max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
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
          {isAdmin && (
            <Button
              onClick={openDialog}
              className="bg-[#f15f38] hover:bg-[#d94e2a] text-white gap-2 rounded-xl"
              data-testid="button-nova-obra"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Nova Obra</span>
            </Button>
          )}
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
                {isAdmin
                  ? "Clique em \"Nova Obra\" para cadastrar sua primeira obra."
                  : "Voce ainda nao e membro de nenhuma obra."}
              </p>
              {isAdmin && (
                <Button
                  onClick={openDialog}
                  className="mt-4 bg-[#f15f38] hover:bg-[#d94e2a] text-white gap-2 rounded-xl"
                >
                  <Plus className="h-4 w-4" />
                  Nova Obra
                </Button>
              )}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#1a2437]">
              Nova Obra
            </DialogTitle>
            <DialogDescription>
              Preencha os dados para cadastrar uma nova obra.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome da Obra *</Label>
              <Input
                id="nome"
                placeholder="Ex: Residencial Villa Verde"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                data-testid="input-nome-obra"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="tipo">Tipo</Label>
                <Select
                  value={form.tipo}
                  onValueChange={(v) => setForm({ ...form, tipo: v })}
                >
                  <SelectTrigger id="tipo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="VERTICAL">Vertical</SelectItem>
                    <SelectItem value="HORIZONTAL">Horizontal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="subtipo">Subtipo</Label>
                <Select
                  value={form.subtipo}
                  onValueChange={(v) => setForm({ ...form, subtipo: v })}
                >
                  <SelectTrigger id="subtipo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="RESIDENCIAL">Residencial</SelectItem>
                    <SelectItem value="COMERCIAL">Comercial</SelectItem>
                    <SelectItem value="INDUSTRIAL">Industrial</SelectItem>
                    <SelectItem value="INFRAESTRUTURA">Infraestrutura</SelectItem>
                    <SelectItem value="MISTO">Misto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="cidade">Cidade</Label>
                <Input
                  id="cidade"
                  placeholder="Ex: Sao Paulo"
                  value={form.cidade}
                  onChange={(e) => setForm({ ...form, cidade: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="estado">Estado</Label>
                <Select
                  value={form.estado}
                  onValueChange={(v) => setForm({ ...form, estado: v })}
                >
                  <SelectTrigger id="estado">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    {UF_LIST.map((uf) => (
                      <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="endereco">Endereco</Label>
              <Input
                id="endereco"
                placeholder="Rua, numero, bairro"
                value={form.endereco}
                onChange={(e) => setForm({ ...form, endereco: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label htmlFor="area">Area Total (m²)</Label>
                <Input
                  id="area"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={form.area_total_m2 ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      area_total_m2: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="unidades">Unidades</Label>
                <Input
                  id="unidades"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={form.num_unidades ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      num_unidades: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pavimentos">Pavimentos</Label>
                <Input
                  id="pavimentos"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={form.num_pavimentos ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      num_pavimentos: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="orcamento">Orcamento Planejado (R$) *</Label>
                <Input
                  id="orcamento"
                  type="number"
                  min={0}
                  step={0.01}
                  placeholder="0,00"
                  value={form.orcamento_total_planejado || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      orcamento_total_planejado: e.target.value ? Number(e.target.value) : 0,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnpj_spe">CNPJ da SPE</Label>
                <Input
                  id="cnpj_spe"
                  placeholder="00.000.000/0001-00"
                  value={form.cnpj_spe}
                  onChange={(e) => setForm({ ...form, cnpj_spe: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="data_inicio_prevista">Data Inicio Prevista</Label>
                <Input
                  id="data_inicio_prevista"
                  type="date"
                  value={form.data_inicio_prevista}
                  onChange={(e) => setForm({ ...form, data_inicio_prevista: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="data_fim_prevista">Previsao de Termino</Label>
                <Input
                  id="data_fim_prevista"
                  type="date"
                  value={form.data_fim_prevista}
                  onChange={(e) => setForm({ ...form, data_fim_prevista: e.target.value })}
                />
              </div>
            </div>

            {formError && (
              <p className="text-sm text-destructive font-medium bg-destructive/10 p-3 rounded-lg">
                {formError}
              </p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="rounded-xl"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createObra.isPending}
              className="bg-[#f15f38] hover:bg-[#d94e2a] text-white rounded-xl gap-2"
              data-testid="button-salvar-obra"
            >
              {createObra.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Cadastrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

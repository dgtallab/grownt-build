import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select";
import {
  ArrowLeft,
  LogOut,
  Plus,
  Loader2,
  Pencil,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { ObraProvider, useObra } from "@/providers/ObraContext";
import { useLancamentos } from "@/hooks/useLancamentos";
import { useEtapas } from "@/hooks/useEtapas";
import { useFornecedores } from "@/hooks/useFornecedores";
import { useCategorias } from "@/hooks/useCategorias";
import {
  TipoLancamento,
  FormaPagamento,
  StatusPagamento,
  RoleObra,
  TipoFornecedor,
} from "@/lib/types";
import type { LancamentoFinanceiro, Fornecedor } from "@/lib/types";

function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function statusPagLabel(s: StatusPagamento): string {
  const map: Record<StatusPagamento, string> = {
    [StatusPagamento.PENDENTE]: "Pendente",
    [StatusPagamento.PAGO]: "Pago",
    [StatusPagamento.CANCELADO]: "Cancelado",
    [StatusPagamento.ATRASADO]: "Atrasado",
  };
  return map[s] ?? s;
}

function statusPagColor(s: StatusPagamento): string {
  const map: Record<StatusPagamento, string> = {
    [StatusPagamento.PENDENTE]: "bg-amber-100 text-amber-700",
    [StatusPagamento.PAGO]: "bg-emerald-100 text-emerald-700",
    [StatusPagamento.CANCELADO]: "bg-gray-100 text-gray-600",
    [StatusPagamento.ATRASADO]: "bg-red-100 text-red-700",
  };
  return map[s] ?? "bg-gray-100 text-gray-600";
}

function formaPagLabel(f: FormaPagamento): string {
  const map: Record<FormaPagamento, string> = {
    [FormaPagamento.PIX]: "PIX",
    [FormaPagamento.BOLETO]: "Boleto",
    [FormaPagamento.TRANSFERENCIA]: "Transferencia",
    [FormaPagamento.CARTAO]: "Cartao",
    [FormaPagamento.DINHEIRO]: "Dinheiro",
    [FormaPagamento.CHEQUE]: "Cheque",
  };
  return map[f] ?? f;
}

const PAGE_SIZE = 15;

interface Filters {
  etapa_id: string;
  fornecedor_id: string;
  categoria_despesa_id: string;
  status_pagamento: string;
  data_de: string;
  data_ate: string;
}

const emptyFilters: Filters = {
  etapa_id: "",
  fornecedor_id: "",
  categoria_despesa_id: "",
  status_pagamento: "",
  data_de: "",
  data_ate: "",
};

interface LancamentoFormData {
  etapa_id: string;
  fornecedor_id: string;
  categoria_despesa_id: string;
  descricao: string;
  valor_bruto: string;
  desconto: string;
  data_competencia: string;
  data_pagamento: string;
  forma_pagamento: FormaPagamento | "";
  status_pagamento: StatusPagamento;
  nota_fiscal: string;
  recorrente: boolean;
  meses_recorrencia: string;
}

const emptyLancForm: LancamentoFormData = {
  etapa_id: "",
  fornecedor_id: "",
  categoria_despesa_id: "",
  descricao: "",
  valor_bruto: "",
  desconto: "0",
  data_competencia: "",
  data_pagamento: "",
  forma_pagamento: "",
  status_pagamento: StatusPagamento.PENDENTE,
  nota_fiscal: "",
  recorrente: false,
  meses_recorrencia: "2",
};

function InlineFornecedorDialog({
  open,
  onClose,
  obraId,
  onCreate,
}: {
  open: boolean;
  onClose: (created?: Fornecedor) => void;
  obraId: string;
  onCreate: (input: Omit<Fornecedor, "id" | "criado_em" | "criado_por">) => Promise<Fornecedor>;
}) {
  const [nome, setNome] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!nome.trim()) return;
    setSaving(true);
    try {
      const created = await onCreate({
        obra_id: obraId,
        razao_social: nome,
        nome_fantasia: null,
        cnpj: null,
        tipo: TipoFornecedor.MISTO,
        telefone: null,
        email: null,
        endereco: null,
        banco: null,
        agencia: null,
        conta: null,
        chave_pix: null,
        observacoes: null,
      });
      onClose(created);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-[#1a2437]">
            Novo Fornecedor (rapido)
          </DialogTitle>
          <DialogDescription>
            Crie um fornecedor com a razao social. Preencha os demais dados em Fornecedores.
          </DialogDescription>
        </DialogHeader>
        <div>
          <Label className="text-xs">Razao Social *</Label>
          <Input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="mt-1"
            autoFocus
          />
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onClose()}
            className="rounded-full"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            disabled={!nome.trim() || saving}
            className="rounded-full bg-[#f15f38] hover:bg-[#d94e2a] text-white"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Criar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FinanceiroContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { setObraId, roleObra, obra } = useObra();

  useEffect(() => {
    if (id) setObraId(id);
  }, [id, setObraId]);

  const isFiscal = roleObra === RoleObra.FISCAL;

  useEffect(() => {
    if (isFiscal) {
      navigate(`/obras/${id}/dashboard`, { replace: true });
    }
  }, [isFiscal, navigate, id]);

  const {
    lancamentos,
    isLoading,
    create,
    isCreating,
    createBatch,
    update,
    isUpdating,
  } = useLancamentos(id);
  const { etapas } = useEtapas(id);
  const {
    fornecedores,
    create: createFornecedor,
  } = useFornecedores(id);
  const { categorias } = useCategorias();

  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<LancamentoFinanceiro | null>(null);
  const [form, setForm] = useState<LancamentoFormData>(emptyLancForm);
  const [inlineFornOpen, setInlineFornOpen] = useState(false);

  const hasFilters = Object.values(filters).some((v) => !!v);

  const filtered = useMemo(() => {
    let data = lancamentos;
    if (filters.etapa_id)
      data = data.filter((l) => l.etapa_id === filters.etapa_id);
    if (filters.fornecedor_id)
      data = data.filter((l) => l.fornecedor_id === filters.fornecedor_id);
    if (filters.categoria_despesa_id)
      data = data.filter(
        (l) => l.categoria_despesa_id === filters.categoria_despesa_id
      );
    if (filters.status_pagamento)
      data = data.filter(
        (l) => l.status_pagamento === filters.status_pagamento
      );
    if (filters.data_de)
      data = data.filter((l) => l.data_competencia >= filters.data_de);
    if (filters.data_ate)
      data = data.filter((l) => l.data_competencia <= filters.data_ate);
    return data;
  }, [lancamentos, filters]);

  const totalFiltered = useMemo(
    () => filtered.reduce((sum, l) => sum + l.valor, 0),
    [filtered]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [filters]);

  const setFilter = useCallback(
    (key: keyof Filters, value: string) =>
      setFilters((prev) => ({ ...prev, [key]: value })),
    []
  );

  const setStr = useCallback(
    (key: keyof LancamentoFormData, value: string) =>
      setForm((prev) => ({ ...prev, [key]: value })),
    []
  );

  const setFormaPag = useCallback(
    (value: FormaPagamento | "") =>
      setForm((prev) => ({ ...prev, forma_pagamento: value })),
    []
  );

  const setStatusPag = useCallback(
    (value: StatusPagamento) =>
      setForm((prev) => ({ ...prev, status_pagamento: value })),
    []
  );

  const setRecorrente = useCallback(
    (value: boolean) =>
      setForm((prev) => ({ ...prev, recorrente: value })),
    []
  );

  const valorLiquido = useMemo(() => {
    const bruto = Number(form.valor_bruto) || 0;
    const desc = Number(form.desconto) || 0;
    return Math.max(0, bruto - desc);
  }, [form.valor_bruto, form.desconto]);

  const etapaMap = useMemo(
    () => new Map(etapas.map((e) => [e.id, e])),
    [etapas]
  );
  const fornecedorMap = useMemo(
    () => new Map(fornecedores.map((f) => [f.id, f])),
    [fornecedores]
  );
  const categoriaMap = useMemo(
    () => new Map(categorias.map((c) => [c.id, c])),
    [categorias]
  );

  const categoriasByTipo = useMemo(() => {
    const groups = new Map<string, typeof categorias>();
    for (const c of categorias) {
      const tipo = c.tipo_categoria ?? "Outros";
      if (!groups.has(tipo)) groups.set(tipo, []);
      groups.get(tipo)!.push(c);
    }
    return groups;
  }, [categorias]);

  const openNew = useCallback(() => {
    setEditing(null);
    setForm(emptyLancForm);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((l: LancamentoFinanceiro) => {
    setEditing(l);
    setForm({
      etapa_id: l.etapa_id ?? "",
      fornecedor_id: l.fornecedor_id ?? "",
      categoria_despesa_id: l.categoria_despesa_id ?? "",
      descricao: l.descricao,
      valor_bruto: String(l.valor_bruto ?? l.valor),
      desconto: String(l.desconto ?? 0),
      data_competencia: l.data_competencia,
      data_pagamento: l.data_pagamento ?? "",
      forma_pagamento: l.forma_pagamento ?? "",
      status_pagamento: l.status_pagamento,
      nota_fiscal: l.nota_fiscal ?? "",
      recorrente: false,
      meses_recorrencia: "2",
    });
    setFormOpen(true);
  }, []);

  function addMonths(dateStr: string, months: number): string {
    const d = new Date(dateStr + "T00:00:00");
    d.setMonth(d.getMonth() + months);
    return d.toISOString().slice(0, 10);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;

    const basePayload = {
      obra_id: id,
      etapa_id: form.etapa_id || null,
      tipo: TipoLancamento.DESPESA as const,
      categoria_despesa_id: form.categoria_despesa_id || null,
      fornecedor_id: form.fornecedor_id || null,
      descricao: form.descricao,
      valor_bruto: Number(form.valor_bruto) || 0,
      desconto: Number(form.desconto) || 0,
      valor: valorLiquido,
      data_competencia: form.data_competencia,
      data_pagamento: form.data_pagamento || null,
      forma_pagamento: form.forma_pagamento || null,
      status_pagamento: form.status_pagamento,
      nota_fiscal: form.nota_fiscal || null,
      lancamento_origem_id: null,
    };

    if (editing) {
      await update({ id: editing.id, ...basePayload });
    } else if (form.recorrente && Number(form.meses_recorrencia) > 1) {
      const meses = Number(form.meses_recorrencia);
      const first = await create(basePayload);
      const rest = [];
      for (let i = 1; i < meses; i++) {
        rest.push({
          ...basePayload,
          data_competencia: addMonths(form.data_competencia, i),
          lancamento_origem_id: first.id,
        });
      }
      if (rest.length > 0) {
        await createBatch(rest);
      }
    } else {
      await create(basePayload);
    }

    setFormOpen(false);
    setEditing(null);
  }

  const handleInlineFornClose = useCallback(
    (created?: Fornecedor) => {
      setInlineFornOpen(false);
      if (created) {
        setForm((prev) => ({ ...prev, fornecedor_id: created.id }));
      }
    },
    []
  );

  const busy = isCreating || isUpdating;

  if (isFiscal) return null;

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
        <div className="container flex h-14 items-center justify-between px-4 max-w-6xl mx-auto">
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
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#f15f38]">
                <DollarSign className="h-4 w-4 text-white" />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-sm text-[#1a2437] tracking-tight">
                  {obra?.nome ?? "Obra"}
                </span>
                <span className="text-xs text-muted-foreground ml-2">
                  Financeiro
                </span>
              </div>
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

      <main className="container max-w-6xl mx-auto px-4 py-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1
            className="text-xl font-bold text-[#1a2437]"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            Lancamentos Financeiros
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className={`rounded-full gap-1 text-xs ${hasFilters ? "border-[#f15f38] text-[#f15f38]" : ""}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-3.5 w-3.5" />
              Filtros
              {hasFilters && (
                <button
                  className="ml-1"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setFilters(emptyFilters);
                  }}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </Button>
            <Button
              size="sm"
              className="rounded-full gap-1 text-xs bg-[#f15f38] hover:bg-[#d94e2a] text-white"
              onClick={openNew}
            >
              <Plus className="h-3.5 w-3.5" />
              Novo Lancamento
            </Button>
          </div>
        </div>

        {showFilters && (
          <Card className="rounded-2xl shadow-sm">
            <CardContent className="p-4">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <div>
                  <Label className="text-[10px] uppercase text-muted-foreground">
                    Etapa
                  </Label>
                  <Select
                    value={filters.etapa_id}
                    onValueChange={(v) =>
                      setFilter("etapa_id", v === "__all__" ? "" : v)
                    }
                  >
                    <SelectTrigger className="mt-1 h-8 text-xs">
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all__">Todas</SelectItem>
                      {etapas.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.codigo_eap ?? e.ordem} - {e.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[10px] uppercase text-muted-foreground">
                    Fornecedor
                  </Label>
                  <Select
                    value={filters.fornecedor_id}
                    onValueChange={(v) =>
                      setFilter("fornecedor_id", v === "__all__" ? "" : v)
                    }
                  >
                    <SelectTrigger className="mt-1 h-8 text-xs">
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all__">Todos</SelectItem>
                      {fornecedores.map((f) => (
                        <SelectItem key={f.id} value={f.id}>
                          {f.razao_social}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[10px] uppercase text-muted-foreground">
                    Categoria
                  </Label>
                  <Select
                    value={filters.categoria_despesa_id}
                    onValueChange={(v) =>
                      setFilter(
                        "categoria_despesa_id",
                        v === "__all__" ? "" : v
                      )
                    }
                  >
                    <SelectTrigger className="mt-1 h-8 text-xs">
                      <SelectValue placeholder="Todas" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all__">Todas</SelectItem>
                      {categorias.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[10px] uppercase text-muted-foreground">
                    Status Pag.
                  </Label>
                  <Select
                    value={filters.status_pagamento}
                    onValueChange={(v) =>
                      setFilter("status_pagamento", v === "__all__" ? "" : v)
                    }
                  >
                    <SelectTrigger className="mt-1 h-8 text-xs">
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all__">Todos</SelectItem>
                      {Object.values(StatusPagamento).map((s) => (
                        <SelectItem key={s} value={s}>
                          {statusPagLabel(s)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[10px] uppercase text-muted-foreground">
                    De
                  </Label>
                  <Input
                    type="date"
                    value={filters.data_de}
                    onChange={(e) => setFilter("data_de", e.target.value)}
                    className="mt-1 h-8 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-[10px] uppercase text-muted-foreground">
                    Ate
                  </Label>
                  <Input
                    type="date"
                    value={filters.data_ate}
                    onChange={(e) => setFilter("data_ate", e.target.value)}
                    className="mt-1 h-8 text-xs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {lancamentos.length === 0 && (
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="py-12 text-center">
              <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-[#dfdecb]">
                <DollarSign className="h-7 w-7 text-[#1a2437]" />
              </div>
              <p className="text-sm font-medium text-[#1a2437]">
                Nenhum lancamento financeiro
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Crie o primeiro lancamento para esta obra.
              </p>
            </CardContent>
          </Card>
        )}

        {filtered.length > 0 && (
          <>
            <Card className="rounded-3xl shadow-sm hidden md:block">
              <CardContent className="px-0 py-2">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b-2 border-border">
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Data
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Descricao
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Etapa
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Fornecedor
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Categoria
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-right">
                          Valor
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-3 py-2 w-10" />
                      </tr>
                    </thead>
                    <tbody>
                      {paginated.map((l) => {
                        const etapa = l.etapa_id
                          ? etapaMap.get(l.etapa_id)
                          : null;
                        const fornecedor = l.fornecedor_id
                          ? fornecedorMap.get(l.fornecedor_id)
                          : null;
                        const categoria = l.categoria_despesa_id
                          ? categoriaMap.get(l.categoria_despesa_id)
                          : null;
                        return (
                          <tr
                            key={l.id}
                            className="border-b border-border hover:bg-muted/30 transition-colors"
                          >
                            <td className="px-3 py-2.5 text-xs font-mono whitespace-nowrap">
                              {l.data_competencia}
                            </td>
                            <td className="px-3 py-2.5 text-sm max-w-[200px] truncate">
                              {l.descricao}
                              {l.lancamento_origem_id && (
                                <Badge
                                  variant="outline"
                                  className="ml-1 text-[9px] bg-violet-100 text-violet-700"
                                >
                                  Recorrente
                                </Badge>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-xs text-muted-foreground truncate max-w-[120px]">
                              {etapa
                                ? `${etapa.codigo_eap ?? etapa.ordem} - ${etapa.nome}`
                                : "—"}
                            </td>
                            <td className="px-3 py-2.5 text-xs truncate max-w-[120px]">
                              {fornecedor?.razao_social ?? "—"}
                            </td>
                            <td className="px-3 py-2.5 text-xs text-muted-foreground truncate max-w-[100px]">
                              {categoria?.nome ?? "—"}
                            </td>
                            <td className="px-3 py-2.5 text-sm font-mono text-right font-medium">
                              {formatBRL(l.valor)}
                            </td>
                            <td className="px-3 py-2.5">
                              <Badge
                                variant="outline"
                                className={`text-[10px] ${statusPagColor(l.status_pagamento)}`}
                              >
                                {statusPagLabel(l.status_pagamento)}
                              </Badge>
                            </td>
                            <td className="px-3 py-2.5 text-right">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => openEdit(l)}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-border bg-muted/30">
                        <td
                          colSpan={5}
                          className="px-3 py-2.5 text-xs font-semibold text-muted-foreground uppercase"
                        >
                          Total ({filtered.length} lancamentos)
                        </td>
                        <td className="px-3 py-2.5 text-sm font-mono text-right font-bold text-[#1a2437]">
                          {formatBRL(totalFiltered)}
                        </td>
                        <td colSpan={2} />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="md:hidden space-y-2">
              {paginated.map((l) => {
                const etapa = l.etapa_id
                  ? etapaMap.get(l.etapa_id)
                  : null;
                const fornecedor = l.fornecedor_id
                  ? fornecedorMap.get(l.fornecedor_id)
                  : null;
                return (
                  <Card key={l.id} className="rounded-2xl shadow-sm">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {l.descricao}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {l.data_competencia}
                            {fornecedor && ` · ${fornecedor.razao_social}`}
                          </p>
                          {etapa && (
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              {etapa.codigo_eap ?? etapa.ordem} - {etapa.nome}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-sm font-mono font-bold">
                            {formatBRL(l.valor)}
                          </span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${statusPagColor(l.status_pagamento)}`}
                          >
                            {statusPagLabel(l.status_pagamento)}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex justify-end mt-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEdit(l)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              <Card className="rounded-2xl shadow-sm">
                <CardContent className="p-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase">
                    Total ({filtered.length})
                  </span>
                  <span className="text-sm font-mono font-bold text-[#1a2437]">
                    {formatBRL(totalFiltered)}
                  </span>
                </CardContent>
              </Card>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs text-muted-foreground">
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 rounded-full"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      <Dialog open={formOpen} onOpenChange={() => setFormOpen(false)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-[#1a2437]">
              {editing ? "Editar Lancamento" : "Novo Lancamento"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Atualize os dados do lancamento."
                : "Preencha os dados do novo lancamento financeiro."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-xs">Etapa</Label>
              <Select
                value={form.etapa_id}
                onValueChange={(v) =>
                  setStr("etapa_id", v === "__none__" ? "" : v)
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Nenhuma</SelectItem>
                  {etapas.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.codigo_eap ?? e.ordem} - {e.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label className="text-xs">Fornecedor</Label>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-[10px] text-[#f15f38]"
                  onClick={() => setInlineFornOpen(true)}
                >
                  + Novo fornecedor
                </Button>
              </div>
              <Select
                value={form.fornecedor_id}
                onValueChange={(v) =>
                  setStr("fornecedor_id", v === "__none__" ? "" : v)
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Nenhum</SelectItem>
                  {fornecedores.map((f) => (
                    <SelectItem key={f.id} value={f.id}>
                      {f.razao_social}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Categoria</Label>
              <Select
                value={form.categoria_despesa_id}
                onValueChange={(v) =>
                  setStr("categoria_despesa_id", v === "__none__" ? "" : v)
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Nenhuma</SelectItem>
                  {Array.from(categoriasByTipo.entries()).map(
                    ([tipo, cats]) => (
                      <SelectGroup key={tipo}>
                        <SelectLabel className="text-[10px] uppercase text-muted-foreground">
                          {tipo}
                        </SelectLabel>
                        {cats.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.nome}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Data Competencia *</Label>
                <Input
                  type="date"
                  value={form.data_competencia}
                  onChange={(e) => setStr("data_competencia", e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Data Pagamento</Label>
                <Input
                  type="date"
                  value={form.data_pagamento}
                  onChange={(e) => setStr("data_pagamento", e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Descricao *</Label>
              <Textarea
                value={form.descricao}
                onChange={(e) => setStr("descricao", e.target.value)}
                required
                rows={2}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Valor Bruto R$ *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.valor_bruto}
                  onChange={(e) => setStr("valor_bruto", e.target.value)}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Desconto R$</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.desconto}
                  onChange={(e) => setStr("desconto", e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Valor Liquido</Label>
                <Input
                  type="text"
                  value={formatBRL(valorLiquido)}
                  readOnly
                  className="mt-1 bg-muted"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Forma Pagamento</Label>
                <Select
                  value={form.forma_pagamento}
                  onValueChange={(v) =>
                    setFormaPag(v === "__none__" ? "" : v as FormaPagamento)
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Nenhuma</SelectItem>
                    {Object.values(FormaPagamento).map((f) => (
                      <SelectItem key={f} value={f}>
                        {formaPagLabel(f)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs">Status Pagamento</Label>
                <Select
                  value={form.status_pagamento}
                  onValueChange={(v) => setStatusPag(v as StatusPagamento)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(StatusPagamento).map((s) => (
                      <SelectItem key={s} value={s}>
                        {statusPagLabel(s)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs">Nota Fiscal (numero/referencia)</Label>
              <Input
                value={form.nota_fiscal}
                onChange={(e) => setStr("nota_fiscal", e.target.value)}
                className="mt-1"
              />
            </div>

            {!editing && (
              <div className="border-t pt-3">
                <div className="flex items-center gap-3">
                  <Switch
                    checked={form.recorrente}
                    onCheckedChange={(v) => setRecorrente(v)}
                  />
                  <Label className="text-xs font-medium">
                    Lancamento Recorrente
                  </Label>
                </div>
                {form.recorrente && (
                  <div className="mt-3">
                    <Label className="text-xs">Repetir por quantos meses?</Label>
                    <Input
                      type="number"
                      min="2"
                      max="36"
                      value={form.meses_recorrencia}
                      onChange={(e) => setStr("meses_recorrencia", e.target.value)}
                      className="mt-1 w-24"
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Serao gerados {form.meses_recorrencia} lancamentos com data_competencia
                      incrementada mes a mes.
                    </p>
                  </div>
                )}
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                className="rounded-full"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={
                  !form.descricao ||
                  !form.data_competencia ||
                  !form.valor_bruto ||
                  busy
                }
                className="rounded-full bg-[#f15f38] hover:bg-[#d94e2a] text-white"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {editing ? "Salvar" : "Criar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <InlineFornecedorDialog
        open={inlineFornOpen}
        onClose={handleInlineFornClose}
        obraId={id!}
        onCreate={createFornecedor}
      />
    </div>
  );
}

export default function Financeiro() {
  return (
    <ObraProvider>
      <FinanceiroContent />
    </ObraProvider>
  );
}

import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  ArrowLeft,
  LogOut,
  Plus,
  Loader2,
  ShoppingCart,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Zap,
  Clock,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { ObraProvider, useObra } from "@/providers/ObraContext";
import {
  useSolicitacoes,
  useItensSolicitacao,
} from "@/hooks/useSolicitacoes";
import { useEtapas } from "@/hooks/useEtapas";
import {
  StatusSolicitacao,
  Urgencia,
  RoleObra,
} from "@/lib/types";
import type { SolicitacaoCompra } from "@/lib/types";

function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function statusLabel(s: StatusSolicitacao): string {
  const map: Record<StatusSolicitacao, string> = {
    [StatusSolicitacao.RASCUNHO]: "Rascunho",
    [StatusSolicitacao.PENDENTE_FINANCEIRO]: "Pend. Financeiro",
    [StatusSolicitacao.PENDENTE_GESTOR]: "Pend. Gestor",
    [StatusSolicitacao.APROVADA]: "Aprovada",
    [StatusSolicitacao.RECUSADA_FINANCEIRO]: "Recusada (Fin.)",
    [StatusSolicitacao.RECUSADA_GESTOR]: "Recusada (Gestor)",
    [StatusSolicitacao.COMPRADA]: "Comprada",
  };
  return map[s] ?? s;
}

function statusColor(s: StatusSolicitacao): string {
  const map: Record<StatusSolicitacao, string> = {
    [StatusSolicitacao.RASCUNHO]: "bg-gray-100 text-gray-600",
    [StatusSolicitacao.PENDENTE_FINANCEIRO]: "bg-amber-100 text-amber-700",
    [StatusSolicitacao.PENDENTE_GESTOR]: "bg-blue-100 text-blue-700",
    [StatusSolicitacao.APROVADA]: "bg-emerald-100 text-emerald-700",
    [StatusSolicitacao.RECUSADA_FINANCEIRO]: "bg-red-100 text-red-700",
    [StatusSolicitacao.RECUSADA_GESTOR]: "bg-red-100 text-red-700",
    [StatusSolicitacao.COMPRADA]: "bg-violet-100 text-violet-700",
  };
  return map[s] ?? "bg-gray-100 text-gray-600";
}

function urgenciaLabel(u: Urgencia): string {
  const map: Record<Urgencia, string> = {
    [Urgencia.NORMAL]: "Normal",
    [Urgencia.URGENTE]: "Urgente",
    [Urgencia.EMERGENCIAL]: "Emergencial",
  };
  return map[u] ?? u;
}

function urgenciaBadge(u: Urgencia) {
  if (u === Urgencia.EMERGENCIAL) {
    return (
      <Badge variant="outline" className="text-[10px] bg-red-100 text-red-700 gap-0.5">
        <AlertTriangle className="h-2.5 w-2.5" />
        Emergencial
      </Badge>
    );
  }
  if (u === Urgencia.URGENTE) {
    return (
      <Badge variant="outline" className="text-[10px] bg-amber-100 text-amber-700 gap-0.5">
        <Zap className="h-2.5 w-2.5" />
        Urgente
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="text-[10px] bg-gray-100 text-gray-600 gap-0.5">
      <Clock className="h-2.5 w-2.5" />
      Normal
    </Badge>
  );
}

interface ItemForm {
  key: string;
  descricao: string;
  quantidade: string;
  unidade: string;
  valor_unitario: string;
}

function newItemForm(): ItemForm {
  return {
    key: crypto.randomUUID(),
    descricao: "",
    quantidade: "1",
    unidade: "un",
    valor_unitario: "",
  };
}

const UNIDADES = ["un", "m", "m2", "m3", "kg", "t", "vb", "cj", "pç", "l"];

function SolicitacaoDetailDialog({
  open,
  onClose,
  solicitacao,
  canApproveFinanceiro,
  canApproveGestor,
  onApprove,
  onReject,
  isUpdating,
}: {
  open: boolean;
  onClose: () => void;
  solicitacao: SolicitacaoCompra | null;
  canApproveFinanceiro: boolean;
  canApproveGestor: boolean;
  onApprove: (id: string, role: "financeiro" | "gestor") => Promise<void>;
  onReject: (
    id: string,
    role: "financeiro" | "gestor",
    parecer: string
  ) => Promise<void>;
  isUpdating: boolean;
}) {
  const [parecer, setParecer] = useState("");
  const [parecerError, setParecerError] = useState(false);
  const { itens, isLoading: itensLoading } = useItensSolicitacao(
    solicitacao?.id
  );

  useEffect(() => {
    setParecer("");
    setParecerError(false);
  }, [solicitacao?.id]);

  if (!solicitacao) return null;

  const isPendFinanceiro =
    solicitacao.status === StatusSolicitacao.PENDENTE_FINANCEIRO;
  const isPendGestor =
    solicitacao.status === StatusSolicitacao.PENDENTE_GESTOR;

  const showApproval =
    (isPendFinanceiro && canApproveFinanceiro) ||
    (isPendGestor && canApproveGestor);

  const role: "financeiro" | "gestor" = isPendFinanceiro
    ? "financeiro"
    : "gestor";

  async function handleReject() {
    if (!parecer.trim()) {
      setParecerError(true);
      return;
    }
    await onReject(solicitacao!.id, role, parecer);
    onClose();
  }

  async function handleApprove() {
    await onApprove(solicitacao!.id, role);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#1a2437] flex items-center gap-2">
            {solicitacao.codigo ?? "Solicitacao"}
            <Badge
              variant="outline"
              className={`text-[10px] ${statusColor(solicitacao.status)}`}
            >
              {statusLabel(solicitacao.status)}
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Detalhe da solicitacao de compra
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <p className="text-[10px] uppercase text-muted-foreground font-semibold">
              Descricao
            </p>
            <p className="text-sm">{solicitacao.titulo}</p>
          </div>
          {solicitacao.justificativa && (
            <div>
              <p className="text-[10px] uppercase text-muted-foreground font-semibold">
                Justificativa
              </p>
              <p className="text-sm">{solicitacao.justificativa}</p>
            </div>
          )}
          <div className="flex gap-3">
            <div>
              <p className="text-[10px] uppercase text-muted-foreground font-semibold">
                Urgencia
              </p>
              {urgenciaBadge(solicitacao.urgencia)}
            </div>
            <div>
              <p className="text-[10px] uppercase text-muted-foreground font-semibold">
                Valor Total
              </p>
              <p className="text-sm font-mono font-bold">
                {formatBRL(solicitacao.valor_total)}
              </p>
            </div>
          </div>

          {solicitacao.parecer_financeiro && (
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-[10px] uppercase text-muted-foreground font-semibold">
                Parecer Financeiro
              </p>
              <p className="text-sm">{solicitacao.parecer_financeiro}</p>
            </div>
          )}
          {solicitacao.parecer_gestor && (
            <div className="rounded-lg bg-muted/50 p-3">
              <p className="text-[10px] uppercase text-muted-foreground font-semibold">
                Parecer Gestor
              </p>
              <p className="text-sm">{solicitacao.parecer_gestor}</p>
            </div>
          )}

          <div>
            <p className="text-[10px] uppercase text-muted-foreground font-semibold mb-2">
              Itens ({itens.length})
            </p>
            {itensLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <div className="space-y-1.5">
                {itens.map((item, idx) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-sm border rounded-lg px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {idx + 1}.
                      </span>
                      <span className="truncate">{item.descricao}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 text-xs text-muted-foreground">
                      <span>
                        {item.quantidade} {item.unidade}
                      </span>
                      <span className="font-mono">
                        {formatBRL(
                          (item.valor_estimado ?? 0) * item.quantidade
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {showApproval && (
            <div className="border-t pt-3 space-y-3">
              <div>
                <Label className="text-xs">Parecer</Label>
                <Textarea
                  value={parecer}
                  onChange={(e) => {
                    setParecer(e.target.value);
                    setParecerError(false);
                  }}
                  placeholder="Justificativa (obrigatorio para recusa)"
                  rows={3}
                  className={`mt-1 ${parecerError ? "border-red-400" : ""}`}
                />
                {parecerError && (
                  <p className="text-xs text-red-500 mt-1">
                    Parecer obrigatorio para recusa
                  </p>
                )}
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full gap-1 text-red-600 border-red-200 hover:bg-red-50"
                  onClick={handleReject}
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" />
                  )}
                  Recusar
                </Button>
                <Button
                  size="sm"
                  className="rounded-full gap-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                  onClick={handleApprove}
                  disabled={isUpdating}
                >
                  {isUpdating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  Aprovar
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ComprasContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { perfilId, logout } = useAuth();
  const { setObraId, roleObra, obra } = useObra();

  useEffect(() => {
    if (id) setObraId(id);
  }, [id, setObraId]);

  const {
    solicitacoes,
    isLoading,
    create,
    isCreating,
    update,
    isUpdating,
  } = useSolicitacoes(id);
  const { etapas } = useEtapas(id);
  const { insertBatch, deleteBySolicitacao } = useItensSolicitacao(undefined);

  const isFinanceiro = roleObra === RoleObra.ADMINISTRATIVO;
  const isGestor =
    roleObra === RoleObra.ENGENHEIRO_RESPONSAVEL ||
    roleObra === RoleObra.DIRETOR;

  const [tab, setTab] = useState<"minhas" | "pendentes" | "todas">("minhas");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterUrgencia, setFilterUrgencia] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [detailSol, setDetailSol] = useState<SolicitacaoCompra | null>(null);

  const [formTitulo, setFormTitulo] = useState("");
  const [formJustificativa, setFormJustificativa] = useState("");
  const [formUrgencia, setFormUrgencia] = useState<Urgencia>(Urgencia.NORMAL);
  const [formEtapaId, setFormEtapaId] = useState("");
  const [formItens, setFormItens] = useState<ItemForm[]>([newItemForm()]);

  const filtered = useMemo(() => {
    let data = solicitacoes;

    if (tab === "minhas") {
      data = data.filter((s) => s.criado_por === perfilId);
    } else if (tab === "pendentes") {
      data = data.filter(
        (s) =>
          s.status === StatusSolicitacao.PENDENTE_FINANCEIRO ||
          s.status === StatusSolicitacao.PENDENTE_GESTOR
      );
    }

    if (filterStatus) {
      data = data.filter((s) => s.status === filterStatus);
    }
    if (filterUrgencia) {
      data = data.filter((s) => s.urgencia === filterUrgencia);
    }

    return data;
  }, [solicitacoes, tab, filterStatus, filterUrgencia, perfilId]);

  const openNew = useCallback(() => {
    setFormTitulo("");
    setFormJustificativa("");
    setFormUrgencia(Urgencia.NORMAL);
    setFormEtapaId("");
    setFormItens([newItemForm()]);
    setFormOpen(true);
  }, []);

  const addItem = useCallback(() => {
    setFormItens((prev) => [...prev, newItemForm()]);
  }, []);

  const removeItem = useCallback((key: string) => {
    setFormItens((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((i) => i.key !== key);
    });
  }, []);

  const updateItem = useCallback(
    (key: string, field: keyof ItemForm, value: string) => {
      setFormItens((prev) =>
        prev.map((i) => (i.key === key ? { ...i, [field]: value } : i))
      );
    },
    []
  );

  const itemTotals = useMemo(
    () =>
      formItens.map((i) => {
        const qty = Number(i.quantidade) || 0;
        const unit = Number(i.valor_unitario) || 0;
        return qty * unit;
      }),
    [formItens]
  );

  const totalGeral = useMemo(
    () => itemTotals.reduce((sum, v) => sum + v, 0),
    [itemTotals]
  );

  function generateCodigo(): string {
    const count = solicitacoes.length + 1;
    return `COM-SC-${String(count).padStart(4, "0")}`;
  }

  async function handleSave(asDraft: boolean) {
    if (!id || !formTitulo.trim()) return;

    const codigo = generateCodigo();
    const status = asDraft
      ? StatusSolicitacao.RASCUNHO
      : StatusSolicitacao.PENDENTE_FINANCEIRO;

    const sol = await create({
      obra_id: id,
      codigo,
      etapa_id: formEtapaId || null,
      titulo: formTitulo,
      justificativa: formJustificativa || null,
      urgencia: formUrgencia,
      status,
      valor_total: totalGeral,
      observacao: null,
      parecer_financeiro: null,
      parecer_gestor: null,
    });

    const validItems = formItens.filter((i) => i.descricao.trim());
    if (validItems.length > 0) {
      await insertBatch(
        validItems.map((i) => ({
          solicitacao_id: sol.id,
          descricao: i.descricao,
          unidade: i.unidade,
          quantidade: Number(i.quantidade) || 1,
          valor_estimado: Number(i.valor_unitario) || null,
        }))
      );
    }

    setFormOpen(false);
  }

  async function handleApprove(
    solId: string,
    role: "financeiro" | "gestor"
  ) {
    if (role === "financeiro") {
      await update({
        id: solId,
        status: StatusSolicitacao.PENDENTE_GESTOR,
        aprovado_financeiro_por: perfilId,
      });
    } else {
      await update({
        id: solId,
        status: StatusSolicitacao.APROVADA,
        aprovado_gestor_por: perfilId,
      });
    }
  }

  async function handleReject(
    solId: string,
    role: "financeiro" | "gestor",
    parecer: string
  ) {
    if (role === "financeiro") {
      await update({
        id: solId,
        status: StatusSolicitacao.RECUSADA_FINANCEIRO,
        parecer_financeiro: parecer,
        aprovado_financeiro_por: perfilId,
      });
    } else {
      await update({
        id: solId,
        status: StatusSolicitacao.RECUSADA_GESTOR,
        parecer_gestor: parecer,
        aprovado_gestor_por: perfilId,
      });
    }
  }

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
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#1a2437]">
                <ShoppingCart className="h-4 w-4 text-white" />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-sm text-[#1a2437] tracking-tight">
                  {obra?.nome ?? "Obra"}
                </span>
                <span className="text-xs text-muted-foreground ml-2">
                  Compras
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
            Solicitacoes de Compra
          </h1>
          <Button
            size="sm"
            className="rounded-full gap-1 text-xs bg-[#f15f38] hover:bg-[#d94e2a] text-white"
            onClick={openNew}
          >
            <Plus className="h-3.5 w-3.5" />
            Nova Solicitacao
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex rounded-full border overflow-hidden">
            {(["minhas", "pendentes", "todas"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-1.5 text-xs font-medium transition-colors ${
                  tab === t
                    ? "bg-[#1a2437] text-white"
                    : "bg-background text-muted-foreground hover:bg-muted"
                }`}
              >
                {t === "minhas"
                  ? "Minhas"
                  : t === "pendentes"
                    ? "Pendentes"
                    : "Todas"}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={filterStatus}
              onValueChange={(v) =>
                setFilterStatus(v === "__all__" ? "" : v)
              }
            >
              <SelectTrigger className="h-8 w-[150px] text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Todos</SelectItem>
                {Object.values(StatusSolicitacao).map((s) => (
                  <SelectItem key={s} value={s}>
                    {statusLabel(s)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={filterUrgencia}
              onValueChange={(v) =>
                setFilterUrgencia(v === "__all__" ? "" : v)
              }
            >
              <SelectTrigger className="h-8 w-[130px] text-xs">
                <SelectValue placeholder="Urgencia" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Todas</SelectItem>
                {Object.values(Urgencia).map((u) => (
                  <SelectItem key={u} value={u}>
                    {urgenciaLabel(u)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {filtered.length === 0 && (
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="py-12 text-center">
              <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-[#dfdecb]">
                <ShoppingCart className="h-7 w-7 text-[#1a2437]" />
              </div>
              <p className="text-sm font-medium text-[#1a2437]">
                Nenhuma solicitacao encontrada
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Crie uma nova solicitacao de compra.
              </p>
            </CardContent>
          </Card>
        )}

        {filtered.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((sol) => (
              <Card
                key={sol.id}
                className="rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer"
                onClick={() => setDetailSol(sol)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {sol.codigo ?? "—"}
                        </span>
                        {urgenciaBadge(sol.urgencia)}
                      </div>
                      <p className="text-sm font-medium truncate">
                        {sol.titulo}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${statusColor(sol.status)}`}
                      >
                        {statusLabel(sol.status)}
                      </Badge>
                      <span className="text-sm font-mono font-bold text-[#1a2437]">
                        {formatBRL(sol.valor_total)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(sol.criado_em).toLocaleDateString("pt-BR")}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailSol(sol);
                      }}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={formOpen} onOpenChange={() => setFormOpen(false)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-[#1a2437]">
              Nova Solicitacao de Compra
            </DialogTitle>
            <DialogDescription>
              Preencha os dados e adicione os itens da solicitacao.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="text-xs">Etapa Vinculada</Label>
              <Select
                value={formEtapaId}
                onValueChange={(v) =>
                  setFormEtapaId(v === "__none__" ? "" : v)
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Nenhuma (opcional)" />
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
              <Label className="text-xs">Descricao Geral *</Label>
              <Input
                value={formTitulo}
                onChange={(e) => setFormTitulo(e.target.value)}
                placeholder="Ex: Materiais para fase de acabamento"
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Justificativa</Label>
              <Textarea
                value={formJustificativa}
                onChange={(e) => setFormJustificativa(e.target.value)}
                placeholder="Motivo da solicitacao"
                rows={2}
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Urgencia</Label>
              <Select
                value={formUrgencia}
                onValueChange={(v) => setFormUrgencia(v as Urgencia)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(Urgencia).map((u) => (
                    <SelectItem key={u} value={u}>
                      {urgenciaLabel(u)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="border-t pt-3">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Itens
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full gap-1 text-xs"
                  onClick={addItem}
                >
                  <Plus className="h-3 w-3" />
                  Adicionar Item
                </Button>
              </div>

              <div className="space-y-3">
                {formItens.map((item, idx) => (
                  <div
                    key={item.key}
                    className="border rounded-xl p-3 space-y-2 relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-muted-foreground">
                        Item {idx + 1}
                      </span>
                      {formItens.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-red-400 hover:text-red-600"
                          onClick={() => removeItem(item.key)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                    <div>
                      <Input
                        value={item.descricao}
                        onChange={(e) =>
                          updateItem(item.key, "descricao", e.target.value)
                        }
                        placeholder="Descricao do item"
                        className="text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      <div>
                        <Label className="text-[10px]">Qtd</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.quantidade}
                          onChange={(e) =>
                            updateItem(
                              item.key,
                              "quantidade",
                              e.target.value
                            )
                          }
                          className="mt-0.5 text-xs"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px]">Unidade</Label>
                        <Select
                          value={item.unidade}
                          onValueChange={(v) =>
                            updateItem(item.key, "unidade", v)
                          }
                        >
                          <SelectTrigger className="mt-0.5 text-xs h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {UNIDADES.map((u) => (
                              <SelectItem key={u} value={u}>
                                {u}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-[10px]">Val. Unit. R$</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.valor_unitario}
                          onChange={(e) =>
                            updateItem(
                              item.key,
                              "valor_unitario",
                              e.target.value
                            )
                          }
                          className="mt-0.5 text-xs"
                        />
                      </div>
                      <div>
                        <Label className="text-[10px]">Total</Label>
                        <Input
                          type="text"
                          value={formatBRL(itemTotals[idx] ?? 0)}
                          readOnly
                          className="mt-0.5 text-xs bg-muted"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end mt-3 gap-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase">
                  Total Geral
                </span>
                <span className="text-base font-mono font-bold text-[#1a2437]">
                  {formatBRL(totalGeral)}
                </span>
              </div>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => setFormOpen(false)}
              className="rounded-full"
            >
              Cancelar
            </Button>
            <Button
              variant="outline"
              onClick={() => handleSave(true)}
              disabled={!formTitulo.trim() || isCreating}
              className="rounded-full gap-1"
            >
              {isCreating && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Salvar Rascunho
            </Button>
            <Button
              onClick={() => handleSave(false)}
              disabled={!formTitulo.trim() || isCreating}
              className="rounded-full gap-1 bg-[#f15f38] hover:bg-[#d94e2a] text-white"
            >
              {isCreating && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Enviar para Aprovacao
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SolicitacaoDetailDialog
        open={!!detailSol}
        onClose={() => setDetailSol(null)}
        solicitacao={detailSol}
        canApproveFinanceiro={isFinanceiro}
        canApproveGestor={isGestor}
        onApprove={handleApprove}
        onReject={handleReject}
        isUpdating={isUpdating}
      />
    </div>
  );
}

export default function Compras() {
  return (
    <ObraProvider>
      <ComprasContent />
    </ObraProvider>
  );
}

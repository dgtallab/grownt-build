import { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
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
import {
  ArrowLeft,
  LogOut,
  Plus,
  ChevronDown,
  ChevronRight,
  Download,
  Loader2,
  AlertTriangle,
  Pencil,
  Building2,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { ObraProvider, useObra } from "@/providers/ObraContext";
import { useEtapas, type EtapaNode } from "@/hooks/useEtapas";
import { useMembros } from "@/hooks/useMembros";
import { StatusEtapa, RoleObra } from "@/lib/types";
import type { Etapa } from "@/lib/types";
import { templates } from "@/lib/templates-etapas";

function formatBRL(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function statusLabel(status: StatusEtapa): string {
  const map: Record<StatusEtapa, string> = {
    [StatusEtapa.NAO_INICIADA]: "Nao Iniciada",
    [StatusEtapa.EM_ANDAMENTO]: "Em Andamento",
    [StatusEtapa.CONCLUIDA]: "Concluida",
    [StatusEtapa.ATRASADA]: "Atrasada",
  };
  return map[status] ?? status;
}

function statusColor(status: StatusEtapa): string {
  const map: Record<StatusEtapa, string> = {
    [StatusEtapa.NAO_INICIADA]: "bg-gray-100 text-gray-600",
    [StatusEtapa.EM_ANDAMENTO]: "bg-blue-100 text-blue-700",
    [StatusEtapa.CONCLUIDA]: "bg-emerald-100 text-emerald-700",
    [StatusEtapa.ATRASADA]: "bg-red-100 text-red-700",
  };
  return map[status] ?? "bg-gray-100 text-gray-600";
}

function EtapaTreeRow({
  node,
  level,
  canEdit,
  onEdit,
}: {
  node: EtapaNode;
  level: number;
  canEdit: boolean;
  onEdit: (etapa: EtapaNode) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = node.children.length > 0;

  return (
    <>
      <tr className="border-b border-border hover:bg-muted/30 transition-colors">
        <td className="px-3 py-2.5 text-xs font-mono text-muted-foreground whitespace-nowrap">
          <span
            style={{ paddingLeft: `${level * 20}px` }}
            className="flex items-center gap-1"
          >
            {hasChildren ? (
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-0.5 hover:bg-muted rounded"
              >
                {expanded ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </button>
            ) : (
              <span className="w-4.5" />
            )}
            {node.codigo_eap ?? node.ordem}
          </span>
        </td>
        <td className="px-3 py-2.5 text-sm font-medium">{node.nome}</td>
        <td className="px-3 py-2.5 text-xs text-right font-mono">
          {formatBRL(node.custo_planejado)}
        </td>
        <td className="px-3 py-2.5 text-xs text-center">
          {node.data_inicio_prevista ?? "—"}
        </td>
        <td className="px-3 py-2.5 text-xs text-center">
          {node.data_fim_prevista ?? "—"}
        </td>
        <td className="px-3 py-2.5 text-xs text-right">{node.peso}%</td>
        <td className="px-3 py-2.5">
          <Badge
            variant="outline"
            className={`text-[10px] ${statusColor(node.status)}`}
          >
            {statusLabel(node.status)}
          </Badge>
        </td>
        <td className="px-3 py-2.5 text-right">
          {canEdit && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onEdit(node)}
            >
              <Pencil className="h-3 w-3" />
            </Button>
          )}
        </td>
      </tr>
      {expanded &&
        node.children.map((child) => (
          <EtapaTreeRow
            key={child.id}
            node={child}
            level={level + 1}
            canEdit={canEdit}
            onEdit={onEdit}
          />
        ))}
    </>
  );
}

function EtapaMobileCard({
  node,
  level,
  canEdit,
  onEdit,
}: {
  node: EtapaNode;
  level: number;
  canEdit: boolean;
  onEdit: (etapa: EtapaNode) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = node.children.length > 0;

  return (
    <div style={{ marginLeft: `${level * 12}px` }}>
      <Card className="rounded-2xl shadow-sm mb-2">
        <CardContent className="p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              {hasChildren && (
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="p-0.5 shrink-0"
                >
                  {expanded ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-muted-foreground">
                  {node.codigo_eap ?? node.ordem}
                </span>
                <p className="text-sm font-medium truncate">{node.nome}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Badge
                variant="outline"
                className={`text-[10px] ${statusColor(node.status)}`}
              >
                {statusLabel(node.status)}
              </Badge>
              {canEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onEdit(node)}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span>{formatBRL(node.custo_planejado)}</span>
            <span>Peso {node.peso}%</span>
            {node.data_inicio_prevista && (
              <span>{node.data_inicio_prevista}</span>
            )}
          </div>
        </CardContent>
      </Card>
      {expanded &&
        node.children.map((child) => (
          <EtapaMobileCard
            key={child.id}
            node={child}
            level={level + 1}
            canEdit={canEdit}
            onEdit={onEdit}
          />
        ))}
    </div>
  );
}

interface EtapaFormData {
  codigo_eap: string;
  nome: string;
  etapa_pai_id: string;
  custo_planejado: string;
  data_inicio_prevista: string;
  data_fim_prevista: string;
  peso: string;
  unidade: string;
  quantidade: string;
  responsavel_id: string;
  status: StatusEtapa;
}

const emptyForm: EtapaFormData = {
  codigo_eap: "",
  nome: "",
  etapa_pai_id: "",
  custo_planejado: "",
  data_inicio_prevista: "",
  data_fim_prevista: "",
  peso: "",
  unidade: "",
  quantidade: "",
  responsavel_id: "",
  status: StatusEtapa.NAO_INICIADA,
};

const UNIDADES = ["un", "m", "m2", "m3", "kg", "t", "vb", "cj", "pç"];

function EtapaFormDialog({
  open,
  onClose,
  etapa,
  flatEtapas,
  membros,
  obraId,
  onCreate,
  onUpdate,
  isCreating,
  isUpdating,
}: {
  open: boolean;
  onClose: () => void;
  etapa: EtapaNode | null;
  flatEtapas: Etapa[];
  membros: { id: string; perfil_usuario_id: string; nome?: string }[];
  obraId: string;
  onCreate: (input: Omit<Etapa, "id" | "criado_em" | "atualizado_em">) => Promise<unknown>;
  onUpdate: (input: Partial<Etapa> & { id: string }) => Promise<unknown>;
  isCreating: boolean;
  isUpdating: boolean;
}) {
  const [form, setForm] = useState<EtapaFormData>(emptyForm);
  const isEditing = etapa !== null;
  const busy = isCreating || isUpdating;

  useEffect(() => {
    if (etapa) {
      setForm({
        codigo_eap: etapa.codigo_eap ?? "",
        nome: etapa.nome,
        etapa_pai_id: etapa.etapa_pai_id ?? "",
        custo_planejado: String(etapa.custo_planejado ?? 0),
        data_inicio_prevista: etapa.data_inicio_prevista ?? "",
        data_fim_prevista: etapa.data_fim_prevista ?? "",
        peso: String(etapa.peso ?? 0),
        unidade: etapa.unidade ?? "",
        quantidade: String(etapa.quantidade ?? ""),
        responsavel_id: etapa.responsavel_id ?? "",
        status: etapa.status,
      });
    } else {
      const nextOrdem = flatEtapas.length + 1;
      setForm({
        ...emptyForm,
        codigo_eap: `${nextOrdem}.0`,
      });
    }
  }, [etapa, flatEtapas.length]);

  const set = (key: keyof EtapaFormData, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const parentOptions = flatEtapas.filter(
    (e) => !etapa || e.id !== etapa.id
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      obra_id: obraId,
      etapa_pai_id: form.etapa_pai_id || null,
      codigo_eap: form.codigo_eap || null,
      nome: form.nome,
      descricao: null,
      ordem: flatEtapas.length + 1,
      peso: Number(form.peso) || 0,
      custo_planejado: Number(form.custo_planejado) || 0,
      unidade: form.unidade || null,
      quantidade: form.quantidade ? Number(form.quantidade) : null,
      responsavel_id: form.responsavel_id || null,
      status: form.status,
      data_inicio_prevista: form.data_inicio_prevista || null,
      data_fim_prevista: form.data_fim_prevista || null,
      data_inicio_real: null,
      data_fim_real: null,
    };

    if (isEditing && etapa) {
      await onUpdate({ id: etapa.id, ...payload });
    } else {
      await onCreate(payload);
    }
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#1a2437]">
            {isEditing ? "Editar Etapa" : "Nova Etapa"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize os dados da etapa."
              : "Preencha os dados da nova etapa."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Codigo EAP</Label>
              <Input
                value={form.codigo_eap}
                onChange={(e) => set("codigo_eap", e.target.value)}
                placeholder="1.0"
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Peso %</Label>
              <Input
                type="number"
                step="0.1"
                value={form.peso}
                onChange={(e) => set("peso", e.target.value)}
                placeholder="0"
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs">Nome</Label>
            <Input
              value={form.nome}
              onChange={(e) => set("nome", e.target.value)}
              placeholder="Nome da etapa"
              required
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-xs">Etapa Pai</Label>
            <Select
              value={form.etapa_pai_id}
              onValueChange={(v) => set("etapa_pai_id", v === "__none__" ? "" : v)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Nenhuma (raiz)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Nenhuma (raiz)</SelectItem>
                {parentOptions.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.codigo_eap ?? e.ordem} - {e.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs">Custo Planejado (R$)</Label>
            <Input
              type="number"
              step="0.01"
              value={form.custo_planejado}
              onChange={(e) => set("custo_planejado", e.target.value)}
              placeholder="0,00"
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Inicio Previsto</Label>
              <Input
                type="date"
                value={form.data_inicio_prevista}
                onChange={(e) => set("data_inicio_prevista", e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Fim Previsto</Label>
              <Input
                type="date"
                value={form.data_fim_prevista}
                onChange={(e) => set("data_fim_prevista", e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Unidade</Label>
              <Select
                value={form.unidade}
                onValueChange={(v) => set("unidade", v === "__none__" ? "" : v)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">Nenhuma</SelectItem>
                  {UNIDADES.map((u) => (
                    <SelectItem key={u} value={u}>
                      {u}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Quantidade</Label>
              <Input
                type="number"
                step="0.01"
                value={form.quantidade}
                onChange={(e) => set("quantidade", e.target.value)}
                placeholder="0"
                className="mt-1"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs">Responsavel</Label>
            <Select
              value={form.responsavel_id}
              onValueChange={(v) =>
                set("responsavel_id", v === "__none__" ? "" : v)
              }
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Nenhum</SelectItem>
                {membros.map((m) => (
                  <SelectItem key={m.id} value={m.perfil_usuario_id}>
                    {m.nome ?? m.perfil_usuario_id}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isEditing && (
            <div>
              <Label className="text-xs">Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => set("status", v as StatusEtapa)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(StatusEtapa).map((s) => (
                    <SelectItem key={s} value={s}>
                      {statusLabel(s)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-full"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!form.nome || busy}
              className="rounded-full bg-[#f15f38] hover:bg-[#d94e2a] text-white"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {isEditing ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ImportTemplateDialog({
  open,
  onClose,
  onImport,
  isImporting,
}: {
  open: boolean;
  onClose: () => void;
  onImport: (templateKey: "vertical" | "horizontal") => void;
  isImporting: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[#1a2437]">
            Importar Template
          </DialogTitle>
          <DialogDescription>
            Selecione o template de etapas para importar. Voce podera ajustar custos e datas depois.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Card
            className="rounded-2xl shadow-sm cursor-pointer hover:shadow-md transition-all hover:border-[#f15f38]/50"
            onClick={() => !isImporting && onImport("vertical")}
          >
            <CardContent className="p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1a2437] flex items-center justify-center shrink-0">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1a2437]">
                  {templates.vertical.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {templates.vertical.description}
                </p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {templates.vertical.data.length} etapas
                </p>
              </div>
            </CardContent>
          </Card>
          <Card
            className="rounded-2xl shadow-sm cursor-pointer hover:shadow-md transition-all hover:border-[#f15f38]/50"
            onClick={() => !isImporting && onImport("horizontal")}
          >
            <CardContent className="p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#f15f38] flex items-center justify-center shrink-0">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1a2437]">
                  {templates.horizontal.label}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {templates.horizontal.description}
                </p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {templates.horizontal.data.length} etapas
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
        {isImporting && (
          <div className="flex items-center justify-center py-3 gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-[#f15f38]" />
            <span className="text-sm text-muted-foreground">Importando...</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function EtapasContent() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { setObraId, roleObra, obra } = useObra();

  useEffect(() => {
    if (id) setObraId(id);
  }, [id, setObraId]);

  const {
    etapas,
    tree,
    rootWeightSum,
    isLoading,
    create,
    isCreating,
    update,
    isUpdating,
    importTemplate,
    isImporting,
  } = useEtapas(id);
  const { membros } = useMembros(id);

  const canEdit = roleObra === RoleObra.ENGENHEIRO_RESPONSAVEL;

  const [formOpen, setFormOpen] = useState(false);
  const [editingEtapa, setEditingEtapa] = useState<EtapaNode | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const membrosForSelect = useMemo(
    () =>
      membros.map((m) => ({
        id: m.id,
        perfil_usuario_id: m.perfil_usuario_id,
        nome: m.perfil_usuario_id,
      })),
    [membros]
  );

  const handleEdit = useCallback((node: EtapaNode) => {
    setEditingEtapa(node);
    setFormOpen(true);
  }, []);

  const handleNew = useCallback(() => {
    setEditingEtapa(null);
    setFormOpen(true);
  }, []);

  const handleImport = useCallback(
    async (key: "vertical" | "horizontal") => {
      if (!id) return;
      const templateData = templates[key].data;

      const roots = templateData.filter((e) => !e.parentCodigo);
      const rootPayload = roots.map((item) => ({
        obra_id: id,
        etapa_pai_id: null,
        codigo_eap: item.codigo_eap,
        nome: item.nome,
        peso: item.peso,
        custo_planejado: 0,
        ordem: item.ordem,
        status: StatusEtapa.NAO_INICIADA as const,
        unidade: null,
        quantidade: null,
        responsavel_id: null,
        descricao: null,
        data_inicio_prevista: null,
        data_fim_prevista: null,
        data_inicio_real: null,
        data_fim_real: null,
      }));

      const insertedRoots = await importTemplate(rootPayload);

      const codeToId = new Map<string, string>();
      for (const r of insertedRoots) {
        if (r.codigo_eap) codeToId.set(r.codigo_eap, r.id);
      }

      const children = templateData.filter((e) => e.parentCodigo);
      if (children.length > 0) {
        const childPayload = children.map((item) => ({
          obra_id: id,
          etapa_pai_id: item.parentCodigo ? (codeToId.get(item.parentCodigo) ?? null) : null,
          codigo_eap: item.codigo_eap,
          nome: item.nome,
          peso: item.peso,
          custo_planejado: 0,
          ordem: item.ordem,
          status: StatusEtapa.NAO_INICIADA as const,
          unidade: null,
          quantidade: null,
          responsavel_id: null,
          descricao: null,
          data_inicio_prevista: null,
          data_fim_prevista: null,
          data_inicio_real: null,
          data_fim_real: null,
        }));
        await importTemplate(childPayload);
      }

      setImportOpen(false);
    },
    [id, importTemplate]
  );

  const weightWarning = rootWeightSum !== 100 && tree.length > 0;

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
              data-testid="button-back"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="Grownt" className="h-8 sm:hidden" />
            <div className="flex items-center gap-2">
              <img src={`${import.meta.env.BASE_URL}assets/logo-grownt.png`} alt="Grownt" className="h-7 hidden sm:block" />
              <div className="hidden sm:block">
                <span className="font-bold text-sm text-[#1a2437] tracking-tight">
                  {obra?.nome ?? "Obra"}
                </span>
                <span className="text-xs text-muted-foreground ml-2">
                  Etapas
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
          <div>
            <h1
              className="text-xl font-bold text-[#1a2437]"
              style={{ fontFamily: "var(--app-font-display)" }}
            >
              Etapas da Obra
            </h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              {weightWarning && (
                <Badge
                  variant="outline"
                  className="text-[10px] bg-amber-100 text-amber-700 gap-1"
                >
                  <AlertTriangle className="h-3 w-3" />
                  Soma dos pesos: {rootWeightSum.toFixed(1)}% (esperado 100%)
                </Badge>
              )}
              {!weightWarning && tree.length > 0 && (
                <Badge
                  variant="outline"
                  className="text-[10px] bg-emerald-100 text-emerald-700"
                >
                  Pesos: {rootWeightSum.toFixed(1)}%
                </Badge>
              )}
            </div>
          </div>
          {canEdit && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full gap-1 text-xs"
                onClick={() => setImportOpen(true)}
              >
                <Download className="h-3.5 w-3.5" />
                Importar Template
              </Button>
              <Button
                size="sm"
                className="rounded-full gap-1 text-xs bg-[#f15f38] hover:bg-[#d94e2a] text-white"
                onClick={handleNew}
              >
                <Plus className="h-3.5 w-3.5" />
                Nova Etapa
              </Button>
            </div>
          )}
        </div>

        {tree.length === 0 && (
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="py-12 text-center">
              <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-[#dfdecb]">
                <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="Grownt" className="h-7 w-7" />
              </div>
              <p className="text-sm font-medium text-[#1a2437]">
                Nenhuma etapa cadastrada
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {canEdit
                  ? "Importe um template ou crie etapas manualmente."
                  : "Aguarde o engenheiro responsavel cadastrar as etapas."}
              </p>
            </CardContent>
          </Card>
        )}

        {tree.length > 0 && (
          <>
            <Card className="rounded-3xl shadow-sm hidden md:block">
              <CardContent className="px-0 py-2">
                <div className="overflow-x-auto">
                  <table className="w-full text-left" data-testid="tabela-etapas">
                    <thead>
                      <tr className="border-b-2 border-border">
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-24">
                          EAP
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Nome
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-right">
                          Custo Plan.
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-center">
                          Inicio
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-center">
                          Fim
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider text-right w-16">
                          Peso
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider w-24">
                          Status
                        </th>
                        <th className="px-3 py-2 w-10" />
                      </tr>
                    </thead>
                    <tbody>
                      {tree.map((node) => (
                        <EtapaTreeRow
                          key={node.id}
                          node={node}
                          level={0}
                          canEdit={canEdit}
                          onEdit={handleEdit}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="md:hidden space-y-1">
              {tree.map((node) => (
                <EtapaMobileCard
                  key={node.id}
                  node={node}
                  level={0}
                  canEdit={canEdit}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          </>
        )}
      </main>

      <EtapaFormDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingEtapa(null);
        }}
        etapa={editingEtapa}
        flatEtapas={etapas}
        membros={membrosForSelect}
        obraId={id!}
        onCreate={create}
        onUpdate={update}
        isCreating={isCreating}
        isUpdating={isUpdating}
      />

      <ImportTemplateDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImport}
        isImporting={isImporting}
      />
    </div>
  );
}

export default function Etapas() {
  return (
    <ObraProvider>
      <EtapasContent />
    </ObraProvider>
  );
}

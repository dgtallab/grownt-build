import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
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
  HardHat,
  LogOut,
  Plus,
  Search,
  Loader2,
  Pencil,
  Truck,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { useFornecedores } from "@/hooks/useFornecedores";
import { useObras } from "@/hooks/useObras";
import { TipoFornecedor } from "@/lib/types";
import type { Fornecedor, ResumoObra } from "@/lib/types";
import {
  formatCNPJorCPF,
  validateCNPJorCPF,
  formatPhone,
} from "@/lib/cnpj";

function tipoLabel(tipo: TipoFornecedor): string {
  const map: Record<TipoFornecedor, string> = {
    [TipoFornecedor.MATERIAL]: "Material",
    [TipoFornecedor.SERVICO]: "Servico",
    [TipoFornecedor.MAO_DE_OBRA]: "Mao de Obra",
    [TipoFornecedor.MISTO]: "Misto",
  };
  return map[tipo] ?? tipo;
}

function tipoColor(tipo: TipoFornecedor): string {
  const map: Record<TipoFornecedor, string> = {
    [TipoFornecedor.MATERIAL]: "bg-blue-100 text-blue-700",
    [TipoFornecedor.SERVICO]: "bg-purple-100 text-purple-700",
    [TipoFornecedor.MAO_DE_OBRA]: "bg-amber-100 text-amber-700",
    [TipoFornecedor.MISTO]: "bg-gray-100 text-gray-600",
  };
  return map[tipo] ?? "bg-gray-100 text-gray-600";
}

interface FornecedorFormData {
  razao_social: string;
  nome_fantasia: string;
  cnpj: string;
  tipo: TipoFornecedor;
  telefone: string;
  email: string;
  endereco: string;
  banco: string;
  agencia: string;
  conta: string;
  chave_pix: string;
  observacoes: string;
  obra_id: string;
}

const emptyForm: FornecedorFormData = {
  razao_social: "",
  nome_fantasia: "",
  cnpj: "",
  tipo: TipoFornecedor.MATERIAL,
  telefone: "",
  email: "",
  endereco: "",
  banco: "",
  agencia: "",
  conta: "",
  chave_pix: "",
  observacoes: "",
  obra_id: "",
};

export default function Fornecedores() {
  const navigate = useNavigate();
  const { isAdmin, logout } = useAuth();
  const obrasQuery = useObras();
  const obras: ResumoObra[] = obrasQuery.data ?? [];

  const firstObraId = obras[0]?.id;
  const [selectedObraId, setSelectedObraId] = useState<string>("");
  const activeObraId = selectedObraId || firstObraId;

  const {
    fornecedores,
    isLoading,
    create,
    isCreating,
    update,
    isUpdating,
    checkCnpjExists,
  } = useFornecedores(activeObraId);

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Fornecedor | null>(null);
  const [form, setForm] = useState<FornecedorFormData>(emptyForm);
  const [cnpjError, setCnpjError] = useState("");
  const [cnpjValidationError, setCnpjValidationError] = useState("");

  const filtered = useMemo(() => {
    if (!search.trim()) return fornecedores;
    const q = search.toLowerCase();
    return fornecedores.filter(
      (f) =>
        f.razao_social.toLowerCase().includes(q) ||
        (f.cnpj && f.cnpj.includes(q.replace(/\D/g, ""))) ||
        (f.nome_fantasia && f.nome_fantasia.toLowerCase().includes(q))
    );
  }, [fornecedores, search]);

  const set = useCallback(
    (key: keyof FornecedorFormData, value: string) =>
      setForm((prev) => ({ ...prev, [key]: value })),
    []
  );

  const openNew = useCallback(() => {
    setEditing(null);
    setForm({ ...emptyForm, obra_id: activeObraId || "" });
    setCnpjError("");
    setCnpjValidationError("");
    setFormOpen(true);
  }, [activeObraId]);

  const openEdit = useCallback(
    (f: Fornecedor) => {
      setEditing(f);
      setForm({
        razao_social: f.razao_social,
        nome_fantasia: f.nome_fantasia ?? "",
        cnpj: f.cnpj ? formatCNPJorCPF(f.cnpj) : "",
        tipo: f.tipo,
        telefone: f.telefone ? formatPhone(f.telefone) : "",
        email: f.email ?? "",
        endereco: f.endereco ?? "",
        banco: f.banco ?? "",
        agencia: f.agencia ?? "",
        conta: f.conta ?? "",
        chave_pix: f.chave_pix ?? "",
        observacoes: f.observacoes ?? "",
        obra_id: f.obra_id,
      });
      setCnpjError("");
      setCnpjValidationError("");
      setFormOpen(true);
    },
    []
  );

  const handleCnpjChange = useCallback((value: string) => {
    const formatted = formatCNPJorCPF(value);
    setForm((prev) => ({ ...prev, cnpj: formatted }));
    setCnpjError("");
    const digits = value.replace(/\D/g, "");
    if (digits.length === 11 || digits.length === 14) {
      if (!validateCNPJorCPF(value)) {
        setCnpjValidationError("CNPJ/CPF invalido - digitos verificadores incorretos");
      } else {
        setCnpjValidationError("");
      }
    } else {
      setCnpjValidationError("");
    }
  }, []);

  const handlePhoneChange = useCallback((value: string) => {
    setForm((prev) => ({ ...prev, telefone: formatPhone(value) }));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const digits = form.cnpj.replace(/\D/g, "");

    if (digits && !validateCNPJorCPF(digits)) {
      setCnpjValidationError("CNPJ/CPF invalido - digitos verificadores incorretos");
      return;
    }

    if (digits) {
      const exists = await checkCnpjExists(digits, editing?.id);
      if (exists) {
        setCnpjError("CNPJ/CPF ja cadastrado para esta obra");
        return;
      }
    }

    const payload = {
      obra_id: form.obra_id || activeObraId!,
      razao_social: form.razao_social,
      nome_fantasia: form.nome_fantasia || null,
      cnpj: digits || null,
      tipo: form.tipo,
      telefone: form.telefone.replace(/\D/g, "") || null,
      email: form.email || null,
      endereco: form.endereco || null,
      banco: form.banco || null,
      agencia: form.agencia || null,
      conta: form.conta || null,
      chave_pix: form.chave_pix || null,
      observacoes: form.observacoes || null,
    };

    if (editing) {
      await update({ id: editing.id, ...payload });
    } else {
      await create(payload);
    }
    setFormOpen(false);
    setEditing(null);
  }

  const busy = isCreating || isUpdating;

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
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#1a2437]">
                <Truck className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-sm text-[#1a2437] tracking-tight hidden sm:inline">
                Fornecedores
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

      <main className="container max-w-6xl mx-auto px-4 py-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h1
            className="text-xl font-bold text-[#1a2437]"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            Fornecedores
          </h1>
          <div className="flex items-center gap-2">
            {obras.length > 1 && (
              <Select
                value={selectedObraId || activeObraId || ""}
                onValueChange={setSelectedObraId}
              >
                <SelectTrigger className="w-[180px] h-9 text-xs">
                  <SelectValue placeholder="Selecione obra" />
                </SelectTrigger>
                <SelectContent>
                  {obras.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {isAdmin && (
              <Button
                size="sm"
                className="rounded-full gap-1 text-xs bg-[#f15f38] hover:bg-[#d94e2a] text-white"
                onClick={openNew}
              >
                <Plus className="h-3.5 w-3.5" />
                Novo Fornecedor
              </Button>
            )}
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por razao social, CNPJ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#f15f38]" />
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <Card className="rounded-3xl shadow-sm">
            <CardContent className="py-12 text-center">
              <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-[#dfdecb]">
                <Truck className="h-7 w-7 text-[#1a2437]" />
              </div>
              <p className="text-sm font-medium text-[#1a2437]">
                {search
                  ? "Nenhum fornecedor encontrado"
                  : "Nenhum fornecedor cadastrado"}
              </p>
            </CardContent>
          </Card>
        )}

        {!isLoading && filtered.length > 0 && (
          <>
            <Card className="rounded-3xl shadow-sm hidden md:block">
              <CardContent className="px-0 py-2">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b-2 border-border">
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Razao Social
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Nome Fantasia
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          CNPJ/CPF
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Tipo
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Telefone
                        </th>
                        <th className="px-3 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-3 py-2 w-10" />
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((f) => (
                        <tr
                          key={f.id}
                          className="border-b border-border hover:bg-muted/30 transition-colors"
                        >
                          <td className="px-3 py-2.5 text-sm font-medium">
                            {f.razao_social}
                          </td>
                          <td className="px-3 py-2.5 text-sm text-muted-foreground">
                            {f.nome_fantasia ?? "—"}
                          </td>
                          <td className="px-3 py-2.5 text-xs font-mono">
                            {f.cnpj ? formatCNPJorCPF(f.cnpj) : "—"}
                          </td>
                          <td className="px-3 py-2.5">
                            <Badge
                              variant="outline"
                              className={`text-[10px] ${tipoColor(f.tipo)}`}
                            >
                              {tipoLabel(f.tipo)}
                            </Badge>
                          </td>
                          <td className="px-3 py-2.5 text-xs">
                            {f.telefone ? formatPhone(f.telefone) : "—"}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-muted-foreground truncate max-w-[160px]">
                            {f.email ?? "—"}
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            {isAdmin && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7"
                                onClick={() => openEdit(f)}
                              >
                                <Pencil className="h-3 w-3" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="md:hidden space-y-2">
              {filtered.map((f) => (
                <Card key={f.id} className="rounded-2xl shadow-sm">
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {f.razao_social}
                        </p>
                        {f.nome_fantasia && (
                          <p className="text-xs text-muted-foreground truncate">
                            {f.nome_fantasia}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${tipoColor(f.tipo)}`}
                        >
                          {tipoLabel(f.tipo)}
                        </Badge>
                        {isAdmin && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => openEdit(f)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      {f.cnpj && (
                        <span className="font-mono">
                          {formatCNPJorCPF(f.cnpj)}
                        </span>
                      )}
                      {f.telefone && <span>{formatPhone(f.telefone)}</span>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </main>

      <Dialog open={formOpen} onOpenChange={() => setFormOpen(false)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-[#1a2437]">
              {editing ? "Editar Fornecedor" : "Novo Fornecedor"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Atualize os dados do fornecedor."
                : "Preencha os dados do novo fornecedor."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-xs">Razao Social *</Label>
              <Input
                value={form.razao_social}
                onChange={(e) => set("razao_social", e.target.value)}
                required
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Nome Fantasia</Label>
              <Input
                value={form.nome_fantasia}
                onChange={(e) => set("nome_fantasia", e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">CNPJ/CPF</Label>
              <Input
                value={form.cnpj}
                onChange={(e) => handleCnpjChange(e.target.value)}
                placeholder="00.000.000/0000-00"
                className="mt-1 font-mono"
              />
              {cnpjValidationError && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {cnpjValidationError}
                </p>
              )}
              {cnpjError && (
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {cnpjError}
                </p>
              )}
            </div>

            <div>
              <Label className="text-xs">Tipo</Label>
              <Select
                value={form.tipo}
                onValueChange={(v) => set("tipo", v)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(TipoFornecedor).map((t) => (
                    <SelectItem key={t} value={t}>
                      {tipoLabel(t)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Telefone</Label>
                <Input
                  value={form.telefone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Endereco</Label>
              <Input
                value={form.endereco}
                onChange={(e) => set("endereco", e.target.value)}
                className="mt-1"
              />
            </div>

            <div className="border-t pt-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Dados Bancarios
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Banco</Label>
                  <Input
                    value={form.banco}
                    onChange={(e) => set("banco", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Agencia</Label>
                  <Input
                    value={form.agencia}
                    onChange={(e) => set("agencia", e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <Label className="text-xs">Conta</Label>
                  <Input
                    value={form.conta}
                    onChange={(e) => set("conta", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Chave PIX</Label>
                  <Input
                    value={form.chave_pix}
                    onChange={(e) => set("chave_pix", e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label className="text-xs">Observacoes</Label>
              <Textarea
                value={form.observacoes}
                onChange={(e) => set("observacoes", e.target.value)}
                rows={3}
                className="mt-1"
              />
            </div>

            {!editing && obras.length > 1 && (
              <div>
                <Label className="text-xs">Obra</Label>
                <Select
                  value={form.obra_id || activeObraId || ""}
                  onValueChange={(v) => set("obra_id", v)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {obras.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.nome}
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
                onClick={() => setFormOpen(false)}
                className="rounded-full"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={!form.razao_social || busy || !!cnpjValidationError}
                className="rounded-full bg-[#f15f38] hover:bg-[#d94e2a] text-white"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                {editing ? "Salvar" : "Criar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

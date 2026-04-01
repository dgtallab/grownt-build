import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/providers/AuthProvider";
import type { LancamentoFinanceiro } from "@/lib/types";

export function useLancamentos(obraId: string | undefined) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const { perfilId } = useAuth();

  const listQuery = useQuery<LancamentoFinanceiro[]>({
    queryKey: ["lancamentos", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lancamentos_financeiros")
        .select("*")
        .eq("obra_id", obraId!)
        .order("data_competencia", { ascending: false });

      if (error) throw error;
      return (data ?? []) as LancamentoFinanceiro[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (
      input: Omit<LancamentoFinanceiro, "id" | "criado_em" | "atualizado_em" | "registrado_por">
    ) => {
      if (!perfilId) throw new Error("Perfil do usuario nao encontrado");

      const { data, error } = await supabase
        .from("lancamentos_financeiros")
        .insert({ ...input, registrado_por: perfilId })
        .select()
        .single();

      if (error) throw error;
      return data as LancamentoFinanceiro;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lancamentos", obraId] });
      queryClient.invalidateQueries({ queryKey: ["obras"] });
    },
  });

  const createBatch = async (
    inputs: Omit<LancamentoFinanceiro, "id" | "criado_em" | "atualizado_em" | "registrado_por">[]
  ) => {
    if (!perfilId) throw new Error("Perfil do usuario nao encontrado");

    const rows = inputs.map((input) => ({ ...input, registrado_por: perfilId }));
    const { data, error } = await supabase
      .from("lancamentos_financeiros")
      .insert(rows)
      .select();

    if (error) throw error;
    queryClient.invalidateQueries({ queryKey: ["lancamentos", obraId] });
    queryClient.invalidateQueries({ queryKey: ["obras"] });
    return data as LancamentoFinanceiro[];
  };

  const updateMutation = useMutation({
    mutationFn: async (
      { id, ...updates }: Partial<LancamentoFinanceiro> & { id: string }
    ) => {
      const { data, error } = await supabase
        .from("lancamentos_financeiros")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as LancamentoFinanceiro;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lancamentos", obraId] });
      queryClient.invalidateQueries({ queryKey: ["obras"] });
    },
  });

  return {
    lancamentos: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    error: listQuery.error,
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    createBatch,
    update: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
}

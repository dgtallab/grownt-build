import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/providers/AuthProvider";
import type { SolicitacaoCompra, ItemSolicitacao } from "@/lib/types";

export function useSolicitacoes(obraId: string | undefined) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const { perfilId } = useAuth();

  const listQuery = useQuery<SolicitacaoCompra[]>({
    queryKey: ["solicitacoes", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("solicitacoes_compra")
        .select("*")
        .eq("obra_id", obraId!)
        .order("criado_em", { ascending: false });

      if (error) throw error;
      return (data ?? []) as SolicitacaoCompra[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (
      input: Omit<SolicitacaoCompra, "id" | "criado_em" | "atualizado_em" | "criado_por" | "aprovado_financeiro_por" | "aprovado_gestor_por">
    ) => {
      if (!perfilId) throw new Error("Perfil do usuario nao encontrado");

      const { data, error } = await supabase
        .from("solicitacoes_compra")
        .insert({ ...input, criado_por: perfilId })
        .select()
        .single();

      if (error) throw error;
      return data as SolicitacaoCompra;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["solicitacoes", obraId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (
      { id, ...updates }: Partial<SolicitacaoCompra> & { id: string }
    ) => {
      const { data, error } = await supabase
        .from("solicitacoes_compra")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as SolicitacaoCompra;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["solicitacoes", obraId] });
    },
  });

  return {
    solicitacoes: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    error: listQuery.error,
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    update: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
  };
}

export function useItensSolicitacao(solicitacaoId: string | undefined) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  const listQuery = useQuery<ItemSolicitacao[]>({
    queryKey: ["itens_solicitacao", solicitacaoId],
    enabled: !!solicitacaoId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("itens_solicitacao")
        .select("*")
        .eq("solicitacao_id", solicitacaoId!)
        .order("criado_em", { ascending: true });

      if (error) throw error;
      return (data ?? []) as ItemSolicitacao[];
    },
  });

  const insertBatch = async (
    items: Omit<ItemSolicitacao, "id" | "criado_em">[]
  ) => {
    if (items.length === 0) return [];
    const { data, error } = await supabase
      .from("itens_solicitacao")
      .insert(items)
      .select();

    if (error) throw error;
    queryClient.invalidateQueries({
      queryKey: ["itens_solicitacao", solicitacaoId],
    });
    return data as ItemSolicitacao[];
  };

  const deleteBySolicitacao = async (sid: string) => {
    const { error } = await supabase
      .from("itens_solicitacao")
      .delete()
      .eq("solicitacao_id", sid);

    if (error) throw error;
    queryClient.invalidateQueries({
      queryKey: ["itens_solicitacao", sid],
    });
  };

  return {
    itens: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    insertBatch,
    deleteBySolicitacao,
  };
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/providers/AuthProvider";
import type { Fornecedor } from "@/lib/types";

export function useFornecedores(obraId: string | undefined) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const { perfilId } = useAuth();

  const listQuery = useQuery<Fornecedor[]>({
    queryKey: ["fornecedores", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fornecedores")
        .select("*")
        .eq("obra_id", obraId!)
        .order("razao_social", { ascending: true });

      if (error) throw error;
      return (data ?? []) as Fornecedor[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (
      input: Omit<Fornecedor, "id" | "criado_em" | "criado_por">
    ) => {
      if (!perfilId) throw new Error("Perfil do usuario nao encontrado");

      const { data, error } = await supabase
        .from("fornecedores")
        .insert({ ...input, criado_por: perfilId })
        .select()
        .single();

      if (error) throw error;
      return data as Fornecedor;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fornecedores", obraId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (
      { id, ...updates }: Partial<Fornecedor> & { id: string }
    ) => {
      const { data, error } = await supabase
        .from("fornecedores")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Fornecedor;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fornecedores", obraId] });
    },
  });

  return {
    fornecedores: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    error: listQuery.error,
    create: createMutation.mutateAsync,
    update: updateMutation.mutateAsync,
  };
}

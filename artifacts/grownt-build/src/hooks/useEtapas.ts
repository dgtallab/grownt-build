import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import type { Etapa } from "@/lib/types";

export function useEtapas(obraId: string | undefined) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  const listQuery = useQuery<Etapa[]>({
    queryKey: ["etapas", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("etapas")
        .select("*")
        .eq("obra_id", obraId!)
        .order("ordem", { ascending: true });

      if (error) throw error;
      return (data ?? []) as Etapa[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (input: Omit<Etapa, "id" | "criado_em" | "atualizado_em">) => {
      const { data, error } = await supabase
        .from("etapas")
        .insert(input)
        .select()
        .single();

      if (error) throw error;
      return data as Etapa;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etapas", obraId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Etapa> & { id: string }) => {
      const { data, error } = await supabase
        .from("etapas")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Etapa;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etapas", obraId] });
    },
  });

  const importTemplateMutation = useMutation({
    mutationFn: async (etapas: Omit<Etapa, "id" | "criado_em" | "atualizado_em">[]) => {
      const { data, error } = await supabase
        .from("etapas")
        .insert(etapas)
        .select();

      if (error) throw error;
      return (data ?? []) as Etapa[];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etapas", obraId] });
    },
  });

  return {
    etapas: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    error: listQuery.error,
    create: createMutation.mutateAsync,
    update: updateMutation.mutateAsync,
    importTemplate: importTemplateMutation.mutateAsync,
  };
}

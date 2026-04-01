import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import { useAuth } from "@/providers/AuthProvider";
import type { AvancoFisico } from "@/lib/types";

export function useAvancos(etapaId: string | undefined) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const { perfilId } = useAuth();

  const listQuery = useQuery<AvancoFisico[]>({
    queryKey: ["avancos", etapaId],
    enabled: !!etapaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("avancos_fisicos")
        .select("*")
        .eq("etapa_id", etapaId!)
        .order("data_registro", { ascending: false });

      if (error) throw error;
      return (data ?? []) as AvancoFisico[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (
      input: Omit<AvancoFisico, "id" | "criado_em" | "registrado_por">
    ) => {
      if (!perfilId) throw new Error("Perfil do usuario nao encontrado");

      const { data, error } = await supabase
        .from("avancos_fisicos")
        .insert({ ...input, registrado_por: perfilId })
        .select()
        .single();

      if (error) throw error;
      return data as AvancoFisico;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["avancos", etapaId] });
      queryClient.invalidateQueries({ queryKey: ["etapas"] });
      queryClient.invalidateQueries({ queryKey: ["obras"] });
    },
  });

  return {
    avancos: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    error: listQuery.error,
    create: createMutation.mutateAsync,
  };
}

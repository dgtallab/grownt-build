import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import type { ObraMembro } from "@/lib/types";

export function useMembros(obraId: string | undefined) {
  const supabase = useSupabase();

  const listQuery = useQuery<ObraMembro[]>({
    queryKey: ["membros", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("obra_membros")
        .select("*")
        .eq("obra_id", obraId!)
        .eq("ativo", true);

      if (error) throw error;
      return (data ?? []) as ObraMembro[];
    },
  });

  return {
    membros: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    error: listQuery.error,
  };
}

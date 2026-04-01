import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import type { CategoriaDespesa } from "@/lib/types";

export function useCategorias() {
  const supabase = useSupabase();

  const listQuery = useQuery<CategoriaDespesa[]>({
    queryKey: ["categorias"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categorias_despesa")
        .select("*")
        .order("nome", { ascending: true });

      if (error) throw error;
      return (data ?? []) as CategoriaDespesa[];
    },
  });

  return {
    categorias: listQuery.data ?? [],
    isLoading: listQuery.isLoading,
    error: listQuery.error,
  };
}

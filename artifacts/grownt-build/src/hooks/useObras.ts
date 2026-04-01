import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import type { ResumoObra, Obra } from "@/lib/types";

export function useObras() {
  const supabase = useSupabase();

  const listQuery = useQuery<ResumoObra[]>({
    queryKey: ["obras"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vw_resumo_obra")
        .select("*");

      if (error) throw error;
      return (data ?? []) as ResumoObra[];
    },
  });

  return listQuery;
}

export function useObraById(id: string | undefined) {
  const supabase = useSupabase();

  return useQuery<Obra | null>({
    queryKey: ["obras", id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("obras")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data as Obra | null;
    },
  });
}

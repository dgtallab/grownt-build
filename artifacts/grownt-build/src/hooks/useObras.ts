import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import type { ResumoObra, Obra } from "@/lib/types";

function normalizeResumo(row: Record<string, unknown>): ResumoObra {
  return {
    id: (row.id ?? row.obra_id ?? "") as string,
    nome: (row.nome ?? "") as string,
    tipo: (String(row.tipo ?? "").toUpperCase()) as ResumoObra["tipo"],
    status: (String(row.status ?? "").toUpperCase()) as ResumoObra["status"],
    endereco: (row.endereco ?? null) as string | null,
    cidade: (row.cidade ?? null) as string | null,
    uf: (row.uf ?? null) as string | null,
    orcamento_previsto: (row.orcamento_previsto ?? null) as number | null,
    percentual_fisico: (row.percentual_fisico ?? null) as number | null,
    percentual_financeiro: (row.percentual_financeiro ?? null) as number | null,
    desvio: (row.desvio ?? null) as number | null,
    total_gasto: (row.total_gasto ?? null) as number | null,
    engenheiro_responsavel: (row.engenheiro_responsavel ?? null) as string | null,
  };
}

export function useObras() {
  const supabase = useSupabase();

  const listQuery = useQuery<ResumoObra[]>({
    queryKey: ["obras"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vw_resumo_obra")
        .select("*");

      if (error) throw error;
      const rows = data ?? [];
      if (rows.length > 0) {
        console.log("[useObras] raw columns:", Object.keys(rows[0]));
        console.log("[useObras] raw first row:", JSON.stringify(rows[0]));
      }
      return rows.map((row) => normalizeResumo(row as Record<string, unknown>));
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
      if (!data) return null;
      const row = data as Record<string, unknown>;
      return {
        ...row,
        tipo: String(row.tipo ?? "").toUpperCase(),
        status: String(row.status ?? "").toUpperCase(),
      } as Obra;
    },
  });
}

import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import type { ResumoObra, Obra } from "@/lib/types";

function normalizeResumo(row: Record<string, unknown>): ResumoObra {
  const id = (row.obra_id ?? row.id ?? "") as string;
  return {
    id,
    nome: (row.nome ?? "") as string,
    tipo: row.tipo ? (String(row.tipo).toUpperCase() as ResumoObra["tipo"]) : ("VERTICAL" as ResumoObra["tipo"]),
    status: (String(row.status ?? "PLANEJAMENTO").toUpperCase()) as ResumoObra["status"],
    endereco: (row.endereco ?? null) as string | null,
    cidade: (row.cidade ?? null) as string | null,
    uf: (row.uf ?? null) as string | null,
    orcamento_previsto: (row.orcamento_previsto ?? row.orcamento_total_planejado ?? null) as number | null,
    percentual_fisico: (row.percentual_fisico ?? null) as number | null,
    percentual_financeiro: (row.percentual_financeiro ?? null) as number | null,
    desvio: (row.desvio ?? null) as number | null,
    total_gasto: (row.total_gasto ?? null) as number | null,
    engenheiro_responsavel: (row.engenheiro_responsavel ?? null) as string | null,
  };
}

export { normalizeResumo };

export function useObras() {
  const supabase = useSupabase();

  const listQuery = useQuery<ResumoObra[]>({
    queryKey: ["obras"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vw_resumo_obra")
        .select("*");

      if (error) throw error;
      return (data ?? []).map((row) => normalizeResumo(row as Record<string, unknown>));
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
        tipo: String(row.tipo ?? "VERTICAL").toUpperCase(),
        status: String(row.status ?? "PLANEJAMENTO").toUpperCase(),
      } as Obra;
    },
  });
}

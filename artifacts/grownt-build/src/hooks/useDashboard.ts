import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import type { ResumoObra, DetalheEtapa, AvancoTimeline } from "@/lib/types";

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

export function useDashboardResumo(obraId: string | undefined) {
  const supabase = useSupabase();

  return useQuery<ResumoObra | null>({
    queryKey: ["dashboard-resumo", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      let { data, error } = await supabase
        .from("vw_resumo_obra")
        .select("*")
        .eq("id", obraId!)
        .maybeSingle();

      if (!data && !error) {
        const fallback = await supabase
          .from("vw_resumo_obra")
          .select("*")
          .eq("obra_id", obraId!)
          .maybeSingle();
        data = fallback.data;
        error = fallback.error;
      }

      if (error) throw error;
      if (!data) return null;
      return normalizeResumo(data as Record<string, unknown>);
    },
  });
}

export function useDashboardEtapas(obraId: string | undefined) {
  const supabase = useSupabase();

  return useQuery<DetalheEtapa[]>({
    queryKey: ["dashboard-etapas", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("vw_detalhe_etapas")
        .select("*")
        .eq("obra_id", obraId!)
        .order("ordem", { ascending: true });

      if (error) throw error;
      return ((data ?? []) as Record<string, unknown>[]).map((e) => ({
        ...(e as unknown as DetalheEtapa),
        status: String(e.status ?? "").toUpperCase() as DetalheEtapa["status"],
        sub_etapas: ((e.sub_etapas ?? []) as Record<string, unknown>[]).map((s) => ({
          ...(s as unknown as DetalheEtapa),
          status: String(s.status ?? "").toUpperCase() as DetalheEtapa["status"],
        })),
      }));
    },
  });
}

export function useDashboardTimeline(obraId: string | undefined) {
  const supabase = useSupabase();

  return useQuery<AvancoTimeline[]>({
    queryKey: ["dashboard-timeline", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("avancos_fisicos")
        .select(`
          id,
          etapa_id,
          percentual,
          data_registro,
          observacao,
          etapas!inner(nome),
          perfis_usuario!avancos_fisicos_registrado_por_fkey(nome_exibicao)
        `)
        .eq("etapas.obra_id", obraId!)
        .order("data_registro", { ascending: false })
        .limit(5);

      if (error) throw error;

      return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
        id: row.id as string,
        etapa_id: row.etapa_id as string,
        etapa_nome: ((row.etapas as Record<string, unknown>)?.nome as string) ?? "",
        percentual: row.percentual as number,
        data_registro: row.data_registro as string,
        observacao: (row.observacao as string) ?? null,
        registrado_por_nome:
          ((row.perfis_usuario as Record<string, unknown>)?.nome_exibicao as string) ?? "",
        foto_url: null,
      }));
    },
  });
}

export function useDashboardSolicitacoesPendentes(obraId: string | undefined) {
  const supabase = useSupabase();

  return useQuery<number>({
    queryKey: ["dashboard-solicitacoes-pendentes", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("solicitacoes_compra")
        .select("id", { count: "exact", head: true })
        .eq("obra_id", obraId!)
        .in("status", [
          "PENDENTE_FINANCEIRO", "PENDENTE_GESTOR",
          "pendente_financeiro", "pendente_gestor",
        ]);

      if (error) throw error;
      return count ?? 0;
    },
  });
}

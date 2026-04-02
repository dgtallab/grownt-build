import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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
    estado: (row.estado ?? null) as string | null,
    orcamento_total_planejado: (row.orcamento_total_planejado ?? null) as number | null,
    percentual_fisico: (row.percentual_fisico ?? null) as number | null,
    percentual_financeiro: (row.percentual_financeiro ?? null) as number | null,
    desvio: (row.desvio ?? null) as number | null,
    total_gasto: (row.total_gasto ?? null) as number | null,
    engenheiro_responsavel: (row.engenheiro_responsavel ?? null) as string | null,
  };
}

export { normalizeResumo };

export interface CreateObraInput {
  nome: string;
  tipo: string;
  subtipo: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  area_total_m2?: number;
  num_unidades?: number;
  num_pavimentos?: number;
  cnpj_spe?: string;
  orcamento_total_planejado: number;
  data_inicio_prevista?: string;
  data_fim_prevista?: string;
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
      return (data ?? []).map((row) => normalizeResumo(row as Record<string, unknown>));
    },
  });

  return listQuery;
}

export function useCreateObra() {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateObraInput) => {
      const payload: Record<string, unknown> = {
        nome: input.nome,
        tipo: input.tipo.toLowerCase(),
        subtipo: input.subtipo.toLowerCase(),
        status: "planejamento",
        orcamento_total_planejado: input.orcamento_total_planejado ?? 0,
      };

      if (input.endereco) payload.endereco = input.endereco;
      if (input.cidade) payload.cidade = input.cidade;
      if (input.estado) payload.estado = input.estado;
      if (input.area_total_m2) payload.area_total_m2 = input.area_total_m2;
      if (input.num_unidades) payload.num_unidades = input.num_unidades;
      if (input.num_pavimentos) payload.num_pavimentos = input.num_pavimentos;
      if (input.cnpj_spe) payload.cnpj_spe = input.cnpj_spe;
      if (input.data_inicio_prevista) payload.data_inicio_prevista = input.data_inicio_prevista;
      if (input.data_fim_prevista) payload.data_fim_prevista = input.data_fim_prevista;

      const { data, error } = await supabase
        .from("obras")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data as Obra;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["obras"] });
    },
  });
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
        subtipo: String(row.subtipo ?? "RESIDENCIAL").toUpperCase(),
        status: String(row.status ?? "PLANEJAMENTO").toUpperCase(),
      } as Obra;
    },
  });
}

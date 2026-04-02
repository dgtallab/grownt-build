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

export interface CreateObraInput {
  nome: string;
  tipo: string;
  endereco?: string;
  cidade?: string;
  uf?: string;
  area_total_m2?: number;
  orcamento_previsto?: number;
  data_inicio?: string;
  data_previsao_termino?: string;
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
        status: "planejamento",
      };

      const optionalFields: Array<[string, unknown]> = [
        ["endereco", input.endereco],
        ["cidade", input.cidade],
        ["uf", input.uf],
        ["area_total_m2", input.area_total_m2],
        ["orcamento_previsto", input.orcamento_previsto],
        ["orcamento_total_planejado", input.orcamento_previsto],
        ["data_inicio", input.data_inicio],
        ["data_previsao_termino", input.data_previsao_termino],
      ];

      for (const [key, value] of optionalFields) {
        if (value !== undefined && value !== null && value !== "") {
          payload[key] = value;
        }
      }

      let result = await supabase
        .from("obras")
        .insert(payload)
        .select()
        .single();

      if (result.error?.message?.includes("schema cache")) {
        const safePayload: Record<string, unknown> = {
          nome: payload.nome,
          tipo: payload.tipo,
          status: payload.status,
        };
        const safeFields = ["endereco", "cidade", "area_total_m2", "orcamento_previsto",
          "orcamento_total_planejado", "data_inicio", "data_previsao_termino"];
        for (const key of safeFields) {
          if (payload[key] !== undefined) safePayload[key] = payload[key];
        }
        result = await supabase
          .from("obras")
          .insert(safePayload)
          .select()
          .single();
      }

      const { data, error } = result;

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
        status: String(row.status ?? "PLANEJAMENTO").toUpperCase(),
      } as Obra;
    },
  });
}

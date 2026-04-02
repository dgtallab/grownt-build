import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import { format, parseISO, startOfMonth, eachMonthOfInterval } from "date-fns";

export interface CurvaSPoint {
  mes: string;
  fisicoAcumulado: number;
  financeiroAcumulado: number;
  bandUpper: number;
  bandLower: number;
}

export function useCurvaS(obraId: string | undefined) {
  const supabase = useSupabase();

  return useQuery<CurvaSPoint[]>({
    queryKey: ["curva-s", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const [avancosRes, lancamentosRes, obraRes, etapasRes] = await Promise.all([
        supabase
          .from("avancos_fisicos")
          .select("percentual, data_registro, etapa_id, etapas!inner(obra_id, peso)")
          .eq("etapas.obra_id", obraId!)
          .order("data_registro", { ascending: true }),
        supabase
          .from("lancamentos_financeiros")
          .select("valor, data_vencimento, status")
          .eq("obra_id", obraId!)
          .in("status", ["PAGO", "APROVADO"])
          .order("data_vencimento", { ascending: true }),
        supabase
          .from("vw_resumo_obra")
          .select("orcamento_total_planejado")
          .eq("obra_id", obraId!)
          .maybeSingle(),
        supabase
          .from("etapas")
          .select("id, peso, etapa_pai_id")
          .eq("obra_id", obraId!),
      ]);

      if (avancosRes.error) throw avancosRes.error;
      if (lancamentosRes.error) throw lancamentosRes.error;
      if (etapasRes.error) throw etapasRes.error;

      const avancosRaw = (avancosRes.data ?? []) as unknown as Array<{
        percentual: number;
        data_registro: string;
        etapa_id: string;
        etapas: { obra_id: string; peso: number } | { obra_id: string; peso: number }[];
      }>;
      const avancos = avancosRaw.map((a) => ({
        ...a,
        etapas: Array.isArray(a.etapas) ? a.etapas[0] : a.etapas,
      }));

      const allEtapas = (etapasRes.data ?? []) as Array<{
        id: string;
        peso: number;
        etapa_pai_id: string | null;
      }>;

      const rootEtapas = allEtapas.filter((e) => !e.etapa_pai_id);
      const totalPeso = rootEtapas.reduce((s, e) => s + (e.peso ?? 0), 0) || 1;

      const pesoByEtapa = new Map<string, number>();
      for (const e of rootEtapas) {
        pesoByEtapa.set(e.id, e.peso ?? 0);
      }

      const lancamentos = (lancamentosRes.data ?? []) as Array<{
        valor: number;
        data_vencimento: string;
        status: string;
      }>;

      const orcamento = (obraRes.data as { orcamento_total_planejado: number } | null)?.orcamento_total_planejado ?? 0;

      if (avancos.length === 0 && lancamentos.length === 0) return [];

      const allDates: Date[] = [];
      for (const a of avancos) {
        if (a.data_registro) allDates.push(parseISO(a.data_registro));
      }
      for (const l of lancamentos) {
        if (l.data_vencimento) allDates.push(parseISO(l.data_vencimento));
      }

      if (allDates.length === 0) return [];

      allDates.sort((a, b) => a.getTime() - b.getTime());
      const minDate = startOfMonth(allDates[0]);
      const maxDate = startOfMonth(allDates[allDates.length - 1]);
      const months = eachMonthOfInterval({ start: minDate, end: maxDate });

      const latestPercentByEtapaByMonth = new Map<string, Map<string, number>>();

      for (const a of avancos) {
        const monthKey = format(startOfMonth(parseISO(a.data_registro)), "yyyy-MM");

        if (!latestPercentByEtapaByMonth.has(a.etapa_id)) {
          latestPercentByEtapaByMonth.set(a.etapa_id, new Map());
        }
        const etapaMonths = latestPercentByEtapaByMonth.get(a.etapa_id)!;
        const existing = etapaMonths.get(monthKey);
        if (existing === undefined || a.percentual > existing) {
          etapaMonths.set(monthKey, a.percentual);
        }
      }

      const gastoByMonth = new Map<string, number>();
      for (const l of lancamentos) {
        const monthKey = format(startOfMonth(parseISO(l.data_vencimento)), "yyyy-MM");
        gastoByMonth.set(monthKey, (gastoByMonth.get(monthKey) ?? 0) + l.valor);
      }

      const result: CurvaSPoint[] = [];
      let financeiroAcum = 0;
      const currentPercentByEtapa = new Map<string, number>();

      for (const month of months) {
        const monthKey = format(month, "yyyy-MM");

        for (const [etapaId, monthsMap] of latestPercentByEtapaByMonth) {
          const val = monthsMap.get(monthKey);
          if (val !== undefined) {
            currentPercentByEtapa.set(etapaId, val);
          }
        }

        let fisicoAcum = 0;
        for (const [etapaId, perc] of currentPercentByEtapa) {
          const peso = pesoByEtapa.get(etapaId) ?? 0;
          fisicoAcum += (perc / 100) * (peso / totalPeso) * 100;
        }

        financeiroAcum += gastoByMonth.get(monthKey) ?? 0;
        const financeiroPerc = orcamento > 0 ? (financeiroAcum / orcamento) * 100 : 0;

        const fisico = Math.round(fisicoAcum * 10) / 10;
        const financeiro = Math.round(financeiroPerc * 10) / 10;

        result.push({
          mes: format(month, "MM/yyyy"),
          fisicoAcumulado: fisico,
          financeiroAcumulado: financeiro,
          bandUpper: Math.max(fisico, financeiro),
          bandLower: Math.min(fisico, financeiro),
        });
      }

      return result;
    },
  });
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSupabase } from "@/hooks/useSupabase";
import type { Etapa } from "@/lib/types";

export interface EtapaNode extends Etapa {
  children: EtapaNode[];
}

function buildTree(flat: Etapa[]): EtapaNode[] {
  const map = new Map<string, EtapaNode>();
  const roots: EtapaNode[] = [];

  for (const e of flat) {
    map.set(e.id, { ...e, children: [] });
  }

  for (const e of flat) {
    const node = map.get(e.id)!;
    if (e.etapa_pai_id && map.has(e.etapa_pai_id)) {
      map.get(e.etapa_pai_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortByOrdem = (a: EtapaNode, b: EtapaNode) => a.ordem - b.ordem;
  roots.sort(sortByOrdem);
  for (const node of map.values()) {
    node.children.sort(sortByOrdem);
  }

  return roots;
}

export function useEtapas(obraId: string | undefined) {
  const supabase = useSupabase();
  const queryClient = useQueryClient();

  const listQuery = useQuery<Etapa[]>({
    queryKey: ["etapas", obraId],
    enabled: !!obraId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("etapas")
        .select("*")
        .eq("obra_id", obraId!)
        .order("ordem", { ascending: true });

      if (error) throw error;
      return ((data ?? []) as Record<string, unknown>[]).map((row) => ({
        ...(row as unknown as Etapa),
        status: String(row.status ?? "NAO_INICIADA").toUpperCase() as Etapa["status"],
      }));
    },
  });

  const tree = buildTree(listQuery.data ?? []);

  const rootWeightSum = tree.reduce((sum, e) => sum + (e.peso ?? 0), 0);

  const createMutation = useMutation({
    mutationFn: async (input: Omit<Etapa, "id" | "criado_em" | "atualizado_em">) => {
      const { data, error } = await supabase
        .from("etapas")
        .insert(input)
        .select()
        .single();

      if (error) throw error;
      return data as Etapa;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etapas", obraId] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Etapa> & { id: string }) => {
      const { data, error } = await supabase
        .from("etapas")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Etapa;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etapas", obraId] });
    },
  });

  const importTemplateMutation = useMutation({
    mutationFn: async (etapas: Omit<Etapa, "id" | "criado_em" | "atualizado_em">[]) => {
      const { data, error } = await supabase
        .from("etapas")
        .insert(etapas)
        .select();

      if (error) throw error;
      return (data ?? []) as Etapa[];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etapas", obraId] });
    },
  });

  return {
    etapas: listQuery.data ?? [],
    tree,
    rootWeightSum,
    isLoading: listQuery.isLoading,
    error: listQuery.error,
    create: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    update: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    importTemplate: importTemplateMutation.mutateAsync,
    isImporting: importTemplateMutation.isPending,
  };
}

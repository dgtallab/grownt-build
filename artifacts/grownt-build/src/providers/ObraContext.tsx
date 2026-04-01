import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useSupabase } from "@/hooks/useSupabase";
import type { Obra, ObraMembro, RoleObra } from "@/lib/types";

interface ObraContextValue {
  obra: Obra | null;
  membro: ObraMembro | null;
  roleObra: RoleObra | null;
  loading: boolean;
  setObraId: (id: string) => void;
}

const ObraContext = createContext<ObraContextValue | null>(null);

export function ObraProvider({ children }: { children: ReactNode }) {
  const { keycloakSub } = useAuth();
  const supabase = useSupabase();
  const [obraId, setObraId] = useState<string | null>(null);
  const [obra, setObra] = useState<Obra | null>(null);
  const [membro, setMembro] = useState<ObraMembro | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!obraId || !keycloakSub) {
      setObra(null);
      setMembro(null);
      return;
    }

    setLoading(true);

    Promise.all([
      supabase.from("obras").select("*").eq("id", obraId).maybeSingle(),
      supabase
        .from("obra_membros")
        .select("*")
        .eq("obra_id", obraId)
        .eq("keycloak_user_id", keycloakSub)
        .eq("ativo", true)
        .maybeSingle(),
    ])
      .then(([obraRes, membroRes]) => {
        setObra((obraRes.data as Obra) ?? null);
        setMembro((membroRes.data as ObraMembro) ?? null);
      })
      .catch((err) => {
        console.error("Erro ao carregar obra", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [obraId, keycloakSub, supabase]);

  return (
    <ObraContext.Provider
      value={{
        obra,
        membro,
        roleObra: (membro?.role as RoleObra) ?? null,
        loading,
        setObraId,
      }}
    >
      {children}
    </ObraContext.Provider>
  );
}

export function useObra() {
  const ctx = useContext(ObraContext);
  if (!ctx) {
    throw new Error("useObra must be used within ObraProvider");
  }
  return ctx;
}

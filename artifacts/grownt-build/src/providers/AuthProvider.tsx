import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import keycloak from "@/lib/keycloak";
import { getSupabaseClient } from "@/lib/supabase";

const SYSTEM_ROLES = ["OBRAS_ADMIN", "OBRAS_USUARIO"] as const;

interface AuthContextValue {
  loading: boolean;
  authenticated: boolean;
  perfilId: string | null;
  keycloakSub: string | null;
  userName: string | null;
  userEmail: string | null;
  isAdmin: boolean;
  roles: string[];
  hasRole: (role: string) => boolean;
  supabase: SupabaseClient | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractRoles(): string[] {
  const parsed = keycloak.tokenParsed;
  if (!parsed) return [];

  const clientRoles =
    (parsed.resource_access?.["grownt-build"]?.roles as string[] | undefined) ??
    [];
  if (clientRoles.length > 0) return clientRoles;

  return (parsed.realm_access?.roles as string[] | undefined) ?? [];
}

function hasSystemRole(roles: string[]): boolean {
  return roles.some((r) => (SYSTEM_ROLES as readonly string[]).includes(r));
}

async function syncPerfil(
  sb: SupabaseClient,
  sub: string,
  name: string,
  email: string
): Promise<string | null> {
  const { data: existing, error: selectErr } = await sb
    .from("perfis_usuario")
    .select("id")
    .eq("keycloak_user_id", sub)
    .maybeSingle();

  if (selectErr) {
    console.warn("syncPerfil select failed:", selectErr.message);
    return null;
  }

  if (existing) {
    await sb
      .from("perfis_usuario")
      .update({ nome_exibicao: name, email })
      .eq("id", existing.id);
    return existing.id as string;
  }

  const { data: inserted, error: insertErr } = await sb
    .from("perfis_usuario")
    .insert({ keycloak_user_id: sub, nome_exibicao: name, email })
    .select("id")
    .single();

  if (insertErr) {
    console.warn("syncPerfil insert failed:", insertErr.message);
    return null;
  }

  return inserted ? (inserted.id as string) : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [perfilId, setPerfilId] = useState<string | null>(null);
  const [supabaseClient, setSupabaseClient] =
    useState<SupabaseClient | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let cancelled = false;

    keycloak
      .init({
        onLoad: "login-required",
        checkLoginIframe: false,
        pkceMethod: "S256",
      })
      .then(async (auth) => {
        if (cancelled) return;

        setAuthenticated(auth);
        if (auth && keycloak.token) {
          const userRoles = extractRoles();
          console.log("[Auth] tokenParsed.resource_access:", JSON.stringify(keycloak.tokenParsed?.resource_access));
          console.log("[Auth] tokenParsed.realm_access:", JSON.stringify(keycloak.tokenParsed?.realm_access));
          console.log("[Auth] extracted roles:", userRoles);
          setRoles(userRoles);

          const sb = getSupabaseClient();
          setSupabaseClient(sb);

          if (hasSystemRole(userRoles)) {
            try {
              const sub = keycloak.tokenParsed?.sub ?? "";
              const name =
                (keycloak.tokenParsed?.name as string) ??
                (keycloak.tokenParsed?.preferred_username as string) ??
                "";
              const email = (keycloak.tokenParsed?.email as string) ?? "";
              const id = await syncPerfil(sb, sub, name, email);
              if (!cancelled) setPerfilId(id);
            } catch (e) {
              console.warn("syncPerfil failed (non-blocking):", e);
            }
          }
        }
        if (!cancelled) setLoading(false);
      })
      .catch((err) => {
        console.error("Keycloak init failed", err);
        if (!cancelled) setLoading(false);
      });

    intervalRef.current = setInterval(() => {
      keycloak
        .updateToken(30)
        .then((refreshed) => {
          if (refreshed) {
            setRoles(extractRoles());
          }
        })
        .catch(() => {
          keycloak.login();
        });
    }, 20_000);

    return () => {
      cancelled = true;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const logout = useCallback(() => {
    keycloak.logout();
  }, []);

  const hasRole = useCallback(
    (role: string) => roles.includes(role),
    [roles]
  );

  const value: AuthContextValue = {
    loading,
    authenticated,
    perfilId,
    keycloakSub: keycloak.tokenParsed?.sub ?? null,
    userName:
      (keycloak.tokenParsed?.name as string) ??
      (keycloak.tokenParsed?.preferred_username as string) ??
      null,
    userEmail: (keycloak.tokenParsed?.email as string) ?? null,
    isAdmin: roles.includes("OBRAS_ADMIN"),
    roles,
    hasRole,
    supabase: supabaseClient,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

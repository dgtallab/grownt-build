import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type Keycloak from "keycloak-js";
import keycloakInstance from "@/lib/keycloak";

interface KeycloakContextValue {
  keycloak: Keycloak;
  initialized: boolean;
  authenticated: boolean;
  token: string | undefined;
  userName: string | undefined;
  userEmail: string | undefined;
  login: () => void;
  logout: () => void;
}

const KeycloakContext = createContext<KeycloakContextValue | null>(null);

export function KeycloakProvider({ children }: { children: ReactNode }) {
  const [initialized, setInitialized] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    keycloakInstance
      .init({
        onLoad: "login-required",
        checkLoginIframe: false,
      })
      .then((auth) => {
        setAuthenticated(auth);
        setInitialized(true);
      })
      .catch((err) => {
        console.error("Keycloak init failed", err);
        setInitialized(true);
      });

    keycloakInstance.onTokenExpired = () => {
      keycloakInstance.updateToken(30).catch(() => {
        keycloakInstance.login();
      });
    };
  }, []);

  const login = useCallback(() => {
    keycloakInstance.login();
  }, []);

  const logout = useCallback(() => {
    keycloakInstance.logout();
  }, []);

  const value: KeycloakContextValue = {
    keycloak: keycloakInstance,
    initialized,
    authenticated,
    token: keycloakInstance.token,
    userName: keycloakInstance.tokenParsed?.preferred_username as string | undefined,
    userEmail: keycloakInstance.tokenParsed?.email as string | undefined,
    login,
    logout,
  };

  return (
    <KeycloakContext.Provider value={value}>{children}</KeycloakContext.Provider>
  );
}

export function useKeycloak() {
  const context = useContext(KeycloakContext);
  if (!context) {
    throw new Error("useKeycloak must be used within a KeycloakProvider");
  }
  return context;
}

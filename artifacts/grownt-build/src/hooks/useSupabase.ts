import { useAuth } from "@/providers/AuthProvider";

export function useSupabase() {
  const { supabase } = useAuth();
  if (!supabase) {
    throw new Error("Supabase client not available. User may not be authenticated.");
  }
  return supabase;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/endpoints.js";
import { tokenStore } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [couple, setCouple] = useState(null);
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null); setCouple(null); setPartner(null);
      return;
    }
    try {
      const data = await authApi.me();
      setUser(data.user);
      setCouple(data.couple);
      setPartner(data.partner);
    } catch {
      tokenStore.clear();
      setUser(null); setCouple(null); setPartner(null);
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const signIn = useCallback(async (payload) => {
    const data = await authApi.login(payload);
    tokenStore.set(data.token);
    await refresh();
  }, [refresh]);

  const signUp = useCallback(async (payload) => {
    const data = await authApi.register(payload);
    tokenStore.set(data.token);
    await refresh();
  }, [refresh]);

  const signOut = useCallback(() => {
    tokenStore.clear();
    setUser(null); setCouple(null); setPartner(null);
  }, []);

  const value = useMemo(
    () => ({ user, couple, partner, loading, refresh, signIn, signUp, signOut }),
    [user, couple, partner, loading, refresh, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

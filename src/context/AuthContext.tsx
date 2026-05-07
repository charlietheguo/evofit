import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CompanionId, User } from "../types";
import {
  createUser,
  findUserByDisplayName,
  getUserById,
  loadSession,
  logout as clearSession,
  saveSession,
  upsertUser,
} from "../lib/storage";
import { trackEvent } from "../lib/analytics";

type AuthContextValue = {
  user: User | null;
  refresh: () => void;
  register: (displayName: string, email: string | null, starterCompanion: CompanionId) => void;
  login: (displayName: string) => { ok: true } | { ok: false; code: "not_found" };
  logout: () => void;
  saveUser: (u: User) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function readUserFromSession(): User | null {
  const s = loadSession();
  if (!s) return null;
  const u = getUserById(s.userId);
  if (!u) {
    saveSession(null);
    return null;
  }
  return u;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readUserFromSession());

  const refresh = useCallback(() => {
    setUser(readUserFromSession());
  }, []);

  const register = useCallback((displayName: string, email: string | null, starterCompanion: CompanionId) => {
    const u = createUser(displayName, email, starterCompanion);
    saveSession({ userId: u.id });
    setUser(u);
    trackEvent("user_signed_up", {
      user_id: u.id,
      display_name: u.display_name,
      has_email: Boolean(u.email),
      companion_id: u.companion_id,
    });
  }, []);

  const login = useCallback((displayName: string) => {
    const u = findUserByDisplayName(displayName);
    if (!u) return { ok: false as const, code: "not_found" as const };
    saveSession({ userId: u.id });
    setUser(u);
    return { ok: true as const };
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const saveUser = useCallback((u: User) => {
    upsertUser(u);
    setUser(u);
  }, []);

  const value = useMemo(
    () => ({ user, refresh, register, login, logout, saveUser }),
    [user, refresh, register, login, logout, saveUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

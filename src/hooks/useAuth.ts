import { useAuthStore } from "@/stores/authStore";

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const hydrated = useAuthStore((s) => s.hydrated);
  const setSession = useAuthStore((s) => s.setSession);
  const setRole = useAuthStore((s) => s.setRole);
  const clear = useAuthStore((s) => s.clear);
  return {
    user,
    token,
    role: user?.role ?? null,
    hydrated,
    isAuthenticated: !!token,
    setSession,
    setRole,
    clear,
  };
}

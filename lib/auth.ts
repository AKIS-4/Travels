const TOKEN_KEY = "voya_access_token";
const USER_KEY = "voya_user";
export const AUTH_COOKIE = "voya_logged_in";

export type UserRole = "customer" | "staff" | "owner";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: AuthUser;
};

function setSessionCookie(): void {
  if (typeof document === "undefined") return;
  // 7 days — mirrors typical JWT session length for client gate
  document.cookie = `${AUTH_COOKIE}=1; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

function clearSessionCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    const user = JSON.parse(raw) as AuthUser;
    if (!user.role) user.role = "customer";
    return user;
  } catch {
    return null;
  }
}

export function setAuth(data: AuthResponse): void {
  const user = {
    ...data.user,
    role: (data.user.role || "customer") as UserRole,
  };
  localStorage.setItem(TOKEN_KEY, data.access_token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  setSessionCookie();
  window.dispatchEvent(new Event("voya-auth-change"));
}

export function clearAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  clearSessionCookie();
  window.dispatchEvent(new Event("voya-auth-change"));
}

/** Keep cookie in sync with localStorage for users who signed in before cookies existed. */
export function syncAuthCookie(): void {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(TOKEN_KEY)) {
    setSessionCookie();
  } else {
    clearSessionCookie();
  }
}

export function isLoggedIn(): boolean {
  return Boolean(getToken());
}

export function isStaffRole(role?: string | null): boolean {
  return role === "staff" || role === "owner";
}

export function isOwnerRole(role?: string | null): boolean {
  return role === "owner";
}

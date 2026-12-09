const TOKEN_KEY = "voya_access_token";
const USER_KEY = "voya_user";
export const AUTH_COOKIE = "voya_logged_in";

export type BackofficeLevel = "master" | "owner";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  backofficeLevel: BackofficeLevel | null;
  created_at: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: AuthUser;
};

type StoredUser = AuthUser & {
  role?: string;
  backoffice_level?: string | null;
};

function setSessionCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE}=1; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

function clearSessionCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

function normalizeLevel(value: unknown): BackofficeLevel | null {
  if (value === "owner" || value === "master") return value;
  if (value === "staff") return "master";
  return null;
}

export function normalizeAuthUser(raw: StoredUser): AuthUser {
  const level =
    normalizeLevel(raw.backofficeLevel) ??
    normalizeLevel(raw.backoffice_level) ??
    normalizeLevel(raw.role);
  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    created_at: raw.created_at,
    backofficeLevel: level,
  };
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
    return normalizeAuthUser(JSON.parse(raw) as StoredUser);
  } catch {
    return null;
  }
}

export function setAuth(data: AuthResponse): void {
  const user = normalizeAuthUser(data.user as StoredUser);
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

export function hasBackofficeAccess(user?: Pick<AuthUser, "backofficeLevel"> | null): boolean {
  return user?.backofficeLevel === "master" || user?.backofficeLevel === "owner";
}

export function isOwnerAccess(user?: Pick<AuthUser, "backofficeLevel"> | null): boolean {
  return user?.backofficeLevel === "owner";
}

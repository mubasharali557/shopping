import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/** Server-side calls go straight to the backend; the browser goes through the /api proxy (next.config.mjs). */
export const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");
export const SESSION_COOKIE = "ss_admin_session";

export class BackendError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Raw backend GET. Throws BackendError on failure (no redirects). */
export async function request<T>(path: string, { admin = false } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (admin) {
    const token = cookies().get(SESSION_COOKIE)?.value;
    if (token) headers.cookie = `${SESSION_COOKIE}=${token}`;
  }
  let res: Response;
  try {
    // Always fresh data, so admin changes show up on the store immediately.
    res = await fetch(`${BACKEND_URL}${path}`, { headers, cache: "no-store" });
  } catch {
    throw new BackendError(503, `Cannot reach the backend at ${BACKEND_URL}. Is it running? (cd Backend && npm run dev)`);
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new BackendError(res.status, data.error || `Backend request failed (${res.status}): ${path}`);
  }
  return res.json() as Promise<T>;
}

/** Public storefront data. */
export function publicGet<T>(path: string) {
  return request<T>(path);
}

/** Public data that may not exist: returns null on 404. */
export async function publicGetOrNull<T>(path: string): Promise<T | null> {
  try {
    return await request<T>(path);
  } catch (err) {
    if (err instanceof BackendError && err.status === 404) return null;
    throw err;
  }
}

/** Admin data, sent with the visitor's session cookie. Signed out -> admin login page. */
export async function adminGet<T>(path: string): Promise<T> {
  try {
    return await request<T>(path, { admin: true });
  } catch (err) {
    if (err instanceof BackendError && err.status === 401) redirect("/admin-login");
    throw err;
  }
}

/** Admin data that may not exist: returns null on 404. */
export async function adminGetOrNull<T>(path: string): Promise<T | null> {
  try {
    return await adminGet<T>(path);
  } catch (err) {
    if (err instanceof BackendError && err.status === 404) return null;
    throw err;
  }
}

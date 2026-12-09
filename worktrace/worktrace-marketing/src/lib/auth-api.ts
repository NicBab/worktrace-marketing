export type Session = { redirectUrl: string; portal: "office" | "employee" | "customer" };
export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export async function authRequest<T>(path: string, body?: object, signal?: AbortSignal): Promise<T> {
  const base = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === "development" ? "http://localhost:5001/api/v1" : "");
  if (!base) throw new Error("Authentication service is not configured.");
  if (process.env.NODE_ENV === "production" && !base.startsWith("https://")) throw new Error("Authentication requires HTTPS.");
  const response = await fetch(`${base.replace(/\/$/, "")}/auth/${path}`, { method: body === undefined ? "GET" : "POST", credentials: "include", cache: "no-store", headers: body === undefined ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body), signal });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true) throw new ApiError(response.status, result?.message || "Authentication request failed.");
  return result.data as T;
}
export function enterPortal(session: Session) {
  const target = new URL(session.redirectUrl);
  if (target.protocol !== "https:" && !(process.env.NODE_ENV === "development" && target.protocol === "http:" && target.hostname === "localhost")) throw new Error("Invalid portal destination.");
  window.location.assign(target.href);
}

import { authFetch } from "@/lib/auth/auth-context";

/** Reads one of the app's lists or records (the "data" part of the answer). Null when it could not be read. */
export async function getData<T = any>(url: string): Promise<T | null> {
  try {
    const res = await authFetch(url);
    return res.ok ? ((await res.json()).data as T) : null;
  } catch {
    return null;
  }
}

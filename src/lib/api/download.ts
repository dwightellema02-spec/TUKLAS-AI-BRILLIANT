import { authFetch } from "@/lib/auth/auth-context";

/** Saves a file that the server makes. Gives back what went wrong, or null when the file was saved. */
export async function downloadFile(url: string, name: string): Promise<string | null> {
  try {
    const res = await authFetch(url);
    if (!res.ok) return (await res.json().catch(() => ({}))).error || "The file could not be made. Please try again.";
    const blob = await res.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = /filename="([^"]+)"/.exec(res.headers.get("content-disposition") || "")?.[1] || name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    return null;
  } catch {
    return "The file could not be downloaded. Check the connection and try again.";
  }
}

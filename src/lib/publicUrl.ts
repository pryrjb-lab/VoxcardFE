const LIVE_PUBLIC_BASE_URL = (
  import.meta.env.VITE_PUBLIC_URL || "https://voxcard.voxlumedia.com"
).replace(/\/$/, "");

export function getPublicBaseUrl(): string {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    const isLocal =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]";
    if (isLocal) {
      return window.location.origin.replace(/\/$/, "");
    }
  }

  return LIVE_PUBLIC_BASE_URL;
}

export function getPublicProfileUrl(username?: string | null): string {
  if (!username) return "";
  return `${getPublicBaseUrl()}/u/${username}`;
}

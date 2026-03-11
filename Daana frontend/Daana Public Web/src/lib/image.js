const DEV_API_ORIGIN = "http://localhost:8080";

export function assetUrl(path) {
  const normalized = String(path || "").replace(/^\/+/, "");
  const encodedPath = normalized
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  return `${import.meta.env.BASE_URL}${encodedPath}`;
}

export function resolveImageUrl(rawUrl, fallback = "slider/youtube thumbnail.webp") {
  if (!rawUrl) return assetUrl(fallback);
  if (rawUrl.startsWith("http://") || rawUrl.startsWith("https://")) return rawUrl;

  // Local static assets shipped by Vite publicDir
  if (
    rawUrl.startsWith("/slider/") ||
    rawUrl.startsWith("/logo/") ||
    rawUrl.startsWith("slider/") ||
    rawUrl.startsWith("logo/")
  ) {
    return assetUrl(rawUrl);
  }

  // Backend sometimes returns root-relative paths.
  if (rawUrl.startsWith("/")) {
    const isDev = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    return isDev ? `${DEV_API_ORIGIN}${rawUrl}` : rawUrl;
  }

  // Relative non-root URLs are treated as local assets.
  return assetUrl(rawUrl);
}

const KEYS = {
  accessToken: "daana_access_token",
  refreshToken: "daana_refresh_token",
  user: "daana_user",
  expiresIn: "daana_expires_in",
};

export function setAuthSession(payload) {
  localStorage.setItem(KEYS.accessToken, payload.accessToken || "");
  localStorage.setItem(KEYS.refreshToken, payload.refreshToken || "");
  localStorage.setItem(
    KEYS.user,
    JSON.stringify({
      email: payload.email,
      fullName: payload.fullName,
      userType: payload.userType,
      userId: payload.userId,
    })
  );
  localStorage.setItem(KEYS.expiresIn, String(payload.expiresIn || 86400));
}

export function clearAuthSession() {
  Object.values(KEYS).forEach((key) => localStorage.removeItem(key));
}

export function getAccessToken() {
  return localStorage.getItem(KEYS.accessToken);
}

export function getUser() {
  const raw = localStorage.getItem(KEYS.user);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getAccessToken());
}

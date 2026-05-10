// src/auth/bootstrapAuth.js (dans chaque frontend récepteur)
export function bootstrapAuthFromUrl() {
  // 1) fragment d'abord (#access_token=...)
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  let access = hash.get("access_token");
  let refresh = hash.get("refresh_token");

  // 2) fallback sur la query (si tu as choisi ?access_token=...)
  const search = new URLSearchParams(window.location.search);
  if (!access) access = search.get("access_token");
  if (!refresh) refresh = search.get("refresh_token");

  // 3) stocker si présents
  if (access) localStorage.setItem("access_token", access);
  if (refresh) localStorage.setItem("refresh_token", refresh);

  // 4) nettoyer l'URL (pour éviter de laisser les tokens visibles)
  if (access || refresh) {
    const cleanUrl = window.location.origin + window.location.pathname;
    window.history.replaceState({}, "", cleanUrl);
  }
}

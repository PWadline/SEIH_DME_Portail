// src/auth/authUtils.js

// On considère l'utilisateur connecté si :
// - sessionStorage.auth === 'true' (login local)
// - ou bien il existe un access_token en localStorage (cas bootstrapAuthFromUrl)
export function isAuthenticated() {
  if (sessionStorage.getItem('auth') === 'true') return true;
  if (localStorage.getItem('access_token')) return true;
  return false;
}

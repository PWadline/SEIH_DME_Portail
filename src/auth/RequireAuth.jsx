// src/auth/RequireAuth.jsx
import { Navigate, useLocation } from "react-router-dom";
import { isAuthenticated } from "./authUtils";

export default function RequireAuth({ children }) {
  const location = useLocation();

  if (!isAuthenticated()) {
    // si pas connecté → /login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

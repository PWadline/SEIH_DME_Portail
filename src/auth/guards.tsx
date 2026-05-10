// src/auth/guards.tsx
import React from "react";
import { Navigate } from "react-router-dom";
import { usePermissions } from "./PermissionProvider";
import { type Perm } from "./permissions";

export const RequirePerm: React.FC<{ perms: Perm[]; children: React.ReactNode }> = ({
  perms,
  children,
}) => {
  const { hasAll } = usePermissions();
  if (!hasAll(perms)) {
    return <div className="p-6">⛔ Accès refusé.</div>;
  }
  return <>{children}</>;
};

// Guard pour les routes
export const ProtectedRoute: React.FC<{ perms: Perm[]; element: JSX.Element }> = ({
  perms,
  element,
}) => {
  const { hasAll } = usePermissions();
  if (!hasAll(perms)) return <Navigate to="/forbidden" replace />;
  return element;
};

// Bouton protégé (désactive + tooltip)
export const GuardedButton: React.FC<{
  perms: Perm[];
  onClick?: () => void;
  className?: string;
  children: React.ReactNode;
}> = ({ perms, onClick, className, children }) => {
  const { hasAll } = usePermissions();
  const disabled = !hasAll(perms);
  return (
    <button
      disabled={disabled}
      onClick={disabled ? undefined : onClick}
      title={disabled ? "Permission requise" : ""}
      className={`${className} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {children}
    </button>
  );
};

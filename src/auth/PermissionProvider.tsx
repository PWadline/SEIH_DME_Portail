// src/auth/PermissionProvider.tsx
import React, { createContext, useContext, useMemo, useState } from "react";
import { PERMS, type Perm } from "./permissions";

type PermissionContextType = {
  userPerms: Set<Perm>;
  setUserPerms: (perms: Perm[]) => void;
  hasPerm: (perm: Perm) => boolean;
  hasAny: (perms: Perm[]) => boolean;
  hasAll: (perms: Perm[]) => boolean;
};

const PermissionContext = createContext<PermissionContextType | null>(null);

export const usePermissions = () => {
  const ctx = useContext(PermissionContext);
  if (!ctx) throw new Error("usePermissions must be used within PermissionProvider");
  return ctx;
};

// ⛳️ Ici tu simules facilement l'utilisateur courant
const DEFAULT_SIMULATED_USER_PERMS: Perm[] = [
  // Exemple : un profil “lecture seule + export”
  PERMS.dossiers_lister,
  PERMS.dossiers_afficher,
  PERMS.dossiers_exporter,
  PERMS.formulaires_lister,
  PERMS.formulaires_afficher,
];

export const PermissionProvider: React.FC<{
  initialPerms?: Perm[];
  children: React.ReactNode;
}> = ({ initialPerms = DEFAULT_SIMULATED_USER_PERMS, children }) => {
  const [userPermsSet, setUserPermsSet] = useState<Set<Perm>>(new Set(initialPerms));

  const api = useMemo<PermissionContextType>(() => {
    const hasPerm = (perm: Perm) =>
      userPermsSet.has(perm) || userPermsSet.has(PERMS as any as Perm); // (garde-fou si tu ajoutes “acces_complet” au set)

    const hasAny = (perms: Perm[]) => perms.some((p) => userPermsSet.has(p));
    const hasAll = (perms: Perm[]) => perms.every((p) => userPermsSet.has(p));

    return {
      userPerms: userPermsSet,
      setUserPerms: (perms) => setUserPermsSet(new Set(perms)),
      hasPerm,
      hasAny,
      hasAll,
    };
  }, [userPermsSet]);

  return <PermissionContext.Provider value={api}>{children}</PermissionContext.Provider>;
};

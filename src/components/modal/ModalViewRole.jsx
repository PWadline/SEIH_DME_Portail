import { useEffect, useMemo, useState } from "react";
import Draggable from "react-draggable";
import { X, Pencil, Trash, Save, Search } from "lucide-react";
import { seihFetch } from "../../services/seihApi";

const BUNDLES = [
  {
    id: "visualisation",
    label: "Visualisation",
    names: [
      "Lister les dossiers",
      "Lister les transferts",
      "Lister les hopitaux",
      "Lister les branches d’hôpital",
      "Voir les dossiers importés"
    ],
  },
  {
    id: "creation",
    label: "Création",
    names: [
      "Créer une branche d’hôpital",
      "Lister les formulaires",
      "Uploader un fichier",
      "Télécharger un fichier",
      "Prévisualiser un fichier",
      "Supprimer un fichier",
      "Modifier une branche d’hôpital",
      "Supprimer une branche d’hôpital",
      "Réinitialiser code patient",
      "Supprimer un formulaire",
      "Créer un dossier",
      "Créer un formulaire",
      "Mettre à jour un formulaire",
      "Lister les consentements",
      "Modifier dossier",
      "Supprimer un dossier",
    ],
  },
  {
    id: "admin",
    label: "Administration",
    names: [
      "Modifier un mot de passe",
      "Modifier utilisateur",
      "Générer une paire de clé",
      "Confirmer la sauvegarde de la clé privé",
      "Voir le statut de clé",
      "Lister permissions",
      "Créer rôle",
      "Lister rôles",
      "Modifier rôle",
      "Supprimer rôle",
      "Créer utilisateur",
      "Ajouter rôle utilisateur",
      "Lister utilisateurs",
    ],
  },
  {
    id: "telechargement",
    label: "Téléchargement",
    names: [
      "Télécharger transfert",
    ],
  },
  {
    id: "transfert",
    label: "Transfert",
    names: [
      "Effectuer un transfert",
      "Récuperer les transfert",
      "Importer un transfert",
      "Faire une demande transfert",
      "Répondre à une demande transfert",
      "Lister les demandes de transfert",
    ],
  },
  {
    id: "base",
    label: "Base",
    names: [
      "Se connecter",
      "Déconnexion utilisateur",
      "Rafraîchir le token",
      "Valider le token",
      "Modifier mon mot de passe",
      "Synchroniser les hopitaux",
      "Tester connexion transfert",
    ],
  },
  {
    id: "super_admin",
    label: "Super Administration",
    names: [],
    isAll: true,
  },
];

const ModalViewRole = ({
  role,
  mode = "view",
  onClose,
  onSave,
  onDelete,
  deleting,
}) => {
  const isCreateMode = mode === "create";
  const [isDragging, setIsDragging] = useState(false);
  const [isEditMode, setIsEditMode] = useState(isCreateMode);
  const [name, setName] = useState(role?.name ?? "");
  // const [selected, setSelected] = useState(new Set(role?.permissions ?? []));
  const [query, setQuery] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [selected, setSelected] = useState(
    new Set(role?.permissions?.map((p) => p.id) || []),
  );

  useEffect(() => {
    const loadPermissions = async () => {
      try {
        const res = await seihFetch("/seih/hospital/permission/get/list", {
          method: "POST",
        });

        const data = await res.json();
        setPermissions(data.result || []);
      } catch (e) {
        console.error("Erreur chargement permissions", e);
      }
    };

    loadPermissions();
  }, []);

  useEffect(() => {
    if (mode === "edit") {
      setIsEditMode(true);
    }
  }, [mode]);

  useEffect(() => {
    if (role) {
      setName(role.name || "");
      // setSelected(new Set(role.permissions?.map((p) => p.id) || []));
      setSelected(new Set(role.permissions.map((p) => p.id)));
    }
  }, [role]);

  useEffect(() => {
    if (!permissions.length) return;

    const baseBundle = BUNDLES.find((b) => b.id === "base");
    const baseIds = getIdsFromNames(baseBundle.names, baseBundle);

    setSelected((prev) => {
      const next = new Set(prev);
      baseIds.forEach((id) => next.add(id));
      return next;
    });
  }, [permissions]);

  const togglePermission = (permId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(permId) ? next.delete(permId) : next.add(permId);
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return permissions;
    return permissions.filter((p) => p.name.toLowerCase().includes(q));
  }, [query, permissions]);

  const isBundleActive = (bundle) => {
    const ids = getIdsFromNames(bundle.names, bundle);
    return ids.length > 0 && ids.every((id) => selected.has(id));
  };

 const toggleBundle = (bundleId) => {
  const bundle = BUNDLES.find((b) => b.id === bundleId);
  if (!bundle) return;

  if (bundle.id === "base") return;

  const ids = getIdsFromNames(bundle.names, bundle);

  setSelected((prev) => {
    const next = new Set(prev);
    const allActive = ids.every((id) => next.has(id));

    if (
      bundle.id === "visualisation" &&
      allActive && 
      isVisualisationRequired(prev) 
    ) {
      return prev; 
    }

    if (allActive) {
      ids.forEach((id) => next.delete(id));
    } else {
      ids.forEach((id) => next.add(id));
    }

    // ⭐ Auto-activer visualisation si besoin
    const bundlesRequireVisualisation = [
      "creation",
      "admin",
      "telechargement",
      "transfert",
    ];

    if (!allActive && bundlesRequireVisualisation.includes(bundle.id)) {
      const visualBundle = BUNDLES.find((b) => b.id === "visualisation");
      const visualIds = getIdsFromNames(visualBundle.names, visualBundle);

      visualIds.forEach((id) => next.add(id));
    }

    // 🔒 Toujours garder BASE
    const baseBundle = BUNDLES.find((b) => b.id === "base");
    const baseIds = getIdsFromNames(baseBundle.names, baseBundle);
    baseIds.forEach((id) => next.add(id));

    return next;
  });
};

  const isVisualisationRequired = (selectedSet) => {
    const bundlesRequireVisualisation = [
      "creation",
      "admin",
      "telechargement",
      "transfert",
    ];

    return bundlesRequireVisualisation.some((bundleId) => {
      const bundle = BUNDLES.find((b) => b.id === bundleId);
      if (!bundle) return false;

      const ids = getIdsFromNames(bundle.names, bundle);
      return ids.some((id) => selectedSet.has(id));
    });
  };

  const getIdsFromNames = (names, bundle) => {
    if (!permissions.length) return [];

    if (bundle?.isAll) {
      return permissions.map((p) => p.id);
    }

    return permissions.filter((p) => names.includes(p.name)).map((p) => p.id);
  };

  const handleSave = () => {
    if (!name.trim()) {
      alert("Le nom du rôle est obligatoire");
      return;
    }

    onSave?.({
      roleId: role?.id, // ⭐ IMPORTANT
      roleName: name.trim(),
      permissionIds: Array.from(selected),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <Draggable
        handle=".drag-handle"
        onStart={() => setIsDragging(true)}
        onStop={() => setIsDragging(false)}
      >
        <div
          className="w-[94%] max-w-4xl relative rounded-2xl shadow-xl
                     bg-[#1D2635]/85 dark:bg-[#E4EAF9]/85 text-white dark:text-black
                     backdrop-blur-xl
                     h-[90vh] max-h-[90vh] flex flex-col overflow-hidden"
        >
          <div className="drag-handle flex justify-end gap-4 p-4 border-b border-white/10 dark:border-black/10 cursor-move shrink-0">
            <button
              onClick={onClose}
              className="text-red-600 hover:scale-110 transition"
            >
              <X size={20} />
            </button>
            {!isCreateMode && (
              <>
                <button
                  onClick={() => setIsEditMode(true)} // ⭐ ICI
                  className="text-blue-600 hover:scale-110 transition"
                >
                  <Pencil size={18} />
                </button>
                <button
                  disabled={deleting}
                  onClick={() => {
                    const ok = window.confirm(`🗑️ Supprimer "${role?.name}" ?`);
                    if (!ok) return;
                    onDelete?.(role);
                  }}
                  className="text-red-500 hover:scale-110 transition disabled:opacity-50"
                >
                  <Trash size={18} />
                </button>
              </>
            )}
          </div>

          <div className="p-6 space-y-6 flex-1 overflow-y-auto">
            <h2 className="text-2xl lg:text-3xl font-bold text-center">
              {isCreateMode ? "Créer un rôle" : "Détails du rôle"}
            </h2>

            <div>
              <div className="text-sm opacity-80 mb-1">Nom du rôle</div>
              {isEditMode ? (
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-md px-3 py-2 bg-white/10 dark:bg-black/10 focus:ring-2 focus:ring-blue-500"
                  placeholder="Nom du rôle"
                />
              ) : (
                <div className="font-semibold">{role?.name}</div>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold">Packs rapides</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BUNDLES.map((b) => {
                  const active = isBundleActive(b);
                  return (
                    <label
                      key={b.id}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md border ${active ? "bg-white/15 dark:bg-black/15" : ""
                        }`}
                      title={
                        b.id === "base"
                          ? "Toujours actif"
                          : b.id === "visualisation" && isVisualisationRequired(selected)
                            ? "Requis par d'autres permissions"
                            : active
                              ? "Cliquer pour retirer les permissions de ce pack"
                              : "Cliquer pour ajouter les permissions de ce pack"
                      }
                    >
                      <input
                        type="checkbox"
                        disabled={
                          !isEditMode ||
                          b.id === "base" ||
                          (b.id === "visualisation" && isVisualisationRequired(selected))
                        }
                        checked={active}
                        onChange={() => toggleBundle(b.id)}
                        className="accent-blue-600"
                      />
                      <span className="text-sm">{b.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-semibold">Permissions</h3>
              <div className="relative w-full sm:w-80">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 opacity-60"
                  size={18}
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Rechercher une permission…"
                  className="w-full pl-9 pr-3 py-2 rounded-md bg-white/10 dark:bg-black/10 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {filtered.map((perm) => (
                  <label
                    key={perm.id}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md border ${selected.has(perm.id)
                      ? "bg-white/15 dark:bg-black/15"
                      : ""
                      }`}
                  >
                    <input
                      type="checkbox"
                      disabled={!isEditMode}
                      checked={selected.has(perm.id)}
                      onChange={() => togglePermission(perm.id)}
                    />

                    <span>{perm.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 p-4 border-t border-white/10 dark:border-black/10 shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-md bg-gray-600 hover:bg-gray-700 text-white"
            >
              Fermer
            </button>

            {isEditMode && !isCreateMode && (
              <button
                onClick={() => {
                  setIsEditMode(false);
                  setName(role?.name || "");
                  setSelected(new Set(role.permissions.map((p) => p.id)));
                }}
                className="px-4 py-2 rounded-md bg-gray-500 hover:bg-gray-600 text-white"
              >
                Annuler
              </button>
            )}

            {(isEditMode || isCreateMode) && (
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-2"
              >
                <Save size={18} /> {isCreateMode ? "Créer" : "Enregistrer"}
              </button>
            )}
          </div>
        </div>
      </Draggable>
    </div>
  );
};

export default ModalViewRole;

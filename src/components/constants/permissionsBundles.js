export const BUNDLES = [
  {
    id: "visualisation",
    label: "Visualisation",
    names: [
      "Lister les dossiers",
      "Lister les transferts",
      "Lister les hopitaux",
      "Lister les branches d’hôpital",
      "Voir les dossiers importés",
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
    names: ["Télécharger transfert"],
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

export const getPermissionsFromSession = () => {
  return JSON.parse(sessionStorage.getItem("permissions") || "[]");
};

export const hasBundle = (bundleId, permissions) => {
  const bundle = BUNDLES.find((b) => b.id === bundleId);
  if (!bundle) return false;

  if (bundle.isAll) {
    return permissions.length > 45;
  }

  return bundle.names.some((name) => permissions.includes(name));
};
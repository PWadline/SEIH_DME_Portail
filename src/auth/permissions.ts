export const PERMS = {
  formulaires_lister: "formulaires_lister",
  formulaires_afficher: "formulaires_afficher",
  formulaires_creer: "formulaires_creer",
  formulaires_modifier: "formulaires_modifier",
  formulaires_supprimer: "formulaires_supprimer",

  dossiers_lister: "dossiers_lister",
  dossiers_afficher: "dossiers_afficher",
  dossiers_creer: "dossiers_creer",
  dossiers_modifier: "dossiers_modifier",
  dossiers_supprimer: "dossiers_supprimer",

  transferts_effectuer: "transferts_effectuer",
  transferts_demander: "transferts_demander",
  transferts_voir_demandes: "transferts_voir_demandes",
  transferts_repondre_demande: "transferts_repondre_demande",
  transferts_voir_historique: "transferts_voir_historique",
  transferts_telecharger_dossier_recu: "transferts_telecharger_dossier_recu",

  utilisateurs_lister: "utilisateurs_lister",
  utilisateurs_afficher: "utilisateurs_afficher",
  utilisateurs_creer: "utilisateurs_creer",
  utilisateurs_modifier: "utilisateurs_modifier",
  utilisateurs_supprimer: "utilisateurs_supprimer",

  roles_lister: "roles_lister",
  roles_afficher: "roles_afficher",
  roles_creer: "roles_creer",
  roles_modifier: "roles_modifier",
  roles_supprimer: "roles_supprimer",

  gestion_cles: "gestion_cles",

  dossiers_exporter: "dossiers_exporter",
  dossiers_transferer_importer: "dossiers_transferer_importer",
  dossiers_transferer_afficher: "dossiers_transferer_afficher",
  dossiers_transferer_telecharger: "dossiers_transferer_telecharger",
} as const;

export type Perm = (typeof PERMS)[keyof typeof PERMS];

export const PERM_BUNDLES: Record<string, Perm[]> = {
  acces_complet: Object.values(PERMS),

  lecture_seule_stricte: [
    PERMS.formulaires_lister, PERMS.formulaires_afficher,
    PERMS.dossiers_lister, PERMS.dossiers_afficher,
    PERMS.transferts_voir_demandes, PERMS.transferts_voir_historique,
    PERMS.utilisateurs_lister, PERMS.utilisateurs_afficher,
    PERMS.roles_lister, PERMS.roles_afficher,
    PERMS.dossiers_transferer_afficher,
  ],

  lecture_seule_plus: [
    PERMS.formulaires_lister, PERMS.formulaires_afficher,
    PERMS.dossiers_lister, PERMS.dossiers_afficher, PERMS.dossiers_exporter,
    PERMS.transferts_voir_demandes, PERMS.transferts_voir_historique,
    PERMS.transferts_telecharger_dossier_recu,
    PERMS.utilisateurs_lister, PERMS.utilisateurs_afficher,
    PERMS.roles_lister, PERMS.roles_afficher,
    PERMS.dossiers_transferer_afficher,
  ],

  acces_dossier_complet: [
    PERMS.dossiers_lister, PERMS.dossiers_afficher, PERMS.dossiers_creer,
    PERMS.dossiers_modifier, PERMS.dossiers_supprimer, PERMS.dossiers_exporter,
  ],

  acces_transfert_complet: [
    PERMS.transferts_effectuer, PERMS.transferts_demander, PERMS.transferts_voir_demandes,
    PERMS.transferts_repondre_demande, PERMS.transferts_voir_historique,
    PERMS.transferts_telecharger_dossier_recu,
    PERMS.dossiers_transferer_importer, PERMS.dossiers_transferer_afficher, PERMS.dossiers_transferer_telecharger,
  ],

  gestion_utilisateurs_complet: [
    PERMS.utilisateurs_lister, PERMS.utilisateurs_afficher, PERMS.utilisateurs_creer,
    PERMS.utilisateurs_modifier, PERMS.utilisateurs_supprimer,
  ],

  gestion_formulaires_complet: [
    PERMS.formulaires_lister, PERMS.formulaires_afficher, PERMS.formulaires_creer,
    PERMS.formulaires_modifier, PERMS.formulaires_supprimer,
  ],

  gestion_roles_complet: [
    PERMS.roles_lister, PERMS.roles_afficher, PERMS.roles_creer,
    PERMS.roles_modifier, PERMS.roles_supprimer,
  ],
};

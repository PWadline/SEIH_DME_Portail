// src/templates/catalog.jsx
import React from "react";
import TemplateDossierPatient from "../template/TemplateBleu";
import TemplateFicheSuivi from "../template/TemplateVert";
import TemplateDemandeTransfert from "../template/TemplateGris";

/**
 * 1) Catalogue pour l’UI (dropdown, vignettes…) — on stocke des ÉLÉMENTS React.
 */
export const FORM_TEMPLATES = [
  { name: "bleu", title: "Dossier patient", component: <TemplateDossierPatient disabled /> },
  { name: "vert", title: "Fiche de suivi patient", component: <TemplateFicheSuivi disabled /> },
  { name: "gris", title: "Demande de transfert", component: <TemplateDemandeTransfert disabled /> },
];

/**
 * 2) Map nom -> COMPOSANT (à instancier avec des props dynamiques)
 */
export const TPL_MAP = {
  bleu: TemplateDossierPatient,
  vert: TemplateFicheSuivi,
  gris: TemplateDemandeTransfert,
};

/** 3) Fallback (composant) si nom inconnu */
export const DEFAULT_TEMPLATE_COMPONENT = TemplateDossierPatient;

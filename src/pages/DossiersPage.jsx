import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import Tabs from "../components/common/Tabs";
import DossiersTab from "./dossiers/DossiersTab";
import FormsTab from "./dossiers/FormsTab";
import ImportTab from "./dossiers/ImportTab";
import { seihFetch } from "../services/seihApi";

import {
  getPermissionsFromSession,
  hasBundle,
} from "../components/constants/permissionsBundles";

const DossiersPage = () => {
  const location = useLocation();

  const [activeTab, setActiveTab] = useState(
    location.state?.activeTab || "dossiers"
  );

  // 🔥 AJOUT IMPORTANT (manquait)
  const [allDossiers, setAllDossiers] = useState([]);

  // ========================
  // PERMISSIONS
  // ========================
  const permissions = getPermissionsFromSession();

  const canSeeDossiers = hasBundle("visualisation", permissions);
  const canSeeForms = hasBundle("creation", permissions);

  // ========================
  // FETCH CENTRALISÉ
  // ========================
  const fetchAllDossiers = async () => {
    try {
      const res = await seihFetch("/seih/record/get/list", {
        method: "POST",
      });

      const raw = await res.json();

      const mapped = (raw.result || []).map((r) => ({
        id: r.id,
        template: r.templateName,
        isTransferred: r.isTransferred,

        nom_hopital: r.hospitalName || "Hôpital inconnu",
        info_hopital: r.hospitalInfo || "",
        logo: r.logoPath || null,

        fields: (r.fieldValues || []).map((f) => ({
          champ: f.fieldLabel ?? "",
          valeur: f.value ?? "",
          type: f.fieldType ?? "",
          section: f.section ?? "personnel",
          position: f.position ?? 0,
          filePath: f.filePath ?? null,
        })),
      }));

      setAllDossiers(mapped);
    } catch (e) {
      console.error("Erreur récupération dossiers :", e);
    }
  };

  // 🔥 IMPORTANT (manquait aussi)
  useEffect(() => {
    fetchAllDossiers();
  }, []);

  // ========================
  // FILTRAGE PROPRE
  // ========================
  const dossiersNormaux = allDossiers.filter((d) => !d.isTransferred);
  const dossiersImportes = allDossiers.filter((d) => d.isTransferred);

  // ========================
  // TABS
  // ========================
  const tabs = [
    canSeeDossiers && { id: "dossiers", label: "Dossiers" },
    canSeeDossiers && { id: "import", label: "Importés" },
    canSeeForms && { id: "forms", label: "Formulaires" },
  ].filter(Boolean);

  // ========================
  // PROTECTION
  // ========================
  if (!canSeeDossiers) {
    return (
      <div className="text-center mt-10 text-red-500">
        Accès refusé.
      </div>
    );
  }

  // ========================
  // UI
  // ========================
  return (
    <>
      <h2 className="text-2xl font-bold text-white dark:text-black mb-6 text-right">
        Gestion des dossiers
      </h2>

      <motion.div
        className="bg-transparent overflow-hidden rounded-xl p-6"
        style={{
          boxShadow:
            "inset 4px 4px 10px rgba(0, 0, 0, 0.3), inset -6px -6px 10px rgba(255, 255, 255, 0.3)",
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Tabs tabs={tabs} activeId={activeTab} onChange={setActiveTab} />

        <div className="mt-6">
          {/* DOSSIERS NORMAUX */}
          {activeTab === "dossiers" && canSeeDossiers && (
            <DossiersTab dossiers={dossiersNormaux} />
          )}

          {/* DOSSIERS IMPORTÉS */}
          {activeTab === "import" && canSeeDossiers && (
            <ImportTab dossiers={dossiersImportes} />
          )}

          {/* FORMULAIRES */}
          {activeTab === "forms" && canSeeForms && <FormsTab />}
        </div>
      </motion.div>
    </>
  );
};

export default DossiersPage;
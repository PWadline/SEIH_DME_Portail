import { AnimatePresence, motion } from "framer-motion";
import { X, Building2, Hospital, User, CalendarDays, MessageSquareText, Hash, Trash2, Download, Eye, Import, } from "lucide-react";
import { seihFetch } from "../../services/seihApi";
import { useState, useEffect } from "react";
import ModalTemplatePreview from "../../components/modal/ModalTemplatePreview";
import { TPL_MAP, DEFAULT_TEMPLATE_COMPONENT, } from "../../template/catalog";

const Row = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 py-2">
    <Icon className="mt-0.5" size={16} />
    <div className="flex-1">
      <div className="text-xs opacity-70">{label}</div>
      <div className="text-sm font-medium">{value || "—"}</div>
    </div>
  </div>
);

export default function ModalTransferDetails({
  open,
  onClose,
  transfer,
  mode,
  onDelete,
  onImported,
}) {
  if (!open || !transfer) return null;

  console.log("TRANSFER =", transfer);
  console.log("TRANSFER isImported =", transfer?.isImported);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [previewedDossier, setPreviewedDossier] = useState(null);
  const [isImported, setIsImported] = useState(false);
  console.log("STATE isImported =", isImported);

  useEffect(() => {
    console.log("USE EFFECT RUN");

    console.log("transfer?.isImported =", transfer?.isImported);

    setIsImported(transfer?.isImported || false);
  }, [transfer]);
  const placeLabel =
    mode === "envoye" ? "Institution cible" : "Institution source";
  const placeValue = mode === "envoye" ? transfer.institution : transfer.from;

  const dossierValue = `${transfer.dossier ?? transfer.patient ?? "—"}${transfer.age ? `, ${transfer.age} ans` : ""
    }`;

  const handleDownload = async () => {
    try {
      if (!transfer?.id) {
        alert("ID du transfert manquant");
        return;
      }

      const response = await seihFetch(
        `/api/transfers/${transfer.id}/download`,
        {
          method: "POST",
          headers: {
            Accept: "application/zip",
          },
        },
      );

      console.log("STATUS:", response.status);

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text);
      }

      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `transfer_${transfer.id}.zip`;

      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("DOWNLOAD ERROR:", err);
      alert(err.message);
    }
  };

const handleImport = async () => {
  try {

    if (!transfer?.id) {
      alert("ID du transfert manquant");
      return;
    }

    const response = await seihFetch(
      `/api/transfers/${transfer.id}/import`,
      {
        method: "POST",
      }
    );

    console.log("IMPORT STATUS:", response.status);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text);
    }

    alert("Dossier importé avec succès ✔️");

 setIsImported(true);

await onImported?.();

onClose();

  } catch (err) {

    console.error("IMPORT ERROR:", err);

    alert(err.message);
  }
};
  const handleViewImported = async () => {
    try {

      if (!transfer?.recordId) {
        throw new Error("recordId manquant");
      }

      const response = await seihFetch(
        `/seih/record/get/by-id`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: transfer.recordId,
          }),
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text);
      }

      const json = await response.json();

      const dossier = json.result;

      if (!dossier) {
        throw new Error("Dossier introuvable");
      }

      const toPairs = (arr, section) =>
        arr
          .filter((f) => f.section === section)
          .map((f) => ({
            name: f.fieldLabel,
            value: f.value,
            type: f.fieldType,
            filePath: f.filePath,
          }));
      console.log("DOSSIER =", dossier);
      console.log("FIELD VALUES =", dossier.fieldValues);
      setPreviewedDossier({
        ...dossier,

        // 🔥 IMPORTANT
        logo_hopital: dossier.logoPath,

        personal: toPairs(dossier.fieldValues, "personnel"),
        medical: toPairs(dossier.fieldValues, "medical"),
      });

      setIsViewModalOpen(true);

    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  const handleDeleteRecord = async () => {
    try {
      if (!previewedDossier?.id) {
        throw new Error("ID du dossier manquant");
      }

      const confirmed = window.confirm(
        "Voulez-vous vraiment supprimer ce dossier ?"
      );

      if (!confirmed) return;

      const response = await seihFetch(
        "/seih/record/delete",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: previewedDossier.id,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(await response.text());
      }

      alert("Dossier supprimé avec succès");

      setIsViewModalOpen(false);

    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="w-[95%] max-w-xl rounded-2xl bg-[#1D2635] text-white dark:bg-[#E4EAF9] dark:text-black shadow-2xl overflow-hidden"
          initial={{ y: 24, scale: 0.98 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 24, scale: 0.98 }}
          transition={{ duration: 0.18 }}
        >

          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 dark:border-black/10">
            <div className="flex items-center gap-2">
              <Hash size={18} />
              <h3 className="text-base font-semibold">
                Détails du transfert — {transfer.id}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded hover:bg-white/10 dark:hover:bg-black/10"
              aria-label="Fermer"
            >
              <X size={18} />
            </button>
          </div>


          <div className="p-4 space-y-2">
            <Row
              icon={mode === "envoye" ? Hospital : Building2}
              label={placeLabel}
              value={placeValue}
            />
            <Row icon={User} label="Dossier" value={dossierValue} />
            <Row
              icon={MessageSquareText}
              label="Raison"
              value={transfer.reason}
            />
            <Row icon={CalendarDays} label="Date" value={transfer.date} />
          </div>

          <div className="px-4 py-4 border-t border-white/10 dark:border-black/10 flex items-center justify-between gap-3 flex-wrap">

            {/* CENTER */}
            {mode === "recu" && (
              <div className="flex gap-3 flex-wrap justify-center">

                <button
                  onClick={handleDownload}
                  className="
                    inline-flex items-center gap-2
                    px-4 py-2
                    rounded-xl
                    bg-white/10
                    hover:bg-white/20
                    border border-white/10
                    text-white
                    dark:text-black
                    transition-all duration-200
                    backdrop-blur-md
                    shadow-lg
                  "
                  title="Télécharger le dossier"
                >
                  <Download size={16} />
                  <span className="text-sm font-medium">Télécharger</span>
                </button>

                {isImported ? (
                  <button
                    onClick={handleViewImported}
                    className="
                      inline-flex items-center gap-2
                      px-4 py-2
                      rounded-xl
                      bg-blue-500/20
                      hover:bg-blue-500/30
                      border border-blue-400/20
                      text-blue-200 dark:text-blue-800
                      hover:text-white
                      transition-all duration-200
                      backdrop-blur-md
                      shadow-lg
                    "
                  >
                    <Eye size={16} />
                    <span className="text-sm font-medium">Voir</span>
                  </button>
                ) : (
                  <button
                    onClick={handleImport}
                    className="
                    inline-flex items-center gap-2
                    px-4 py-2
                    rounded-xl
                    bg-green-500/20
                    hover:bg-green-500/30
                    border border-green-400/20
                    text-green-200 dark:text-green-800
                    hover:text-white
                    transition-all duration-200
                    backdrop-blur-md
                    shadow-lg
                  "
                  >
                    <Import size={16} />
                    <span className="text-sm font-medium">Importer</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {isViewModalOpen && previewedDossier && (
        <ModalTemplatePreview
          title="Aperçu"
          recordId={previewedDossier.id}
          onClose={() => setIsViewModalOpen(false)}
          onDelete={handleDeleteRecord}
          showConsentButton={false}
        >
          {(() => {
            const Comp =
              TPL_MAP[previewedDossier.templateName] ||
              DEFAULT_TEMPLATE_COMPONENT;

            return (
              <Comp
                personalFields={previewedDossier.personal}
                medicalFields={previewedDossier.medical}
                hospitalName={previewedDossier.hospitalName}
                hospitalInfo={previewedDossier.hospitalInfo}
                hospitalLogo={previewedDossier.logoPath}
              />
            );
          })()}
        </ModalTemplatePreview>
      )}

    </AnimatePresence>
  );
}



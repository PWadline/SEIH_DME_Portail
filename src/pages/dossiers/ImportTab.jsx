import { useMemo, useState } from "react";
import Table from "../../components/common/Table";
import { seihFetch } from "../../services/seihApi";
import ModalTemplatePreview from "../../components/modal/ModalTemplatePreview";
import { TPL_MAP, DEFAULT_TEMPLATE_COMPONENT, } from "../../template/catalog";

const columns = [
  { label: "NIF/CIN", accessor: "nif" },
  { label: "Nom", accessor: "nom" },
  { label: "Prénom", accessor: "prenom" },
  { label: "Sexe", accessor: "sexe" },
];

const ImportTab = ({ dossiers }) => {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [previewedDossier, setPreviewedDossier] = useState(null);

  const flattened = useMemo(
    () =>
      dossiers
        .filter((d) => d.isTransferred)
        .map((d) => {
          const personal = Object.fromEntries(
            d.fields
              .filter((f) => f.section === "personnel")
              .map((f) => [f.champ.toLowerCase(), f.valeur])
          );

          return {
            id: d.id,
            nom: personal.nom || "",
            prenom: personal.prénom || "",
            sexe: personal.sexe || "",
            nif: personal["nif/cin"] || "",
            raw: d,
          };
        }),
    [dossiers]
  );

  const handleView = (dossier) => {
    const toPairs = (arr, section) =>
      arr
        .filter((f) => f.section === section)
        .map((f) => ({
          name: f.champ,
          value: f.valeur,
          type: f.type,
          filePath: f.filePath,
        }));

    setPreviewedDossier({
      ...dossier,

      logo_hopital: dossier.logo,
      hospitalBranchId: dossier.hospitalBranchId,

      personal: toPairs(dossier.fields, "personnel"),
      medical: toPairs(dossier.fields, "medical"),
    });

    setIsViewModalOpen(true);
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
    <>
      <Table
        data={flattened}
        columns={columns}
        onView={(row) => handleView(row.raw)}
      />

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
              TPL_MAP[previewedDossier.template] ||
              DEFAULT_TEMPLATE_COMPONENT;

            return (
              <Comp
                personalFields={previewedDossier.personal}
                medicalFields={previewedDossier.medical}
                hospitalName={previewedDossier.nom_hopital}
                hospitalInfo={previewedDossier.info_hopital}
                hospitalLogo={previewedDossier.logo}
              />
            );
          })()}
        </ModalTemplatePreview>
      )}
    </>
  );
};

export default ImportTab;
import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Table from "../../components/common/Table";
import ModalCreateDossier from "../../components/modal/ModalCreateDossier";
import ModalCreateDossierForm from "../../components/modal/ModalCreateDossierForm";
import ModalTemplatePreview from "../../components/modal/ModalTemplatePreview";
import CustomButton from "../../components/common/CustomButton";
import { seihFetch } from "../../services/seihApi";
import { FORM_TEMPLATES as TEMPLATE_CATALOG, TPL_MAP, DEFAULT_TEMPLATE_COMPONENT, } from "../../template/catalog";
import { getPermissionsFromSession } from "../../components/constants/permissionsBundles";

const columns = [
  { label: "NIF/CIN", accessor: "nif" },
  { label: "Nom", accessor: "nom" },
  { label: "Prénom", accessor: "prenom" },
  { label: "Sexe", accessor: "sexe" },
];

const DossiersTab = () => {
  const [dossiers, setDossiers] = useState([]);
  const [selectedDossiers, setSelectedDossiers] = useState([]);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [previewedDossier, setPreviewedDossier] = useState(null);
  const [openCreateDossier, setOpenCreateDossier] = useState(false);
  const [createDossierKey, setCreateDossierKey] = useState(0);
  const [editDossier, setEditDossier] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [isTransferMode, setIsTransferMode] = useState(
    location.state?.transferMode || false
  );

  const permissions = getPermissionsFromSession();
  const isSuperAdmin = permissions.includes("SUPER_ADMIN");

  const canCreateDossier =
    permissions.includes("Créer un dossier") || isSuperAdmin;

  const canTransfer =
    permissions.includes("Effectuer un transfert") || isSuperAdmin;

  const canViewDossier =
    permissions.includes("Lister les dossiers") || isSuperAdmin;

  const fetchDossiers = async () => {
    try {
      const instRes = await seihFetch("/seih/hospitalbranch/get/mine", {
        method: "POST",
      });

      const instJson = await instRes.json();
      const hospitals = instJson?.result || [];

      const hospitalDict = {};
      hospitals.forEach((h) => {
        hospitalDict[h.id] = h;
      });

      const res = await seihFetch("/seih/record/get/list", {
        method: "POST",
      });

      const raw = await res.json();

      const mapped = raw.result.map((r) => {
        const hospital = hospitalDict[r.hospitalId] || null;

        return {
          id: r.id,
          template: r.templateName,
          isTransferred: r.isTransferred,
          hospitalBranchId: r.hospitalId,
          nom_hopital: hospital?.displayName ?? "",
          info_hopital: hospital?.info ?? "",
          logo: hospital?.logoPath ?? null,

          fields: (r.fieldValues || []).map((f) => ({
            champ: f.fieldLabel ?? "",
            valeur: f.value ?? "",
            type: f.fieldType ?? "",
            section: f.section ?? "personnel",
            position: f.position ?? 0,
            fileId: f.fileId ?? null,
            filePath: f.filePath ?? null,
          })),
        };
      });

      setDossiers(mapped);
    } catch (e) {
      console.error("Erreur récupération dossiers :", e);
    }
  };

  useEffect(() => {
    fetchDossiers();
  }, []);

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

      // 🔥 AJOUT CRITIQUE
      logo_hopital: dossier.logo,
      hospitalBranchId: dossier.hospitalBranchId, 

      personal: toPairs(dossier.fields, "personnel"),
      medical: toPairs(dossier.fields, "medical"),
    });

    setIsViewModalOpen(true);
  };

  const handleTransfer = () => {
    if (!isTransferMode) {
      setIsTransferMode(true);
      return;
    }

    if (!selectedDossiers.length) {
      alert("Sélectionner au moins un dossier");
      return;
    }

    navigate("/transfers", {
      state: {
        dossiers: selectedDossiers,
        activeTab: "transfer", // 🔥 TRÈS IMPORTANT
      },
    });
  };

  const handleCancelTransfer = () => {
    setIsTransferMode(false);
    setSelectedDossiers([]); // 🔥 reset sélection
  };

  const flattenedDossiers = useMemo(
    () =>
      dossiers
        .filter((d) => !d.isTransferred)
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

      await fetchDossiers();

      setIsViewModalOpen(false);
      setPreviewedDossier(null);

      alert("Dossier supprimé avec succès");

    } catch (err) {
      console.error(err);
      alert(err.message);
    }
  };

  return (
    <>
      <div className="flex gap-4 mb-6">
        {canCreateDossier && !isTransferMode && (
          <CustomButton
            label="Nouveau Dossier"
            onClick={() => setOpenCreateDossier(true)}
          />
        )}

        {canTransfer && (
          <>
            <CustomButton
              label={
                isTransferMode
                  ? "Continuer le transfert"
                  : "Effectuer un transfert"
              }
              onClick={handleTransfer}
            />

            {isTransferMode && (
              <CustomButton
                label="Annuler"
                onClick={handleCancelTransfer}
              />
            )}
          </>
        )}
      </div>

      <Table
        data={flattenedDossiers}
        columns={columns}
        onView={canViewDossier ? (row) => handleView(row.raw) : undefined}
        onSelect={
          isTransferMode
            ? (list) => setSelectedDossiers(list)
            : undefined
        }
        selected={selectedDossiers} // 🔥 FIX ICI
        selectionMode={isTransferMode}
      />

      {/* ✅ MODAL CREATE DOSSIER (FIX PRINCIPAL) */}
      {openCreateDossier && (
        editDossier ? (
          <ModalCreateDossierForm
            key={createDossierKey}
            templates={TEMPLATE_CATALOG}
            mode="edit"
            initialDossier={editDossier}
            onClose={() => {
              setOpenCreateDossier(false);
              setEditDossier(null);
              setCreateDossierKey((k) => k + 1);
            }}
            onSave={() => {
              setOpenCreateDossier(false);
              setEditDossier(null);
              setCreateDossierKey((k) => k + 1);
              fetchDossiers();
            }}
          />
        ) : (
          <ModalCreateDossier
            key={createDossierKey}
            templates={TEMPLATE_CATALOG}
            onClose={() => {
              setOpenCreateDossier(false);
              setCreateDossierKey((k) => k + 1);
            }}
            onSave={() => {
              setOpenCreateDossier(false);
              setCreateDossierKey((k) => k + 1);
              fetchDossiers();
            }}
          />
        )
      )}

      {/* PREVIEW */}
      {isViewModalOpen && previewedDossier && (
        <ModalTemplatePreview
          title="Aperçu"
          recordId={previewedDossier.id}
          onClose={() => setIsViewModalOpen(false)}
          onDelete={handleDeleteRecord}
          onEdit={() => {
            console.log("EDIT CLICKED");

            setIsViewModalOpen(false);

            setEditDossier(previewedDossier);
            setOpenCreateDossier(true);
          }}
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

export default DossiersTab;
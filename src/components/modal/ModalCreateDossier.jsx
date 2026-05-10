import { useState, useEffect } from "react";
import Draggable from "react-draggable";
import ModalCreateDossierForm from "./ModalCreateDossierForm";
import CustomButton from "../common/CustomButton";
import { seihFetch } from "../../services/seihApi";

const ModalCreateDossier = ({
  onClose,
  onSave,
  onPreviewTemplate,
  templates = [],
}) => {
  const [showFormBuilder, setShowFormBuilder] = useState(false);
  const [selectedFormId, setSelectedFormId] = useState("");
  const [forms, setForms] = useState([]);
  const [prefilledForEdit, setPrefilledForEdit] = useState(null);
  const [formBuilderKey, setFormBuilderKey] = useState(0);

  const resetModalState = () => {
    setShowFormBuilder(false);
    setSelectedFormId("");
    setPrefilledForEdit(null);
    setFormBuilderKey(0);
  };

  useEffect(() => {
    console.log("🟢 ModalCreateDossierForm MOUNT");
    return () => {
      console.log("🔴 ModalCreateDossierForm UNMOUNT");
    };
  }, []);

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const res = await seihFetch("/seih/form/get/list", {
          method: "POST",
        });

        const data = await res.json();

        if (!res.ok || data.isError) {
          throw new Error("Erreur récupération formulaires");
        }

        const mapped = (data.result || []).map((f) => ({
          id: f.id,
          nom_formulaire: f.formName,
          template_name: f.templateName,
          hospitalBranchId: f.hospitalBranchId,
          nom_hopital: f.hospitalName,
          info_hopital: f.hospitalInfo,
          logo_hopital: f.logoPath,
          logo_hopital_size: f.logoSize,
          personalFields: (f.fieldValues || [])
            .filter((x) => x.section === "personnel")
            .map((x) => ({
              champ: x.fieldLabel,
              type: x.fieldType,
            })),
          medicalFields: (f.fieldValues || [])
            .filter((x) => x.section === "medical")
            .map((x) => ({
              champ: x.fieldLabel,
              type: x.fieldType,
            })),
        }));

        setForms(mapped);
      } catch (error) {
        console.error("❌ Erreur chargement formulaires :", error);
      }
    };

    fetchForms();
  }, []);

  const handleChooseForm = (e) => {
    setSelectedFormId(e.target.value);
  };

  const normalizedTemplates = (templates ?? [])
    .map((t) => ({
      name: t.name ?? t.slug ?? "",
      title: t.title ?? t.label ?? t.name ?? t.slug ?? "",
      component: t.component,
    }))
    .filter((t) => t.name && t.title);

  console.log("CLICK FORM ID:", selectedFormId);
  console.log("FORMS:", forms);

  const handleStartFillingForm = () => {
    const form = forms.find((f) => String(f.id) === selectedFormId);
    if (!form) return;

    const initial = {
      template: form.template_name || "bleu",
      hospitalBranchId: form.hospitalBranchId,
      nom_hopital: form.nom_hopital || "",
      info_hopital: form.info_hopital || "",
      logo_hopital: form.logo_hopital || "",
      logo_hopital_size: form.logo_hopital_size ?? 100,
      fields: [
        ...(form.personalFields || []).map((f, i) => ({
          champ: f.champ || f.name || "",
          valeur: f.valeur ?? f.value ?? "",
          type: f.type || "",
          section: "personnel",
          position: i,
        })),
        ...(form.medicalFields || []).map((f, i) => ({
          champ: f.champ || f.name || "",
          valeur: f.valeur ?? f.value ?? "",
          type: f.type || "",
          section: "medical",
          position: i,
        })),
      ],
    };
console.log("🔥 INITIAL DOSSIER ENVOYÉ :", initial);
    setPrefilledForEdit(initial);
    setFormBuilderKey((k) => k + 1);
    setShowFormBuilder(true);
  };

  const handleCreateNew = () => {
    setPrefilledForEdit(null);
    setFormBuilderKey((k) => k + 1);
    setShowFormBuilder(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <Draggable handle=".drag-handle">
        <div className="w-[95%] max-w-xl p-6 relative rounded-2xl text-white dark:text-black shadow-[0_4px_20px_rgba(0,0,0,0.4)] bg-[#1D2635]/80 dark:bg-[#E4EAF9]/80 backdrop-blur-xl">
          <div className="drag-handle flex justify-between items-center mb-6 border-b pb-3 cursor-move">
            <h2 className="text-lg font-bold uppercase text-center w-full">
              Création de dossier
            </h2>
            <button
              onClick={() => {
                resetModalState();
                onClose?.();
              }}
              className="absolute top-4 right-4 text-white dark:text-black hover:text-red-400 text-xl font-bold"
            >
              ×
            </button>
          </div>

          <div className="flex justify-center mb-10">
            <select
              onChange={handleChooseForm}
              className="w-full px-3 py-2 rounded bg-gray-500/20 dark:text-gray-600 text-gray-400 focus:outline-none shadow-md"
              value={selectedFormId}
            >
              <option disabled value="">
                Choisir un formulaire
              </option>
              {forms.length > 0 ? (
                forms.map((form) => (
                  <option key={form.id} value={form.id}>
                    {form.nom_formulaire}
                  </option>
                ))
              ) : (
                <option disabled>Aucun formulaire disponible</option>
              )}
            </select>
          </div>

          <div className="flex justify-between gap-4 flex-wrap">
            <CustomButton
              label="Choisir le formulaire"
              onClick={handleStartFillingForm}
              color="#425CA3"
              disabled={!selectedFormId}
            />
            <CustomButton
              label="Nouveau formulaire"
              onClick={handleCreateNew}
              color="#425CA3"
            />
          </div>
        </div>
      </Draggable>

      {showFormBuilder && (
        <ModalCreateDossierForm
          key={`${formBuilderKey}-${showFormBuilder}`}
          mode="create"
          initialDossier={prefilledForEdit}
          onPreviewTemplate={onPreviewTemplate}
          templates={normalizedTemplates}
          onSave={(data) => onSave?.(data)}
          onClose={() => {
            setShowFormBuilder(false);
            setPrefilledForEdit(null);
            setSelectedFormId("");

            onSave?.({
              selectedTemplate: null,
              personalFields: [],
              medicalFields: [],
              hospitalName: "",
              hospitalInfo: "",
              hospitalLogo: "",
              hospitalLogoSize: 48,
              updateOnly: true,
            });
          }}
        />
      )}
    </div>
  );
};

export default ModalCreateDossier;

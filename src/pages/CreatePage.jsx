import React, { useState } from "react";
import { Navigate } from "react-router-dom"; // ✅ AJOUT
import { FilePlus2, FolderPlus, Info } from "lucide-react";
import { motion } from "framer-motion";
import StatCard from "../components/common/StatCard";
import ModalCreateForm from "../components/modal/ModalCreateForm";
import ModalCreateDossier from "../components/modal/ModalCreateDossier";
import ModalViewInfoHopital from "../components/modal/ModalViewInfoHopital";
import ModalTemplatePreview from "../components/modal/ModalTemplatePreview";
import { addForm } from "../services/formService";
import { FORM_TEMPLATES as formTemplates } from "../template/catalog";

// ✅ PERMISSIONS
import { hasBundle, getPermissionsFromSession } 
  from "../components/constants/permissionsBundles";

const CreatePage = () => {

  // 🔒 PROTECTION PAGE
  const permissions = getPermissionsFromSession();
  const canAccessCreate = hasBundle("creation", permissions);

  if (!canAccessCreate) {
    return <Navigate to="/overview" replace />;
  }

  /* =======================
     OUVERTURE DES MODALS
  ======================= */
  const [openCreateForm, setOpenCreateForm] = useState(false);
  const [openCreateDossier, setOpenCreateDossier] = useState(false);
  const [openInfoHopital, setOpenInfoHopital] = useState(false);

  /* =======================
     🔑 KEYS DE RESET
  ======================= */
  const [createFormKey, setCreateFormKey] = useState(0);
  const [createDossierKey, setCreateDossierKey] = useState(0);

  /* =======================
     STATE GLOBAL PREVIEW
  ======================= */
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [previewVisible, setPreviewVisible] = useState(false);

  const [personalFields, setPersonalFields] = useState([]);
  const [medicalFields, setMedicalFields] = useState([]);
  const [hospitalName, setHospitalName] = useState("");
  const [hospitalInfo, setHospitalInfo] = useState("");
  const [hospitalLogo, setHospitalLogo] = useState("");
  const [hospitalLogoSize, setHospitalLogoSize] = useState(48);
  const [formName, setFormName] = useState("");

  const resetCreateState = () => {
    setSelectedTemplate(null);
    setPersonalFields([]);
    setMedicalFields([]);
    setFormName("");
    setHospitalName("");
    setHospitalInfo("");
    setHospitalLogo("");
    setHospitalLogoSize(48);
    setPreviewVisible(false);
  };

  const handleOpenPreview = (tpl) => {
    setSelectedTemplate(tpl);
    setPreviewVisible(true);
  };

  const handleSaveFromModal = ({
    selectedTemplate,
    personalFields,
    medicalFields,
    formName,
    hospitalName,
    hospitalInfo,
    hospitalLogo,
    hospitalLogoSize,
    updateOnly,
  }) => {
    setSelectedTemplate(selectedTemplate);
    setPersonalFields(personalFields);
    setMedicalFields(medicalFields);
    setFormName(formName);
    setHospitalName(hospitalName);
    setHospitalInfo(hospitalInfo);
    setHospitalLogo(hospitalLogo);
    setHospitalLogoSize(hospitalLogoSize);

    if (updateOnly) return;

    const newForm = {
      id: Date.now().toString(),
      name: formName,
      hospitalName,
      hospitalInfo,
      hospitalLogo,
      hospitalLogoSize,
      templateName: selectedTemplate?.name || null,
      personalFields,
      medicalFields,
    };

    addForm(newForm);

    resetCreateState();
    setOpenCreateForm(false);
    setCreateFormKey((k) => k + 1);
  };

  return (
    <div className="px-4 md:px-8 py-6 space-y-8">

      {/* ===================== MODALS ===================== */}

      {openCreateForm && (
        <ModalCreateForm
          key={createFormKey}
          templates={formTemplates}
          onPreviewTemplate={handleOpenPreview}
          onSave={handleSaveFromModal}
          onClose={() => {
            resetCreateState();
            setOpenCreateForm(false);
            setCreateFormKey((k) => k + 1); // 🔥 reset total
          }}
        />
      )}

      {openCreateDossier && (
        <ModalCreateDossier
          key={createDossierKey}          // 🔥 POINT CRITIQUE
          templates={formTemplates}
          onPreviewTemplate={handleOpenPreview}
          onSave={handleSaveFromModal}
          onClose={() => {
            setOpenCreateDossier(false);
            setCreateDossierKey((k) => k + 1); // 🔥 reset total
          }}
        />
      )}

      {openInfoHopital && (
        <ModalViewInfoHopital
          onClose={() => setOpenInfoHopital(false)}
        />
      )}

      {previewVisible && selectedTemplate && (
        <ModalTemplatePreview
          title={selectedTemplate.title}
          onClose={() => setPreviewVisible(false)}
          extraPrintFiles={[]}
        >
          {React.cloneElement(selectedTemplate.component, {
            personalFields,
            medicalFields,
            hospitalName,
            hospitalInfo,
            hospitalLogo,
            hospitalLogoSize,
          })}
        </ModalTemplatePreview>
      )}

      {/* ===================== ACTIONS ===================== */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          onClick={() => {
            resetCreateState();
            setOpenCreateForm(true);
          }}
          className="cursor-pointer"
        >
          <StatCard
            name="Créer un formulaire"
            icon={FilePlus2}
            value=""
            color="#8B5CF6"
          />
        </div>

        <div
          onClick={() => {
            resetCreateState();
            setOpenCreateDossier(true);
          }}
          className="cursor-pointer"
        >
          <StatCard
            name="Créer un dossier"
            icon={FolderPlus}
            value=""
            color="#34D399"
          />
        </div>

        <div
          onClick={() => setOpenInfoHopital(true)}
          className="cursor-pointer"
        >
          <StatCard
            name="Informations Hôpital"
            icon={Info}
            value=""
            color="#F59E0B"
          />
        </div>
      </div>

      {/* ===================== TEMPLATES ===================== */}

      <div>
        <h2 className="text-xl font-bold text-white dark:text-black mb-4">
          Exemples de formulaires
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {formTemplates.map((tpl, index) => (
            <motion.div
              key={index}
              onClick={() => handleOpenPreview(tpl)}
              className="cursor-pointer border border-gray-300 dark:border-gray-100 rounded-lg bg-white dark:bg-[#E4EAF9] shadow-md hover:shadow-lg p-1"
              style={{ width: "220px", height: "337px" }}
              whileHover={{ scale: 1.02 }}
            >
              <h3 className="text-sm font-semibold text-center">
                {tpl.title}
              </h3>

              <div className="overflow-hidden rounded">
                <div className="transform scale-[0.27] origin-top-left pointer-events-none w-[794px] h-[1123px]">
                  {tpl.component}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CreatePage;
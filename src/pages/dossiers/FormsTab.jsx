import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import ModalTemplatePreview from "../../components/modal/ModalTemplatePreview";
import ModalCreateForm from "../../components/modal/ModalCreateForm";
import { seihFetch } from "../../services/seihApi";
import {
  FORM_TEMPLATES as formTemplates,
  TPL_MAP,
  DEFAULT_TEMPLATE_COMPONENT,
} from "../../template/catalog";
import CustomButton from "../../components/common/CustomButton";
import { FORM_TEMPLATES as TEMPLATE_CATALOG } from "../../template/catalog";

const mapFieldsForPreview = (fields = []) =>
  fields.map((f) => ({ name: f.champ || "[Champ]", value: "[…]" }));

const toInitialValuesForEdit = (form) => {
  const dbTpl = String(form.template_name || "")
    .trim()
    .toLowerCase();
  const matchTpl = formTemplates.find(
    (t) => t.name.toLowerCase() === dbTpl,
  ) || { name: form.template_name, title: form.template_name };

  return {
    id: form.id,
    formName: form.nom_formulaire || "",
    selectedTemplate: matchTpl,
    hospitalName: form.nom_hopital || "",
    hospitalInfo: form.info_hopital || "",
    hospitalLogo: form.logo_hopital || null,
    hospitalLogoSize: form.logo_hopital_size ?? 48,
    personalFields: (form.personalFields || []).map((f, i) => ({
      id: `p-${i + 1}-${f.champ}`,
      name: f.champ || "",
      type: f.type || "",
    })),
    medicalFields: (form.medicalFields || []).map((f, i) => ({
      id: `m-${i + 1}-${f.champ}`,
      name: f.champ || "",
      type: f.type || "",
    })),
  };
};

const FormsTab = () => {
  const [forms, setForms] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedForm, setSelectedForm] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editInitialValues, setEditInitialValues] = useState(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [openCreateForm, setOpenCreateForm] = useState(false);
  const [createFormKey, setCreateFormKey] = useState(0);
  const baseURL = import.meta.env.VITE_BASE_API_URL || "";

  const buildLogoUrl = (logoPath) => {
    if (!logoPath) return null;

    const p = String(logoPath).trim();
    if (!p) return null;

    if (p.startsWith("http://") || p.startsWith("https://")) return p;

    return `${baseURL}${p.startsWith("/") ? p : "/" + p}`;
  };

  useEffect(() => { fetchForms(); }, []);

  const fetchForms = async () => {
    try {
      const res = await seihFetch("/seih/form/get/list", {
        method: "POST",
      });

      const ct = res.headers.get("content-type") || "";
      const raw = ct.includes("application/json")
        ? await res.json()
        : await res.text();

      if (!res.ok) {
        console.error(
          "API FORMS ERROR",
          res.status,
          Object.fromEntries(res.headers.entries()),
          raw,
        );

        if (res.status === 401) throw new Error("Non autorisé.");
        if (res.status === 403) throw new Error("Accès interdit.");

        throw new Error(`HTTP ${res.status}`);
      }
      console.log("RAW FORMS RESPONSE:", raw);
      const mapped = (Array.isArray(raw?.result) ? raw.result : []).map((f) => {
        const formFields = f.fieldValues || [];

        return {
          id: f.id,
          nom_formulaire: f.formName,
          template_name: f.templateName,
          logo_hopital_size: f.logoSize,
          hospitalId: f.hospitalId,
          created: f.created,
          nom_hopital: f.hospitalName,
          info_hopital: f.hospitalInfo,
          logo_hopital: f.logoPath,

          personalFields: formFields
            .filter((x) => x.section === "personnel")
            .map((x) => ({
              champ: x.fieldLabel,
              type: x.fieldType,
              section: x.section,
              position: x.position,
            })),

          medicalFields: formFields
            .filter((x) => x.section === "medical")
            .map((x) => ({
              champ: x.fieldLabel,
              type: x.fieldType,
              section: x.section,
              position: x.position,
            })),
        };
      });

      setForms(mapped);
    } catch (e) {
      console.error("❌ Erreur récupération formulaires :", e);
    }
  };

  const handleDelete = async (id) => {
    const ok = window.confirm("Supprimer ce formulaire ?");
    if (!ok) return;

    try {
      const res = await seihFetch("/seih/form/delete", {
        method: "POST",
        body: { id },
      });

      const ct = res.headers.get("content-type") || "";
      const raw = ct.includes("application/json")
        ? await res.json()
        : await res.text();

      if (!res.ok) {
        console.error("DELETE FORM ERROR:", res.status, raw);

        if (res.status === 401) throw new Error("Non autorisé.");
        if (res.status === 403) throw new Error("Accès interdit.");

        throw new Error(`HTTP ${res.status}`);
      }

      if (selectedForm?.id === id) setSelectedForm(null);
      fetchForms();
    } catch (e) {
      console.error("❌ Suppression formulaire échouée:", e);
      alert(e.message || "Impossible de supprimer ce formulaire.");
    }
  };

  const openEdit = (form) => {
    setSelectedForm(null);
    setEditForm(form);
    setEditInitialValues(toInitialValuesForEdit(form));
  };

  const closeEdit = () => {
    setEditForm(null);
    setEditInitialValues(null);
  };

  const handleEditModalSave = async (data) => {
    if (data?.updateOnly) {
      setEditInitialValues((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          selectedTemplate: data.selectedTemplate ?? prev.selectedTemplate,
          personalFields: data.personalFields ?? prev.personalFields,
          medicalFields: data.medicalFields ?? prev.medicalFields,
          formName: data.formName ?? prev.formName,
          hospitalName: data.hospitalName ?? prev.hospitalName,
          hospitalInfo: data.hospitalInfo ?? prev.hospitalInfo,
          hospitalLogo: data.hospitalLogo ?? prev.hospitalLogo,
          hospitalLogoSize: data.hospitalLogoSize ?? prev.hospitalLogoSize,
        };
      });
      return;
    }
    await fetchForms();
    closeEdit();
  };

  const openEditPreview = (tpl) => {
    setPreviewTemplate(tpl);
    setPreviewVisible(true);
  };

  const filteredForms = useMemo(
    () =>
      forms.filter((f) =>
        (f.nom_formulaire || "").toLowerCase().includes(search.toLowerCase()),
      ),
    [forms, search],
  );



  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">

        {/* 🔥 NOUVEAU BOUTON */}
        <div className="flex gap-4 mb-4">
          <CustomButton
            label="Nouveau formulaire"
            onClick={() => setOpenCreateForm(true)}
          />
        </div>

        <input
          type="text"
          placeholder="Rechercher un formulaire..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded w-full md:w-64 text-sm"
        />
      </div>

      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        {filteredForms.length > 0 ? (
          filteredForms.map((form) => {
            const nameKey = String(form.template_name || "").toLowerCase();
            const Comp = TPL_MAP[nameKey] || DEFAULT_TEMPLATE_COMPONENT;

            const previewEl = (
              <Comp
                personalFields={mapFieldsForPreview(form.personalFields)}
                medicalFields={mapFieldsForPreview(form.medicalFields)}
                hospitalName={form.nom_hopital}
                hospitalInfo={form.info_hopital}
                hospitalLogo={buildLogoUrl(form.logo_hopital)}
                hospitalLogoSize={form.logo_hopital_size ?? 48}
              />
            );

            return (
              <div
                key={form.id}
                onClick={() => setSelectedForm(form)}
                className="cursor-pointer"
                title="Voir l’aperçu"
              >
                <motion.div
                  className="relative border border-gray-300 dark:border-gray-100 rounded-lg bg-white dark:bg-[#E4EAF9] shadow-md hover:shadow-lg p-1"
                  style={{ width: "220px", height: "337px" }}
                  whileHover={{ scale: 1.02 }}
                >
                  <h3 className="text-sm font-semibold text-center">
                    {form.nom_formulaire}
                  </h3>

                  <div className="overflow-hidden rounded">
                    <div className="transform scale-[0.27] origin-top-left pointer-events-none w-[794px] h-[1123px]">
                      {previewEl}
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })
        ) : (
          <p className="text-gray-500 col-span-full">
            Aucun formulaire trouvé.
          </p>
        )}
      </motion.div>

      {selectedForm && (
        <ModalTemplatePreview
          title={`Aperçu du formulaire "${selectedForm.nom_formulaire}"`}
          onClose={() => setSelectedForm(null)}
          onEdit={() => openEdit(selectedForm)}
          onDelete={() => handleDelete(selectedForm.id)}
          extraPrintFiles={[]}
        >
          {(() => {
            const nameKey = String(
              selectedForm.template_name || "",
            ).toLowerCase();
            const Comp = TPL_MAP[nameKey] || DEFAULT_TEMPLATE_COMPONENT;
            return (
              <Comp
                personalFields={mapFieldsForPreview(
                  selectedForm.personalFields,
                )}
                medicalFields={mapFieldsForPreview(selectedForm.medicalFields)}
                hospitalName={selectedForm.nom_hopital}
                hospitalInfo={selectedForm.info_hopital}
                hospitalLogo={buildLogoUrl(selectedForm.logo_hopital)}
                hospitalLogoSize={selectedForm.logo_hopital_size ?? 48}
              />
            );
          })()}
        </ModalTemplatePreview>
      )}
      {editForm && editInitialValues && (
        <ModalCreateForm
          onClose={closeEdit}
          onSave={handleEditModalSave}
          templates={formTemplates}
          mode="edit"
          initialValues={editInitialValues}
          onPreviewTemplate={openEditPreview}
        />
      )}
      {previewVisible && previewTemplate && editInitialValues && (
        <ModalTemplatePreview
          title={previewTemplate.title || "Aperçu du formulaire"}
          onClose={() => setPreviewVisible(false)}
          extraPrintFiles={[]}
        >
          {(() => {
            const key = String(previewTemplate?.name || "").toLowerCase();
            const Comp = TPL_MAP[key] || DEFAULT_TEMPLATE_COMPONENT;
            return (
              <Comp
                personalFields={(editInitialValues.personalFields || []).map(
                  (f) => ({
                    name: f.name,
                    value: "[…]",
                  }),
                )}
                medicalFields={(editInitialValues.medicalFields || []).map(
                  (f) => ({
                    name: f.name,
                    value: "[…]",
                  }),
                )}
                hospitalName={editInitialValues.hospitalName}
                hospitalInfo={editInitialValues.hospitalInfo}
                hospitalLogo={buildLogoUrl(editInitialValues.hospitalLogo)}
                hospitalLogoSize={editInitialValues.hospitalLogoSize ?? 48}
              />
            );
          })()}
        </ModalTemplatePreview>
      )}

      {
        openCreateForm && (
          <ModalCreateForm
            key={createFormKey}
            templates={TEMPLATE_CATALOG}
            onClose={() => {
              setOpenCreateForm(false);
              setCreateFormKey((k) => k + 1); // reset
            }}
            onSave={() => {
              setOpenCreateForm(false);
              setCreateFormKey((k) => k + 1);
              fetchForms(); // 🔥 refresh automatique
            }}
          />
        )
      }
    </>
  );
};

export default FormsTab;

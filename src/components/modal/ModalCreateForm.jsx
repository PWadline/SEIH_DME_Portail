import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import Draggable from "react-draggable";
import { toast } from "react-toastify";
import TemplateDropdown from "../../template/TemplateDropdown";
import {DndContext,closestCenter,useSensor,useSensors,PointerSensor,} from "@dnd-kit/core";
import {arrayMove,SortableContext,useSortable,verticalListSortingStrategy,} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import CustomButton from "../common/CustomButton";
import { seihFetch } from "../../services/seihApi";

const REQUIRED_PERSONAL = [
  { id: "nom", name: "Nom", type: "string" },
  { id: "prenom", name: "Prénom", type: "string" },
  { id: "nif", name: "NIF/CIN", type: "string" },
  { id: "sexe", name: "Sexe", type: "string" },
  { id: "dob", name: "Date de naissance", type: "date" },
];

const ensureRequiredPersonal = (personal = []) => {
  const lower = new Set(
    personal.map((f) =>
      String(f.name || "")
        .trim()
        .toLowerCase(),
    ),
  );

  const missing = REQUIRED_PERSONAL.filter(
    (r) => !lower.has(r.name.toLowerCase()),
  ).map((r) => ({ ...r, required: true }));

  const marked = personal.map((f) => {
    const isReq = REQUIRED_PERSONAL.some(
      (r) =>
        r.name.toLowerCase() ===
        String(f.name || "")
          .trim()
          .toLowerCase(),
    );
    return isReq
      ? { ...f, required: true, type: f.type?.trim() || "string" }
      : f;
  });

  return [...missing, ...marked];
};

const hasAllRequiredPersonal = (personal = []) => {
  const lower = new Set(
    personal.map((f) =>
      String(f.name || "")
        .trim()
        .toLowerCase(),
    ),
  );
  return REQUIRED_PERSONAL.every((r) => lower.has(r.name.toLowerCase()));
};

const BASE = import.meta.env.VITE_BASE_API_URL || "https://localhost:5259";

const buildLogoUrl = (logoPath) => {
  if (!logoPath) return "";

  const p = String(logoPath).trim();
  if (!p) return "";

  if (p.startsWith("http://") || p.startsWith("https://")) return p;

  return `${BASE}${p.startsWith("/") ? p : "/" + p}`;
};

const SortableItem = ({
  id,
  name,
  type,
  onChange,
  onRemove,
  required = false,
  disableRemove = false,
  canEditName = true,
  canEditType = true,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="flex gap-2 items-center bg-transparent p-2 rounded"
    >
      <span {...listeners} className="cursor-move text-gray-400 px-2 text-xl">
        ⋮⋮
      </span>

      <input
        type="text"
        placeholder="Champ"
        className={`px-2 py-1 rounded shadow-md dark:bg-[#E9EFFE] bg-[#1D2635] dark:text-gray-800 text-gray-300 flex-1 ${
          !canEditName ? "opacity-70 cursor-not-allowed" : ""
        }`}
        value={name ?? ""}
        onChange={(e) => onChange("name", e.target.value)}
        disabled={!canEditName}
      />

      <select
        className={`px-2 py-1 rounded shadow-md dark:bg-[#E9EFFE] bg-[#1D2635] dark:text-gray-800 text-gray-300 flex-1 ${
          !canEditType ? "opacity-70 cursor-not-allowed" : ""
        }`}
        value={type ?? ""}
        onChange={(e) => onChange("type", e.target.value)}
        disabled={!canEditType}
      >
        <option value="string">String</option>
        <option value="texte">Texte</option>
        <option value="date">Date</option> 
        <option value="document">Document</option>
        <option value="image">Image</option>
        <option value="video">Vidéo</option>
        <option value="audio">Audio</option>
      </select>

      {!required && !disableRemove && (
        <button
          onClick={onRemove}
          className="text-white bg-red-500 hover:bg-red-600 rounded px-2 py-1"
          title="Supprimer"
        >
          ✕
        </button>
      )}
    </div>
  );
};

const HopitalBanner = ({
  hospitalName,
  hospitalInfo,
  hospitalLogoPath,
  hospitalLogoSize,
  onSizeChange,
}) => {
  const logoUrl = useMemo(
    () => buildLogoUrl(hospitalLogoPath),
    [hospitalLogoPath],
  );
  const [imgOk, setImgOk] = useState(true);

  useEffect(() => {
    setImgOk(true);
  }, [logoUrl]);

  return (
    <div className="rounded-xl border border-white/10 dark:border-black/10 p-4">
      <div className="flex items-start gap-4">

        <div
          className="shrink-0 rounded-2xl flex items-center justify-center overflow-hidden border border-white/10 dark:border-black/10"
          style={{ width: hospitalLogoSize, height: hospitalLogoSize }}
        >
          {logoUrl && imgOk ? (
            <img
              src={logoUrl}
              alt="Logo hôpital"
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
              onError={() => setImgOk(false)}
            />
          ) : (
            <div className="text-xs text-gray-300 dark:text-gray-700 opacity-80">
              Logo
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="font-bold text-base text-white dark:text-black truncate">
            {hospitalName ? hospitalName : "[NOM DE L'HÔPITAL]"}
          </div>
          <div className="mt-1 text-sm text-white/80 dark:text-black/70 whitespace-pre-line">
            {hospitalInfo ? hospitalInfo : "[Informations de l'hôpital]"}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="text-xs text-white/80 dark:text-black/70 shrink-0">
          Taille du logo : <b>{hospitalLogoSize}px</b>
        </span>
        <input
          type="range"
          min="50"
          max="180"
          value={hospitalLogoSize}
          onChange={(e) => onSizeChange(parseInt(e.target.value, 10))}
          className="w-full"
        />
      </div>
    </div>
  );
};

const ModalCreateForm = ({
  onClose,
  onSave,
  templates,
  onPreviewTemplate,
  mode = "create",
  initialValues = null,
}) => {
  const resetForm = () => {
    setSelectedTemplate(null);
    setFormName("");
    setPersonalFields(
      ensureRequiredPersonal([]).map((f) => ({ ...f, id: f.id })),
    );
    setMedicalFields([{ id: "m1", name: "", type: "" }]);
    setSelectedHopitalKey("");
    setHospitalName("");
    setHospitalInfo("");
    setHospitalLogoPath("");
    setHospitalLogoSize(70);
  };

  const handleClose = () => {
    resetForm();
    onClose?.();
  };

  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const [personalFields, setPersonalFields] = useState(
    ensureRequiredPersonal([]).map((f) => ({ ...f, id: f.id })),
  );

  const [medicalFields, setMedicalFields] = useState([
    { id: "m1", name: "", type: "" },
  ]);

  const [formName, setFormName] = useState("");

  const [hopitaux, setHopitaux] = useState([]);
  const [selectedHopitalKey, setSelectedHopitalKey] = useState(""); 
  const [loadingHopitaux, setLoadingHopitaux] = useState(false);

  const [hospitalName, setHospitalName] = useState("");
  const [hospitalInfo, setHospitalInfo] = useState("");
  const [hospitalLogoPath, setHospitalLogoPath] = useState("");
  const [hospitalLogoSize, setHospitalLogoSize] = useState(70);

 const sortedHopitaux = useMemo(() => {
  return [...hopitaux].sort((a, b) =>
    String(a.displayName || "").localeCompare(
      String(b.displayName || ""),
      "fr",
      { sensitivity: "base" }
    )
  );
}, [hopitaux]);

  const [saving, setSaving] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor));

 const fetchHopitaux = async () => {
  setLoadingHopitaux(true);

  try {
    const res = await seihFetch("/seih/hospitalbranch/get/mine", {
      method: "POST",
      body: {},
    });

    if (!res.ok) throw new Error("Erreur HTTP");

    const data = await res.json();

    if (!data.isOk || data.isError) {
      throw new Error("Erreur backend");
    }

    setHopitaux(data.result || []);
  } catch (e) {
    console.error("❌ fetchHopitaux:", e);
    toast.error("Impossible de charger la liste des hôpitaux");
  } finally {
    setLoadingHopitaux(false);
  }
};

  useEffect(() => {
    fetchHopitaux();
  }, []);

  useEffect(() => {
    if (mode !== "edit" || !initialValues) return;

    setFormName(initialValues.formName ?? "");
    setSelectedTemplate(initialValues.selectedTemplate ?? null);

    setHospitalName(initialValues.hospitalName ?? "");
    setHospitalInfo(initialValues.hospitalInfo ?? "");
    setHospitalLogoPath(initialValues.hospitalLogo ?? "");
    setHospitalLogoSize(initialValues.hospitalLogoSize ?? 70);

    const incomingPersonal = initialValues.personalFields?.length
      ? initialValues.personalFields.map((f) => ({
          id:
            f.id ?? `p-${crypto.randomUUID?.() || Date.now()}-${Math.random()}`,
          name: f.name ?? f.champ ?? "",
          type: f.type ?? "",
        }))
      : [{ id: "p1", name: "", type: "" }];

    setPersonalFields(ensureRequiredPersonal(incomingPersonal));

    const incomingMedical = initialValues.medicalFields?.length
      ? initialValues.medicalFields.map((f) => ({
          id:
            f.id ?? `m-${crypto.randomUUID?.() || Date.now()}-${Math.random()}`,
          name: f.name ?? f.champ ?? "",
          type: f.type ?? "",
        }))
      : [{ id: "m1", name: "", type: "" }];

    setMedicalFields(incomingMedical);

    if (initialValues.hospitalName && hopitaux.length) {
      const found = hopitaux.find(
        (h) =>
         String(h.displayName || "")
            .trim()
            .toLowerCase() ===
          String(initialValues.hospitalName || "")
            .trim()
            .toLowerCase(),
      );
      if (found) setSelectedHopitalKey(String(found.id));
    }
  }, [mode, initialValues, hopitaux]);

  const applyHopitalToForm = (hopitalIdStr) => {
    setSelectedHopitalKey(hopitalIdStr);

    const h = hopitaux.find((x) => String(x.id) === String(hopitalIdStr));
    if (!h) {
      if (!hopitalIdStr) {
        setHospitalName("");
        setHospitalInfo("");
        setHospitalLogoPath("");
      }
      return;
    }

   setHospitalName(h.displayName || "");
setHospitalInfo(h.info || "");
setHospitalLogoPath(h.logoPath || "");
  };

  const handleDragEnd = (event, section) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const list = section === "personal" ? personalFields : medicalFields;
    const setList =
      section === "personal" ? setPersonalFields : setMedicalFields;

    const oldIndex = list.findIndex((f) => f.id === active.id);
    const newIndex = list.findIndex((f) => f.id === over.id);
    setList(arrayMove(list, oldIndex, newIndex));
  };

  const handleChange = (section, index, key, value) => {
    const list =
      section === "personal" ? [...personalFields] : [...medicalFields];
    list[index][key] = value;
    section === "personal" ? setPersonalFields(list) : setMedicalFields(list);
  };

  const handleAdd = (section) => {
    const newItem = {
      id: `${Date.now()}-${Math.random()}`,
      name: "",
      type: "",
    };
    section === "personal"
      ? setPersonalFields((p) => [...p, newItem])
      : setMedicalFields((p) => [...p, newItem]);
  };

  const handleRemove = (section, index) => {
    if (section === "personal") {
      if (personalFields[index]?.required) return;
      setPersonalFields((p) => p.filter((_, i) => i !== index));
    } else {
      if (medicalFields.length <= 1) return;
      setMedicalFields((p) => p.filter((_, i) => i !== index));
    }
  };

  const isFormValid =
    !!selectedTemplate &&
    formName.trim() !== "" &&
    !!selectedHopitalKey && // ✅ obligatoire
    hasAllRequiredPersonal(personalFields) &&
    [...personalFields, ...medicalFields].every(
      (f) => (f.name || "").trim() !== "" && (f.type || "").trim() !== "",
    ) &&
    medicalFields.length >= 1;

  const handleUpdatePreview = () => {
    if (!selectedTemplate) return;
    onSave?.({
      selectedTemplate,
      personalFields,
      medicalFields,
      formName,
      hospitalName,
      hospitalInfo,
      hospitalLogo: hospitalLogoPath,
      hospitalLogoSize,
      updateOnly: true,
    });
  };

  const handleSubmit = async () => {
  if (saving) return;
  setSaving(true);

  if (!selectedHopitalKey) {
    toast.error("Veuillez sélectionner un hôpital.");
    setSaving(false);
    return;
  }

  try {
    const templateValue =
      selectedTemplate?.name ||
      selectedTemplate?.slug ||
      null;

    const allFields = [
      ...personalFields.map((f, i) => ({
        fieldLabel: f.name?.trim(),
        fieldType: f.type?.trim(),
        section: "personnel",
        position: i,
        isRequired: !!f.required,
      })),
      ...medicalFields.map((f, i) => ({
        fieldLabel: f.name?.trim(),
        fieldType: f.type?.trim(),
        section: "medical",
        position: i,
        isRequired: false,
      })),
    ];

   const bodyPayload =
  mode === "edit" && initialValues?.id
    ? {
        id: initialValues.id,
        hospitalBranchId: selectedHopitalKey, 
        formName: formName.trim(),
        templateName: templateValue,
        logoSize: hospitalLogoSize,
        fields: allFields,
      }
    : {
        hospitalBranchId: selectedHopitalKey, 
        formName: formName.trim(),
        templateName: templateValue,
        logoSize: hospitalLogoSize,
        fields: allFields,
      };

    const endpoint =
      mode === "edit" && initialValues?.id
        ? "/seih/form/update"
        : "/seih/form/create";

    const resp = await seihFetch(endpoint, {
      method: "POST",
      body: bodyPayload,
    });

    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(text || "Erreur backend SEIH");
    }

    toast.success(
      mode === "edit"
        ? "Formulaire mis à jour !"
        : "Formulaire créé !"
    );

    await onSave?.({
      selectedTemplate,
      personalFields,
      medicalFields,
      formName,
      hospitalName,
      hospitalInfo,
      hospitalLogo: hospitalLogoPath,
      hospitalLogoSize,
    });

    resetForm();
    onClose?.();

  } catch (err) {
    console.error("❌ Erreur formulaire :", err);
    toast.error(
      `Erreur lors de l'enregistrement : ${
        err?.message || "Inconnue"
      }`
    );
  } finally {
    setSaving(false);
  }
};

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/30">
      <Draggable handle=".drag-handle">
        <div className="w-[95%] max-w-3xl h-[90vh] p-6 relative rounded-2xl text-white dark:text-black shadow-[0_4px_20px_rgba(0,0,0,0.4)] bg-[#1D2635]/80 dark:bg-[#E4EAF9]/80 backdrop-blur-xl flex flex-col">
          {/* Header */}
          <div className="drag-handle flex items-center justify-between border-b pb-3 mb-4 cursor-move shrink-0">
            <h2 className="text-lg font-bold">
              {mode === "edit" ? "Modifier Formulaire" : "Créer Formulaire"}
            </h2>
            <button onClick={handleClose}>
              <X className="w-5 h-5 text-white dark:text-black hover:text-red-400" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto pr-2">
            {/* Nom du formulaire */}
            <div className="grid grid-cols-1 gap-1 mb-4">
              <input
                type="text"
                placeholder="Nom du formulaire"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="p-2 rounded bg-gray-500/20 text-black w-full"
              />
            </div>

            {/* Template selector */}
            <TemplateDropdown
              templates={templates}
              selectedTemplate={selectedTemplate}
              setSelectedTemplate={(tpl) => setSelectedTemplate(tpl)}
              openPreview={(tpl) => onPreviewTemplate?.(tpl)}
            />

            {/* Hopital */}
            {selectedTemplate && (
              <div className="mt-4 mb-4 grid grid-cols-1 gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-200 dark:text-gray-700">
                    Choisir un hôpital
                  </label>
                  <button
                    type="button"
                    onClick={fetchHopitaux}
                    className="text-xs px-2 py-1 rounded bg-[#34D399] text-white hover:opacity-90"
                  >
                    Rafraîchir
                  </button>
                </div>

                <select
                  value={selectedHopitalKey}
                  onChange={(e) => applyHopitalToForm(e.target.value)}
                  className="w-full p-2 rounded bg-gray-500/20 text-black"
                  disabled={loadingHopitaux}
                >
                  <option value="">
                    {loadingHopitaux
                      ? "Chargement..."
                      : "Sélectionner un hôpital"}
                  </option>
                  {sortedHopitaux.map((h) => (
  <option key={h.id} value={String(h.id)}>
    {h.displayName}
  </option>
))}
                </select>

                <HopitalBanner
                  hospitalName={hospitalName}
                  hospitalInfo={hospitalInfo}
                  hospitalLogoPath={hospitalLogoPath}
                  hospitalLogoSize={hospitalLogoSize}
                  onSizeChange={setHospitalLogoSize}
                />
              </div>
            )}

            <SectionFields
              title="Informations personnelles"
              fields={personalFields}
              lockNameTypeForRequired
              onDragEnd={(e) => handleDragEnd(e, "personal")}
              onChange={(index, key, value) =>
                handleChange("personal", index, key, value)
              }
              onRemove={(index) => handleRemove("personal", index)}
              onAdd={() => handleAdd("personal")}
              sensors={sensors}
            />

            <SectionFields
              title="Histoire médicale"
              fields={medicalFields}
              onDragEnd={(e) => handleDragEnd(e, "medical")}
              onChange={(index, key, value) =>
                handleChange("medical", index, key, value)
              }
              onRemove={(index) => handleRemove("medical", index)}
              onAdd={() => handleAdd("medical")}
              sensors={sensors}
              guardOneMin
            />
          </div>

          <div className="flex justify-end items-center mt-4 space-x-2">
            <CustomButton
              label="Mettre à jour l’aperçu"
              onClick={handleUpdatePreview}
              color="#34D399"
              disabled={!selectedTemplate}
            />
            <CustomButton
              label={saving ? "..." : mode === "edit" ? "Enregistrer" : "Créer"}
              onClick={handleSubmit}
              color="#425CA3"
              disabled={!isFormValid || saving}
            />
          </div>
        </div>
      </Draggable>
    </div>
  );
};

const SectionFields = ({
  title,
  fields,
  onDragEnd,
  onChange,
  onRemove,
  onAdd,
  sensors,
  lockNameTypeForRequired = false,
  guardOneMin = false,
}) => (
  <div className="mb-4">
    <h3 className="font-semibold mb-2 text-base">{title}</h3>
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={fields.map((f) => f.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3 max-h-[30vh] overflow-auto bg-gray-500/20 rounded p-2">
          {fields.map((field, index, arr) => (
            <SortableItem
              key={field.id}
              id={field.id}
              name={field.name}
              type={field.type}
              required={!!field.required}
              canEditName={!(lockNameTypeForRequired && field.required)}
              canEditType={!(lockNameTypeForRequired && field.required)}
              disableRemove={
                (guardOneMin && (arr?.length || 0) <= 1) || !!field.required
              }
              onChange={(key, value) => onChange(index, key, value)}
              onRemove={() => onRemove(index)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>

    <div className="mt-2">
      <CustomButton label="Ajouter un champ" onClick={onAdd} color="#425CA3" />
    </div>
  </div>
);

export default ModalCreateForm;

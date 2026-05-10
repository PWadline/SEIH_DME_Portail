import { useState, useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { X } from "lucide-react";
import Draggable from "react-draggable";
import TemplateDropdown from "../../template/TemplateDropdown";
import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  PointerSensor,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import CustomButton from "../common/CustomButton";
import { seihFetch } from "../../services/seihApi";

const normalizeTemplateName = (tpl) => {
  if (!tpl) return null;
  const name = tpl?.name || tpl?.slug || null;
  if (!name) return null;
  const map = {
    dossier_patient: "bleu",
    fiche_suivi: "vert",
    demande_transfert: "gris",
  };
  return map[name] || name;
};

const REQUIRED_PERSONAL = [
  { id: "nom", name: "Nom", type: "string" },
  { id: "prenom", name: "Prénom", type: "string" },
  { id: "nif", name: "NIF/CIN", type: "string" },
  { id: "sexe", name: "Sexe", type: "string" },
  { id: "dob", name: "Date de naissance", type: "date" },
];

const ensureRequiredPersonal = (personalFields = []) => {
  const lowerNames = new Set(
    personalFields.map((f) =>
      String(f.name || "")
        .trim()
        .toLowerCase(),
    ),
  );

  const missing = REQUIRED_PERSONAL.filter(
    (r) => !lowerNames.has(r.name.toLowerCase()),
  ).map((r) => ({ ...r, value: "", required: true }));

  const marked = personalFields.map((f) => {
    const isRequired = REQUIRED_PERSONAL.some(
      (r) =>
        String(r.name).toLowerCase() === String(f.name || "").toLowerCase(),
    );
    const enforcedType = isRequired
      ? f.type && f.type.trim()
        ? f.type
        : "string"
      : f.type || "";
    return isRequired ? { ...f, required: true, type: enforcedType } : { ...f };
  });

  return [...missing, ...marked];
};

const BASE = import.meta.env.VITE_BASE_API_URL || "https://localhost:5259";

const buildLogoUrl = (logoPath) => {
  if (!logoPath) return "";

  const p = String(logoPath).trim();
  if (!p) return "";

  if (p.startsWith("http://") || p.startsWith("https://")) return p;

  return `${BASE}${p.startsWith("/") ? p : "/" + p}`;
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

const SortableItem = ({
  id,
  name,
  type,
  value,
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

      <div className="flex-1 min-w-[180px]">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Champ"
            className={`w-full px-2 py-1 rounded shadow-md dark:bg-[#E9EFFE] bg-[#1D2635] dark:text-gray-800 text-gray-300 ${!canEditName ? "opacity-70 cursor-not-allowed" : ""
              }`}
            value={name ?? ""}
            onChange={(e) => onChange("name", e.target.value)}
            disabled={!canEditName}
          />
          {required && (
            <span
              className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-200 dark:text-red-700 dark:bg-red-200/40"
              title="Champ obligatoire"
            >
              *
            </span>
          )}
        </div>
      </div>

      <select
        className={`px-2 py-1 rounded shadow-md dark:bg-[#E9EFFE] bg-[#1D2635] dark:text-gray-800 text-gray-300 flex-1 min-w-[120px] ${!canEditType ? "opacity-70 cursor-not-allowed" : ""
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

      {type === "texte" ? (
        <textarea
          placeholder="Valeur"
          className="px-2 py-1 h-20 resize rounded shadow-md dark:bg-[#E9EFFE] bg-[#1D2635] dark:text-gray-800 text-gray-300 flex-1"
          value={value ?? ""}
          onChange={(e) => onChange("value", e.target.value)}
        />
      ) : type === "date" ? (
        <input
          type="date"
          className="px-2 py-1 rounded shadow-md dark:bg-[#E9EFFE] bg-[#1D2635] dark:text-gray-800 text-gray-300 flex-1 min-w-[160px]"
          value={value ?? ""}
          onChange={(e) => onChange("value", e.target.value)}
        />
      ) : ["document", "image", "video", "audio"].includes(type) ? (
        <input
          type="file"
          accept={
            type === "image"
              ? "image/*"
              : type === "video"
                ? "video/*"
                : type === "audio"
                  ? "audio/*"
                  : "*"
          }
          className="flex-1 text-sm text-gray-300"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onChange("value", file);
          }}
        />
      ) : (
        <input
          type="text"
          placeholder="Valeur"
          className="px-2 py-1 rounded shadow-md dark:bg-[#E9EFFE] bg-[#1D2635] dark:text-gray-800 text-gray-300 flex-1 min-w-[120px]"
          value={value ?? ""}
          onChange={(e) => onChange("value", e.target.value)}
        />
      )}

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

const ModalCreateDossierForm = ({
  onClose,
  onSave,
  templates = [],
  onPreviewTemplate,
  mode = "create",
  initialDossier = null,
}) => {
  console.log("📦 initialDossier reçu :", initialDossier);
  const [formName, setFormName] = useState("");
  const [showNameInput, setShowNameInput] = useState(false);

  const [personalFields, setPersonalFields] = useState(
    REQUIRED_PERSONAL.map((r) => ({ ...r, value: "", required: true })),
  );

  const [medicalFields, setMedicalFields] = useState([
    { id: "m1", name: "", type: "", value: "", required: false },
  ]);

  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [hopitaux, setHopitaux] = useState([]);
  const [selectedHopitalKey, setSelectedHopitalKey] = useState("");
  const [loadingHopitaux, setLoadingHopitaux] = useState(false);
  const [hospitalName, setHospitalName] = useState("");
  const [hospitalInfo, setHospitalInfo] = useState("");
  const [hospitalLogo, setHospitalLogo] = useState("");
  const [hospitalLogoSize, setHospitalLogoSize] = useState(70);

  const sortedHopitaux = useMemo(() => {
    return [...hopitaux].sort((a, b) =>
      String(a.displayName || "").localeCompare(
        String(b.displayName || ""),
        "fr",
        { sensitivity: "base" },
      ),
    );
  }, [hopitaux]);

  const sensors = useSensors(useSensor(PointerSensor));

  const resetState = () => {
    setFormName("");
    setShowNameInput(false);

    setPersonalFields(
      REQUIRED_PERSONAL.map((r) => ({
        ...r,
        value: "",
        required: true,
      })),
    );

    setMedicalFields([
      { id: "m1", name: "", type: "", value: "", required: false },
    ]);

    setSelectedTemplate(null);
    setSelectedHopitalKey("");
    setHospitalName("");
    setHospitalInfo("");
    setHospitalLogo("");
    setHospitalLogoSize(70);
  };

  const handleClose = () => {
    resetState();
    onClose?.();
  };

  const normalizedTemplates = useMemo(
    () =>
      (templates ?? [])
        .map((t) => ({
          name: t.name ?? t.slug ?? "",
          title: t.title ?? t.label ?? t.name ?? t.slug ?? "",
          component: t.component,
        }))
        .filter((t) => t.name && t.title),
    [templates],
  );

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
      console.log("🏥 Hopitaux chargés :", data.result);
      console.log(
        "🏥 IDs disponibles :",
        data.result.map((h) => h.id),
      );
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
    console.log("🟢 ModalCreateDossierForm MOUNT");
    return () => {
      console.log("🔴 ModalCreateDossierForm UNMOUNT");
    };
  }, []);

  const applyHopitalToDossier = (hopitalIdStr) => {
    console.log("👉 Hôpital sélectionné (id) :", hopitalIdStr);
    setSelectedHopitalKey(hopitalIdStr);

    const h = hopitaux.find((x) => String(x.id) === String(hopitalIdStr));
    console.log("👉 Objet hôpital trouvé :", h);
    if (!h) {
      if (!hopitalIdStr) {
        setHospitalName("");
        setHospitalInfo("");
        setHospitalLogo("");
      }
      return;
    }

    setHospitalName(h.displayName || "");
    setHospitalInfo(h.info || "");
    setHospitalLogo(h.logoPath || "");
  };
  const [hasPrefilled, setHasPrefilled] = useState(false);

  useEffect(() => {
    if (!initialDossier || hasPrefilled) return;

    setHasPrefilled(true);

    const matchTpl =
      normalizedTemplates.find((t) => t.name === initialDossier.template) ||
      null;

    setSelectedTemplate(
      matchTpl || {
        name: initialDossier.template,
        title: initialDossier.template,
      },
    );

    setHospitalName(initialDossier.nom_hopital || "");
    setHospitalInfo(initialDossier.info_hopital || "");
    setHospitalLogo(initialDossier.logo_hopital || "");
    setHospitalLogoSize(initialDossier.logo_hopital_size ?? 70);

    const personals = (initialDossier.fields || [])
      .filter((f) => f.section === "personnel")
      .map((f, i) => ({
        id: `p-${i}-${f.champ}`,
        name: f.champ || "",
        type: f.type || "string",
        value: f.valeur ?? "",
        fileId: f.fileId ?? null,
      }));

    setPersonalFields(ensureRequiredPersonal(personals));

    const medicals = (initialDossier.fields || [])
      .filter((f) => f.section === "medical")
      .map((f, i) => ({
        id: `m-${i}-${f.champ}`,
        name: f.champ || "",
        type: f.type || "",
        value: f.valeur ?? "",
        fileId: f.fileId ?? null,
        required: false,
      }));

    setMedicalFields(
      medicals.length
        ? medicals
        : [{ id: "m1", name: "", type: "", value: "", required: false }],
    );
  }, [initialDossier, normalizedTemplates, hasPrefilled]);


  useEffect(() => {
    if (!initialDossier?.hospitalBranchId) return;
    if (!hopitaux.length) return;

    const branchId = String(initialDossier.hospitalBranchId);

    console.log("✅ Préselection branch :", branchId);

    setSelectedHopitalKey(branchId);

    const match = hopitaux.find(
      (h) => String(h.id) === branchId
    );

    if (match) {
      setHospitalName(match.displayName || "");
      setHospitalInfo(match.info || "");
      setHospitalLogo(match.logoPath || "");
    }
  }, [initialDossier, hopitaux]);


  const handleSave = async () => {
    if (!selectedHopitalKey) {
      toast.error("Veuillez sélectionner un hôpital.");
      return;
    }

    try {
      const templateForDossier = normalizeTemplateName(selectedTemplate);

      const formData = new FormData();

      formData.append("HospitalBranchId", selectedHopitalKey);
      formData.append("NomHopital", hospitalName || "");
      formData.append("InfoHopital", hospitalInfo || "");
      formData.append("LogoHopital", hospitalLogo || "");
      formData.append("TemplateName", templateForDossier || "");
      formData.append("PatientReference", "");
      formData.append("LogoSize", hospitalLogoSize ?? 70);

      let index = 0;

      personalFields.forEach((field) => {
        formData.append(`FieldValues[${index}].FieldLabel`, field.name || "");
        if (!(field.value instanceof File)) {
          formData.append(`FieldValues[${index}].Value`, field.value || "");
        }
        formData.append(`FieldValues[${index}].FieldType`, field.type || "");
        formData.append(`FieldValues[${index}].Section`, "personnel");
        formData.append(`FieldValues[${index}].Position`, index);

        if (field.value instanceof File) {
          formData.append(`FieldValues[${index}].File`, field.value);
        }
        if (field.fileId) {
          formData.append(`FieldValues[${index}].FileId`, field.fileId);
        }

        index++;
      });

      medicalFields.forEach((field) => {
        formData.append(`FieldValues[${index}].FieldLabel`, field.name || "");
        if (!(field.value instanceof File)) {
          formData.append(`FieldValues[${index}].Value`, field.value || "");
        }
        formData.append(`FieldValues[${index}].FieldType`, field.type || "");
        formData.append(`FieldValues[${index}].Section`, "medical");
        formData.append(`FieldValues[${index}].Position`, index);

        if (field.value instanceof File) {
          formData.append(`FieldValues[${index}].File`, field.value);
        }
        if (field.fileId) {
          formData.append(`FieldValues[${index}].FileId`, field.fileId);
        }

        index++;
      });

      const endpoint =
        mode === "edit" ? "/seih/record/update" : "/seih/record/create";

      if (mode === "edit") {
        formData.append("Id", initialDossier?.id);
      }
      console.log(
        "📤 HospitalBranchId envoyé au backend :",
        selectedHopitalKey,
      );
      const resp = await seihFetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!resp.ok) {
        const errorText = await resp.text();
        console.error("STATUS:", resp.status);
        console.error("BACKEND RESPONSE:", errorText);
        throw new Error(errorText || "Erreur backend");
      }

      // toast.success("✅ Dossier créé !");
      // resetState();
      // onClose?.();

      toast.success("✅ Dossier créé !");

      // 🔥 SI L'UTILISATEUR VEUT CREER UN FORMULAIRE
      if (showNameInput && formName.trim()) {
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

          const formPayload = {
            hospitalBranchId: selectedHopitalKey,
            formName: formName.trim(),
            templateName: templateValue,
            logoSize: hospitalLogoSize,
            fields: allFields,
          };

          await seihFetch("/seih/form/create", {
            method: "POST",
            body: formPayload,
          });

          toast.success("📄 Formulaire créé automatiquement !");
        } catch (e) {
          console.error("❌ Erreur création formulaire :", e);
          toast.error("Le dossier est créé mais le formulaire a échoué");
        }
      }

      resetState();
      onClose?.();
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la création");
    }
  };
  const handleUpdateTemplatePreview = () => {
    if (!selectedTemplate) return;
    onSave?.({
      selectedTemplate,
      personalFields,
      medicalFields,
      formName,
      hospitalName,
      hospitalInfo,
      hospitalLogo: hospitalLogo,
      hospitalLogoSize,
      updateOnly: true,
    });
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
      id: Date.now().toString(),
      name: "",
      type: "",
      value: "",
      required: false,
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
      if (medicalFields.length <= 1 || medicalFields[index]?.required) return;
      setMedicalFields((p) => p.filter((_, i) => i !== index));
    }
  };

  const hasAllRequiredPersonalFn = () => {
    const lower = new Set(
      personalFields.map((f) =>
        String(f.name || "")
          .trim()
          .toLowerCase(),
      ),
    );
    return REQUIRED_PERSONAL.every((r) => lower.has(r.name.toLowerCase()));
  };

  const isFormValid =
    !!selectedTemplate &&
    !!selectedHopitalKey &&
    hasAllRequiredPersonalFn() &&
    [...personalFields, ...medicalFields].every(
      (f) => (f.name || "").trim() !== "" && (f.type || "").trim() !== "",
    ) &&
    medicalFields.length >= 1;
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/30">
      <Draggable handle=".drag-handle">
        <div className="w-[95%] max-w-3xl h-[90vh] p-6 relative rounded-2xl text-white dark:text-black shadow-[0_4px_20px_rgba(0,0,0,0.4)] bg-[#1D2635]/80 dark:bg-[#E4EAF9]/80 backdrop-blur-xl flex flex-col">
          <div className="drag-handle flex items-center justify-between border-b pb-3 mb-4 cursor-move">
            <h2 className="text-lg font-bold">
              {mode === "edit" ? "Modifier le dossier" : "Créer le dossier"}
            </h2>
            <button onClick={handleClose}>
              <X className="w-5 h-5 text-white dark:text-black hover:text-red-400" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2">
            {mode !== "edit" && (
              <div className="mb-4">
                <label className="inline-flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={showNameInput}
                    onChange={(e) => setShowNameInput(e.target.checked)}
                  />
                  Créer un modèle de formulaire
                </label>
              </div>
            )}

            {showNameInput && mode !== "edit" && (
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="Nom du formulaire"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="p-2 rounded bg-gray-500/20 text-black w-full"
                />
              </div>
            )}

            <div className="mb-3">
              <TemplateDropdown
                templates={normalizedTemplates}
                selectedTemplate={selectedTemplate}
                setSelectedTemplate={(tpl) => setSelectedTemplate(tpl)}
                openPreview={(tpl) => onPreviewTemplate?.(tpl)}
              />
            </div>

            {selectedTemplate && (
              <div className="mt-2 mb-4 grid grid-cols-1 gap-2">
                {console.log("🎯 SELECT VALUE :", selectedHopitalKey)}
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
                  onChange={(e) => applyHopitalToDossier(e.target.value)}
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
                  hospitalLogoPath={hospitalLogo}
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
            />
          </div>

          <div className="flex justify-end items-center mt-4 space-x-2">
            <CustomButton
              label="Mettre à jour l’aperçu"
              onClick={handleUpdateTemplatePreview}
              color="#34D399"
              disabled={!selectedTemplate}
            />
            <CustomButton
              label={
                mode === "edit" ? "Enregistrer les modifications" : "Créer"
              }
              onClick={handleSave}
              color="#425CA3"
              disabled={!isFormValid}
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
}) => (
  <div className="mb-4">
    <h3 className="font-semibold mb-2 text-base">{title}</h3>
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
    >
      <SortableContext
        items={(fields || []).map((f) => f.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3 max-h-[30vh] overflow-auto bg-gray-500/20 rounded p-2">
          {(fields || []).map((field, index, arr) => (
            <SortableItem
              key={field.id}
              id={field.id}
              name={field.name}
              type={field.type}
              value={field.value}
              required={!!field.required}
              disableRemove={(arr?.length || 0) <= 1}
              canEditName={!(lockNameTypeForRequired && field.required)}
              canEditType={!(lockNameTypeForRequired && field.required)}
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

export default ModalCreateDossierForm;

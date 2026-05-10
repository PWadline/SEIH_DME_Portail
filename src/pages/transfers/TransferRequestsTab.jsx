import { createTransferRequest, listTransferRequests, respondTransferRequest, } from "../../services/transferRequestService";
import { seihFetch } from "../../services/seihApi";
import { useState, useEffect } from "react";
import { Send } from "lucide-react";
import { DndContext, closestCenter, useSensor, useSensors, PointerSensor, } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy, } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import CustomButton from "../../components/common/CustomButton";
import ModalTransferRequest from "../../components/modal/ModalTransferRequest";
import ModalTransferDetails from "../../components/modal/ModalTransferDetails";
import { formatDateTime, formatShortDate, formatDate, } from "../../utils/date";

const SortableItem = ({ id, name, type, value, required = false, onChange, onRemove, }) => {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  const baseStyle = "px-2 py-1 rounded shadow-md flex-1 min-w-[120px]";

  const renderValueField = () => {
    const t = (type || "").toLowerCase();
    switch (t) {
      case "texte":
        return (
          <textarea
            value={value}
            onChange={(e) => onChange("value", e.target.value)}
            className={`${baseStyle} bg-[#1D2635] dark:bg-[#E9EFFE] text-gray-300 dark:text-gray-800 resize`}
            rows={2}
          />
        );
      case "document":
      case "image":
      case "video":
      case "audio":
        return (
          <input
            type="file"
            accept={
              t === "image"
                ? "image/*"
                : t === "video"
                  ? "video/*"
                  : t === "audio"
                    ? "audio/*"
                    : undefined
            }
            onChange={(e) => onChange("value", e.target.files?.[0] || null)}
            className={`${baseStyle} text-gray-300 dark:text-gray-800`}
          />
        );
      default:
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange("value", e.target.value)}
            className={`${baseStyle} bg-[#1D2635] dark:bg-[#E9EFFE] text-gray-300 dark:text-gray-800`}
            placeholder="Valeur"
          />
        );
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="flex flex-wrap gap-2 items-center bg-transparent p-2 rounded"
    >
      <span {...listeners} className="cursor-move text-gray-400 px-2 text-xl">
        ⋮⋮
      </span>

      {/* Nom du champ (+ étoile si requis) */}
      <div className="flex-1 min-w-[120px] flex items-center gap-2">
        <input
          type="text"
          placeholder="Champ"
          className="px-2 py-1 rounded shadow-md dark:bg-[#E9EFFE] bg-[#1D2635] dark:text-gray-800 text-gray-300 flex-1 min-w-[120px]"
          value={name}
          onChange={(e) => onChange("name", e.target.value)}
        />
        {required && (
          <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-200 dark:text-red-700 dark:bg-red-200/40">
            *
          </span>
        )}
      </div>

      {/* Type */}
      <select
        className="px-2 py-1 rounded shadow-md dark:bg-[#E9EFFE] bg-[#1D2635] dark:text-gray-800 text-gray-300 flex-1 min-w-[120px]"
        value={type}
        onChange={(e) => onChange("type", e.target.value)}
      >
        <option value="string">String</option>
        <option value="texte">Texte</option>
        <option value="document">Document</option>
        <option value="image">Image</option>
        <option value="video">Vidéo</option>
        <option value="audio">Audio</option>
      </select>

      {/* Valeur */}
      {renderValueField()}

      {/* Supprimer (masqué si requis) */}
      {!required && (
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

const TransferRequestsTab = () => {
  const [mode, setMode] = useState("envoye");
  const [showForm, setShowForm] = useState(false);
  const [institution, setInstitution] = useState("");
  const [reason, setReason] = useState("");
  const [institutions, setInstitutions] = useState([]);

  const [fields, setFields] = useState([
    { id: "nom", name: "Nom", type: "string", value: "", required: true },
    { id: "prenom", name: "Prénom", type: "string", value: "", required: true },
    { id: "nif", name: "NIF/CIN", type: "string", value: "", required: true },
  ]);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor));

  const [linkedRequest, setLinkedRequest] = useState(null);
  const [showRequestsDropdown, setShowRequestsDropdown] = useState(false);
  const [searchRequest, setSearchRequest] = useState("");
  const [requestsList, setRequestsList] = useState([]);

  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState(null);

  const handleViewTransfer = (transferId) => {
    setSelectedTransfer({
      id: transferId,
      institution: modalData?.institution,
      date: modalData?.date,
      reason: modalData?.requestReason,
      dossier: modalData?.patientInfo,
    });

    setModalOpen(false);
    setTransferModalOpen(true);
  };

  const filteredRequests = requestsList.filter((r) =>
    r.label.toLowerCase().includes(searchRequest.toLowerCase()),
  );

  const loadRequests = async () => {
    try {
      setLoading(true);

      const result = await listTransferRequests({
        type: mode,
      });

      const raw = result.result || [];

      const mapped = raw.map((r) => ({
        id: r.id,
        institution: r.institution,
        transferId: r.transferId,
        numeroTransfert: r.numeroTransfert,
        requestReason: r.requestReason,
        responseReason: r.responseReason,
        date: formatDateTime(r.created),
        patientInfo: r.patientInfo,
        consentement: r.consentement,
        status: r.statut,
        type: r.type,
      }));

      setRequests(mapped);
    } catch (error) {
      console.error(error);
      alert("Erreur récupération demandes transfert");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [mode]);

  useEffect(() => {
    let alive = true;

    const loadHospitals = async () => {
      try {
        const res = await seihFetch("/seih/network-hospital/list", {
          method: "POST",
        });

        if (!res.ok) {
          throw new Error("Erreur récupération hôpitaux");
        }

        const data = await res.json();

        if (!alive) return;

        setInstitutions(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("❌ Erreur récupération hôpitaux :", e);
      }
    };

    loadHospitals();

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;

    const loadRequests = async () => {
      try {
        const res = await listTransferRequests({ type: "envoye" });

        const raw = res.result || [];

        if (!alive) return;

        const mapped = raw.map((r) => ({
          id: r.id,
          label: `DEM-${r.id.slice(0, 4)}-${r.patientInfo}`,
        }));

        setRequestsList(mapped);
      } catch (e) {
        console.error("Erreur demandes :", e);
      }
    };

    loadRequests();

    return () => {
      alive = false;
    };
  }, []);



  const data =
    mode === "envoye"
      ? requests.filter((r) => r.type === "envoye")
      : requests.filter((r) => r.type === "recu");

  /* ----- DnD & édition ----- */
  const handleAddField = () => {
    const id = Date.now().toString();
    setFields((prev) => [
      ...prev,
      { id, name: "Nouveau champ", type: "string", value: "" },
    ]);
  };

  const handleFieldChange = (index, key, value) => {
    setFields((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [key]: value };
      return copy;
    });
  };

  const handleFieldRemove = (index) => {
    setFields((prev) => {
      const f = prev[index];
      if (f?.required) return prev; // ne pas supprimer les requis
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over?.id);
      setFields((prev) => arrayMove(prev, oldIndex, newIndex));
    }
  };

  /* ----- Validation & envoi ----- */
  const handleSubmit = async () => {
    if (!institution.trim() || !reason.trim()) {
      alert(
        "Veuillez choisir l’institution et renseigner la raison du transfert.",
      );
      return;
    }

    const requiredMissing = fields.filter(
      (f) => f.required && !`${f.value ?? ""}`.trim(),
    );

    if (requiredMissing.length) {
      alert(
        `Veuillez remplir les champs obligatoires : ${requiredMissing
          .map((f) => f.name)
          .join(", ")}`,
      );
      return;
    }

    try {
      const infoPatient = fields
        .map((f) => `${f.name}: ${f.value}`)
        .join(" | ");

      const payload = {
        hospitalToId: institution,
        infoPatient: infoPatient,

        reason: reason,
        parentRequestId: linkedRequest?.id || null,
      };

      console.log("Payload envoyé :", payload);
      await createTransferRequest(payload);

      alert("Demande envoyée");

      setInstitution("");
      setReason("");

      setFields([
        { id: "nom", name: "Nom", type: "string", value: "", required: true },
        {
          id: "prenom",
          name: "Prénom",
          type: "string",
          value: "",
          required: true,
        },
        {
          id: "nif",
          name: "NIF/CIN",
          type: "string",
          value: "",
          required: true,
        },
      ]);

      setShowForm(false);

      loadRequests();
    } catch (error) {
      console.error(error);
      alert("Erreur envoi demande");
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Approuvé":
        return "bg-green-100 text-green-700";
      case "Rejeté":
        return "bg-red-100 text-red-700";
      case "En attente":
        return "bg-blue-100 text-blue-700";
      case "Infos demandées":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div>
      <div className="flex items-center mb-4">
        <Send className="text-indigo-400 mr-4" size={24} />
        <h2 className="text-xl font-semibold dark:text-gray-800 text-gray-100">
          Demandes de transfert
        </h2>
      </div>

      {!showForm && (
        <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
          <div className="flex gap-4 text-sm dark:text-gray-800 text-gray-100">
            <label>
              <input
                type="radio"
                name="modeTransferRequest"
                value="envoye"
                checked={mode === "envoye"}
                onChange={(e) => setMode(e.target.value)}
                className="mr-1"
              />
              Envoyés
            </label>
            <label>
              <input
                type="radio"
                name="modeTransferRequest"
                value="recu"
                checked={mode === "recu"}
                onChange={(e) => setMode(e.target.value)}
                className="mr-1"
              />
              Reçus
            </label>
          </div>

          {mode === "envoye" && (
            <CustomButton
              label="Formuler une demande de transfert"
              onClick={() => setShowForm(true)}
              color="#7D93CB"
            />
          )}
        </div>
      )}

      {mode === "envoye" && (
        <>
          {!showForm ? (
            <ul className="space-y-3">
              {data.map((req, index) => (
                <li
                  key={req.id ?? index}
                  className="rounded-lg p-3 text-white bg-[#7D93CB]/20 hover:bg-[#7D93CB]/30 cursor-pointer"
                  onClick={() => {
                    setModalData(req);
                    setModalOpen(true);
                  }}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <strong className="dark:text-black text-white">
                        {req.institution}
                      </strong>
                      <div className="mt-2 text-sm dark:text-gray-800 text-gray-100">
                        <div className="line-clamp-1 font-semibold text-sm dark:text-gray-800 text-gray-100">
                          <div className="mt-2 text-sm dark:text-gray-800 text-gray-100">
                            <div className="line-clamp-1 font-semibold text-sm">
                              Informations patient : {req.patientInfo}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-xs text-gray-300 dark:text-gray-800">
                        {req.date}
                        {/* {new Date(req.created).toLocaleString()} */}
                      </div>
                      <div className="text-xs font-semibold text-blue-200 dark:text-blue-700">
                        Statut : {req.status}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-4 bg-transparent rounded-md p-4 text-white">
              {/* Institution */}
              <div>
                <label className="block font-semibold mb-1 text-sm dark:text-gray-800 text-gray-100">
                  Institution cible
                </label>
                <select
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-gray-500/20 dark:text-gray-600 text-gray-400 focus:outline-none shadow-md"
                >
                  <option value="">-- Choisir une institution --</option>
                  {institutions.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.name} ({inst.city})
                    </option>
                  ))}
                </select>
              </div>

              {/* Champs dynamiques patient (avec requis) */}
              <div>
                <h3 className="text-sm font-semibold dark:text-gray-800 text-gray-100 mb-2">
                  Informations sur le patient
                </h3>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={fields.map((f) => f.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="p-4 space-y-3 max-h-[40vh] overflow-auto bg-gray-500/20 rounded shadow-md">
                      {fields.map((field, index) => (
                        <SortableItem
                          key={field.id}
                          id={field.id}
                          name={field.name}
                          type={field.type}
                          value={field.value}
                          required={!!field.required}
                          onChange={(key, value) =>
                            handleFieldChange(index, key, value)
                          }
                          onRemove={() => handleFieldRemove(index)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>

                <div className="mt-3">
                  <CustomButton
                    label="Ajouter un champ"
                    onClick={handleAddField}
                    color="#7D93CB"
                  />
                </div>
              </div>

              {/* Raison */}
              <div>
                <label className="block mb-1 font-semibold text-sm dark:text-gray-800 text-gray-100">
                  Raison de la demande
                </label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-gray-500/20 dark:text-gray-600 text-gray-400 focus:outline-none shadow-md"
                  placeholder="Ex. : manque d'équipement"
                />
              </div>
              {/* Boutons */}
              <div className="flex justify-end gap-4 mt-4">
                <CustomButton
                  label="Annuler"
                  onClick={() => setShowForm(false)}
                  color="#4B5563"
                />
                <CustomButton
                  label="Envoyer"
                  onClick={handleSubmit}
                  color="#b2cb7d"
                />
              </div>
            </div>
          )}
        </>
      )}

      {mode === "recu" && (
        <ul className="space-y-3 mt-6">
          {data.map((req) => (
            <li
              key={req.id}
              className="rounded-lg p-3 text-white bg-[#7D93CB]/20 hover:bg-[#7D93CB]/30 cursor-pointer"
              onClick={() => {
                setModalData(req);
                setModalOpen(true);
              }}
            >
              <div className="flex justify-between items-start">
                <div>
                  <strong className="dark:text-black text-white">
                    {req.institution}
                  </strong>
                  <div className="mt-2 text-sm dark:text-gray-800 text-gray-100">
                    <div className="line-clamp-1 font-semibold text-sm dark:text-gray-800 text-gray-100">
                      Informations sur le patient : {req.patientInfo}
                    </div>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="text-xs text-gray-300 dark:text-gray-800">
                    {req.date}
                  </div>
                  <div className="text-xs font-semibold text-blue-200 dark:text-blue-700">
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${getStatusStyle(
                        req.status,
                      )}`}
                    >
                      {req.status}
                    </span>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Modale (même que Code 1) */}
      <ModalTransferRequest
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        data={modalData}
        mode={mode} // "envoye" ou "recu"
        onViewTransfer={handleViewTransfer}
        onUpdate={async (payload) => {
          try {

            console.log("PAYLOAD RECU PAR onUpdate:", payload);

            const response = await respondTransferRequest(payload);

            console.log("REPONSE BACKEND:", response);

            await loadRequests();

          } catch (error) {
            console.error(error);
            alert("Erreur réponse transfert");
          }
        }}
      />

      <ModalTransferDetails
        open={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        transfer={selectedTransfer}
        mode={mode}
      />
    </div>
  );
};

export default TransferRequestsTab;

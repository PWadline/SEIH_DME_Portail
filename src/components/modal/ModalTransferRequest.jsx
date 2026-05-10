import { createPortal } from "react-dom";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ClipboardList,
  X,
  Landmark,
  CalendarDays,
  FileText,
  Building2,
  User2,
} from "lucide-react";

const Row = ({ icon: Icon, label, children }) => (
  <div className="flex items-start gap-3 rounded-md bg-white/5 dark:bg-black/5 px-3 py-2">
    {Icon && (
      <Icon size={16} className="mt-0.5 text-white/70 dark:text-black/70" />
    )}
    <div className="text-xs uppercase tracking-wide opacity-70 dark:text-gray-700 text-white">
      {label}
    </div>
    <div className="ml-auto text-sm font-medium text-white dark:text-gray-900 text-right">
      {children}
    </div>
  </div>
);

export default function ModalTransferRequest({
  open,
  onClose,
  data,
  mode = "envoye",
  onUpdate,
  onViewTransfer,
}) {
  if (!open || !data) return null;

  const container = document.getElementById("modal-root") || document.body;
  const isReceived = mode === "recu";
  const hasDetail = Boolean(data.status !== "En attente");
  const canReply = isReceived && data.status === "En attente";

  const initialStatus = useMemo(() => {
    const s = (data.status || "").toLowerCase();
    if (/rej/.test(s)) return "Rejetée";
    if (/info/.test(s)) return "Informations supplémentaires demandées";
    if (/attente/.test(s)) return "En attente";
    if (/approuv/.test(s)) return "Approuvé";
    return data.status || "En attente";
  }, [data.status]);

  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState(initialStatus);
  const [detail, setDetail] = useState(data.responseReason || "");

  useEffect(() => {
    if (open) {
      setIsEditing(false);
      setStatus(initialStatus);
      setDetail(data.responseReason || "");
    }
  }, [open, initialStatus, data]);

  const mustShowReason =
    status === "Rejetée" || status === "Informations supplémentaires demandées";

  const institutionLabel =
    mode === "envoye" ? "Institution cible" : "Institution source";
  const institutionValue = data.institution;

  const handleReply = () => setIsEditing(true);

  const handleCancelEdit = () => {
    setIsEditing(false);
    setStatus(initialStatus);
  };

  const handleSave = () => {
    if (mustShowReason && !detail.trim()) {
      alert("Veuillez renseigner le détail.");
      return;
    }

    const mapStatusToEnum = (status) => {
      switch (status) {
        case "En attente":
          return 0;
        case "Approuvé":
          return 1;
        case "Rejetée":
          return 2;
        case "Informations supplémentaires demandées":
          return 3;
        default:
          return 0;
      }
    };

    const payload = {
      requestId: data.id,
      status: mapStatusToEnum(status),
      reason: detail,
    };
    console.log("PAYLOAD ENVOYE:", payload);

    onUpdate?.(payload);
    setIsEditing(false);
    onClose?.();
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Approuvé":
        return "bg-green-100 text-green-700";
      case "Rejetée":
        return "bg-red-100 text-red-700";
      case "En attente":
        return "bg-blue-100 text-blue-700";
      case "Infos demandées":
      case "Informations supplémentaires demandées":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const modalJsx = (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={onClose}
      >
        <motion.div
          className="relative w-[95%] max-w-2xl rounded-2xl overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.45)] bg-[#1D2635]/90 dark:bg-[#E4EAF9]/95 backdrop-blur-xl"
          initial={{ scale: 0.98, y: 10, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.98, y: 10, opacity: 0 }}
          transition={{ duration: 0.18 }}
          onMouseDown={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 dark:border-black/10">
            <div className="flex items-center gap-2">
              <ClipboardList className="text-indigo-400" size={20} />
              <h3 className="text-base font-semibold text-white dark:text-black">
                Détails de la demande ({mode === "envoye" ? "envoyée" : "reçue"}
                )
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-white/10 dark:hover:bg-black/10"
              aria-label="Fermer"
            >
              <X size={18} className="text-white dark:text-black" />
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-[70vh] overflow-auto text-white dark:text-black">
            <Row icon={Landmark} label={institutionLabel}>
              {institutionValue || "—"}
            </Row>

            <Row icon={User2} label="Patient / infos">
              {data.patientInfo || "—"}
            </Row>

            {data.numeroTransfert && (
              <Row icon={ClipboardList} label="Numéro transfert">
                {data.numeroTransfert}
              </Row>
            )}

            <Row icon={FileText} label="Raison">
              {data.requestReason || "—"}
            </Row>


            <Row icon={CalendarDays} label="Date">
              {data.date || "—"}
            </Row>

            {data.id && (
              <Row icon={Building2} label="Référence">
                {data.id}
              </Row>
            )}

            {!isEditing ? (
              <div className="flex items-center justify-between rounded-md bg-indigo-500/20 dark:bg-indigo-200/50 px-3 py-2">
                <div className="text-xs uppercase tracking-wide opacity-70 dark:text-gray-700 text-white">
                  Statut
                </div>
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusStyle(
                    status,
                  )}`}
                >
                  {status}
                </span>
              </div>
            ) : (
              <div className="rounded-md bg-white/5 dark:bg-black/5 px-3 py-2 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs uppercase tracking-wide opacity-70 dark:text-gray-700 text-white">
                    Statut
                  </div>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-56 px-3 py-2 rounded border focus:outline-none
                               bg-white text-gray-800 border-gray-300
                               dark:bg-white dark:text-gray-800 dark:border-black/10"
                  >
                    <option value="En attente">En attente</option>
                    <option value="Rejetée">Rejetée</option>
                    <option value="Informations supplémentaires demandées">
                      Informations supplémentaires demandées
                    </option>
                  </select>
                </div>

                {mustShowReason && (
                  <div className="flex flex-col gap-1">
                    <label className="text-xs uppercase tracking-wide opacity-70 dark:text-gray-700 text-white">
                      Reponse
                    </label>
                    <textarea
                      rows={3}
                      value={detail}
                      onChange={(e) => setDetail(e.target.value)}
                      className="w-full px-3 py-2 rounded border focus:outline-none
                                 bg-white text-gray-800 border-gray-300
                                 dark:bg-white dark:text-gray-800 dark:border-black/10"
                      placeholder="Expliquez la décision ou la demande…"
                    />
                  </div>
                )}
              </div>
            )}

            {data.responseReason && (
              <Row icon={FileText} label="Réponse">
                {data.responseReason}
              </Row>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 px-4 py-3 border-t border-white/10 dark:border-black/10">

            {mode === "envoye" && data?.status === "Approuvé" && data?.transferId && (
              <button
                onClick={() => onViewTransfer(data.transferId)}
                className="px-3 py-1.5 rounded-md text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition"
              >
                Voir le transfert
              </button>
            )}
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-md text-sm font-medium bg-gray-600/60 hover:bg-gray-600 text-white dark:bg-gray-300 dark:hover:bg-gray-400 dark:text-black transition"
            >
              Fermer
            </button>

            {isReceived && !isEditing && (
              <button
                onClick={canReply ? handleReply : undefined}
                disabled={!canReply}
                className={`px-3 py-1.5 rounded-md text-sm font-semibold transition
                    ${!canReply
                    ? "bg-gray-400 cursor-not-allowed text-white/70"
                    : "bg-[#7D93CB] hover:brightness-110 text-white"
                  }`}
                title={
                  !canReply
                    ? "Cette demande a déjà été traitée"
                    : "Répondre à la demande"
                }
              >
                Répondre
              </button>
            )}

            {isReceived && isEditing && (
              <>
                <button
                  onClick={handleCancelEdit}
                  className="px-3 py-1.5 rounded-md text-sm font-medium bg-gray-600/60 hover:bg-gray-600 text-white dark:bg-gray-300 dark:hover:bg-gray-400 dark:text-black transition"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  className="px-3 py-1.5 rounded-md text-sm font-semibold bg-[#b2cb7d] hover:brightness-110 text-white transition"
                >
                  Enregistrer
                </button>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modalJsx, container);
}

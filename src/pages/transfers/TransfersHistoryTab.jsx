import { useEffect, useState } from "react";
import { getTransfers } from "../../services/transferService";
import { History } from "lucide-react";
import ModalTransferDetails from "../../components/modal/ModalTransferDetails";
import { formatDateTime, formatShortDate, formatDate, } from "../../utils/date";

const TransfersHistoryTab = () => {
  const [mode, setMode] = useState("envoye");

  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);

  const filteredTransfers =
    mode === "envoye"
      ? transfers.filter((t) => t.type === "envoye")
      : transfers.filter((t) => t.type === "recu");

  const [openModal, setOpenModal] = useState(false);
  const [selected, setSelected] = useState(null);

  const openDetails = (item) => {
    setSelected(item);
    setOpenModal(true);
  };

  const handleDelete = (transfer) => {
    if (!transfer) return;
    if (!confirm(`Supprimer l'historique ${transfer.id} ?`)) return;

    if (mode === "envoye") {
      const idx = sentTransfers.findIndex((t) => t.id === transfer.id);
      if (idx !== -1) sentTransfers.splice(idx, 1);
    } else {
      const idx = receivedTransfers.findIndex((t) => t.id === transfer.id);
      if (idx !== -1) receivedTransfers.splice(idx, 1);
    }
    setOpenModal(false);
    setSelected(null);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-700";
      case "FAILED":
        return "bg-red-100 text-red-700";
      case "PROCESSING":
        return "bg-orange-100 text-orange-700";
      case "CREATED":
        return "bg-blue-100 text-blue-700";
      case "RECEIVED":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const loadTransfers = async () => {

    setLoading(true);

    try {

      const data = await getTransfers();

      const mapped = data.map((t) => {

        return {
          id: t.id,
          code: t.code,
          institution: t.hospitalName,
          from: t.hospitalName,
          date: formatShortDate(t.created),
          patient: t.patientReference,
          reason: t.message,
          detail: t.message,
          status: t.status,
          type: t.type,
          isImported: t.isImported,
          recordId: t.recordId,
          rawRecord: t.record,
        };
      });

      setTransfers(mapped);

    } catch (e) {

      console.error(
        "❌ Erreur récupération transferts :",
        e
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransfers();
  }, []);
  return (
    <div>
      <div className="flex items-center mb-4">
        <History className="text-indigo-400 mr-4" size={24} />
        <h2 className="text-xl font-semibold dark:text-gray-800 text-gray-100">
          Historique des transferts
        </h2>
      </div>

      <div className="flex justify-between items-center mb-4 flex-wrap gap-4">
        <div className="flex gap-4 text-sm dark:text-gray-800 text-gray-100">
          <label>
            <input
              type="radio"
              name="modeTransferHistory"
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
              name="modeTransferHistory"
              value="recu"
              checked={mode === "recu"}
              onChange={(e) => setMode(e.target.value)}
              className="mr-1"
            />
            Reçus
          </label>
        </div>
      </div>

      {loading ? (
        <div className="text-white">Chargement...</div>
      ) : (
        <ul className="space-y-3">
          {filteredTransfers.map((item) => (
            <li
              key={item.code}
              className="rounded-lg p-3 text-white bg-[#7D93CB]/20 hover:bg-[#91A3D5]/30 cursor-pointer transition"
              onClick={() => openDetails(item)}
            >
              <div className="flex justify-between items-center gap-2">
                <span className="font-semibold truncate w-full text-sm dark:text-black text-white">
                  {item.code} - {mode === "recu" ? item.from : item.institution}
                </span>
                <div className="text-xs dark:text-gray-800 text-gray-100">
                  {item.date}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ModalTransferDetails
        open={openModal}
        onClose={() => setOpenModal(false)}
        transfer={selected}
        mode={mode}
        onDelete={handleDelete}
        onImported={loadTransfers}
      />
    </div>
  );
};

export default TransfersHistoryTab;

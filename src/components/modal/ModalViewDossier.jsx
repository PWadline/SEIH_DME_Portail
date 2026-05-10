import { X, Printer, Download, Pencil, Trash } from "lucide-react";
import { useRef } from "react";
import Draggable from "react-draggable";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const ModalViewDossier = ({ dossier, onClose, onEdit, onDelete }) => {
  const contentRef = useRef();

  if (!dossier) return null;

  const personalKeys = ["id", "nom", "prenom", "sexe", "nif"];
  const personal = {};
  const medical = {};

  // Adaptation automatique si jamais l'objet est "plat"
  if (Array.isArray(dossier.personal)) {
    dossier.personal.forEach(({ name, value }) => {
      personal[name] = value;
    });
  }
  if (Array.isArray(dossier.medical)) {
    dossier.medical.forEach(({ name, value }) => {
      medical[name] = value;
    });
  } else {
    Object.entries(dossier).forEach(([key, value]) => {
      if (personalKeys.includes(key)) {
        personal[key] = value;
      } else {
        medical[key] = value;
      }
    });
  }

  const handlePrint = () => {
    const printContent = contentRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Détails du Dossier", 14, 20);

    const personalData = Object.entries(personal).map(([key, value]) => [
      key,
      value ?? "",
    ]);
    const medicalData = Object.entries(medical).map(([key, value]) => [
      key,
      value ?? "",
    ]);

    autoTable(doc, {
      head: [["Informations personnelles", "Valeur"]],
      body: personalData,
      startY: 30,
    });
    autoTable(doc, {
      head: [["Histoire médicale", "Valeur"]],
      body: medicalData,
      startY: doc.lastAutoTable.finalY + 10,
    });

    doc.save(`dossier.pdf`);
  };

  const handleEdit = () => {
    onClose();
    onEdit && onEdit(dossier);
  };

  const handleDelete = () => {
    if (window.confirm("Voulez-vous vraiment supprimer ce dossier ?")) {
      onClose();
      onDelete && onDelete(dossier);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <Draggable handle=".drag-handle">
        <div className="w-[95%] max-w-3xl p-6 relative rounded-2xl text-white dark:text-black shadow-[0_4px_20px_rgba(0,0,0,0.4)] bg-[#1D2635]/80 dark:bg-[#E4EAF9]/80 backdrop-blur-xl">
          {/* Header Buttons */}
          <div className="drag-handle flex justify-end gap-4 mb-4 cursor-move">
            {[
              {
                icon: <X size={20} />,
                onClick: onClose,
                color: "text-red-600",
                label: "Fermer",
              },
              {
                icon: <Pencil size={18} />,
                onClick: handleEdit,
                color: "text-blue-600",
                label: "Modifier",
              },
              {
                icon: <Trash size={18} />,
                onClick: handleDelete,
                color: "text-red-500",
                label: "Supprimer",
              },
              {
                icon: <Printer size={18} />,
                onClick: handlePrint,
                color: "text-blue-500",
                label: "Imprimer",
              },
              {
                icon: <Download size={18} />,
                onClick: handleDownloadPDF,
                color: "text-green-600",
                label: "Télécharger PDF",
              },
            ].map(({ icon, onClick, color, label }, index) => (
              <div key={index} className="relative group">
                <button
                  onClick={onClick}
                  className={`${color} hover:scale-110 transition`}
                >
                  {icon}
                </button>
                <span className="absolute top-full right-0 mt-2 px-2 py-1 text-xs rounded shadow z-50 whitespace-nowrap transition-opacity opacity-0 group-hover:opacity-100 bg-black text-white dark:bg-white dark:text-black">
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* Content */}
          <div ref={contentRef} className="max-h-[70vh] overflow-auto">
            <h2 className="text-center text-2xl font-bold mb-6 text-white dark:text-black">
              Détails du dossier
            </h2>

            {/* Informations personnelles */}
            <div className="mb-4">
              <h3 className="font-semibold mb-2 text-base">
                Informations personnelles
              </h3>
              <div className="space-y-2 bg-gray-500/20 rounded p-2">
                {Object.keys(personal).length > 0 ? (
                  Object.entries(personal).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex justify-between border-b pb-1"
                    >
                      <span className="font-semibold capitalize">
                        {key.replace("_", " ")}
                      </span>
                      <span>{value}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 italic">Aucune donnée</p>
                )}
              </div>
            </div>

            {/* Histoire médicale */}
            <div className="mb-4">
              <h3 className="font-semibold mb-2 text-base">
                Histoire médicale
              </h3>
              <div className="space-y-2 bg-gray-500/20 rounded p-2">
                {Object.keys(medical).length > 0 ? (
                  Object.entries(medical).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex justify-between border-b pb-1"
                    >
                      <span className="font-semibold capitalize">
                        {key.replace("_", " ")}
                      </span>
                      <span>{value}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-400 italic">Aucune donnée</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Draggable>
    </div>
  );
};

export default ModalViewDossier;

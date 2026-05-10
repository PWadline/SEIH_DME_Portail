import Draggable from "react-draggable";
import { useState } from "react";
import { X, Pencil, Trash } from "lucide-react";
import ModalRemplirCompte from "./ModalRemplirCompte";

const ModalViewCompte = ({ compte, onClose, onEdit, onDelete }) => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const setIsDragging = useState(false);

  if (!compte) return null;

  const handleDelete = () => {
    const confirmDelete = window.confirm(
      "Voulez-vous vraiment supprimer ce compte ?",
    );
    if (confirmDelete) {
      onClose();
      onDelete && onDelete(compte);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
        <Draggable
          handle=".drag-handle"
          onStart={() => setIsDragging(true)}
          onStop={() => setIsDragging(false)}
        >
          <div
            className="
            w-[90%] max-w-md p-6 relative rounded-2xl 
            text-white dark:text-black
            shadow-[0_4px_20px_rgba(0,0,0,0.4)] 
            bg-[#1D2635]/80 dark:bg-[#E4EAF9]/80 
            backdrop-blur-xl
          "
          >
            <div className="drag-handle flex justify-end gap-4 mb-4 relative cursor-move">
              {[
                {
                  icon: <X size={20} />,
                  onClick: onClose,
                  color: "text-red-600",
                  label: "Fermer",
                },
                {
                  icon: <Pencil size={18} />,
                  onClick: () => setIsEditModalOpen(true),
                  color: "text-blue-600",
                  label: "Modifier",
                },
                {
                  icon: <Trash size={18} />,
                  onClick: handleDelete,
                  color: "text-red-500",
                  label: "Supprimer",
                },
              ].map(({ icon, onClick, color, label }, index) => (
                <div key={index} className="relative group">
                  <button
                    onClick={onClick}
                    className={`${color} hover:scale-110 transition`}
                  >
                    {icon}
                  </button>
                  <span
                    className="absolute top-full right-0 mt-2 px-2 py-1 text-xs rounded shadow z-50 
                    whitespace-nowrap transition-opacity opacity-0 group-hover:opacity-100
                    bg-black text-white dark:bg-white dark:text-black"
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <div>
              <h2 className="text-center text-2xl font-bold mb-6 text-white dark:text-black">
                Détails du compte
              </h2>
              <div className="space-y-2">
                {[
                  { label: "ID", value: compte.id },
                  { label: "Nom", value: compte.nom },
                  { label: "Prénom", value: compte.prenom },
                  { label: "Rôle", value: compte.role },
                  { label: "Email", value: compte.email },
                  { label: "Statut", value: compte.status },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex justify-between border-b pb-1 text-white dark:text-black"
                  >
                    <span className="font-semibold">{label}</span>
                    <span>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Draggable>
      </div>

      {isEditModalOpen && (
        <ModalRemplirCompte
          compte={compte}
          onClose={() => setIsEditModalOpen(false)}
          onSave={(updatedCompte) => {
            setIsEditModalOpen(false);
            onEdit && onEdit(updatedCompte);
          }}
        />
      )}
    </>
  );
};

export default ModalViewCompte;

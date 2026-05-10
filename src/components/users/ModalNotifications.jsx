import { X } from "lucide-react";
import { useState } from "react";
import Draggable from "react-draggable";

const ModalNotifications = ({ notification, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <Draggable handle=".drag-handle">
        <div
          className="
            w-[95%] max-w-xl p-6 relative rounded-2xl
            text-white dark:text-black
            shadow-[0_4px_20px_rgba(0,0,0,0.4)]
            bg-[#1D2635]/80 dark:bg-[#E4EAF9]/80
            backdrop-blur-xl
          "
        >
          {/* En-tête draggable */}
          <div className="drag-handle flex items-start justify-between border-b pb-3 mb-4 cursor-move">
            <div className="flex flex-col">
              <h2 className="text-lg font-bold">{notification?.name || "Expéditeur inconnu"}</h2>
              <span className="text-xs text-gray-300 dark:text-gray-600">{notification?.date || "Date inconnue"}</span>
            </div>
            <button onClick={onClose} className="ml-4">
              <X className="w-5 h-5 text-white dark:text-black hover:text-red-400" />
            </button>
          </div>

          {/* Corps du message */}
          <div className="max-h-[50vh] overflow-auto">
            <p className="text-sm leading-relaxed text-gray-100 dark:text-gray-800 whitespace-pre-wrap">
              {notification?.message || "Aucune notification à afficher."}
            </p>
          </div>

          {/* Actions supplémentaires possibles plus tard */}
        </div>
      </Draggable>
    </div>
  );
};

export default ModalNotifications;

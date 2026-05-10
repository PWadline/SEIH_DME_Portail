import { X } from "lucide-react";
import { useState } from "react";
import Draggable from "react-draggable";
import CustomButton from "../common/CustomButton";

const ModalRemplirDossier = ({ dossier, form, onClose, onSave }) => {
  const isEditingExistingDossier = !!dossier;

  const [personalData, setPersonalData] = useState(() => {
    if (dossier?.personal) return { ...dossier.personal };
    if (form?.personalFields) {
      const values = {};
      form.personalFields.forEach((field) => {
        values[field.name] = "";
      });
      return values;
    }
    return {};
  });

  const [medicalData, setMedicalData] = useState(() => {
    if (dossier?.medical) return { ...dossier.medical };
    if (form?.medicalFields) {
      const values = {};
      form.medicalFields.forEach((field) => {
        values[field.name] = "";
      });
      return values;
    }
    return {};
  });

  const handleChange = (section, key, value) => {
    if (section === "personal") {
      setPersonalData((prev) => ({ ...prev, [key]: value }));
    } else {
      setMedicalData((prev) => ({ ...prev, [key]: value }));
    }
  };

  const isFormValid = () =>
    Object.values(personalData).every((v) => v.trim() !== "") &&
    Object.values(medicalData).every((v) => v.trim() !== "");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <Draggable handle=".drag-handle">
        <div className="w-[95%] max-w-3xl p-6 relative rounded-2xl text-white dark:text-black shadow-[0_4px_20px_rgba(0,0,0,0.4)] bg-[#1D2635]/80 dark:bg-[#E4EAF9]/80 backdrop-blur-xl">
          {/* En-tête draggable */}
          <div className="drag-handle flex items-center justify-between border-b pb-3 mb-4 cursor-move">
            <h2 className="text-lg font-bold uppercase">
              {isEditingExistingDossier ? "Modifier Dossier" : "Remplir Dossier"}
            </h2>
            <button onClick={onClose}>
              <X className="w-5 h-5 text-white dark:text-black hover:text-red-400" />
            </button>
          </div>

          {/* Section Informations personnelles */}
          <div className="mb-4">
            <h3 className="font-semibold mb-2 text-base">Informations personnelles</h3>
            <div className="space-y-3 max-h-[25vh] overflow-auto bg-gray-500/20 rounded p-2">
              {form?.personalFields?.length > 0 ? (
                form.personalFields.map((field, index) => (
                  <div key={index} className="flex flex-col">
                    <label className="text-sm font-semibold text-gray-100 dark:text-gray-800 mb-1 capitalize">
                      {field.name.replace("_", " ")}
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 rounded shadow-md bg-white text-black"
                      value={personalData[field.name] || ""}
                      onChange={(e) => handleChange("personal", field.name, e.target.value)}
                    />
                  </div>
                ))
              ) : (
                <p className="text-gray-400 italic">Aucun champ défini</p>
              )}
            </div>
          </div>

          {/* Section Histoire médicale */}
          <div className="mb-4">
            <h3 className="font-semibold mb-2 text-base">Histoire médicale</h3>
            <div className="space-y-3 max-h-[25vh] overflow-auto bg-gray-500/20 rounded p-2">
              {form?.medicalFields?.length > 0 ? (
                form.medicalFields.map((field, index) => (
                  <div key={index} className="flex flex-col">
                    <label className="text-sm font-semibold text-gray-100 dark:text-gray-800 mb-1 capitalize">
                      {field.name.replace("_", " ")}
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 rounded shadow-md bg-white text-black"
                      value={medicalData[field.name] || ""}
                      onChange={(e) => handleChange("medical", field.name, e.target.value)}
                    />
                  </div>
                ))
              ) : (
                <p className="text-gray-400 italic">Aucun champ défini</p>
              )}
            </div>
          </div>

          <div className="flex justify-end items-center mt-4 space-x-2">
            <CustomButton
              label="Sauvegarder"
              onClick={() => onSave?.({ personal: personalData, medical: medicalData })}
              color="#425CA3"
              disabled={!isFormValid()}
            />
            <CustomButton label="Annuler" onClick={onClose} color="#EF4444" />
          </div>
        </div>
      </Draggable>
    </div>
  );
};

export default ModalRemplirDossier;

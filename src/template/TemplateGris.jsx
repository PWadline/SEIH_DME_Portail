import React from "react";
import { getFileUrl, getLogoUrl } from "../utils/fileUrl";
import { useTemplatePreview } from "../components/modal/ModalTemplatePreview";

const TemplateGris = ({
  personalFields = [],
  medicalFields = [],
  hospitalName,
  hospitalInfo,
  hospitalLogo,
  hospitalLogoSize = 48,
}) => {
  const { openFile } = useTemplatePreview();

  const buildLogoUrl = (logoPath) => {
    if (!logoPath) return "";

    const BASE = import.meta.env.VITE_BASE_API_URL || "https://localhost:5259";

    if (logoPath.startsWith("http")) return logoPath;

    return `${BASE}${logoPath.startsWith("/") ? logoPath : "/" + logoPath}`;
  };

  const showLogoPlaceholder =
    !hospitalLogo && personalFields.length === 0 && medicalFields.length === 0;

  const defaultPersonalFields = Array(4).fill({
    name: "[Champ personnel]",
    value: "[Valeur]",
  });

  const defaultMedicalFields = Array(4).fill({
    name: "[Champ médical]",
    value: "[Valeur]",
  });

  const displayPersonal = personalFields.length
    ? personalFields
    : defaultPersonalFields;

  const displayMedical = medicalFields.length
    ? medicalFields
    : defaultMedicalFields;

  const renderValue = (field) => {
    if (!field?.value && !field?.filePath)
      return <span className="text-gray-400">—</span>;

    if (field.filePath) {
      const fileName =
        field.name || field.fieldLabel || field.champ || "Fichier";

      const BASE =
        import.meta.env.VITE_BASE_API_URL || "https://localhost:5259";

      const fullUrl = field.filePath.startsWith("http")
        ? field.filePath
        : `${BASE}/${field.filePath.replace(/^\/+/, "")}`;

      const getMimeFromPath = (path = "") => {
        const p = path.toLowerCase();

        if (p.endsWith(".pdf")) return "application/pdf";
        if (p.match(/\.(png|jpg|jpeg|gif|webp)/)) return "image/*";
        if (p.match(/\.(mp4|mov|avi|webm)/)) return "video/*";
        if (p.match(/\.(mp3|wav|ogg)/)) return "audio/*";
        if (p.match(/\.(doc|docx)/)) return "application/msword";

        return "application/octet-stream";
      };

      return (
        <button
          type="button"
          className="underline text-blue-600 hover:opacity-80 break-all"
          onClick={() =>
            openFile({
              src: fullUrl,
              mime: getMimeFromPath(field.filePath),
              name: fileName,
            })
          }
        >
          📎 {fileName}
        </button>
      );
    }

    return <span className="break-words">{String(field.value)}</span>;
  };

  return (
    <div className="bg-white text-black border shadow-sm w-full max-w-[794px] min-h-[1123px] mx-auto rounded-md text-sm">
      <div
        className="bg-gray-700 text-white px-4 py-1 rounded-t-md flex items-center gap-3"
        style={{ minHeight: "60px" }}
      >
        <div
          style={{
            width: `${hospitalLogoSize}px`,
            height: `${hospitalLogoSize}px`,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: hospitalLogo ? "transparent" : "rgba(255,255,255,0.12)",
            borderRadius: 8,
          }}
        >
          {hospitalLogo ? (
            <img
              src={buildLogoUrl(hospitalLogo)}
              alt="Logo hôpital"
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
              }}
            />
          ) : (
            showLogoPlaceholder && (
              <span className="text-xs text-white text-center leading-tight">
                [Logo]
              </span>
            )
          )}
        </div>
        <div className="flex-1 leading-tight">
          <h2 className="text-base font-bold uppercase tracking-wide">
            {hospitalName?.trim() || "[Nom de l'hôpital]"}
          </h2>
          <p className="text-xs opacity-90">
            {hospitalInfo?.trim() || "[Informations de l'hôpital]"}
          </p>
        </div>
      </div>
      <div className="p-6">
        <h4 className="text-md font-semibold mb-2 text-gray-700 uppercase">
          Informations personnelles
        </h4>
        <div className="grid grid-cols-2 gap-4 mb-6">
          {displayPersonal.map((field, idx) => (
            <div key={`p-${idx}`} className="min-h-[44px]">
              <label className="block font-medium text-gray-700">
                <strong>{field.name} :</strong>
              </label>
              <div className="w-full border-b border-gray-300 py-1">
                {renderValue(field)} {/* ✅ FIX */}
              </div>
            </div>
          ))}
        </div>
        <h4 className="text-md font-semibold mb-2 text-gray-700 uppercase">
          Histoire médicale
        </h4>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2">
          {displayMedical.map((field, idx) => (
            <React.Fragment key={`m-${idx}`}>
              <div className="bg-gray-100 rounded px-3 py-2 text-sm font-medium text-gray-800">
                <strong>{field.name}</strong>
              </div>
              <div className="bg-gray-50 rounded px-3 py-2 text-sm">
                {renderValue(field)} {/* ✅ FIX */}
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemplateGris;

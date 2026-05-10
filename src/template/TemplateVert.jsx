import React from "react";
import { getFileUrl, getLogoUrl } from "../utils/fileUrl";
import { useTemplatePreview } from "../components/modal/ModalTemplatePreview";

const TemplateVert = ({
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
    // ❌ vide
    if (!field?.value && !field?.filePath)
      return <span className="text-gray-400">—</span>;

    // ✅ CAS FICHIER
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
          className="underline text-blue-600 hover:opacity-80 cursor-pointer"
          onClick={() =>
            openFile({
              src: fullUrl,
             mime: getMimeFromPath(field.filePath),
              name: fileName,
            })
          }
        >
          📎 {fileName} {/* 🔥 nom visible */}
        </button>
      );
    }

    // ✅ texte normal
    return <span>{String(field.value)}</span>;
  };

  return (
    <div className="bg-white text-black border shadow-sm w-full max-w-[794px] min-h-[1123px] mx-auto rounded-md text-sm">
      <div className="relative">
        <div
          className="px-6 py-4 flex items-center gap-4"
          style={{
            background: "linear-gradient(135deg, #059669, #047857)",
            borderTopLeftRadius: "8px",
            borderTopRightRadius: "8px",
            minHeight: "80px",
            position: "relative",
            zIndex: 10,
          }}
        >
          <div
            style={{
              width: `${hospitalLogoSize}px`,
              height: `${hospitalLogoSize}px`,
              background: hospitalLogo
                ? "transparent"
                : "rgba(255,255,255,0.2)",
              borderRadius: "6px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {hospitalLogo ? (
              <img
                src={getLogoUrl(hospitalLogo)}
                alt="Logo hôpital"
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
              />
            ) : (
              <span className="text-xs text-white">[Logo]</span>
            )}
          </div>
          <div className="flex-1 text-white leading-tight">
            <h2 className="text-lg font-bold uppercase tracking-wide">
              {hospitalName?.trim() || "[Nom de l'hôpital]"}
            </h2>
            <p className="text-sm opacity-90">
              {hospitalInfo?.trim() || "[Informations de l'hôpital]"}
            </p>
          </div>
        </div>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full"
          style={{ transform: "translateY(100%)" }}
        >
          <path
            fill="#047857"
            d="M0,64 C360,120 1080,0 1440,64 L1440,0 L0,0 Z"
          ></path>
        </svg>
      </div>

      <div className="p-6 mt-8">
        <h4 className="text-md font-semibold mb-2 text-emerald-700 uppercase">
          Informations personnelles
        </h4>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {displayPersonal.map((field, idx) => (
            <div key={`p-${idx}`} className="min-h-[44px]">
              <label className="block font-medium text-emerald-800">
                <strong>{field.name} :</strong>
              </label>
              <div className="w-full border-b border-emerald-300 py-1">
                {renderValue(field)} {/* ✅ FIX ICI */}
              </div>
            </div>
          ))}
        </div>

        <h4 className="text-md font-semibold mb-2 text-emerald-700 uppercase">
          Histoire médicale
        </h4>

        <div className="grid grid-cols-2 gap-x-8 gap-y-2">
          {displayMedical.map((field, idx) => (
            <React.Fragment key={`m-${idx}`}>
              <div className="bg-emerald-100 rounded px-3 py-2 text-sm font-medium text-emerald-900">
                <strong>{field.name}</strong>
              </div>
              <div className="bg-emerald-50 rounded px-3 py-2 text-sm">
                {renderValue(field)} {/* ✅ FIX ICI */}
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TemplateVert;

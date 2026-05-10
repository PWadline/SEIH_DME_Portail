import { useEffect, useRef, useState } from "react";
import TemplateBleu from "./TemplateBleu";
import TemplateGris from "./TemplateGris";
import TemplateVert from "./TemplateVert";

// Templates par défaut
const allTemplates = [
  { name: "bleu", title: "Template Bleu", component: <TemplateBleu disabled /> },
  { name: "gris", title: "Template Gris", component: <TemplateGris disabled /> },
  { name: "vert", title: "Template Vert", component: <TemplateVert disabled /> },
];

const TemplateDropdown = ({
  templates = allTemplates,
  selectedTemplate,
  setSelectedTemplate,
  openPreview,
}) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex items-start gap-6" ref={dropdownRef}>
      <div className="relative w-full max-w-md">
        <div
          onClick={() => setOpen(!open)}
          className="flex items-center justify-between w-full border px-3 py-2 rounded shadow-md cursor-pointer bg-[#1D2635] dark:bg-[#E9EFFE] text-white dark:text-black"
        >
          <div className="flex items-center gap-2">
            {selectedTemplate && (
              <div className="w-5 h-7 overflow-hidden rounded bg-white shadow">
                <div className="transform scale-[0.05] origin-top-left w-[794px] h-[1123px] pointer-events-none">
                  {selectedTemplate.component}
                </div>
              </div>
            )}
            <span>{selectedTemplate?.title || "Sélectionner un template"}</span>
          </div>
          <span className="text-sm">▼</span>
        </div>

        {open && (
          <div className="absolute z-50 mt-2 w-full bg-white border rounded shadow-lg overflow-hidden">
            {templates.map((tpl) => (
              <div
                key={tpl.name}
                onClick={() => {
                  setSelectedTemplate(tpl);
                  setOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
              >
                <div className="w-6 h-9 overflow-hidden rounded bg-gray-200">
                  <div className="transform scale-[0.03] origin-top-left w-[794px] h-[1123px] pointer-events-none">
                    {tpl.component}
                  </div>
                </div>
                <span className="flex-1 text-center font-medium text-sm text-gray-700">
                  {tpl.title}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedTemplate && (
        <div
          onClick={() => openPreview?.(selectedTemplate)}
          className="cursor-pointer border rounded shadow bg-white w-[90px] h-[130px] overflow-hidden hover:scale-105 transition"
        >
          <div className="transform scale-[0.11] origin-top-left w-[794px] h-[1123px] pointer-events-none">
            {selectedTemplate.component}
          </div>
        </div>
      )}

    </div>
  );
};

export default TemplateDropdown;

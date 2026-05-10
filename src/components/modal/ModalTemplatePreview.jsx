import { useState, useEffect, useRef, createContext, useContext } from "react";
import Draggable from "react-draggable";
import { X, Pencil, Trash2, Download, Printer, ArrowLeft, ShieldCheck } from "lucide-react";
import { seihFetch } from "../../services/seihApi";
import { toast } from "react-toastify";

const TemplatePreviewContext = createContext({
  openFile: () => { },
  closeFile: () => { },
});
export const useTemplatePreview = () => useContext(TemplatePreviewContext);

const kindFromMime = (mime = "") => {
  if (!mime) return "unknown";
  if (mime.startsWith("image/")) return "image";
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  return "unknown";
};

const guessMimeFromName = (name = "") => {
  const n = name.toLowerCase();

  if (n.endsWith(".pdf")) return "application/pdf";
  if (n.match(/\.(png|jpe?g|gif|webp)/)) return "image/";
  if (n.match(/\.(mp4|mov|avi|webm)/)) return "video/";
  if (n.match(/\.(mp3|wav|ogg)/)) return "audio/";

  return "application/octet-stream";
};

const captureNodeToDataURL = async (
  node,
  scale = Math.max(window.devicePixelRatio, 3),
) => {
  const { default: html2canvas } = await import("html2canvas");
  const prevTransform = node.style.transform;
  const prevOrigin = node.style.transformOrigin;
  node.style.transform = "none";
  node.style.transformOrigin = "initial";
  const canvas = await html2canvas(node, {
    backgroundColor: "#ffffff",
    scale,
    useCORS: true,
    allowTaint: true,
    removeContainer: true,
    logging: false,
  });
  node.style.transform = prevTransform;
  node.style.transformOrigin = prevOrigin;
  return canvas.toDataURL("image/jpeg", 1.0);
};

const waitForImages = async (node) => {
  const images = node.querySelectorAll("img");

  await Promise.all(
    Array.from(images).map((img) => {
      if (img.complete) return Promise.resolve();

      return new Promise((resolve) => {
        img.onload = resolve;
        img.onerror = resolve;
      });
    }),
  );
};

const printDataURLInIframe = (dataUrl) => {
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const html = `
<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @page { size: A4; margin: 0; }
  html, body { margin:0; padding:0; background:#fff; }
  .page { width:210mm; min-height:297mm; display:flex; justify-content:center; align-items:flex-start; }
  .page img { width:210mm; height:auto; display:block; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>
  <div class="page"><img src="${dataUrl}" /></div>
  <script>
    window.addEventListener('load', function() {
      setTimeout(function(){
        try { window.focus(); } catch(e){}
        window.print();
      }, 100);
    });
  </script>
</body>
</html>`;

  const doc = iframe.contentDocument || iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    setTimeout(() => {
      iframe.parentNode && iframe.parentNode.removeChild(iframe);
      window.removeEventListener("afterprint", cleanup);
    }, 300);
  };
  window.addEventListener("afterprint", cleanup);
};

const FileViewer = ({ file, onBack }) => {
  const { src, mime, name } = file || {};
  const kind = kindFromMime(mime) || "auto";

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-3 mb-3 no-print">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-200 text-black hover:bg-gray-300"
          title="Retour"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </button>
        <div className="text-sm opacity-90 truncate">{name || src}</div>
      </div>

      <div className="flex justify-center">
        <div
          className="bg-white/90 rounded shadow overflow-hidden"
          style={{ width: 794, minHeight: 300 }}
        >
          {kind === "image" && (
            <img
              src={src}
              alt={name || "image"}
              style={{ width: "100%", display: "block" }}
            />
          )}

          {kind === "pdf" && (
            <iframe
              src={src}
              style={{ width: "100%", height: 900, border: "none" }}
            />
          )}

          {kind === "video" && (
            <video src={src} controls style={{ width: "100%", height: 450 }} />
          )}

          {kind === "audio" && (
            <audio src={src} controls style={{ width: "100%" }} />
          )}

          {/* 🔥 TOUS LES AUTRES FICHIERS */}
          {kind === "unknown" && (
            <iframe
              src={`https://docs.google.com/gview?url=${encodeURIComponent(src)}&embedded=true`}
              style={{ width: "100%", height: 900, border: "none" }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

const ModalTemplatePreview = ({
  title,
  children,
  onClose,
  onDelete,
  onDownload,
  onPrint,
  onEdit,
  extraPrintFiles = [],
  recordId,
  showConsentButton = true,
}) => {
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef(null);
  const templateRef = useRef(null);
  const [filePreview, setFilePreview] = useState(null); // { src, mime, name }
  const [hospitalInfoData, setHospitalInfoData] = useState(null);
  const [consentHospitals, setConsentHospitals] = useState([]);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const fetchConsentHospitals = async () => {
    try {
      const res = await seihFetch("/seih/record/consent/hospitals", {
        method: "POST",
        body: JSON.stringify({ recordId }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      console.log("CONSENT RESPONSE:", data); 


      setConsentHospitals(data || []);
      setShowConsentModal(true);

    } catch (e) {
      console.error(e);
      toast.error("Erreur chargement consentements");
    }
  };

  useEffect(() => {
    const loadHospital = async () => {
      try {
        const res = await seihFetch("/seih/hospitalbranch/get/mine", {
          method: "POST",
        });

        const data = await res.json();

        if (data.isOk && data.result?.length) {
          setHospitalInfoData(data.result[0]); 
        }
      } catch (e) {
        console.error("Erreur chargement hôpital", e);
      }
    };

    loadHospital();
  }, []);

  const openFile = ({ src, mime, name }) => {
    if (!src) return;

    const finalMime =
      mime === "auto" || !mime ? guessMimeFromName(name || src) : mime;

    console.log("OPEN FILE:", { src, finalMime, name });

    setFilePreview({
      src,
      mime: finalMime,
      name,
    });
  };
  const closeFile = () => setFilePreview(null);

  useEffect(() => {
    const handleWheel = (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setZoom((z) => Math.min(Math.max(z + delta, 0.3), 2));
      }
    };
    const el = containerRef.current;
    el?.addEventListener("wheel", handleWheel, { passive: false });
    return () => el?.removeEventListener("wheel", handleWheel);
  }, []);

  const handleDownload = async () => {
    if (onDownload) return onDownload();

    if (filePreview?.src) {
      const a = document.createElement("a");
      a.href = filePreview.src;
      a.download = filePreview.name || "";
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    const node = templateRef.current;
    if (!node) return;

    try {
      await waitForImages(node);
      const dataUrl = await captureNodeToDataURL(node);
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({
        unit: "mm",
        format: "a4",
        orientation: "portrait",
        compress: true,
      });

      const pageW = 210;
      const pageH = 297;

      const img = new Image();
      await new Promise((res) => {
        img.onload = res;
        img.src = dataUrl;
      });
      const ratio = img.width / img.height;
      const targetW = pageW;
      const targetH = targetW / ratio;
      const y = Math.max(0, (pageH - targetH) / 2);

      pdf.addImage(dataUrl, "JPEG", 0, y, targetW, targetH, undefined, "FAST");

      for (const f of extraPrintFiles || []) {
        if (f?.mime?.startsWith("image/")) {
          try {
            const blob = await fetch(f.src).then((res) => res.blob());
            const fr = new FileReader();
            const data = await new Promise((resolve) => {
              fr.onload = () => resolve(fr.result);
              fr.readAsDataURL(blob);
            });
            pdf.addPage("a4", "portrait");
            pdf.addImage(
              data,
              undefined,
              0,
              0,
              pageW,
              pageW * 0.75,
              undefined,
              "FAST",
            );
          } catch (e) {
            console.error("Erreur lors de l’ajout d’une image :", e);
          }
        }
      }

      const fileName =
        (title || "dossier").replace(/[^\w\d-_]+/g, "_") + ".pdf";
      pdf.save(fileName);
    } catch (e) {
      console.error("Téléchargement PDF échoué :", e);
      alert("Impossible de générer le PDF.");
    }
  };

  /* ===== Imprimer : SANS nouvelle page, via iframe invisible ===== */
  const handlePrint = async () => {
    if (onPrint) return onPrint();

    if (filePreview) {
      const node =
        containerRef.current?.querySelector("#file-preview-printable") ||
        templateRef.current;
      if (!node) return;
      try {
        await waitForImages(node);
        await waitForImages(node);
        const imgs = node.querySelectorAll("img");
        console.log("IMAGES TROUVÉES:", imgs.length);

        imgs.forEach((img, i) => {
          console.log("IMG", i, img.src, img.complete);
        });
        const dataUrl = await captureNodeToDataURL(node);
        printDataURLInIframe(dataUrl);
      } catch (e) {
        console.error("Impression (fichier) échouée :", e);
        alert("Impossible d’imprimer ce fichier.");
      }
      return;
    }

    const node = templateRef.current;
    if (!node) return;

    try {
      const dataUrl = await captureNodeToDataURL(node);
      printDataURLInIframe(dataUrl);
    } catch (e) {
      console.error("Impression échouée :", e);
      alert("Impossible d’imprimer ce contenu.");
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[130] bg-black/30 flex items-center justify-center p-4"
    >
      {/* Fallback (si Ctrl+P depuis le modal) */}
      <style>{`
        @media print {
          body > *:not(#print-root) { display: none !important; }
          #print-root { display: block !important; }
          .no-print { display: none !important; }
        }
        @page { size: A4; margin: 0; }
      `}</style>

      <Draggable handle=".drag-handle">
        <div className="w-[95%] max-w-5xl p-6 relative rounded-2xl text-white dark:text-black shadow-[0_4px_20px_rgba(0,0,0,0.4)] bg-[#1D2635]/80 dark:bg-[#E4EAF9]/80 backdrop-blur-xl max-h-[90vh] overflow-auto">
          {/* Header */}
          <div className="drag-handle no-print flex items-center justify-between border-b pb-3 mb-4 cursor-move">
            <h2 className="text-lg font-bold">
              {filePreview
                ? `Aperçu : ${filePreview.name || "Fichier"}`
                : title}
            </h2>

            <div className="flex gap-2 items-center">
              {onEdit && (
                <button
                  onClick={() => onEdit?.()}
                  className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-300"
                  title="Modifier"
                >
                  <Pencil className="w-5 h-5 text-white dark:text-black" />
                </button>
              )}

              {showConsentButton && (
                <button
                  onClick={fetchConsentHospitals}
                  className="p-1 rounded hover:bg-green-500/20"
                  title="Voir les consentements"
                >
                  <ShieldCheck className="w-5 h-5 text-white dark:text-black" />
                </button>
              )}
              <button
                onClick={handleDownload}
                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-300"
                title="Télécharger"
              >
                <Download className="w-5 h-5 text-white dark:text-black" />
              </button>
              <button
                onClick={handlePrint}
                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-300"
                title="Imprimer"
              >
                <Printer className="w-5 h-5 text-white dark:text-black" />
              </button>
              {onDelete && (
                <button
                  onClick={onDelete}
                  className="p-1 rounded hover:bg-red-500/20"
                  title="Supprimer"
                >
                  <Trash2 className="w-5 h-5 text-white dark:text-black" />
                </button>
              )}
              <button
                onClick={filePreview ? closeFile : onClose}
                className="p-1 rounded hover:bg-red-500/20 transition"
                title={filePreview ? "Fermer l’aperçu" : "Fermer"}
              >
                <X className="w-5 h-5 text-white dark:text-black hover:text-red-500" />
              </button>
            </div>
          </div>

          {/* Body */}
          <TemplatePreviewContext.Provider value={{ openFile, closeFile }}>
            {filePreview ? (
              <div id="file-preview-printable">
                <FileViewer file={filePreview} onBack={closeFile} />
              </div>
            ) : (
              <div className="flex justify-center">
                <div
                  ref={templateRef}
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "top center",
                    width: "794px", // A4 @96dpi
                    minHeight: "1123px", // A4 @96dpi
                    pointerEvents: "auto",
                    WebkitPrintColorAdjust: "exact",
                    printColorAdjust: "exact",
                  }}
                >
                  {children}
                </div>
              </div>
            )}
          </TemplatePreviewContext.Provider>
        </div>
      </Draggable>

      {showConsentModal && (
        <div className="fixed inset-0 z-[140] bg-black/40 flex items-center justify-center">
          <div className="bg-gray-900 dark:bg-white rounded-xl p-6 w-[400px] max-h-[70vh] overflow-auto">

            <h3 className="text-lg font-bold mb-4 text-white dark:text-black">
              Hôpitaux autorisés
            </h3>

            {consentHospitals.length === 0 ? (
              <p className="text-sm text-gray-500">
                Aucun hôpital n'a encore reçu le consentement.
              </p>
            ) : (
              <ul className="space-y-3">
                {consentHospitals.map((h) => (
                  <li
                    key={h.id}
                    className="p-3 rounded bg-gray-800 dark:bg-gray-100 text-white dark:text-black"
                  >
                    <div className="font-semibold">{h.name}</div>
                    <div className="text-xs opacity-70">
                      {h.city} - {h.department}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <button
              onClick={() => setShowConsentModal(false)}
              className="mt-4 w-full py-2 rounded bg-red-500 text-white"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default ModalTemplatePreview;

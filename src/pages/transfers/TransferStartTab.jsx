import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import CustomButton from "../../components/common/CustomButton";
import { seihFetch } from "../../services/seihApi";
import html2canvas from "html2canvas";
import TemplateTransferPdf from "../../template/TemplateTransferPdf";

const normalize = (str = "") =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const toBasicPatientInfo = (raw) => {
  const personalMap = Object.fromEntries(
    (raw?.fields || [])
      .filter((f) => f.section === "personnel")
      .map((f) => [normalize(f.champ), f.valeur]),
  );
  console.log("PERSONAL MAP:", personalMap);
  return {
    id: raw.id || "",
    nom: personalMap.nom || "",
    prenom: personalMap.prenom || "",
    nif: personalMap["nif/cin"] || personalMap["nif"] || "",
  };
};

const TransferStartTab = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [previewDossiers, setPreviewDossiers] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const templateRef = useRef();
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
  const captureNodeToDataURL = async (node, scale = 3) => {
    const canvas = await html2canvas(node, {
      backgroundColor: "#ffffff",
      scale,
      useCORS: true,
      allowTaint: true,
      logging: false,
    });

    return canvas.toDataURL("image/jpeg", 1.0);
  };

  const blobToBase64 = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  const buildFilesList = (dossier) => {
    let fileIndex = 1;
    const list = [];

    dossier.fields.forEach((f) => {
      console.log("📂 FILE FIELD:", f);
      if (f.filePath) {
        const label = `Fichier_${String(fileIndex).padStart(3, "0")}`;

        list.push({
          label,
          path: f.filePath,
        });

        fileIndex++;
      }
    });
    console.log("FILES GENERATED:", list);
    return list;
  };

  const generatePdfBlob = async () => {
    const node = templateRef.current;
    if (!node) return null;

    try {
      await new Promise(requestAnimationFrame);
      await new Promise((r) => setTimeout(r, 300));
      await waitForImages(node);

      const dataUrl = await captureNodeToDataURL(node, 4);

      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({
        unit: "mm",
        format: "a4",
        orientation: "portrait",
      });

      const img = new Image();
      await new Promise((res) => {
        img.onload = res;
        img.src = dataUrl;
      });

      const pageW = 210;
      const ratio = img.width / img.height;
      let targetH = pageW / ratio;

      if (targetH > 297) {
        targetH = 297;
      }

      pdf.addImage(dataUrl, "JPEG", 0, 0, pageW, targetH);

      return pdf.output("blob");
    } catch (e) {
      console.error("Erreur PDF:", e);
      return null;
    }
  };

  const initialSelected = useMemo(() => {
    return (location.state?.dossiers || []).map((d) => ({
      id: d.id,
      nom: d.nom,
      prenom: d.prenom,
      template: d.template,
      fields: d.fields || [],
    }));
  }, [location.state]);

  const [institution, setInstitution] = useState("");
  const [message, setMessage] = useState("");
  const [linkedRequest, setLinkedRequest] = useState("");
  const [showRequestsDropdown, setShowRequestsDropdown] = useState(false);
  const [searchRequest, setSearchRequest] = useState("");
  const [requestsList, setRequestsList] = useState([]);
  const [fetchedDossiers, setFetchedDossiers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedDossiers, setSelectedDossiers] = useState(initialSelected);
  const [showDossiersDropdown, setShowDossiersDropdown] = useState(false);
  const [searchDossier, setSearchDossier] = useState("");
  const [institutions, setInstitutions] = useState([]);
  const filteredRequests = requestsList.filter((r) =>
    r.label.toLowerCase().includes(searchRequest.toLowerCase()),
  );

  const filteredInstitutions = useMemo(() => {
    if (!linkedRequest) return institutions;

    return institutions.filter(
      (inst) => inst.id === linkedRequest.institutionId
    );
  }, [institutions, linkedRequest]);
  useEffect(() => {
    let alive = true;

    const loadHospitals = async () => {
      try {
        const res = await seihFetch("/seih/network-hospital/list", {
          method: "POST",
        });

        if (!res.ok) {
          throw new Error("Erreur récupération hôpitaux");
        }

        const data = await res.json();

        if (!alive) return;

        setInstitutions(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("❌ Erreur récupération hôpitaux :", e);
      }
    };

    loadHospitals();

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;

    const loadRequests = async () => {
      try {
        const res = await seihFetch("/dme/transfer-request/list", {
          method: "POST",
          body: { type: "recu" },
        });

        if (!res.ok) throw new Error();

        const data = await res.json();

        if (!alive) return;

        const mapped = (data.result || [])
          .filter((r) => r.type === "recu" && r.statut === "En attente")
          .map((r) => ({
            id: r.id,
            label: `DEM-${r.id.slice(0, 4)}-${r.patientInfo}`,
            institutionId: r.institutionId,
          }));

        setRequestsList(mapped);
      } catch (e) {
        console.error("Erreur demandes :", e);
      }
    };

    loadRequests();

    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;

    const load = async () => {
      setLoading(true);

      try {
        const res = await seihFetch("/seih/record/get/list", {
          method: "POST",
        });

        const ct = res.headers.get("content-type") || "";
        const raw = ct.includes("application/json")
          ? await res.json()
          : await res.text();

        if (!res.ok) {
          console.error(
            "API DOSSIERS ERROR",
            res.status,
            Object.fromEntries(res.headers.entries()),
            raw,
          );
          throw new Error(`HTTP ${res.status}`);
        }

        const mapped = (Array.isArray(raw?.result) ? raw.result : [])
          .filter((r) => r.isTransferred === 0 || r.isTransferred === false)
          .map((r) => {
            const fields = (r.fieldValues || []).map((f) => ({
              champ: f.fieldLabel ?? "",
              valeur: f.value ?? "",
              type: f.fieldType ?? "",
              section: f.section ?? "personnel",
              position: f.position ?? 0,
              filePath: f.filePath ?? null,
            }));

            const basic = toBasicPatientInfo({ ...r, fields });

            return {
              id: r.id,
              template: r.templateName,
              fields,
              nom: basic.nom,
              prenom: basic.prenom,
              nif: basic.nif,
              hospitalName: r.hospitalName ?? null,
              hospitalInfo: r.hospitalInfo ?? null,
            };
          })
          .filter((d) => d.id);
        console.log("🏥 MAPPED:", mapped);

        if (!alive) return;
        setFetchedDossiers(mapped);
      } catch (e) {
        console.error(
          "❌ Erreur récupération dossiers (TransferStartTab) :",
          e,
        );
      } finally {
        if (alive) setLoading(false);
      }
    };

    load();

    return () => {
      alive = false;
    };
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ALL_DOSSIERS = useMemo(() => {
    const map = new Map();
    [...fetchedDossiers, ...initialSelected].forEach((d) => {
      if (d?.id) map.set(d.id, d);
    });
    return Array.from(map.values());
  }, [fetchedDossiers, initialSelected]);

  useEffect(() => {
    if (!initialSelected.length || !fetchedDossiers.length) return;

    const alreadyMerged = selectedDossiers.some(
      (d) => d.fields && d.fields.length > 0,
    );

    if (alreadyMerged) return;

    const merged = initialSelected.map((d) => {
      const full = fetchedDossiers.find((f) => f.id === d.id);
      return full || d;
    });

    console.log("🔥 MERGED DOSSIERS:", merged);

    setSelectedDossiers(merged);
  }, [fetchedDossiers, initialSelected, selectedDossiers]);

  const remainingDossiers = useMemo(() => {
    const q = searchDossier.toLowerCase();

    return ALL_DOSSIERS.filter((d) => {
      const alreadySelected = selectedDossiers.some((s) => s.id === d.id);
      if (alreadySelected) return false;

      return (
        String(d.id || "")
          .toLowerCase()
          .includes(q) ||
        String(d.nom || "")
          .toLowerCase()
          .includes(q) ||
        String(d.prenom || "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [ALL_DOSSIERS, searchDossier, selectedDossiers]);

  const handleAddDossier = (dossier) => {
    setSelectedDossiers((prev) => {
      if (prev.some((p) => p.id === dossier.id)) return prev;
      return [...prev, dossier];
    });
    setSearchDossier("");
  };

  const handleRemoveDossier = (id) => {
    setSelectedDossiers((prev) => prev.filter((d) => d.id !== id));
  };

  const handleSubmit = () => {
    if (!institution || selectedDossiers.length === 0) {
      alert("Veuillez choisir une institution et au moins un dossier.");
      return;
    }

    setPreviewDossiers(selectedDossiers);

    setShowPreview(true);
  };
  const handleConfirmTransfer = async () => {
    setIsSubmitting(true);

    setErrorMessage("");
    setSuccessMessage("");
    try {
      console.log("AVANT LOOP");

      for (const dossier of previewDossiers) {
        console.log("DOSSIER LOOP:", dossier.id);
const pdfBlob = await generatePdfBlob();

let pdfBase64 = null;

if (pdfBlob) {
  pdfBase64 = await blobToBase64(pdfBlob);
}
        const payload = {
          hospitalToId: institution,
          recordId: dossier.id,
          transferRequestId: linkedRequest?.id || null,
          message,
          pdf: pdfBase64, // 🔥 on désactive le PDF pour tester
          files: [],
        };

        const res = await seihFetch("/seih/transfers/create", {
          method: "POST",
          body: payload,
        });

        console.log("API STATUS:", res.status);

        if (!res.ok) {
          let errorText = "Erreur lors du transfert.";

          try {
            const err = await res.json();

            console.log("❌ ERROR JSON:", err);

            errorText =
              err?.errorMessages?.[0]?.description ||
              err?.message ||
              err?.Message ||
              errorText;
          } catch {
            errorText = await res.text();
          }

          throw new Error(errorText);
        }
      }

      console.log("AVANT NAVIGATE");
      setShowPreview(false);

      navigate("/transfers", {
        state: {
          activeTab: "history",
          successMessage: "Transfert effectué avec succès.",
        },
        replace: true,
      });

    } catch (e) {
      console.error("ERREUR TRANSFERT:", e);

      setErrorMessage(
        e.message ||
        "Une erreur est survenue pendant le transfert."
      );
    }
    finally {
      setIsSubmitting(false);
    }
  };

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        showDossiersDropdown &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowDossiersDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDossiersDropdown]);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 dark:text-gray-800 text-gray-100">
        Effectuer un transfert
      </h2>

      <div className="space-y-4 bg-transparent rounded-md p-4 text-white">
        <div>
          <label className="block font-semibold mb-1 text-sm dark:text-gray-800 text-gray-100">
            Institution cible
          </label>
          <select
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="w-full px-3 py-2 rounded bg-gray-500/20 dark:text-gray-600 text-gray-400 focus:outline-none shadow-md"
          >
            <option value="">-- Choisir une institution --</option>
            {filteredInstitutions.map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.name} ({inst.city})
              </option>
            ))}
          </select>
        </div>

        <div className="relative" ref={dropdownRef}>
          <label className="block font-semibold mb-1 text-sm dark:text-gray-800 text-gray-100">
            Dossiers à transférer
          </label>

          <div className="w-full px-2 py-1 rounded-full bg-white text-sm flex items-center justify-between border border-gray-300">
            <div className="flex flex-wrap items-center gap-2">
              {selectedDossiers.map((d, index) => {
                const numero = String(index + 1).padStart(3, "0");

                return (
                  <div
                    key={d.id}
                    className="flex items-center gap-2 bg-[#D6EEFF] text-blue-700 rounded-full px-2 py-1"
                  >
                    <div className="w-6 h-6 rounded-full bg-blue-400 flex items-center justify-center text-xs text-white">
                      {numero}
                    </div>

                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {d.nif || "—"}
                      </span>
                      <span className="text-xs text-gray-500">
                        {d.nom} {d.prenom}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="text-blue-700 hover:text-red-500 text-xs"
                      onClick={() => handleRemoveDossier(d.id)}
                    >
                      ×
                    </button>
                  </div>
                );
              })}

              <button
                type="button"
                className="text-blue-600 text-sm font-medium hover:underline"
                onClick={() => setShowDossiersDropdown((o) => !o)}
              >
                + Ajouter
              </button>
            </div>

            <button
              type="button"
              className="text-blue-600 text-sm font-medium hover:underline whitespace-nowrap"
              onClick={() =>
                navigate("/dossiers", {
                  state: {
                    activeTab: "dossiers",
                    transferMode: true,
                  },
                })
              }
            >
              Consulter les dossiers
            </button>
          </div>

          {showDossiersDropdown && (
            <div className="absolute z-20 mt-1 w-full max-h-60 overflow-auto rounded-lg bg-white text-black shadow-lg border border-gray-200">
              <div className="p-2 border-b border-gray-200">
                <input
                  type="text"
                  placeholder="Rechercher un dossier..."
                  value={searchDossier}
                  onChange={(e) => setSearchDossier(e.target.value)}
                  className="w-full px-2 py-1 rounded border border-gray-300 text-sm"
                />
              </div>

              <ul className="max-h-48 overflow-auto">
                {loading ? (
                  <li className="px-3 py-2 text-sm text-gray-500">
                    Chargement...
                  </li>
                ) : remainingDossiers.length > 0 ? (
                  remainingDossiers.map((d) => (
                    <li
                      key={d.id}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-blue-50 cursor-pointer"
                      onClick={() => handleAddDossier(d)}
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">
                          {d.nif || "—"}
                        </span>
                        <span className="text-xs text-gray-500">
                          {d.nom} {d.prenom}
                        </span>
                      </div>
                    </li>
                  ))
                ) : (
                  <li className="px-3 py-2 text-sm text-gray-500">
                    Aucun dossier disponible
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="relative">
          <label className="block font-semibold mb-1 text-sm dark:text-gray-800 text-gray-100">
            Lier à la demande
          </label>

          <div className="w-full px-2 py-1 rounded-full bg-white text-sm flex items-center justify-between border border-gray-300">
            <div className="flex items-center gap-2">
              {linkedRequest && (
                <div className="flex items-center gap-2 bg-[#D6EEFF] text-blue-700 rounded-full px-2 py-1">
                  <span className="text-sm">{linkedRequest.label}</span>
                  <button
                    onClick={() => setLinkedRequest(null)}
                    className="text-red-500 text-xs"
                  >
                    ×
                  </button>
                </div>
              )}

              <button
                type="button"
                className="text-blue-600 text-sm font-medium hover:underline"
                onClick={() => setShowRequestsDropdown((o) => !o)}
              >
                + Ajouter
              </button>
            </div>

            <button
              type="button"
              className="text-blue-600 text-sm font-medium hover:underline"
              onClick={() =>
                navigate("/transfer-requests", {
                  state: { selectMode: true },
                })
              }
            >
              Consulter les demandes
            </button>
          </div>

          {showRequestsDropdown && (
            <div className="absolute z-20 mt-1 w-full max-h-60 overflow-auto rounded-lg bg-white text-black shadow-lg border border-gray-200">
              <div className="p-2 border-b">
                <input
                  type="text"
                  placeholder="Rechercher une demande..."
                  value={searchRequest}
                  onChange={(e) => setSearchRequest(e.target.value)}
                  className="w-full px-2 py-1 border rounded text-sm"
                />
              </div>

              <ul>
                {filteredRequests.length > 0 ? (
                  filteredRequests.map((req) => (
                    <li
                      key={req.id}
                      className="px-3 py-2 hover:bg-blue-50 cursor-pointer"
                      onClick={() => {
                        setLinkedRequest(req);
                        setShowRequestsDropdown(false);
                        setInstitution(req.institutionId);
                      }}
                    >
                      {req.label}
                    </li>
                  ))
                ) : (
                  <li className="px-3 py-2 text-gray-500">
                    Aucune demande trouvée
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div>
          <label className="block font-semibold mb-1 text-sm dark:text-gray-800 text-gray-100">
            Message (optionnel)
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 rounded bg-gray-500/20 dark:text-gray-600 text-gray-200 focus:outline-none shadow-md"
            placeholder="Ajouter des précisions sur le transfert..."
          />
        </div>

        {showPreview && previewDossiers.length > 0 && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 max-w-[800px] w-full shadow-xl">

              {/* TEMPLATE */}
            <div
  ref={templateRef}
  className="max-h-[80vh] overflow-auto mb-4 space-y-6"
>
                {previewDossiers.map((dossier, index) => {
                  let fileIndex = 1;
                  const pad = (num) => String(num).padStart(3, "0");

                  const formatFields = (fields, section) =>
                    fields
                      .filter((f) => f.section === section)
                      .map((f) => {
                        if (f.filePath) {
                          const label = `Fichier_${pad(fileIndex++)}`;
                          return { name: f.champ, value: label };
                        }

                        return {
                          name: f.champ,
                          value: f.valeur || "—",
                        };
                      });

                  const personal = formatFields(dossier.fields, "personnel");
                  const medical = formatFields(dossier.fields, "medical");

                  return (
                    <div
                      key={dossier.id}
                      className="border-2 border-blue-200 rounded-xl p-4 bg-white shadow-md"
                    >

                      {/* 🔥 TITRE DOSSIER */}
                      <h3 className="font-bold mb-2 text-gray-700">
                        Dossier {index + 1} — {dossier.nom} {dossier.prenom}
                      </h3>

                      <TemplateTransferPdf
                        personalFields={personal}
                        medicalFields={medical}
                        hospitalName={dossier.hospitalName}
                        hospitalInfo={dossier.hospitalInfo}
                      />
                    </div>
                  );
                })}
              </div>

              {errorMessage && (
                <div className="mb-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3">
                  <div className="font-semibold text-red-700 mb-1">
                    Transfert impossible
                  </div>

                  <div className="text-sm text-red-600">
                    {errorMessage}
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-4">
                <CustomButton
                  label="Annuler"
                  onClick={() => {
                    setShowPreview(false);
                    setErrorMessage("");
                  }}
                />

                <CustomButton
                  label={isSubmitting ? "Envoi..." : "OK"}
                  onClick={handleConfirmTransfer}
                  color="#4CAF50"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 rounded-lg bg-green-100 border border-green-300 text-green-700 px-4 py-3">
            {successMessage}
          </div>
        )}
        <div className="flex justify-end gap-4 mt-4">
          <CustomButton
            label="Envoyer"
            onClick={handleSubmit}
            color="#b2cb7d"
          />
        </div>
      </div>
    </div>
  );
};

export default TransferStartTab;

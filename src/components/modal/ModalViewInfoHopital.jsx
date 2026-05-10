import { useEffect, useMemo, useState } from "react";
import Draggable from "react-draggable";
import { X, Trash2, Pencil, Save, Ban } from "lucide-react";
import { toast } from "react-toastify";
import CustomButton from "../common/CustomButton";
import { seihFetch } from "../../services/seihApi";

const BASE = import.meta.env.VITE_BASE_API_URL || "https://localhost:5259";

const buildLogoUrl = (logoPath) => {
  if (!logoPath) return "";

  const p = String(logoPath).trim();
  if (!p) return "";

  if (p.startsWith("http://") || p.startsWith("https://")) return p;

  // 🔥 ici on ajoute BASE
  return `${BASE}${p.startsWith("/") ? p : "/" + p}`;
};

const HopitalRowDisplay = ({ nom, info, logo }) => {
  const logoUrl = useMemo(() => buildLogoUrl(logo), [logo]);
  const [imgOk, setImgOk] = useState(true);

  useEffect(() => setImgOk(true), [logoUrl]);

  return (
    <div className="flex items-start gap-4">
      <div className="shrink-0 w-[80px] h-[80px] rounded-xl border border-white/10 dark:border-black/10 flex items-center justify-center overflow-hidden">
        {logoUrl && imgOk ? (
          <img
            src={logoUrl}
            alt="Logo hôpital"
            className="w-full h-full object-contain"
            onError={() => setImgOk(false)}
          />
        ) : (
          <span className="text-xs opacity-60">Logo</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="font-bold text-white dark:text-black truncate">
          {nom || "[Nom de l’hôpital]"}
        </div>
        <div className="mt-1 text-sm text-white/80 dark:text-black/70 whitespace-pre-line">
          {info || "[Informations de l’hôpital]"}
        </div>
      </div>
    </div>
  );
};

const ModalViewInfoHopital = ({ onClose }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({
    nom_hopital: "",
    info_hopital: "",
    logoFile: null,
  });

  const [adding, setAdding] = useState(false);
  const [newRow, setNewRow] = useState({
    nom_hopital: "",
    info_hopital: "",
    logoFile: null,
  });

  const isEditing = (id) => editingId === id;

  const sortedRows = useMemo(() => {
    return [...(rows || [])].sort((a, b) =>
      String(a.displayName || "").localeCompare(
        String(b.displayName || ""),
        "fr",
        { sensitivity: "base" },
      ),
    );
  }, [rows]);

  const fetchHopitaux = async () => {
    setLoading(true);
    try {
      const res = await seihFetch("/seih/hospitalbranch/get/mine", {
        method: "POST",
        body: {},
      });

      if (!res.ok) throw new Error();

      const data = await res.json();

      if (!data.isOk || data.isError) {
        throw new Error("Erreur backend");
      }

      setRows(data.result || []);
    } catch (e) {
      toast.error("Impossible de charger les branches");
    } finally {
      setLoading(false);
    }
  };

  const createHopital = async (payload) => {
    const formData = new FormData();

    formData.append("DisplayName", payload.displayName);
    formData.append("Info", payload.info);

    if (payload.logoFile) {
      formData.append("LogoFile", payload.logoFile);
    }

    const res = await seihFetch("/seih/hospitalbranch/create", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Erreur création");
    }
  };

  const updateHopital = async (id, payload) => {
    const formData = new FormData();

    formData.append("Id", id);
    formData.append("DisplayName", payload.displayName);
    formData.append("Info", payload.info);

    if (payload.logoFile) {
      formData.append("LogoFile", payload.logoFile);
    }

    const res = await seihFetch("/seih/hospitalbranch/update", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Erreur update");
    }
  };

  const deleteHopital = async (id) => {
    const resp = await seihFetch("/seih/hospitalbranch/delete", {
      method: "POST",
      body: `"${id}"`,
      headers: { "Content-Type": "application/json" },
    });

    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error(txt || "Erreur suppression");
    }
  };

  useEffect(() => {
    fetchHopitaux();
  }, []);

  const startEdit = (row) => {
    setEditingId(row.id);
    setDraft({
      nom_hopital: row.displayName || "",
      info_hopital: row.info || "",
      logoFile: null, // important
    });
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = async (id) => {
    if (!draft.nom_hopital.trim() || !draft.info_hopital.trim()) {
      toast.error("Nom et informations requis");
      return;
    }

    try {
      await updateHopital(id, {
        displayName: draft.nom_hopital.trim(),
        info: draft.info_hopital.trim(),
        logoFile: draft.logoFile || null,
      });
      toast.success("Informations mises à jour");
      cancelEdit();
      fetchHopitaux();
    } catch (e) {
      toast.error("Échec de la mise à jour");
    }
  };

  const removeRow = async (id) => {
    if (!window.confirm("Supprimer cet hôpital ?")) return;

    try {
      await deleteHopital(id);
      toast.success("Hôpital supprimé");
      setRows((r) => r.filter((x) => x.id !== id));
    } catch {
      toast.error("Suppression échouée");
    }
  };

  const saveNew = async () => {
    if (!newRow.nom_hopital.trim() || !newRow.info_hopital.trim()) {
      toast.error("Nom et informations requis");
      return;
    }

    try {
      await createHopital({
        displayName: newRow.nom_hopital.trim(),
        info: newRow.info_hopital.trim(),
        logoFile: newRow.logoFile || null,
      });
      toast.success("Hôpital ajouté");
      setAdding(false);
      setNewRow({
        nom_hopital: "",
        info_hopital: "",
        logoFile: null,
      });
      fetchHopitaux();
    } catch {
      toast.error("Ajout échoué");
    }
  };

  const onPickLogo = (file, mode) => {
    if (!file) return;

    if (mode === "edit") {
      setDraft((d) => ({ ...d, logoFile: file }));
    } else {
      setNewRow((n) => ({ ...n, logoFile: file }));
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/30">
      <Draggable handle=".drag-handle">
        <div className="w-[95%] max-w-4xl h-[85vh] p-6 rounded-2xl bg-[#1D2635]/80 dark:bg-[#E4EAF9]/80 backdrop-blur-xl flex flex-col">
          <div className="drag-handle flex justify-between border-b pb-3 mb-4">
            <h2 className="text-lg font-bold">Informations Hôpital</h2>
            <button onClick={onClose}>
              <X />
            </button>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="text-sm opacity-80">
              {loading ? "Chargement..." : `${rows.length} hôpital(x)`}
            </div>
            <div className="flex gap-2">
              <CustomButton
                label={adding ? "Annuler" : "Ajouter un hôpital"}
                onClick={() => setAdding((v) => !v)}
                color={adding ? "#EF4444" : "#425CA3"}
              />
              <CustomButton
                label="Rafraîchir"
                onClick={fetchHopitaux}
                color="#34D399"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {adding && (
              <div className="rounded-xl p-3 bg-gray-500/20">
                <input
                  placeholder="Nom hôpital"
                  value={newRow.nom_hopital}
                  onChange={(e) =>
                    setNewRow((n) => ({ ...n, nom_hopital: e.target.value }))
                  }
                  className="p-2 rounded bg-gray-500/20 text-black w-full mb-2"
                />
                <textarea
                  placeholder="Informations"
                  value={newRow.info_hopital}
                  onChange={(e) =>
                    setNewRow((n) => ({ ...n, info_hopital: e.target.value }))
                  }
                  className="p-2 rounded bg-gray-500/20 text-black w-full mb-2"
                  rows={3}
                />
                <input
                  type="file"
                  onChange={(e) => onPickLogo(e.target.files[0], "new")}
                />
                <CustomButton
                  label="Enregistrer"
                  onClick={saveNew}
                  color="#425CA3"
                />
              </div>
            )}

            {sortedRows.map((row) => {
              const edit = isEditing(row.id);

              return (
                <div key={row.id} className="rounded-xl p-3 bg-gray-500/20">
                  {!edit ? (
                    <div className="flex justify-between gap-4">
                      <HopitalRowDisplay
                        nom={row.displayName}
                        info={row.info}
                        logo={row.logoPath}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(row)}
                          className="p-2 bg-[#425CA3] rounded"
                        >
                          <Pencil />
                        </button>
                        <button
                          onClick={() => removeRow(row.id)}
                          className="p-2 bg-red-500 rounded"
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-2">
                      <input
                        value={draft.nom_hopital}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            nom_hopital: e.target.value,
                          }))
                        }
                        className="p-2 rounded bg-gray-500/20 text-black"
                      />
                      <textarea
                        value={draft.info_hopital}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            info_hopital: e.target.value,
                          }))
                        }
                        className="p-2 rounded bg-gray-500/20 text-black"
                        rows={3}
                      />
                      <input
                        type="file"
                        onChange={(e) => onPickLogo(e.target.files[0], "edit")}
                      />
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => saveEdit(row.id)}
                          className="p-2 bg-[#34D399] rounded"
                        >
                          <Save />
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-2 bg-gray-600 rounded"
                        >
                          <Ban />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end mt-4">
            <CustomButton label="Fermer" onClick={onClose} color="#425CA3" />
          </div>
        </div>
      </Draggable>
    </div>
  );
};

export default ModalViewInfoHopital;

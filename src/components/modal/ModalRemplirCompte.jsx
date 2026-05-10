import { useEffect, useState } from "react";
import Draggable from "react-draggable";
import { X } from "lucide-react";
import CustomButton from "../common/CustomButton";

const BASE = (import.meta.env.VITE_BASE_API_URL || "https://localhost:5259")
  .toString()
  .replace(/\/$/, "");

async function apiJson(url, { method = "GET", body, headers } = {}) {
  const res = await fetch(url, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(headers || {}),
    },
    body: body
      ? typeof body === "string"
        ? body
        : JSON.stringify(body)
      : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    try {
      data = await res.text();
    } catch {
      data = null;
    }
  }

  return { res, data };
}
const ToggleSwitch = ({ checked, onChange }) => {
  return (
    <div
      onClick={() => onChange(!checked)}
      className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition duration-300 ${
        checked
          ? "bg-gradient-to-r from-green-400 to-green-600 shadow-lg"
          : "bg-gray-400"
      }`}
    >
      <div
        className={`bg-white w-5 h-5 rounded-full shadow-md transform transition duration-300 ${
          checked ? "translate-x-7" : "translate-x-0"
        }`}
      />
    </div>
  );
};

const ModalRemplirCompte = ({ compte, onClose, onSave }) => {
  const isEditing = !!compte;

  const [roles, setRoles] = useState([]);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [resetPassword, setResetPassword] = useState(false);

  const [formData, setFormData] = useState(() => ({
    nom: compte?.nom || "",
    prenom: compte?.prenom || "",
    email: compte?.email || "",
    roleId: compte?.roleId ?? "",
    isActive: compte?.status === "Actif",
    newPassword: "",
  }));

  const handleChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const isFormValid = isEditing
    ? Boolean(formData.nom && formData.prenom && formData.email)
    : Boolean(
        formData.nom && formData.prenom && formData.email && formData.roleId,
      );

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingRoles(true);
      setError("");
      try {
        let out = [];

        let { res, data } = await apiJson(
          `${BASE}/seih/hospital/role/get/list`,
          { method: "GET" },
        );
        if (!res.ok || !Array.isArray(data?.result)) {
          ({ res, data } = await apiJson(
            `${BASE}/seih/hospital/role/get/list`,
            { method: "POST" },
          ));
        }
        if (Array.isArray(data?.result)) {
          out = data.result;
        }

        if (mounted) setRoles(out);
      } catch {
        if (mounted) setError("Impossible de charger les rôles.");
      } finally {
        if (mounted) setLoadingRoles(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);
  useEffect(() => {
    if (!isEditing || !roles.length) return;

    // 🔥 trouver le rôle correspondant
    const roleFound = roles.find(
      (r) => r.name?.trim() === compte?.role?.trim(),
    );

    if (roleFound) {
      setFormData((prev) => ({
        ...prev,
        roleId: roleFound.id,
      }));
    }
  }, [roles, isEditing, compte]);

  const handleSubmit = async () => {
    if (!isFormValid || saving) return;

    if (isEditing) {
      const payload = {
        userId: compte.id,
        roleId: formData.roleId,
        isActive: formData.isActive,
      };

      // 🔥 seulement si rempli
      if (resetPassword) {
        payload.newPassword = "Seih_adminPass";
      }

      const { res, data } = await apiJson(`${BASE}/seih/hospital/user/update`, {
        method: "POST",
        body: payload,
      });

      if (!res.ok || data?.isOk === false) {
        throw new Error("Erreur lors de la mise à jour");
      }

      onSave?.(formData);
      onClose?.();
      return;
    }

    setSaving(true);
    setError("");

    try {
      const createPayload = {
        firstName: formData.prenom,
        lastName: formData.nom,
        email: formData.email,
        roleId: formData.roleId,
      };

      const { res: resCreate, data: dataCreate } = await apiJson(
        `${BASE}/seih/hospital/user/create`,
        { method: "POST", body: createPayload },
      );

      if (!resCreate.ok || (dataCreate && dataCreate.isOk === false)) {
        const msg =
          (dataCreate &&
            (dataCreate.message || dataCreate.errorMessages?.[0])) ||
          `Création échouée (HTTP ${resCreate.status}).`;
        throw new Error(msg);
      }
      const generatedPassword = dataCreate?.result;

      alert(`✅ Utilisateur créé\n\nMot de passe: ${generatedPassword}`);
      const created =
        dataCreate?.result && typeof dataCreate.result === "object"
          ? dataCreate.result
          : dataCreate;
      const userId =
        created?.userId ||
        created?.id ||
        created?.UserId ||
        created?.Id ||
        null;

      onSave?.({
        ...formData,
        id: userId ?? undefined,
      });
      onClose?.();
    } catch (e) {
      console.error(e);
      setError(e.message || "Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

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
          <div className="drag-handle flex items-center justify-between border-b pb-3 mb-4 cursor-move">
            <h2 className="text-lg font-bold uppercase">
              {isEditing ? "Modifier Compte" : "Créer Compte"}
            </h2>
            <button onClick={onClose}>
              <X className="w-5 h-5 text-white dark:text-black hover:text-red-400" />
            </button>
          </div>

          {error && (
            <div className="mb-3 text-sm text-red-300 dark:text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-4 max-h-[60vh] overflow-auto pr-2">
            <div className="flex flex-col">
              <label className="text-sm font-semibold text-gray-100 dark:text-gray-800 mb-1">
                Nom
              </label>
              <input
                type="text"
                disabled={isEditing}
                className="w-full px-4 py-2 rounded shadow-md bg-gray-500/20 text-gray-300 dark:text-gray-600"
                value={formData.nom}
                onChange={(e) => handleChange("nom", e.target.value)}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-semibold text-gray-100 dark:text-gray-800 mb-1">
                Prénom
              </label>
              <input
                type="text"
                disabled={isEditing}
                className="w-full px-4 py-2 rounded shadow-md bg-gray-500/20 text-gray-300 dark:text-gray-600"
                value={formData.prenom}
                onChange={(e) => handleChange("prenom", e.target.value)}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-semibold text-gray-100 dark:text-gray-800 mb-1">
                Email
              </label>
              <input
                type="email"
                disabled={isEditing}
                className="w-full px-4 py-2 rounded shadow-md bg-gray-500/20 text-gray-300 dark:text-gray-600"
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-semibold text-gray-100 dark:text-gray-800 mb-1">
                Rôle
              </label>
              <select
                disabled={loadingRoles || !roles.length}
                className="w-full px-4 py-2 rounded shadow-md bg-gray-500/20 text-gray-300 dark:text-gray-600"
                value={formData.roleId}
                onChange={(e) => handleChange("roleId", e.target.value)}
              >
                <option value="">
                  {loadingRoles ? "Chargement..." : "— Sélectionner —"}
                </option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              {isEditing && (
                <>
                  {/* <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold">
                      Statut du compte
                    </label>

                    <ToggleSwitch
                      checked={formData.isActive}
                      onChange={(val) => handleChange("isActive", val)}
                    />
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <label className="text-sm font-semibold">
                      Réinitialiser mot de passe
                    </label>

                    <ToggleSwitch
                      checked={resetPassword}
                      onChange={(val) => setResetPassword(val)}
                    />
                  </div> */}

                  <div className="mt-6 space-y-4">
  
  {/* Statut */}
  <div className="flex items-center justify-between">
    <label className="text-sm font-semibold">
      Statut du compte
    </label>

    <ToggleSwitch
      checked={formData.isActive}
      onChange={(val) => handleChange("isActive", val)}
    />
  </div>

  {/* Reset password */}
  <div className="flex items-center justify-between">
    <label className="text-sm font-semibold">
      Réinitialiser mot de passe
    </label>

    <ToggleSwitch
      checked={resetPassword}
      onChange={(val) => setResetPassword(val)}
    />
  </div>

</div>
                </>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center mt-6 flex-wrap gap-4">
            <CustomButton
              label={isEditing ? "Sauvegarder" : saving ? "Création…" : "Créer"}
              onClick={handleSubmit}
              color="#425CA3"
              disabled={!isFormValid || saving}
            />
            <CustomButton label="Annuler" onClick={onClose} color="#EF4444" />
          </div>
        </div>
      </Draggable>
    </div>
  );
};

export default ModalRemplirCompte;

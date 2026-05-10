// src/pages/users/RolesTab.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";

import Table from "../../components/common/Table";
import CustomButton from "../../components/common/CustomButton";
import ModalViewRole from "../../components/modal/ModalViewRole";
import { seihFetch } from "../../services/seihApi";

const columns = [
  { label: "Id", accessor: "id" },
  { label: "Rôle", accessor: "role" },
  { label: "Accès", accessor: "acces" },
];

const RolesTab = () => {
  const [rows, setRows] = useState([]);
  const [openRole, setOpenRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setErr("");

      const res = await seihFetch(`/seih/hospital/role/get/list`, {
        method: "POST",
      });

      const ct = res.headers.get("content-type") || "";
      const raw = ct.includes("application/json")
        ? await res.json()
        : await res.text();

      if (!res.ok) {
        console.error("API ROLES ERROR", res.status, raw);
        if (res.status === 401) throw new Error("Non autorisé.");
        throw new Error(`HTTP ${res.status}`);
      }

      const list = Array.isArray(raw?.result) ? raw.result : [];

      // const mapped = list.map((r) => {
      //   const id = r.id ?? r.roleId ?? r.key ?? r.code ?? "";
      //   const name = r.name ?? r.role ?? r.label ?? "";
      //   const perms = Array.isArray(r.permissions) ? r.permissions : [];

      //   const acces =
      //     typeof r.acces === "string"
      //       ? r.acces
      //       : perms.length
      //       ? `${perms.length} permission(s)`
      //       : "—";

      //   return {
      //     id,
      //     role: name,
      //     acces,
      //     _permissions: perms,
      //   };
      // });

      const mapped = list.map((r) => ({
        id: r.id,
        role: r.name,
        permissions: r.permissions || [],
      }));

      setRows(mapped);
    } catch (e) {
      console.error(e);
      setErr(
        "Chargement des rôles impossible. Vérifie la connexion et l’API SEIH.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleView = (row) => {
    setOpenRole({
      id: row.id,
      name: row.role,
      permissions: row.permissions || [], // ✅
    });
  };

  const handleEdit = (row) => {
    alert(`✏️ Éditer le rôle : ${row.role}`);
  };

  const handleDelete = async (row) => {
    const ok = window.confirm(`🗑️ Supprimer le rôle « ${row.role} » ?`);
    if (!ok) return;
    alert("Suppression simulée (branche l'API de suppression rôle).");
  };

  return (
    <>
      {/* Sous-header spécifique à l’onglet Rôles */}
      <div className="flex justify-between items-center mb-6 gap-4 flex-wrap">
        <h3 className="text-lg font-semibold text-white dark:text-black">
          Rôles
        </h3>
        <CustomButton
          label="Nouveau rôle"
          onClick={() => setIsCreateModalOpen(true)}
          color="#b1bfe2"
        />
      </div>

      {/* Table */}
      <motion.div
        className="overflow-x-auto w-full"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="min-w-[600px]">
          <motion.div
            className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {rows.map((row) => (
              <div
                key={row.id}
                onClick={() => handleView(row)}
                className="
        relative cursor-pointer group
        rounded-xl px-4 py-3

        backdrop-blur-md
        bg-white/5 dark:bg-black/5
        border border-white/10 dark:border-black/10

        text-white dark:text-black
        text-sm font-medium text-center

        transition-all duration-300
        hover:scale-[1.04]
        hover:bg-white/10 dark:hover:bg-black/10
      "
              >
                {/* Glow léger (plus subtil) */}
                <div
                  className="
        absolute inset-0 opacity-0 group-hover:opacity-100
        transition duration-300
        bg-gradient-to-r from-blue-400/5 via-purple-400/5 to-pink-400/5
      "
                />

                {/* Contenu */}
                <div className="relative z-10 truncate">{row.role}</div>
              </div>
            ))}
          </motion.div>
          {loading && (
            <div className="px-3 py-2 opacity-70 text-sm text-white dark:text-black">
              Chargement…
            </div>
          )}
          {err && (
            <div className="px-3 py-2 mt-2 text-sm text-red-400 dark:text-red-700">
              {err}
            </div>
          )}
        </div>
      </motion.div>

      {/* Modal vue / édition rôle existant */}
      {openRole && (
        <ModalViewRole
          role={openRole}
          mode="view"
          deleting={deleting}
          onClose={() => setOpenRole(null)}
          onSave={async (payload) => {
            try {
              const res = await seihFetch("/seih/hospital/role/update", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
              });

              const data = await res.json();

              if (!res.ok || data.isError) {
                throw new Error("Erreur update rôle");
              }

              alert("✅ Rôle mis à jour avec succès");

              setOpenRole(null);
              await load();
            } catch (err) {
              console.error(err);
              alert("❌ Erreur lors de la mise à jour");
            }
          }}
          onDelete={async (roleObj) => {
            try {
              setDeleting(true); // 🔒 bloque pendant suppression

              const res = await seihFetch("/seih/hospital/role/delete", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  roleId: roleObj.id,
                }),
              });

              const data = await res.json();

              if (!res.ok || data.isError) {
                throw new Error("Erreur suppression rôle");
              }

              toast.success("Rôle supprimé");

              setOpenRole(null);
              await load();
            } catch (err) {
              console.error(err);
              toast.error("Erreur lors de la suppression");
            } finally {
              setDeleting(false); // 🔓 libère
            }
          }}
        />
      )}
      {/* Modal création nouveau rôle */}
      {isCreateModalOpen && (
        <ModalViewRole
          role={null}
          mode="create"
          onClose={() => setIsCreateModalOpen(false)}
          onSave={async (newRoleData) => {
            try {
              const res = await seihFetch("/seih/hospital/role/create", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(newRoleData),
              });

              const data = await res.json();

              if (!res.ok || data.isError) {
                throw new Error("Erreur création rôle");
              }

              alert("✅ Rôle créé avec succès"); // ⭐ ICI

              console.log("✅ Rôle créé :", data);

              setIsCreateModalOpen(false);
              await load();
            } catch (err) {
              console.error("❌ Erreur création rôle :", err);
              alert("❌ Erreur lors de la création du rôle");
            }
          }}
        />
      )}
    </>
  );
};

export default RolesTab;

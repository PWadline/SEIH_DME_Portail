import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Table from "../../components/common/Table";
import CustomButton from "../../components/common/CustomButton";
import ModalViewCompte from "../../components/modal/ModalViewCompte";
import ModalRemplirCompte from "../../components/modal/ModalRemplirCompte";
import { seihFetch } from "../../services/seihApi";

const columns = [
  { label: "Identifiant", accessor: "id" },
  { label: "Nom", accessor: "nom" },
  { label: "Prénom", accessor: "prenom" },
  { label: "Rôle", accessor: "role" },
  { label: "Statut", accessor: "status" },
];

const UsersTab = () => {
  const [rows, setRows] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setErr("");

      const res = await seihFetch(`/seih/hospital/user/get/list`, {
        method: "POST",
      });

      const ct = res.headers.get("content-type") || "";
      const raw = ct.includes("application/json")
        ? await res.json()
        : await res.text();

      if (!res.ok) {
        console.error(
          "API USERS ERROR",
          res.status,
          Object.fromEntries(res.headers.entries()),
          raw
        );
        if (res.status === 401) throw new Error("Non autorisé.");
        throw new Error(`HTTP ${res.status}`);
      }

      const list = (Array.isArray(raw?.result) ? raw.result : []).map((u) => ({
        id: u.userId,
        nom: u.lastName ?? "",
        prenom: u.firstName ?? "",
       role: u.roles ?? "—",
        email: u.email ?? "",
        status: u.isActive ? "Actif" : "Inactif",
        date_creation: u.createdAt ?? "",
        raw: u,
        roleId: null,
      }));

      setRows(list);
    } catch (e) {
      console.error(e);
      setErr(
        "Chargement impossible. Vérifie que tu es connectée et que l’API SEIH est joignable."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleView = (row) => setSelectedUser(row);
  const handleEdit = (row) => {
    alert(`✏️ Éditer l'utilisateur : ${row.nom} ${row.prenom}`);
  };
  const handleDelete = async (row) => {
    const ok = window.confirm(`🗑️ Supprimer ${row.nom} ${row.prenom} ?`);
    if (!ok) return;
    alert("Suppression simulée (branche l'API de suppression utilisateur).");
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6 gap-4 flex-wrap">
        <h3 className="text-lg font-semibold text-white dark:text-black">
          Utilisateurs
        </h3>
        <CustomButton
          label="Nouvel utilisateur"
          onClick={() => setIsCreateModalOpen(true)}
          color="#b1bfe2"
        />
      </div>

      <motion.div
        className="overflow-x-auto w-full"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="min-w-[600px]">
          <Table
            data={loading ? [] : rows}
            columns={columns}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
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

      {selectedUser && (
        <ModalViewCompte
          compte={selectedUser}
          onClose={() => setSelectedUser(null)}
          onEdit={(row) => {
            setSelectedUser(null);
            handleEdit(row);
          }}
          onDelete={async (row) => {
            setSelectedUser(null);
            await handleDelete(row);
            await load();
          }}
        />
      )}

      {isCreateModalOpen && (
        <ModalRemplirCompte
          compte={null}
          onClose={() => setIsCreateModalOpen(false)}
          onSave={(newUserData) => {
            console.log("Nouveau compte :", newUserData);
            setIsCreateModalOpen(false);
            load();
          }}
        />
      )}
    </>
  );
};

export default UsersTab;

import { useState } from "react";
import { motion } from "framer-motion";
import { Navigate } from "react-router-dom";
import Tabs from "../components/common/Tabs";
import UsersTab from "./users/UsersTab";
import RolesTab from "./users/RolesTab";
import KeysTab from "./users/KeysTab";
import { hasBundle, getPermissionsFromSession } from "../components/constants/permissionsBundles";

const UsersPage = () => {
  const [activeTab, setActiveTab] = useState("users");
  const permissions = getPermissionsFromSession();
  const canAccessUsers = hasBundle("admin", permissions);

  if (!canAccessUsers) {
    return <Navigate to="/overview" replace />;
  }

  const tabs = [
    { id: "users", label: "Utilisateurs" },
    { id: "roles", label: "Rôles" },
    { id: "keys", label: "Clés" },
  ];

  return (
    <>
      <h2 className="text-2xl font-bold text-white dark:text-black mb-6 text-right">
        Gestion des accès
      </h2>

      <motion.div
        className="bg-transparent overflow-hidden rounded-xl p-6"
        style={{
          boxShadow:
            "inset 4px 4px 10px rgba(0, 0, 0, 0.3), inset -6px -6px 10px rgba(255, 255, 255, 0.3)",
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Tabs tabs={tabs} activeId={activeTab} onChange={setActiveTab} />

        <div className="mt-6">
          {activeTab === "users" && <UsersTab />}
          {activeTab === "roles" && <RolesTab />}
          {activeTab === "keys" && <KeysTab />}
        </div>
      </motion.div>
    </>
  );
};

export default UsersPage;
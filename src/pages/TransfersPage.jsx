import { useState, useEffect } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { motion } from "framer-motion";

import Tabs from "../components/common/Tabs";
import TransfersHistory from "./transfers/TransfersHistoryTab";
import TransferRequest from "./transfers/TransferRequestsTab";
import TransfertStart from "./transfers/TransferStartTab";

// ✅ PERMISSIONS
import { hasBundle, getPermissionsFromSession } 
  from "../components/constants/permissionsBundles";

const TransfersPage = () => {
  const location = useLocation();

  const permissions = getPermissionsFromSession();
  const canAccessTransfers = hasBundle("transfert", permissions);

  // 🔒 PROTECTION PAGE
  if (!canAccessTransfers) {
    return <Navigate to="/overview" replace />;
  }

  const initialTab = location.state?.activeTab || "history";
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
  if (location.state?.activeTab) {
    setActiveTab(location.state.activeTab);
  }
}, [location.state]);

  const tabs = [
    { id: "history", label: "Historique" },
    { id: "requests", label: "Demandes" },
    { id: "transfer", label: "Transfert" },
  ];

  return (
    <>
      <h2 className="text-2xl font-bold text-white dark:text-black mb-6 text-right">
        Gestion des transferts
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
          {activeTab === "history" && <TransfersHistory />}
          {activeTab === "requests" && <TransferRequest />}
          {activeTab === "transfer" && <TransfertStart />}
        </div>
      </motion.div>
    </>
  );
};

export default TransfersPage;
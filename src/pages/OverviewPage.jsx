import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Repeat, Building } from "lucide-react";
import { motion } from "framer-motion";

import StatCard from "../components/common/StatCard";
import TransferChart from "../components/overview/TransferChart";
import TransferStatusChart from "../components/overview/TransferStatusChart";
import TransferByInstitutionChart from "../components/overview/TransferByInstitutionChart";
import { getDossiers } from "../services/dossierService";
import { getTransfers } from "../services/transferService";
import { seihFetch } from "../services/seihApi";

const OverviewPage = () => {
  const [dossiersCount, setDossiersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [transfersCount, setTransfersCount] = useState(0);
  const [institutionsCount, setInstitutionsCount] = useState(0);

  const [transfersByInstitution, setTransfersByInstitution] = useState([]);

  const [transfers, setTransfers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [requestsCount, setRequestsCount] = useState(0);

  const navigate = useNavigate();
  const institutionChartRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        /* ===================== DOSSIERS ===================== */
        const res = await seihFetch("/seih/record/get/list", {
          method: "POST",
        });
        const data = await res.json();
        setDossiersCount(data.result.length);

        /* ===================== TRANSFERTS ===================== */
        const transfers = await getTransfers();
        setTransfers(transfers);
        setTransfersCount(transfers?.length || 0);
        console.log("TRANSFERTS:", transfers);

        /* ===================== DEMANDES ===================== */
        const requestsRes = await seihFetch("/dme/transfer-request/list", {
          method: "POST",
        });

        const requestsJson = await requestsRes.json();

        const requestsData = requestsJson.result || [];

        setRequests(requestsData);
        setRequestsCount(requestsData.length);

        // ===================== TRANSFERTS PAR INSTITUTION =====================
        const sentTransfers =
          transfers?.filter((t) => t.type === "envoye") || [];

        // 🔥 regrouper par institution
        const grouped = {};

        sentTransfers.forEach((t) => {
          const name = t.hospitalName || "Inconnu";

          if (!grouped[name]) {
            grouped[name] = 0;
          }

          grouped[name]++;
        });

        // 🔥 transformer en format chart
        const chartData = Object.entries(grouped).map(([name, value]) => ({
          name,
          value,
        }));

        setTransfersByInstitution(chartData);

        /* ===================== INSTITUTIONS ===================== */
        const instRes = await seihFetch("/seih/network-hospital/list", {
          method: "POST",
        });

        const instJson = await instRes.json();
        const institutions = instJson.result || instJson || [];
        console.log("INSTITUTIONS:", institutions);
        setInstitutionsCount(institutions.length);


      } catch (e) {
        console.error("❌ Erreur dashboard :", e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <>
      {/* ======================= Titre ======================= */}
      <h2 className="text-2xl font-bold text-white dark:text-black mb-6 text-right">
        Tableau de bord
      </h2>

      {/* ======================= STAT CARDS ======================= */}
      <motion.div
        className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <StatCard
          name="Dossiers"
          icon={FileText}
          value={loading ? "…" : dossiersCount}
          color="#6366F1"
          onClick={() =>
            navigate("/dossiers", {
              state: { activeTab: "dossiers" },
            })
          }
        />

        <StatCard
          name="Transferts"
          icon={Repeat}
          value={loading ? "…" : transfersCount}
          color="#8B5CF6"
          onClick={() =>
            navigate("/transfers", {
              state: { activeTab: "history" },
            })
          }
        />

        <StatCard
          name="Demandes"
          icon={Repeat}
          value={loading ? "…" : requestsCount}
          color="#10B981"
          onClick={() =>
            navigate("/transfers", {
              state: {
                activeTab: "requests",
              },
            })
          }
        />

        <StatCard
          name="Institutions"
          icon={Building}
          value={loading ? "…" : institutionsCount}
          color="#EC4899"
          onClick={() => {
            institutionChartRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        />


      </motion.div>

      {/* ======================= Charts ======================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <TransferChart transfers={transfers} />
        <TransferStatusChart requests={requests} />

        {/* Ancre de scroll invisible */}
        <div ref={institutionChartRef} />

        <TransferByInstitutionChart transfers={transfers} />
      </div>
    </>
  );
};

export default OverviewPage;

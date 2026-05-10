import { useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { motion } from "framer-motion";

const COLORS = [
  "#10B981", // approuvé
  "#3B82F6", // attente
  "#EF4444", // refusé
  "#F59E0B", // infos sup
];

const TransferStatusChart = ({ requests = [] }) => {
  const [type, setType] = useState("envoye");

  const getStatusData = (selectedType) => {
    const filtered = requests.filter((r) =>
      selectedType === "envoye"
        ? r.type === "envoye"
        : r.type === "recu"
    );

    const grouped = {
      Approuvées: 0,
      "En attente": 0,
      Refusées: 0,
      "Infos supplémentaires": 0,
    };

    filtered.forEach((r) => {
      const status = r.status || r.statut;

      switch (status) {
        // ✅ APPROUVÉ
        case "Approved":
        case "APPROVED":
        case "Approuvé":
        case "Approuvée":
          grouped["Approuvées"]++;
          break;

        // ✅ EN ATTENTE
        case "Pending":
        case "PENDING":
        case "En attente":
          grouped["En attente"]++;
          break;

        // ✅ REFUSÉ
        case "Rejected":
        case "REJECTED":
        case "Refusé":
        case "Refusée":
        case "Rejeté":
          grouped["Refusées"]++;
          break;

        // ✅ INFOS SUP
        case "NeedMoreInfo":
        case "NEED_MORE_INFO":
        case "Infos supplémentaires":
        case "Information supplémentaire":
        case "Infos demandées":
          grouped["Infos supplémentaires"]++;
          break;

        default:
          break;
      }
    });

    return Object.entries(grouped)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({
        name,
        value,
      }));
  };

  const currentData = getStatusData(type);

  return (
    <motion.div
      className="bg-transparent overflow-hidden rounded-xl p-6"
      style={{
        boxShadow:
          "inset 4px 4px 10px rgba(0,0,0,0.3), inset -6px -6px 10px rgba(255,255,255,0.3)",
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium dark:text-gray-800 text-gray-100">
          Statut des demandes
        </h2>

        <div className="flex gap-4 text-sm dark:text-gray-600 text-gray-300">
          <label className="flex items-center gap-1">
            <input
              type="radio"
              checked={type === "envoye"}
              onChange={() => setType("envoye")}
              className="accent-blue-500"
            />
            Envoyées
          </label>

          <label className="flex items-center gap-1">
            <input
              type="radio"
              checked={type === "recu"}
              onChange={() => setType("recu")}
              className="accent-blue-500"
            />
            Reçues
          </label>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={currentData}
              cx="50%"
              cy="50%"
              outerRadius={110}
              dataKey="value"
              label={({ name, percent }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
              labelLine={false}
            >
              {currentData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(31,41,55,0.95)",
                border: "none",
                borderRadius: "10px",
              }}
              itemStyle={{
                color: "#fff",
              }}
            />

            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default TransferStatusChart;
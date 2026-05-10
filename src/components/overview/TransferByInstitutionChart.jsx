import { useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const COLORS = [
  "#6366F1",
  "#8B5CF6",
  "#EC4899",
  "#10B981",
  "#F59E0B",
];

const TransferByInstitutionChart = ({ transfers = [] }) => {
  const [mode, setMode] = useState("envoyes");

  const chartData = transfers
    .filter((t) =>
      mode === "envoyes"
        ? t.type === "envoye"
        : t.type === "recu",
    )
    .reduce((acc, t) => {
      const name =
        t.hospitalName ||
        t.institution ||
        "Inconnu";

      const existing = acc.find((i) => i.name === name);

      if (existing) {
        existing.value++;
      } else {
        acc.push({
          name,
          value: 1,
        });
      }

      return acc;
    }, [])
    .sort((a, b) => b.value - a.value);

  return (
    <motion.div
      className="relative overflow-hidden rounded-3xl p-6 lg:col-span-2"
      style={{
        background:
          "linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))",
        backdropFilter: "blur(14px)",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow:
          "0 8px 30px rgba(0,0,0,0.18)",
      }}
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Glow décoratif */}
      <div className="absolute top-0 right-0 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-pink-500/10 rounded-full blur-3xl" />

      {/* HEADER */}
      <div className="relative z-10 flex justify-between items-center mb-6 flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold dark:text-gray-800 text-white">
            Transferts par institution
          </h2>

          <p className="text-sm dark:text-gray-500 text-gray-300 mt-1">
            Vue globale des transferts{" "}
            {mode === "envoyes"
              ? "envoyés"
              : "reçus"}
          </p>
        </div>

        {/* Toggle */}
        <div className="flex items-center gap-3 bg-white/10 dark:bg-black/10 px-4 py-2 rounded-2xl backdrop-blur-md">
          <label className="flex items-center gap-2 cursor-pointer dark:text-gray-700 text-gray-200">
            <input
              type="radio"
              name="mode"
              checked={mode === "envoyes"}
              onChange={() => setMode("envoyes")}
              className="accent-violet-500"
            />
            Envoyés
          </label>

          <label className="flex items-center gap-2 cursor-pointer dark:text-gray-700 text-gray-200">
            <input
              type="radio"
              name="mode"
              checked={mode === "recus"}
              onChange={() => setMode("recus")}
              className="accent-violet-500"
            />
            Reçus
          </label>
        </div>
      </div>

      {/* CHART */}
      <div className="relative z-10 h-96">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            barCategoryGap={35}
          >
            {/* GRID subtile */}
            <CartesianGrid
              strokeDasharray="4 4"
              stroke="rgba(255,255,255,0.08)"
              vertical={false}
            />

            {/* AXES */}
            <XAxis
              dataKey="name"
              tick={{
                fill: "#9CA3AF",
                fontSize: 13,
              }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{
                fill: "#9CA3AF",
                fontSize: 13,
              }}
              axisLine={false}
              tickLine={false}
            />

            {/* TOOLTIP */}
            <Tooltip
              cursor={{
                fill: "rgba(255,255,255,0.03)",
              }}
              contentStyle={{
                background:
                  "rgba(15,23,42,0.92)",
                border:
                  "1px solid rgba(255,255,255,0.08)",
                borderRadius: "18px",
                backdropFilter: "blur(10px)",
                color: "white",
                boxShadow:
                  "0 10px 25px rgba(0,0,0,0.25)",
              }}
              labelStyle={{
                color: "#fff",
                fontWeight: 700,
              }}
            />

            {/* BARRES */}
            <Bar
              dataKey="value"
              radius={[14, 14, 0, 0]}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    COLORS[index % COLORS.length]
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default TransferByInstitutionChart;
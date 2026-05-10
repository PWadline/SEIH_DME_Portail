import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";



const TransferChart = ({ transfers = [] }) => {

  const [type, setType] = useState("sent");
  const getMonthlyData = (type) => {
  const months = [
    "Jan", "Fév", "Mar", "Avr", "Mai", "Jun",
    "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"
  ];

  const filtered = transfers.filter((t) =>
    type === "sent"
      ? t.type === "envoye"
      : t.type === "recu"
  );

  const grouped = {};

  filtered.forEach((t) => {
    const date = new Date(t.created);
    const monthIndex = date.getMonth();

    if (!grouped[monthIndex]) {
      grouped[monthIndex] = 0;
    }

    grouped[monthIndex]++;
  });

  return months.map((month, index) => ({
    month,
    count: grouped[index] || 0,
  }));
};

  return (
    <motion.div
      className="bg-transparent overflow-hidden rounded-xl p-6"
      style={{
        boxShadow:
          'inset 4px 4px 10px rgba(0, 0, 0, 0.3), inset -6px -6px 10px rgba(255, 255, 255, 0.3)',
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium dark:text-gray-800 text-gray-100">
          Transferts {type === "received" ? "Reçus" : "Envoyés"}
        </h2>
        <div className="flex gap-4 text-sm dark:text-gray-600 text-gray-300">
          <label>
            <input
              type="radio"
              name="transfer-type"
              value="sent"
              checked={type === "sent"}
              onChange={(e) => setType(e.target.value)}
              className="mr-1"
            />
            Envoyés
          </label>
          <label>
            <input
              type="radio"
              name="transfer-type"
              value="received"
              checked={type === "received"}
              onChange={(e) => setType(e.target.value)}
              className="mr-1"
            />
            Reçus
          </label>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={getMonthlyData(type)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#4B5563" />
            <XAxis dataKey="month" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(31, 41, 55, 0.8)",
                borderColor: "#4B5563",
              }}
              itemStyle={{ color: "#E5E7EB" }}
            />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#10B981"
              strokeWidth={3}
              dot={{ fill: "#10B981", strokeWidth: 2, r: 6 }}
              activeDot={{ r: 8, strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};

export default TransferChart;


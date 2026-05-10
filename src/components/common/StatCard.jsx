import { motion } from "framer-motion";

const StatCard = ({ name, icon: Icon, value, color, onClick }) => {
  return (
    <motion.div
      onClick={onClick}
      className={`bg-transparent overflow-hidden rounded-xl shadow-inner ${
        onClick ? "cursor-pointer" : ""
      }`}
      style={{
        boxShadow:
          "inset 4px 4px 10px rgba(0, 0, 0, 0.3), inset -6px -6px 10px rgba(255, 255, 255, 0.3)",
      }}
      whileHover={{
        y: -1,
        boxShadow: "0 25px 50px -12px #91A3D5",
      }}
      whileTap={onClick ? { scale: 0.98 } : undefined}
    >
      <div className="px-4 py-5 sm:p-6">
        <span className="flex items-center text-sm font-bold text-white dark:text-black">
          <Icon size={20} className="mr-2" style={{ color }} />
          {name}
        </span>

        <p className="mt-1 text-5xl font-semibold text-white dark:text-black">
          {value}
        </p>
      </div>
    </motion.div>
  );
};

export default StatCard;

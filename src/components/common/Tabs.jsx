// src/components/common/Tabs.jsx
import React from "react";

const Tabs = ({ tabs = [], activeId, onChange, className = "" }) => {
  return (
    <div
      className={`flex w-full rounded-md overflow-hidden shadow-md ${
        className || ""
      }`}
    >
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeId;
        const isLast = index === tabs.length - 1;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange?.(tab.id)}
            className={`
              flex-1 px-4 py-2 sm:px-8 sm:py-3
              text-sm sm:text-base font-semibold
              border-r border-gray-400
              ${isLast ? "border-r-0" : ""}
              ${
                isActive
                  ? "bg-[#184791] text-white"
                  : "bg-[#D0D0D0] text-black hover:bg-[#E0E0E0]"
              }
            `}
          >
            <span className="whitespace-normal leading-snug">
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;

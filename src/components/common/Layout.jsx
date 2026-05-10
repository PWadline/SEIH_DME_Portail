// src/components/common/Layout.jsx
import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

const Layout = ({ title = "", institution = "" }) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className={`flex ${isMobile ? "flex-col" : "flex-row"} min-h-screen relative bg-[#1D2635] dark:bg-[#7F9AE5]/20`}>
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className={`flex flex-col flex-1 transition-all duration-300 ${isMobile ? "pb-16" : "ml-20"}`}>
        {/* Header uniquement en mobile */}
        {isMobile && (
          <div className="fixed top-0 left-0 right-0 z-30 shadow-[0_2px_4px_rgba(0,0,0,0.08)]">
            <Header institution={institution} title={title} />
          </div>
        )}

        {/* IMPORTANT : remplacer {children} par <Outlet /> */}
        <main className="pt-20 pb-6 px-4 lg:px-8 overflow-y-auto h-full">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;

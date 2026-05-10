import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plus, Home, Folder, Bell, Moon, UserCircle, Sun, Users, ArrowLeftRight, Eye, EyeOff } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import CustomButton from "./CustomButton";
import { hasBundle, getPermissionsFromSession, } from "../constants/permissionsBundles";
import Popover from "../users/Popover";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const permissions = getPermissionsFromSession();
  const canAccess = (bundleId) => hasBundle(bundleId, permissions);
  const canAccueil = true;
  const canCreate = canAccess("creation");
  const canDossiers = canAccess("visualisation");
  const canUsers = canAccess("admin");
  const canTransfers = canAccess("transfert");

  const NAV_ITEMS = [
    canCreate && { name: "Créer", icon: Plus, href: "/creer" },
    canAccueil && { name: "Accueil", icon: Home, href: "/" },
    canDossiers && { name: "Dossiers", icon: Folder, href: "/dossiers" },
    canUsers && { name: "Utilisateurs", icon: Users, href: "/users" },
    canTransfers && {
      name: "Transferts",
      icon: ArrowLeftRight,
      href: "/transfers",
    },
  ].filter(Boolean);

  useEffect(() => {
    darkMode
      ? document.documentElement.classList.remove("dark")
      : document.documentElement.classList.add("dark");
  }, [darkMode]);

  const [profileVisible, setProfileVisible] = useState(false);
  const profileRef = useRef(null);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setProfileVisible(false);
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleWithRect = (ref, setVisible, setAnchor) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setAnchor(rect);
    setVisible((v) => !v);
  };

  const [changingPassword, setChangingPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const fullName = `${user.firstName || ""} ${user.lastName || ""}`;
  const role = user.roles?.[0] || "";
  const handlePasswordChange = async () => {
    if (!oldPassword.trim())
      return alert("Veuillez entrer votre ancien mot de passe.");

    if (!newPassword.trim())
      return alert("Veuillez entrer un nouveau mot de passe.");

    if (newPassword.length < 8) return alert("Min 8 caractères");

    if (newPassword !== confirmPassword)
      return alert("Les mots de passe ne correspondent pas.");

    try {
      const accessToken =
        sessionStorage.getItem("token") ||
        document.cookie
          .split("; ")
          .find((row) => row.startsWith("SessionId="))
          ?.split("=")[1];

      if (!accessToken) {
        return alert("Token manquant ❌");
      }

      const res = await fetch(
        "http://localhost:5259/seih/hospital/user/update/password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            oldPassword,
            newPassword,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok || data?.isError) {
        return alert("Ancien mot de passe incorrect ❌");
      }

      alert("Mot de passe modifié ✅");

      setChangingPassword(false);
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error(err);
      alert("Erreur serveur ❌");
    }
  };

  const handleLogout = () => {
  sessionStorage.clear();

  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");

  setProfileVisible(false);

  window.location.href = "/login";
};

  return (
    <>
      <aside className="hidden md:fixed md:top-0 md:left-0 md:h-screen md:flex flex-col justify-between bg-[#1D2635] dark:bg-[#E4EAF9] text-white dark:text-black z-30 w-20">
        {/* Top Navigation */}
        <div className="flex flex-col items-center py-4 gap-4">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={`flex flex-col items-center gap-1 p-2 rounded hover:bg-gray-700 dark:hover:bg-gray-300 ${location.pathname === item.href
                ? "bg-gray-700 dark:bg-gray-300"
                : ""
                }`}
            >
              <item.icon size={24} />
              <span className="text-xs text-center">{item.name}</span>
            </Link>
          ))}
        </div>

        {/* Bottom Icons */}
        <div className="flex flex-col items-center gap-4 pb-4">
          {/* Dark Mode */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:scale-110 hover:bg-white/20 transition"
          >
            {darkMode ? <Sun size={22} /> : <Moon size={22} />}
          </button>

          <div className="relative">
            <div
              ref={profileRef}
              onClick={() =>
                toggleWithRect(profileRef, setProfileVisible, setProfileAnchor)
              }
              className="p-1.5 rounded-full hover:ring-2 hover:ring-white transition cursor-pointer"
            >
              <UserCircle className="w-6 h-6 text-white dark:text-black" />
            </div>

            <Popover
              isVisible={profileVisible}
              anchorRect={profileAnchor}
              triggerRef={profileRef}
              onClose={() => setProfileVisible(false)}
              side="right"
              width={300}
            >
              <div className="p-4 w-[280px]">
                {changingPassword ? (
                  <div className="space-y-2">
                    <div className="relative">
                      <input
                        type={showOldPassword ? "text" : "password"}
                        placeholder="Ancien mot de passe"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                        className="w-full px-3 py-2 pr-10 rounded shadow-md bg-gray-500/20 dark:text-black text-white text-sm focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => setShowOldPassword(!showOldPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                      >
                        {showOldPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        placeholder="Nouveau mot de passe"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3 py-2 pr-10 rounded shadow-md bg-gray-500/20 dark:text-black text-white text-sm focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                      >
                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirmer le nouveau mot de passe"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3 py-2 pr-10 rounded shadow-md bg-gray-500/20 dark:text-black text-white text-sm focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                    <div className="flex justify-between gap-2">
                      <CustomButton
                        label="Annuler"
                        onClick={() => setChangingPassword(false)}
                        color="#6B7280"
                        className="w-full"
                      />
                      <CustomButton
                        label="Valider"
                        onClick={handlePasswordChange}
                        color="#16A34A"
                        className="w-full"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col items-center justify-center mb-4">
                      <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-300 dark:bg-gray-200 flex items-center justify-center border-4 border-white shadow dark:border-[#425CA3]">
                        <UserCircle className="w-20 h-20 text-white dark:text-gray-700" />
                      </div>
                      <p className="mt-2 font-semibold text-center">
                        {fullName}
                      </p>

                      <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                        {role}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2">

                      <button
                        onClick={() => {
                          setChangingPassword(true);
                        }}
                        className="w-full text-left text-sm hover:bg-gray-700 dark:hover:bg-[#b2bfe9] p-2 rounded"
                      >
                        Changer mot de passe
                      </button>
                      <CustomButton
                        label="Se déconnecter"
                        className="w-full"
                        onClick={handleLogout}
                      />
                    </div>
                  </>
                )}
              </div>
            </Popover>
          </div>
        </div>
      </aside>

      <div className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden justify-around items-center bg-[#1D2635] text-white py-2 shadow-lg">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.href;

          return (
            <button
              key={item.name}
              onClick={() => navigate(item.href)}
              className={`flex flex-col items-center justify-center px-3 py-2 rounded-xl transition ${isActive ? "bg-gray-400/30" : "hover:bg-white/10"
                }`}
            >
              <item.icon size={22} />
              <span className="text-xs mt-1">{item.name}</span>
            </button>
          );
        })}
      </div>
    </>
  );
};

export default Sidebar;

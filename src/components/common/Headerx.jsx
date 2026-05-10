import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.png';
import profileImageDefault from '../../assets/profile.jpg';
import ProfilePopover from './ProfilePopover';
import Popover from './Popovers';
import { User } from "lucide-react";


const Header = ({ title, onSearch }) => {
  const [darkMode, setDarkMode] = useState(false);
  const [profileImage, setProfileImage] = useState(profileImageDefault);
  // const [profileImage, setProfileImage] = useState(null);

  const [profileVisible, setProfileVisible] = useState(false);
  const [profilePos, setProfilePos] = useState({ top: 0, left: 0 });
  const profileRef = useRef();
  const profilePopoverRef = useRef();

  const [popoverKey, setPopoverKey] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    darkMode
      ? document.documentElement.classList.remove("dark")
      : document.documentElement.classList.add("dark");
  }, [darkMode]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileVisible &&
        profileRef.current &&
        profilePopoverRef.current &&
        !profileRef.current.contains(event.target) &&
        !profilePopoverRef.current.contains(event.target)
      ) {
        setProfileVisible(false);
        setPopoverKey((prev) => prev + 1); // 👈 remet ProfilePopover à zéro
      }
    };

    const handleResize = () => {
      if (profileVisible) {
        setProfileVisible(false);
        setPopoverKey((prev) => prev + 1); // 👈 remet ProfilePopover à zéro
      }
    };


    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", handleResize); // 👈 ajouter cette ligne

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", handleResize); // 👈 ajouter cette ligne
    };
  }, [profileVisible]);


  const handlePopover = (ref, setVisible, setPos) => {
    const rect = ref.current.getBoundingClientRect();
    // Utilise right - width au lieu de right - 288
    setPos({ top: rect.bottom + 10, left: rect.right - 280 });
    setVisible((v) => !v);
  };


  return (
    <header className="w-full bg-white shadow-md px-4 sm:px-6 lg:px-8 py-2">
      <div className="flex flex-row items-center justify-between gap-4">
        {/* ✅ Left: Logo + Title */}
        <div className="flex items-center gap-4">
          <img src={logo} alt="Logo" className="h-14 w-auto" />
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 whitespace-nowrap">{title}</h1>
        </div>

        {/* ✅ Center: Barre de recherche */}
        <div className="w-full md:w-1/2 lg:w-1/3">
          <input
            type="text"
            placeholder="🔍 Rechercher un service..."
            onChange={(e) => onSearch?.(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-full shadow-lg 
                       focus:outline-none focus:ring-2 focus:ring-[#425CA3] transition"
          />
        </div>

        <div className="flex items-center gap-4">
          <div
            ref={profileRef}
            onClick={() => handlePopover(profileRef, setProfileVisible, setProfilePos)}
            className="p-1.5 rounded-full hover:ring-2 hover:ring-[#425CA3] transition cursor-pointer"
            title="Profil"
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-md"
              />
            ) : (
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 border-2 border-white shadow-md">
                <User className="w-6 h-6 text-gray-600" />
              </div>
            )}
          </div>
        </div>

      </div>

      {/* ✅ Popover Profil */}
      <Popover isVisible={profileVisible} position={profilePos}>
        <div ref={profilePopoverRef}>
          <ProfilePopover
            key={popoverKey} // 👈 force React à recréer le composant
            onLogout={() => navigate('/')}
            profileImage={profileImage}
            setProfileImage={setProfileImage}
            servicesUrl="http://localhost:5179/"
          />
        </div>
      </Popover>

    </header>
  );
};

export default Header;
import { useState } from 'react';
import Cropper from 'react-easy-crop';
import { Slider } from '@mui/material';
// import profileImageDefault from '../../assets/profile.jpg';
import CustomButton from './CustomButton';
import { UserCircle } from 'lucide-react';
import getCroppedImg from './cropImage'; // Doit exister

const ProfilePopover = ({onLogout,profileImage,setProfileImage = "/services"}) => {
  const [changingPhoto, setChangingPhoto] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [selectedImage, setSelectedImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
      setChangingPhoto(true);
    }
  };

  const handleCropComplete = (_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const saveCroppedImage = async () => {
    try {
      const blob = await getCroppedImg(selectedImage, croppedAreaPixels);
      const url = URL.createObjectURL(blob);
      setProfileImage(url);
      setChangingPhoto(false);
      setSelectedImage(null);
    } catch (e) {
      console.error(e);
    }
  };

  const handlePasswordChange = () => {
    if (!oldPassword.trim()) return alert("Ancien mot de passe requis.");
    if (newPassword.length < 8) return alert("Mot de passe trop court.");
    if (newPassword !== confirmPassword) return alert("Les mots de passe ne correspondent pas.");
    if (oldPassword === newPassword) return alert("Le nouveau doit être différent de l'ancien.");
    
    alert("Mot de passe modifié avec succès !");
    setChangingPassword(false);
    setOldPassword(""); setNewPassword(""); setConfirmPassword("");
  };

  return (
    <div className="p-4 w-[280px]">
      {changingPhoto ? (
        <div className="w-full h-[300px] relative">
          <Cropper
            image={selectedImage}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={handleCropComplete}
          />
          <div className="absolute bottom-2 left-0 right-0 flex flex-col items-center px-2">
            <Slider
              value={zoom}
              min={1}
              max={3}
              step={0.1}
              onChange={(_, value) => setZoom(value)}
            />
            <div className="flex gap-2 mt-2">
              <CustomButton label="Valider" onClick={saveCroppedImage} className="px-3 py-1 bg-green-600 text-white" />
              <CustomButton label="Annuler" onClick={() => setChangingPhoto(false)} className="px-3 py-1 bg-gray-400 text-white" />
            </div>
          </div>
        </div>
      ) : changingPassword ? (
        <div className="space-y-2">
          <input
            type="password"
            placeholder="Ancien mot de passe"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="w-full px-3 py-2 rounded border shadow"
          />
          <input
            type="password"
            placeholder="Nouveau mot de passe"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-3 py-2 rounded border shadow"
          />
          <input
            type="password"
            placeholder="Confirmer le nouveau mot de passe"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3 py-2 rounded border shadow"
          />
          <div className="flex justify-between gap-2">
            <CustomButton label="Annuler" onClick={() => setChangingPassword(false)} className="w-full bg-gray-400 text-white" />
            <CustomButton label="Valider" onClick={handlePasswordChange} className="w-full bg-green-600 text-white" />
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center mb-4">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-300 flex items-center justify-center border-4 border-white shadow">
              {profileImage ? (
                <img src={profileImage} alt="User" className="w-full h-full object-cover" />
              ) : (
                <UserCircle className="w-20 h-20 text-white" />
              )}
            </div>
            <p className="mt-2 font-semibold text-center">Jean Pierre</p>
            <p className="text-xs text-gray-500 text-center">Administrateur</p>
          </div>

          <div className="mt-4 space-y-2">
            <button
              onClick={() => document.getElementById("upload-photo").click()}
              className="w-full text-left text-sm hover:bg-gray-100 p-2 rounded"
            >
              Changer photo2
            </button>
            <input
              type="file"
              id="upload-photo"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              onClick={() => setChangingPassword(true)}
              className="w-full text-left text-sm hover:bg-gray-100 p-2 rounded"
            >
              Changer mot de passe
            </button>

            <CustomButton label="Se déconnecter profil" className="w-full bg-gray-800 text-white hover:bg-gray-700" onClick={onLogout} />
          </div>
        </>
      )}
    </div>
  );
};

export default ProfilePopover;


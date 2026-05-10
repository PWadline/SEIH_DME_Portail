import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import CustomButton from "../../components/common/CustomButton";
import { seihFetch } from "../../services/seihApi";

const KeysTab = () => {
  const [hasKey, setHasKey] = useState(false);
  const [fingerprint, setFingerprint] = useState(null);
  const [createdAt, setCreatedAt] = useState(null);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [tempPrivateKey, setTempPrivateKey] = useState(null);
  const [tempPublicKey, setTempPublicKey] = useState(null);

  const handleNewKey = async () => {
    try {
      setLoading(true);

      const response = await seihFetch("/api/hospital/generate", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Erreur génération clé");
      }

      const responseData = await response.json();
      const data = responseData.result;

      setTempPrivateKey(data.privateKey);
      setTempPublicKey(data.publicKey);
      setFingerprint(data.fingerprint);
      setCreatedAt(data.createdAt);

      setShowModal(true);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadPrivateKey = () => {
    const blob = new Blob([tempPrivateKey], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "private_key.pem";
    link.click();
  };

  const copyPrivateKey = async () => {
    await navigator.clipboard.writeText(tempPrivateKey);
    alert("Clé copiée dans le presse-papiers");
  };

  const confirmKeySaved = async () => {
    try {
      setLoading(true);

      const response = await seihFetch("/api/hospital/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          publicKey: tempPublicKey,
        }),
      });

      if (!response.ok) {
        throw new Error("Erreur confirmation clé");
      }

      setHasKey(true);
      setTempPrivateKey(null);
      setTempPublicKey(null);
      setShowModal(false);
      setFingerprint(fingerprint);
      setCreatedAt(createdAt);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const fetchStatus = async () => {
    try {
      const response = await seihFetch(
        "/api/hospital/key/status",
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) return;

      const responseData = await response.json();

      // 🔥 ICI est la correction
      const data = responseData.result;

      if (!data) return;

      setHasKey(data.hasKey);
      setFingerprint(data.fingerprint);
      setCreatedAt(data.createdAt);

    } catch (err) {
      console.error("Erreur récupération status", err);
    }
  };

  fetchStatus();
}, []);


  return (
    <motion.div
      className="max-w-3xl mx-auto bg-[#1e293b] dark:bg-[#E4EAF9] p-8 rounded-2xl shadow-lg"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h3 className="text-2xl font-bold mb-6 text-white dark:text-black">
        🔐 Sécurité cryptographique
      </h3>

      <div className="space-y-4">
        {/* Statut */}
        <div className="flex justify-between items-center">
          <span className="text-white dark:text-black font-medium">Statut</span>
          <span
            className={`px-3 py-1 rounded-full text-sm font-semibold ${
              hasKey
                ? "bg-green-500/20 text-green-400"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {hasKey ? "Clé configurée" : "Aucune clé"}
          </span>
        </div>

        {/* Fingerprint */}
        {hasKey && (
          <>
            <div className="flex justify-between">
              <span className="text-white dark:text-black">Fingerprint</span>
              <span className="text-[#b1bfe2] font-mono text-sm">
                {fingerprint}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-white dark:text-black">Créée le</span>
              <span className="text-white dark:text-black opacity-80">
                {createdAt ? new Date(createdAt).toLocaleDateString() : "-"}
              </span>
            </div>
          </>
        )}

        {/* Warning */}
        <div className="mt-6 text-sm text-black-400 opacity-80">
          ⚠️ La clé privée sera téléchargée automatiquement. Conservez-la en
          lieu sûr. Elle ne pourra jamais être récupérée.
        </div>

        {/* Button */}
        <div className="mt-6">
          <CustomButton
            label={hasKey ? "Régénérer la clé" : "Générer une clé"}
            onClick={handleNewKey}
            color="#b1bfe2"
            disabled={loading}
          />
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-[#1e293b] p-6 rounded-xl w-[600px] max-h-[80vh] overflow-auto">
            <h3 className="text-xl font-bold mb-4 text-red-600">
              🔐 Sauvegardez votre clé privée
            </h3>

            <p className="text-sm mb-4 text-white">
              Cette clé ne sera affichée qu'une seule fois. Si vous la perdez,
              elle ne pourra jamais être récupérée.
            </p>

            <textarea
              value={tempPrivateKey}
              readOnly
              className="w-full h-40 p-2 text-xs font-mono bg-gray-100 text-black rounded"
            />

            <div className="flex gap-3 mt-4">
              <button
                onClick={downloadPrivateKey}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Télécharger
              </button>

              <button
                onClick={copyPrivateKey}
                className="bg-gray-600 text-white px-4 py-2 rounded"
              >
                Copier
              </button>

              <button
                onClick={confirmKeySaved}
                className="bg-green-600 text-white px-4 py-2 rounded ml-auto"
              >
                J’ai sauvegardé ma clé
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default KeysTab;

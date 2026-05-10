export const getFileUrl = (fileId) => {
  if (!fileId) return "";

  const BASE = import.meta.env.VITE_BASE_API_URL || "https://localhost:5259";

  return `${BASE}/seih/file/download/${fileId}`;
};

export const getLogoUrl = (path) => {
  if (!path) return "";

  const BASE = import.meta.env.VITE_BASE_API_URL || "https://localhost:5259";

  if (path.startsWith("http")) return path;

  return `${BASE}${path.startsWith("/") ? path : "/" + path}`;
};

const guessMimeFromName = (name = "") => {
  const n = name.toLowerCase();

  if (n.includes(".pdf")) return "application/pdf";
  if (n.match(/\.(png|jpe?g|gif|webp)/)) return "image/*";
  if (n.match(/\.(mp4|mov|avi|webm)/)) return "video/*";
  if (n.match(/\.(mp3|wav|ogg)/)) return "audio/*";
  if (n.match(/\.(doc|docx)/)) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  // 🔥 fallback intelligent
  return "application/octet-stream";
};
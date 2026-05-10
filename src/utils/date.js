export const parseServerDate = (dateString) => {
  if (!dateString) return null;

  const normalized = dateString.endsWith("Z")
    ? dateString
    : `${dateString}Z`;

  return new Date(normalized);
};

export const formatDate = (
  dateString,
  options = {}
) => {
  const date = parseServerDate(dateString);

  if (!date) return "-";

  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    ...options,
  });
};

export const formatDateTime = (dateString) => {
  return formatDate(dateString, {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatShortDate = (dateString) => {
  const date = parseServerDate(dateString);

  if (!date) return "-";

  return date.toLocaleDateString("fr-FR");
};

export const formatTime = (dateString) => {
  const date = parseServerDate(dateString);

  if (!date) return "-";

  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};
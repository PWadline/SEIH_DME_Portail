const TemplateTransferPdf = ({
  personalFields = [],
  medicalFields = [],
  hospitalName,
  hospitalInfo,
}) => {
  return (
    <div
      style={{
        width: "794px",
        minHeight: "1123px",
        backgroundColor: "white",
        padding: "40px",
        fontFamily: "Times New Roman, serif",
        fontSize: "12px",
        lineHeight: "1.6",
        color: "black",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          backgroundColor: "#1A73E8",
          color: "white",
          padding: "15px",
          textAlign: "center",
          marginBottom: "30px",
        }}
      >
        <h1 style={{ fontSize: "18px", margin: 0 }}>
          Résumé du dossier médical
        </h1>
      </div>
      <div style={{ marginBottom: "20px" }}>
        <p>
          <strong>Établissement :</strong> {hospitalName || "—"}
        </p>
        <p>
          <strong>Informations :</strong> {hospitalInfo || "—"}
        </p>
        <p>
          <strong>Date de génération :</strong>{" "}
          {new Date().toLocaleDateString("fr-FR")}
        </p>
      </div>

      {/* INFOS PERSONNELLES */}
      <h2 style={{ color: "#1A73E8", marginBottom: "10px" }}>
        INFORMATIONS PERSONNELLES
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "20px",
          marginBottom: "30px",
        }}
      >
        {personalFields.map((f, i) => (
          <div key={i}>
            <strong>{f.name} :</strong>
            <div style={{ borderBottom: "1px solid #ccc", padding: "4px 0" }}>
              {f.value || "—"}
            </div>
          </div>
        ))}
      </div>
      <h2 style={{ color: "#1A73E8", marginBottom: "10px" }}>
        HISTOIRE MÉDICALE
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "10px",
        }}
      >
        {medicalFields.map((f, i) => (
          <div key={i} style={{ display: "contents" }}>
            <div
              style={{
                background: "#e3efff",
                padding: "8px",
                fontWeight: "bold",
              }}
            >
              {f.name}
            </div>
            <div
              style={{
                background: "#f5f8ff",
                padding: "8px",
              }}
            >
              {f.value || "—"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TemplateTransferPdf;

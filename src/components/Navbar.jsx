import React from "react";

export default function Navbar() {
  const today = new Date().toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return (
    <header
      style={{
        height: 72,
        background: "#032b57",
        display: "flex",
        alignItems: "center",
        padding: "0 20px",
        color: "#fff",
      }}
    >
      <h2 style={{ margin: 0 }}>Control de Vacaciones México</h2>
      <div style={{ marginLeft: "auto", fontSize: 14 }}>{today}</div>
    </header>
  );
}

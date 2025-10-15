import React from "react";
import EmployeeForm from "../../src/components/forms/EmployeeForm";

export default function EmpleadosPage() {
  return (
    <div className="container">
      <h1>Empleados</h1>
      <div className="card">
        <EmployeeForm />
        <p style={{ marginTop: 12 }}>
          También se puede cargar masivamente mediante CSV (implementación
          pendiente).
        </p>
      </div>
    </div>
  );
}

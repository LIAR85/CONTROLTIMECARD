import React, { useState, useEffect } from "react";
import Papa from "papaparse";
import { useToast } from "../ToastProvider";

const STORAGE_KEY = "cv_employees";

function loadEmployees() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

export default function EmployeeForm() {
  // start empty on server; load from localStorage on client to avoid hydration mismatch
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ number: "", name: "", birth: "" });
  const [dateInput, setDateInput] = useState("");
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [confirmStep, setConfirmStep] = useState(0);
  const [finalConfirmText, setFinalConfirmText] = useState("");
  const [showFormModal, setShowFormModal] = useState(false);

  // load employees from localStorage on client mount
  useEffect(() => {
    try {
      const saved = loadEmployees();
      setEmployees(saved || []);
    } catch (e) {
      setEmployees([]);
    }
    setHydrated(true);
  }, []);

  // persist employees after hydration to avoid overwriting saved data on first render
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    } catch (e) {}
  }, [employees, hydrated]);

  function addOne(e) {
    e.preventDefault();
    if (!form.number || !form.name || !form.birth)
      return toast.push("Completa todos los campos");
    setEmployees((prev) => [
      ...prev,
      { number: form.number, name: form.name, birth: form.birth },
    ]);
    setForm({ number: "", name: "", birth: "" });
    setDateInput("");
    toast.push("Empleado agregado");
  }

  function downloadTemplate() {
    const header = "numero_empleado,nombre_completo,fecha_nac\n";
    const sample = "1234,Juan Perez,01-03-1990\n";
    const blob = new Blob([header + sample], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "plantilla_empleados.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleFile(ev) {
    const file = ev.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const rows = res.data.map((r) => ({
          number: r.numero_empleado?.trim(),
          name: r.nombre_completo?.trim(),
          birth: r.fecha_nac?.trim(),
        }));
        const valid = rows.filter((r) => r.number && r.name && r.birth);
        if (valid.length === 0)
          return toast.push("No se encontraron filas válidas en el CSV");
        setEmployees((prev) => [...prev, ...valid]);
        ev.target.value = "";
        toast.push(`${valid.length} empleados cargados`);
      },
    });
  }

  function clearAll() {
    // start the 3-step confirmation flow
    setConfirmStep(1);
  }

  function confirmCancel() {
    setConfirmStep(0);
    setFinalConfirmText("");
  }

  function confirmProceed() {
    // advance to next confirmation
    setConfirmStep((s) => Math.min(3, s + 1));
  }

  function confirmFinalDelete() {
    // final verification: require typing ELIMINAR
    if (finalConfirmText.trim().toUpperCase() !== "ELIMINAR") {
      return toast.push("Escribe 'ELIMINAR' para confirmar");
    }
    setEmployees([]);
    // also clear balances if present
    try {
      localStorage.removeItem("cv_balances");
    } catch (e) {}
    setConfirmStep(0);
    setFinalConfirmText("");
    toast.push("Todos los empleados y saldos han sido eliminados");
  }

  function removeOne(number) {
    if (!confirm("Eliminar este empleado?")) return;
    setEmployees((prev) => prev.filter((p) => p.number !== number));
    toast.push("Empleado eliminado");
  }

  function openEdit(emp) {
    setEditing({ ...emp });
  }
  function saveEdit() {
    setEmployees((prev) =>
      prev.map((p) => (p.number === editing.number ? editing : p))
    );
    setEditing(null);
    toast.push("Empleado actualizado");
  }

  return (
    <div className="two-col">
      <div className="col">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <h3 style={{ margin: 0 }}>Empleados</h3>
          <button
            onClick={() => setShowFormModal(true)}
            className="btn-primary"
          >
            Agregar / Carga masiva
          </button>
        </div>
      </div>

      <div className="col-right card">
        <h4>Empleados ({employees.length})</h4>
        <button onClick={clearAll} className="btn-danger">
          Eliminar todo
        </button>
        <table className="table" style={{ marginTop: 8, tableLayout: "fixed" }}>
          <thead>
            <tr>
              <th>#</th>
              <th>Numero</th>
              <th>Nombre</th>
              <th>F.Nac</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp, idx) => (
              <tr key={idx}>
                <td>{idx + 1}</td>
                <td>{emp.number}</td>
                <td>{emp.name}</td>
                <td>{emp.birth}</td>
                <td>
                  <div className="action-group">
                    <button onClick={() => openEdit(emp)}>Editar</button>
                    <button
                      onClick={() => removeOne(emp.number)}
                      className="btn-danger"
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / bulk form modal */}
      {showFormModal && (
        <>
          <div className="overlay" onClick={() => setShowFormModal(false)} />
          <div className="modal">
            <h4>Agregar empleado / Carga masiva</h4>
            <form
              onSubmit={(e) => {
                addOne(e);
                setShowFormModal(false);
              }}
              style={{ maxWidth: 560 }}
            >
              <div className="form-left">
                <input
                  placeholder="Número de empleado"
                  value={form.number}
                  onChange={(e) => setForm({ ...form, number: e.target.value })}
                />
                <input
                  placeholder="Nombre completo"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <input
                  type="date"
                  value={dateInput}
                  onChange={(e) => {
                    setDateInput(e.target.value);
                    const parts = e.target.value.split("-");
                    if (parts.length === 3)
                      setForm({
                        ...form,
                        birth: `${parts[2]}-${parts[1]}-${parts[0]}`,
                      });
                  }}
                />
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="submit" className="btn-primary">
                    Agregar
                  </button>
                  <button type="button" onClick={downloadTemplate}>
                    Descargar plantilla CSV
                  </button>
                  <input
                    id="file_input_csv_modal"
                    className="file-input-hidden"
                    type="file"
                    accept="text/csv"
                    onChange={(e) => {
                      handleFile(e);
                      setShowFormModal(false);
                    }}
                  />
                  <label htmlFor="file_input_csv_modal" className="file-btn">
                    Seleccionar archivo
                  </label>
                </div>
              </div>
            </form>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={() => setShowFormModal(false)}>Cerrar</button>
            </div>
          </div>
        </>
      )}

      {editing && (
        <>
          <div className="overlay" onClick={() => setEditing(null)} />
          <div className="modal">
            <h4>Editar empleado</h4>
            <div className="modal-grid">
              <div className="header">Número</div>
              <div className="header">Nombre completo</div>
              <div className="header">Fecha de nacimiento</div>
              <input
                value={editing.number}
                onChange={(e) =>
                  setEditing({ ...editing, number: e.target.value })
                }
              />
              <input
                value={editing.name}
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value })
                }
              />
              <input
                value={editing.birth}
                onChange={(e) =>
                  setEditing({ ...editing, birth: e.target.value })
                }
              />
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button onClick={saveEdit} className="btn-primary">
                Guardar
              </button>
              <button onClick={() => setEditing(null)}>Cancelar</button>
            </div>
          </div>
        </>
      )}

      {/* Confirmation modals for Clear All - three steps */}
      {confirmStep > 0 && (
        <>
          <div className="overlay" onClick={confirmCancel} />
          <div className={`modal warn`}>
            {confirmStep === 1 && (
              <div>
                <h4 style={{ color: "#b71c1c" }}>Advertencia</h4>
                <p>
                  Estás a punto de eliminar <strong>todos</strong> los empleados
                  registrados.
                </p>
                <p>
                  Esta acción no afectará saldos hasta la confirmación final.
                </p>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button onClick={confirmProceed} className="btn-danger">
                    Continuar
                  </button>
                  <button onClick={confirmCancel}>Cancelar</button>
                </div>
              </div>
            )}
            {confirmStep === 2 && (
              <div>
                <h4 style={{ color: "#b71c1c" }}>Confirmación importante</h4>
                <p>
                  Esta es la segunda de tres confirmaciones. Se eliminarán todos
                  los registros de empleados.
                </p>
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button onClick={confirmProceed} className="btn-danger">
                    Sí, continuar
                  </button>
                  <button onClick={confirmCancel}>No, cancelar</button>
                </div>
              </div>
            )}
            {confirmStep === 3 && (
              <div>
                <h4 style={{ color: "#b71c1c" }}>
                  Última confirmación — Acción irreversible
                </h4>
                <p>
                  Para confirmar, escribe <strong>ELIMINAR</strong> en el campo
                  y luego presiona "Confirmar y eliminar".
                </p>
                <input
                  placeholder="Escribe ELIMINAR para confirmar"
                  value={finalConfirmText}
                  onChange={(e) => setFinalConfirmText(e.target.value)}
                  style={{ marginTop: 8 }}
                />
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button onClick={confirmFinalDelete} className="btn-danger">
                    Confirmar y eliminar
                  </button>
                  <button onClick={confirmCancel}>Cancelar</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

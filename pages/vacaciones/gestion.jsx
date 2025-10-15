import React, { useEffect, useState } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
} from "date-fns";

const EMP_KEY = "cv_employees";
const BAL_KEY = "cv_balances";

function loadEmployees() {
  try {
    return JSON.parse(localStorage.getItem(EMP_KEY) || "[]");
  } catch (e) {
    return [];
  }
}
function loadBalances() {
  try {
    return JSON.parse(localStorage.getItem(BAL_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

export default function VacacionesPage() {
  const [employees, setEmployees] = useState(loadEmployees());
  const [balances, setBalances] = useState(loadBalances());
  const [selected, setSelected] = useState(null);
  const [marked, setMarked] = useState([]);

  useEffect(() => {
    localStorage.setItem(BAL_KEY, JSON.stringify(balances));
  }, [balances]);

  useEffect(() => {
    setEmployees(loadEmployees());
  }, []);

  const today = new Date();
  const days = eachDayOfInterval({
    start: startOfMonth(today),
    end: endOfMonth(today),
  });

  function toggleDay(day) {
    if (!selected) return alert("Selecciona un empleado");
    const key = `${selected.number}`;
    const exists = marked.find(
      (m) => m.owner === key && isSameDay(new Date(m.date), day)
    );
    if (exists) {
      setMarked((prev) =>
        prev.filter(
          (m) => !(m.owner === key && isSameDay(new Date(m.date), day))
        )
      );
      setBalances((prev) => ({ ...prev, [key]: (prev[key] || 20) + 1 }));
    } else {
      if ((balances[key] || 20) <= 0) return alert("No hay días disponibles");
      setMarked((prev) => [...prev, { owner: key, date: day }]);
      setBalances((prev) => ({ ...prev, [key]: (prev[key] || 20) - 1 }));
    }
  }

  return (
    <div className="container">
      <h1>Vacaciones — Calendario ({format(today, "MMMM yyyy")})</h1>
      <div className="card">
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <label>Empleado:</label>
          <select
            onChange={(e) =>
              setSelected(
                employees.find((x) => x.number === e.target.value) || null
              )
            }
          >
            <option value="">-- selecciona --</option>
            {employees.map((emp) => (
              <option key={emp.number} value={emp.number}>
                {emp.number} — {emp.name}
              </option>
            ))}
          </select>
          <div style={{ marginLeft: "auto" }}>
            Días disponibles: {selected ? balances[selected.number] ?? 20 : "-"}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7,1fr)",
            gap: 6,
            marginTop: 12,
          }}
        >
          {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((h) => (
            <div key={h} style={{ fontWeight: 600 }}>
              {h}
            </div>
          ))}
          {days.map((d) => {
            const isMarked = marked.some(
              (m) =>
                m.owner === (selected?.number || "") &&
                isSameDay(new Date(m.date), d)
            );
            return (
              <div
                key={d.toString()}
                onClick={() => toggleDay(d)}
                style={{
                  padding: 8,
                  background: isMarked ? "#fee9e9" : "#fff",
                  border: "1px solid #eee",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: 12 }}>{format(d, "d")}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

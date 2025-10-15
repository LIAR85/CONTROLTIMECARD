import Link from "next/link";
import React from "react";

const items = [
  { href: "/", label: "Dashboard" },
  { href: "/empleados", label: "Empleados" },
  { href: "/vacaciones", label: "Vacaciones" },
  { href: "/calendario", label: "Calendario" },
  { href: "/consultas", label: "Consultas" },
  { href: "/configuracion", label: "Configuración" },
  { href: "/dias-festivos", label: "Días festivos" },
];

export default function Sidebar() {
  return (
    <aside style={{ width: 220, background: "#f3f5f9", padding: 12 }}>
      <nav>
        {items.map((i) => (
          <div key={i.href} style={{ margin: "8px 0" }}>
            <Link
              href={i.href}
              style={{ color: "#111", textDecoration: "none" }}
            >
              {i.label}
            </Link>
          </div>
        ))}
      </nav>
    </aside>
  );
}

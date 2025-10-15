# Control Vacaciones - App base (Next.js)

Proyecto base generado para la gestión de vacaciones con los módulos solicitados: dashboard, empleados (individual/masivo), vacaciones (captura manual), calendario, consultas, configuración y captura de días festivos.

Estructura principal de carpetas:

- `pages/` - Rutas y páginas organizadas por módulo (`empleados/`, `vacaciones/`, `calendario/`, `consultas/`, `configuracion/`, `dias-festivos/`).
- `src/components/` - Componentes reutilizables y formularios (`forms/`, `layout/`, etc.).
- `src/utils/` - Utilidades como `vacationRules.js`.
- `src/data/` - Datos de ejemplo.

Instalación y ejecución

```powershell
npm install
npm run dev
```

Reglas internas (texto listo para integrar en la app/manual)

1. Plazo para disfrutar las vacaciones

- Los días de vacaciones generados deben ser utilizados en un plazo máximo de 18 meses a partir de la fecha en que se otorgan. Pasado este plazo, los días caducan.

2. Caducidad y notificaciones

- El sistema notificará al empleado y su supervisor 30 días antes de la caducidad de días pendientes. Si no se utilizan, se marcarán como caducados y se eliminarán del saldo disponible.

3. Asignación de días

- Los días se asignan conforme a la Ley Federal del Trabajo (ejemplo: recarga anual en la fecha de aniversario). El sistema incluye una tabla simplificada que se puede ajustar en `src/utils/vacationRules.js`.

4. Registro y solicitud

- Los empleados pueden solicitar días mediante el calendario; al confirmar las fechas, el sistema descuenta los días del saldo disponible. Se puede capturar empleados de forma individual o masiva (CSV) y capturar manualmente días si se requiere.

Ejemplos prácticos y otras notas están listos para integrarse en componentes de ayuda dentro de la app.

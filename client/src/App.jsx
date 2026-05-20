import { useState, useEffect, useCallback } from "react";
import {
  fetchDocentes,
  createDocente,
  updateDocente,
  deleteDocente,
} from "./api";
import "./App.css";

const EMPTY_FORM = {
  nombre: "",
  correo: "",
  telefono: "",
  titulo: "",
  area_academica: "",
  dedicacion: "",
  anios_experiencia: "",
};

const TOAST_ICONS = { success: "✅", error: "❌", info: "ℹ️" };

const FIELDS = [
  { id: "nombre", key: "nombre", label: "Nombre completo", emoji: "👤", type: "text", placeholder: "María García López" },
  { id: "correo", key: "correo", label: "Correo electrónico", emoji: "✉️", type: "email", placeholder: "docente@universidad.edu" },
  { id: "telefono", key: "telefono", label: "Teléfono", emoji: "📱", type: "tel", placeholder: "+52 55 1234 5678" },
  { id: "titulo", key: "titulo", label: "Título profesional", emoji: "🎓", type: "text", placeholder: "Mtra. en Educación" },
  { id: "area", key: "area_academica", label: "Área académica", emoji: "📚", type: "text", placeholder: "Ciencias, Humanidades…" },
];

function getInitials(name) {
  return (name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function getDedicacionTag(dedicacion) {
  const map = {
    "Tiempo completo": { className: "tag--completo", emoji: "⏱️" },
    "Medio tiempo": { className: "tag--medio", emoji: "🕐" },
    "Por horas": { className: "tag--horas", emoji: "📋" },
    Asignatura: { className: "tag--asignatura", emoji: "📖" },
  };
  return map[dedicacion] || { className: "tag--default", emoji: "📌" };
}

function Toast({ message, type, onClose }) {
  if (!message) return null;
  return (
    <div className={`toast toast--${type}`} role="status">
      <span className="toast__icon" aria-hidden="true">
        {TOAST_ICONS[type] || "ℹ️"}
      </span>
      <span>{message}</span>
      <button type="button" className="toast-close" onClick={onClose} aria-label="Cerrar">
        ×
      </button>
    </div>
  );
}

export default function App() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [registros, setRegistros] = useState([]);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "info" });

  const showToast = useCallback((message, type = "info") => {
    if (!message || /unexpected token|doctype|is not valid json/i.test(message)) return;
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "info" }), 4000);
  }, []);

  const cargarDocentes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDocentes();
      setRegistros(data);
    } catch {
      setRegistros([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDocentes();
  }, [cargarDocentes]);

  const setField = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const limpiarFormulario = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
  };

  const buildPayload = () => {
    const anios = form.anios_experiencia === "" ? 0 : Number(form.anios_experiencia);
    return {
      nombre: form.nombre.trim(),
      correo: form.correo.trim(),
      telefono: form.telefono.trim(),
      titulo: form.titulo.trim(),
      area_academica: form.area_academica.trim(),
      dedicacion: form.dedicacion.trim(),
      anios_experiencia: Number.isNaN(anios) ? 0 : anios,
    };
  };

  const registrarDatos = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = buildPayload();

    try {
      if (editId !== null) {
        await updateDocente(editId, payload);
        showToast("Docente actualizado correctamente", "success");
      } else {
        await createDocente(payload);
        showToast("Docente guardado correctamente", "success");
      }
      limpiarFormulario();
      await cargarDocentes();
    } catch (err) {
      showToast(err?.message || "", "error");
    } finally {
      setSaving(false);
    }
  };

  const eliminarRegistro = async (id) => {
    if (!window.confirm("¿Eliminar este docente? 🗑️")) return;
    try {
      await deleteDocente(id);
      if (editId === id) limpiarFormulario();
      showToast("Docente eliminado", "success");
      await cargarDocentes();
    } catch (err) {
      showToast(err?.message || "", "error");
    }
  };

  const editarRegistro = (docente) => {
    setForm({
      nombre: docente.nombre ?? "",
      correo: docente.correo ?? "",
      telefono: docente.telefono ?? "",
      titulo: docente.titulo ?? "",
      area_academica: docente.area_academica ?? "",
      dedicacion: docente.dedicacion ?? "",
      anios_experiencia: String(docente.anios_experiencia ?? ""),
    });
    setEditId(docente.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const totalExp = registros.reduce((s, d) => s + (Number(d.anios_experiencia) || 0), 0);

  return (
    <div className="app">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: "", type: "info" })}
      />

      <header className="app-header">
        <div className="app-header__icon" aria-hidden="true">
          🎓
        </div>
        <div className="app-header__badge">✨ Sistema académico</div>
        <h1>Gestión de Docentes</h1>
      </header>

      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-card__emoji" aria-hidden="true">👥</span>
          <div>
            <div className="stat-card__value">{registros.length}</div>
            <div className="stat-card__label">Docentes</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-card__emoji" aria-hidden="true">📊</span>
          <div>
            <div className="stat-card__value">{totalExp}</div>
            <div className="stat-card__label">Años exp. total</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-card__emoji" aria-hidden="true">{editId ? "✏️" : "➕"}</span>
          <div>
            <div className="stat-card__value">{editId ? "1" : "—"}</div>
            <div className="stat-card__label">{editId ? "En edición" : "Modo registro"}</div>
          </div>
        </div>
      </div>

      <section className="form-section card">
        <h2 className="card__title">
          <span className="card__title-icon" aria-hidden="true">
            {editId !== null ? "✏️" : "📝"}
          </span>
          {editId !== null ? "Editar docente" : "Registrar nuevo docente"}
        </h2>
        <form onSubmit={registrarDatos}>
          <div className="form-grid">
            {FIELDS.map(({ id, key, label, emoji, type, placeholder }) => (
              <div key={key} className="form-group">
                <label htmlFor={id}>
                  <span className="label-emoji" aria-hidden="true">{emoji}</span>
                  {label}
                </label>
                <input
                  id={id}
                  type={type}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={setField(key)}
                  required
                />
              </div>
            ))}

            <div className="form-group">
              <label htmlFor="dedicacion">
                <span className="label-emoji" aria-hidden="true">💼</span>
                Dedicación
              </label>
              <select
                id="dedicacion"
                value={form.dedicacion}
                onChange={setField("dedicacion")}
                required
              >
                <option value="">Seleccionar…</option>
                <option value="Tiempo completo">⏱️ Tiempo completo</option>
                <option value="Medio tiempo">🕐 Medio tiempo</option>
                <option value="Por horas">📋 Por horas</option>
                <option value="Asignatura">📖 Asignatura</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="anios">
                <span className="label-emoji" aria-hidden="true">⭐</span>
                Años de experiencia
              </label>
              <input
                id="anios"
                type="number"
                min="0"
                placeholder="0"
                value={form.anios_experiencia}
                onChange={setField("anios_experiencia")}
                required
              />
            </div>
          </div>

          <div className="form-buttons">
            <button type="submit" className="btn-primary" disabled={saving}>
              <span aria-hidden="true">{saving ? "⏳" : editId !== null ? "💾" : "✨"}</span>
              {saving ? "Guardando…" : editId !== null ? "Actualizar" : "Guardar registro"}
            </button>
            {editId !== null && (
              <button type="button" className="btn-secondary" onClick={limpiarFormulario}>
                <span aria-hidden="true">↩️</span>
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="table-section card">
        <div className="table-section__head">
          <h2 className="card__title" style={{ margin: 0 }}>
            <span className="card__title-icon" aria-hidden="true">📋</span>
            Docentes registrados
          </h2>
          <span className="count-badge">
            <span aria-hidden="true">🔢</span>
            {registros.length} en total
          </span>
        </div>

        {loading ? (
          <div className="loading-state">
            <span className="loading-state__spinner" aria-hidden="true">⏳</span>
            <span>Cargando docentes…</span>
          </div>
        ) : registros.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state__icon" aria-hidden="true">📭</span>
            <p className="empty-state__title">Sin registros aún</p>
            <p className="empty-state__text">
              Completa el formulario de arriba para agregar el primer docente.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th><span aria-hidden="true">👤</span> Nombre</th>
                  <th className="hide-mobile"><span aria-hidden="true">✉️</span> Correo</th>
                  <th className="hide-mobile"><span aria-hidden="true">📱</span> Tel.</th>
                  <th className="hide-mobile"><span aria-hidden="true">🎓</span> Título</th>
                  <th className="hide-mobile"><span aria-hidden="true">📚</span> Área</th>
                  <th><span aria-hidden="true">💼</span> Dedicación</th>
                  <th><span aria-hidden="true">⭐</span> Exp.</th>
                  <th><span aria-hidden="true">⚙️</span> Acciones</th>
                </tr>
              </thead>
              <tbody>
                {registros.map((docente) => {
                  const tag = getDedicacionTag(docente.dedicacion);
                  return (
                    <tr key={docente.id} className={editId === docente.id ? "row-active" : ""}>
                      <td>
                        <div className="cell-person">
                          <span className="avatar">{getInitials(docente.nombre)}</span>
                          <span className="cell-name">{docente.nombre}</span>
                        </div>
                      </td>
                      <td className="hide-mobile cell-muted">{docente.correo}</td>
                      <td className="hide-mobile cell-muted">{docente.telefono}</td>
                      <td className="hide-mobile">{docente.titulo}</td>
                      <td className="hide-mobile">{docente.area_academica}</td>
                      <td>
                        <span className={`tag ${tag.className}`}>
                          <span aria-hidden="true">{tag.emoji}</span>
                          {docente.dedicacion}
                        </span>
                      </td>
                      <td>
                        <span className="exp-badge">
                          <span aria-hidden="true">⭐</span>
                          {docente.anios_experiencia}
                        </span>
                      </td>
                      <td className="cell-actions">
                        <button
                          type="button"
                          className="btn-edit"
                          onClick={() => editarRegistro(docente)}
                        >
                          <span aria-hidden="true">✏️</span> Editar
                        </button>
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => eliminarRegistro(docente.id)}
                        >
                          <span aria-hidden="true">🗑️</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

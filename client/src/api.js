const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

async function parseJsonResponse(res) {
  const text = await res.text();
  if (!text.trim()) return { data: null, isHtml: false };
  if (text.trimStart().startsWith("<")) {
    return { data: null, isHtml: true };
  }
  try {
    return { data: JSON.parse(text), isHtml: false };
  } catch {
    return { data: null, isHtml: false };
  }
}

function errorAlGuardar({ ok, data, isHtml, status, networkError }) {
  if (networkError) {
    return "Inicia el servidor: cd server → node index.js (puerto 3001)";
  }
  if (isHtml) {
    return "El puerto 3001 no es el backend. Inicia el servidor (cd server → node index.js) y abre el cliente en el puerto que muestre Vite (ej. 5173)";
  }
  if (data?.error) return data.error;
  if (status === 400) return "Completa todos los campos correctamente";
  if (status === 500) return "Error en la base de datos. Revisa MySQL y el archivo server/.env";
  return "No se pudo guardar. Verifica que el servidor esté en el puerto 3001";
}

async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    return { ok: false, data: null, isHtml: false, status: 0, networkError: true };
  }
  const { data, isHtml } = await parseJsonResponse(res);
  return {
    ok: res.ok,
    data,
    isHtml,
    status: res.status,
    networkError: false,
  };
}

export async function fetchDocentes() {
  const result = await request(`${API_BASE}/docentes`);
  if (result.networkError || result.isHtml) return [];
  if (!result.ok || !Array.isArray(result.data)) return [];
  return result.data;
}

export async function createDocente(payload) {
  const result = await request(`${API_BASE}/docentes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!result.ok || !result.data) {
    throw new Error(errorAlGuardar(result));
  }
  return result.data;
}

export async function updateDocente(id, payload) {
  const result = await request(`${API_BASE}/docentes/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!result.ok) {
    throw new Error(errorAlGuardar(result));
  }
  return result.data;
}

export async function deleteDocente(id) {
  const result = await request(`${API_BASE}/docentes/${id}`, {
    method: "DELETE",
  });
  if (!result.ok) {
    throw new Error(errorAlGuardar(result));
  }
  return result.data;
}

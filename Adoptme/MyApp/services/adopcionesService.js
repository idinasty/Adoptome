import { api } from "./api";

// Crear publicación
export async function agregarMascota(m) {
  const { data } = await api.post("/publicaciones", m);
  return data.id;
}

// Listar todas
export async function obtenerMascotas({ soloDisponibles = true } = {}) {
  const { data } = await api.get("/publicaciones", {
    params: { soloDisponibles: soloDisponibles ? 1 : 0 },
  });
  return data;
}

// Eliminar
export async function eliminarMascota(id) {
  await api.delete(`/publicaciones/${id}`);
}

// Actualizar
export async function actualizarMascota(id, body) {
  await api.put(`/publicaciones/${id}`, body);
}

// Adoptar
export async function adoptarMascotaService(id) {
  await api.post(`/publicaciones/${id}/adoptar`);
  return true;
}

// Mis publicaciones
export async function obtenerMisPublicaciones() {
  const { data } = await api.get("/publicaciones/mias");
  return data;
}

// Mis adopciones 
export async function obtenerMisAdopciones() {
  const { data } = await api.get("/publicaciones", { params: { soloDisponibles: 0 }});
  return data.filter(x => x.adoptado);
}


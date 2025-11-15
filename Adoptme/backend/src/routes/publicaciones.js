import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const r = Router();

// GET /publicaciones (todas, opcional filtro adoptado=false)
r.get("/", async (req, res) => {
  const { soloDisponibles } = req.query;
  const where = soloDisponibles === "1" ? "WHERE p.adoptado = 0" : "";
  const [rows] = await pool.query(
    `SELECT p.*, u.display_name AS dueno_nombre, u.email AS dueno_email, p.descripcion, p.ubicacion_texto
     FROM publicaciones p
     JOIN usuarios u ON u.id = p.dueno_uid
     ${where}
     ORDER BY p.id DESC`
  );
  res.json(rows);
});

// GET /publicaciones/mias - Obtener solo las publicaciones del usuario autenticado (MEJORADO)
r.get("/mias", requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, u.display_name AS dueno_nombre, u.email AS dueno_email
       FROM publicaciones p
       JOIN usuarios u ON u.id = p.dueno_uid
       WHERE p.dueno_uid = ? 
       ORDER BY p.id DESC`,
      [req.user.id]
    );
    
    // Formatear respuesta para consistencia con el frontend
    const publicaciones = rows.map(p => ({
      id: p.id,
      nombre: p.nombre,
      tipo: p.tipo,
      raza: p.raza,
      edad: p.edad,
      genero: p.genero,
      imagen: p.imagen,
      descripcion: p.descripcion,
      adoptado: p.adoptado === 1,
      ubicacion_texto: p.ubicacion_texto,
      dueno_uid: p.dueno_uid,
      created_at: p.created_at,
      dueño: {
        nombre: p.dueno_nombre,
        email: p.dueno_email
      }
    }));
    
    res.json(publicaciones);
  } catch (error) {
    console.error("Error al obtener publicaciones:", error);
    res.status(500).json({ error: "Error al obtener las publicaciones" });
  }
});

// POST /publicaciones
r.post("/", requireAuth, async (req, res) => {
  const { nombre, edad, raza, tipo, genero, imagen, descripcion, ubicacion_texto } = req.body;
  
  if (!nombre || !tipo || !edad || !raza || !genero) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
  }

  try {
    const [ins] = await pool.query(
      `INSERT INTO publicaciones (nombre, edad, raza, tipo, genero, imagen, descripcion, ubicacion_texto, dueno_uid)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [nombre, edad, raza, tipo, genero, imagen || null, descripcion || null, ubicacion_texto || null, req.user.id]
    );
    res.status(201).json({ 
      message: "Mascota publicada exitosamente",
      id: ins.insertId 
    });
  } catch (error) {
    console.error("Error creando publicación:", error);
    res.status(500).json({ error: "Error al crear la publicación" });
  }
});

// PUT /publicaciones/:id
r.put("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  
  try {
    // Verificar que la publicación existe y pertenece al usuario
    const [rows] = await pool.query("SELECT dueno_uid FROM publicaciones WHERE id=?", [id]);
    
    if (!rows[0]) {
      return res.status(404).json({ error: "Publicación no encontrada" });
    }
    
    if (rows[0].dueno_uid !== req.user.id && req.user.rol_id !== 1) {
      return res.status(403).json({ error: "No tienes permiso para editar esta publicación" });
    }

    const fields = ["nombre", "edad", "raza", "tipo", "genero", "imagen", "descripcion", "ubicacion_texto", "adoptado"];
    const set = [];
    const vals = [];
    
    for (const f of fields) {
      if (f in req.body) {
        set.push(`${f}=?`);
        vals.push(req.body[f]);
      }
    }
    
    if (!set.length) {
      return res.status(400).json({ error: "No hay campos para actualizar" });
    }
    
    vals.push(id);
    const [upd] = await pool.query(`UPDATE publicaciones SET ${set.join(",")} WHERE id=?`, vals);
    
    res.json({ 
      message: "Publicación actualizada exitosamente",
      updated: upd.affectedRows 
    });
  } catch (error) {
    console.error("Error actualizando publicación:", error);
    res.status(500).json({ error: "Error al actualizar la publicación" });
  }
});

// DELETE /publicaciones/:id
r.delete("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  
  try {
    const [rows] = await pool.query("SELECT dueno_uid FROM publicaciones WHERE id=?", [id]);
    
    if (!rows[0]) {
      return res.status(404).json({ error: "Publicación no encontrada" });
    }
    
    if (rows[0].dueno_uid !== req.user.id && req.user.rol_id !== 1) {
      return res.status(403).json({ error: "No tienes permiso para eliminar esta publicación" });
    }
    
    
    await pool.query("DELETE FROM adopciones WHERE publicacion_id=?", [id]);
    
    
    await pool.query("DELETE FROM publicaciones WHERE id=?", [id]);
    
    res.json({ 
      message: "Publicación eliminada exitosamente",
      ok: true 
    });
  } catch (error) {
    console.error("Error eliminando publicación:", error);
    res.status(500).json({ error: "Error al eliminar la publicación" });
  }
});

// POST /publicaciones/:id/adoptar - Marcar una mascota como adoptada y registrar adopción
r.post("/:id/adoptar", requireAuth, async (req, res) => {
  const { id } = req.params;

  try {
    // Verifica si la mascota existe y su estado
    const [mascota] = await pool.query("SELECT adoptado, dueno_uid FROM publicaciones WHERE id=?", [id]);
    
    if (!mascota.length) {
      return res.status(404).json({ error: "Mascota no encontrada" });
    }
    
    if (mascota[0].adoptado === 1) {
      return res.status(400).json({ error: "La mascota ya ha sido adoptada" });
    }
    
    
    if (mascota[0].dueno_uid === req.user.id) {
      return res.status(400).json({ error: "No puedes adoptar tu propia mascota" });
    }

    
    await pool.query("UPDATE publicaciones SET adoptado = 1 WHERE id=?", [id]);

    
    await pool.query("INSERT INTO adopciones (publicacion_id, adoptante_uid) VALUES (?, ?)", [id, req.user.id]);

    res.json({ 
      message: "Adopción registrada exitosamente",
      ok: true 
    });
  } catch (error) {
    console.error("Error registrando adopción:", error);
    res.status(500).json({ error: "Error al registrar la adopción" });
  }
});

// GET /publicaciones/adopciones - Obtener adopciones del usuario autenticado
r.get("/adopciones", requireAuth, async (req, res) => {
  try {
    const [adopciones] = await pool.query(
      `SELECT a.*, 
              p.nombre, p.tipo, p.raza, p.edad, p.genero, p.imagen, p.descripcion,
              u.display_name AS dueno_nombre, u.email AS dueno_email
       FROM adopciones a
       JOIN publicaciones p ON a.publicacion_id = p.id
       JOIN usuarios u ON p.dueno_uid = u.id
       WHERE a.adoptante_uid = ?
       ORDER BY a.id DESC`,
      [req.user.id]
    );
    
    // Formatear respuesta
    const misAdopciones = adopciones.map(a => ({
      id: a.publicacion_id,
      nombre: a.nombre,
      tipo: a.tipo,
      raza: a.raza,
      edad: a.edad,
      genero: a.genero,
      imagen: a.imagen,
      descripcion: a.descripcion,
      adoptado: true,
      fecha_adopcion: a.created_at,
      dueño_original: {
        nombre: a.dueno_nombre,
        email: a.dueno_email
      }
    }));
    
    res.json(misAdopciones);
  } catch (error) {
    console.error("Error al obtener adopciones:", error);
    res.status(500).json({ error: "Error al obtener adopciones" });
  }
});

// ADMIN: listar todas las publicaciones (edición desde el dashboard)
r.get("/admin/todas", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, u.display_name AS dueno_nombre, u.email AS dueno_email, p.descripcion, p.ubicacion_texto
       FROM publicaciones p
       JOIN usuarios u ON u.id = p.dueno_uid
       ORDER BY p.id DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error("Error obteniendo todas las publicaciones:", error);
    res.status(500).json({ error: "Error al obtener las publicaciones" });
  }
});

export default r;
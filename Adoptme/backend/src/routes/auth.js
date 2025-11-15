import { Router } from "express";
import { pool } from "../db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const r = Router();

// PUT /auth/me/email → actualizar el correo (con validación de contraseña)
r.put("/me/email", requireAuth, async (req, res) => {
  const { newEmail, currentPassword } = req.body;
  
  if (!newEmail || !currentPassword) 
    return res.status(400).json({ error: "Email y contraseña actual son requeridos" });

  try {
    // Verificar contraseña actual
    const [userRows] = await pool.query(
      "SELECT password_hash FROM usuarios WHERE id = ?",
      [req.user.id]
    );
    
    if (!userRows.length) 
      return res.status(404).json({ error: "Usuario no encontrado" });

    const isPasswordValid = await bcrypt.compare(currentPassword, userRows[0].password_hash);
    
    if (!isPasswordValid) 
      return res.status(401).json({ error: "Contraseña incorrecta" });

    // Verificar si el email ya existe
    const [emailExists] = await pool.query(
      "SELECT id FROM usuarios WHERE email = ? AND id != ?",
      [newEmail, req.user.id]
    );
    
    if (emailExists.length) 
      return res.status(409).json({ error: "Este email ya está en uso" });

    // Actualizar email
    await pool.query("UPDATE usuarios SET email = ? WHERE id = ?", [
      newEmail,
      req.user.id,
    ]);
    
    res.json({ message: "Correo actualizado correctamente" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error al actualizar el correo" });
  }
});

// PUT /auth/me/password → actualizar la contraseña (con validación de contraseña actual)
r.put("/me/password", requireAuth, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  
  if (!oldPassword || !newPassword) 
    return res.status(400).json({ error: "Contraseña actual y nueva son requeridas" });

  try {
    // Verificar contraseña actual
    const [userRows] = await pool.query(
      "SELECT password_hash FROM usuarios WHERE id = ?",
      [req.user.id]
    );
    
    if (!userRows.length) 
      return res.status(404).json({ error: "Usuario no encontrado" });

    const isPasswordValid = await bcrypt.compare(oldPassword, userRows[0].password_hash);
    
    if (!isPasswordValid) 
      return res.status(401).json({ error: "La contraseña actual es incorrecta" });

    // Hash de la nueva contraseña
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Actualizar contraseña
    await pool.query("UPDATE usuarios SET password_hash = ? WHERE id = ?", [
      hashedPassword,
      req.user.id,
    ]);
    
    res.json({ message: "Contraseña actualizada correctamente" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error al actualizar la contraseña" });
  }
});

// PUT /auth/me/ubicacion → actualizar la ubicación (sin validación de contraseña)
r.put("/me/ubicacion", requireAuth, async (req, res) => {
  const { departamento, ciudad } = req.body;
  
  if (!departamento || !ciudad)
    return res.status(400).json({ error: "Departamento y ciudad son requeridos" });

  try {
    await pool.query("UPDATE usuarios SET departamento = ?, ciudad = ? WHERE id = ?", [
      departamento,
      ciudad,
      req.user.id,
    ]);
    res.json({ message: "Ubicación actualizada correctamente" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error al actualizar la ubicación" });
  }
});

// PUT /auth/me/avatar → actualizar el avatar
r.put("/me/avatar", requireAuth, async (req, res) => {
  const { avatar } = req.body;
  if (!avatar) return res.status(400).json({ error: "Avatar requerido" });

  try {
    await pool.query("UPDATE usuarios SET avatar = ? WHERE id = ?", [avatar, req.user.id]);
    res.json({ message: "Avatar actualizado correctamente" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error al actualizar el avatar" });
  }
});

// PUT /auth/me/notificaciones → actualizar preferencias de notificaciones
r.put("/me/notificaciones", requireAuth, async (req, res) => {
  const { notificaciones } = req.body;
  
  if (notificaciones === undefined) 
    return res.status(400).json({ error: "Valor de notificaciones requerido" });

  try {
    await pool.query("UPDATE usuarios SET notificaciones = ? WHERE id = ?", [
      notificaciones ? 1 : 0,
      req.user.id,
    ]);
    res.json({ message: "Preferencias de notificación actualizadas" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error al actualizar las notificaciones" });
  }
});

//  POST /auth/register → registrar usuario
r.post("/register", async (req, res) => {
  try {
    const { email, password, displayName } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: "Faltan campos obligatorios" });

    // Verifica si el usuario ya existe
    const [exist] = await pool.query("SELECT id FROM usuarios WHERE email = ?", [email]);
    if (exist.length)
      return res.status(409).json({ error: "El email ya está registrado" });

    // Encripta la contraseña
    const hash = await bcrypt.hash(password, 10);

    // Inserta usuario (rol 2 = usuario normal)
    const [ins] = await pool.query(
      "INSERT INTO usuarios (email, password_hash, display_name, rol_id) VALUES (?, ?, ?, 2)",
      [email, hash, displayName || null]
    );

    // Genera token JWT
    const token = jwt.sign(
      { id: ins.insertId, email, rol_id: 2 },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: { id: ins.insertId, email, displayName, rol_id: 2 },
    });
  } catch (error) {
    console.error("Error en /register:", error);
    res.status(500).json({ error: "Error en el registro" });
  }
});

//  POST /auth/login → iniciar sesión
r.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ error: "Faltan credenciales" });

    const [rows] = await pool.query("SELECT * FROM usuarios WHERE email = ?", [email]);
    const user = rows[0];

    if (!user) return res.status(401).json({ error: "Credenciales inválidas" });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Credenciales inválidas" });

    const token = jwt.sign(
      { id: user.id, email: user.email, rol_id: user.rol_id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        rol_id: user.rol_id,
      },
    });
  } catch (error) {
    console.error("Error en /login:", error);
    res.status(500).json({ error: "Error en el inicio de sesión" });
  }
});

//  GET /auth/me → datos del usuario autenticado
r.get("/me", requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, email, display_name, rol_id, avatar, 
              departamento, ciudad, notificaciones 
       FROM usuarios WHERE id = ?`,
      [req.user.id]
    );
    
    if (!rows.length) 
      return res.status(404).json({ error: "Usuario no encontrado" });

    const user = rows[0];
    
    // Formatear respuesta
    const response = {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      rol_id: user.rol_id,
      avatar: user.avatar,
      notificaciones: user.notificaciones === 1,
      ubicacion: null
    };

    // Agregar ubicación si existe
    if (user.departamento && user.ciudad) {
      response.ubicacion = {
        departamento: user.departamento,
        ciudad: user.ciudad
      };
    }

    res.json(response);
  } catch (error) {
    console.error("Error en /auth/me:", error);
    res.status(500).json({ error: "Error al obtener datos del usuario" });
  }
});

//  ADMIN: Listar todos los usuarios
r.get("/usuarios", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, email, display_name, rol_id, avatar, departamento, ciudad, created_at
       FROM usuarios
       ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error("Error obteniendo usuarios:", error);
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
});

//  ADMIN: Cambiar rol de usuario
r.put("/usuarios/:id/rol", requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { rol_id } = req.body;

  if (![1, 2].includes(rol_id)) {
    return res.status(400).json({ error: "Rol inválido" });
  }

  try {
    await pool.query("UPDATE usuarios SET rol_id = ? WHERE id = ?", [rol_id, id]);
    res.json({ message: "Rol actualizado correctamente" });
  } catch (error) {
    console.error("Error cambiando rol:", error);
    res.status(500).json({ error: "Error al cambiar el rol" });
  }
});

//  ADMIN: Eliminar usuario
r.delete("/usuarios/:id", requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    // Primero eliminar sus adopciones
    await pool.query("DELETE FROM adopciones WHERE adoptante_uid = ?", [id]);
    
    // Eliminar adopciones de sus publicaciones
    await pool.query(
      "DELETE FROM adopciones WHERE publicacion_id IN (SELECT id FROM publicaciones WHERE dueno_uid = ?)", 
      [id]
    );
    
    // Eliminar sus publicaciones
    await pool.query("DELETE FROM publicaciones WHERE dueno_uid = ?", [id]);
    
    // Finalmente eliminar el usuario
    await pool.query("DELETE FROM usuarios WHERE id = ?", [id]);
    
    res.json({ message: "Usuario eliminado correctamente" });
  } catch (error) {
    console.error("Error eliminando usuario:", error);
    res.status(500).json({ error: "Error al eliminar usuario" });
  }
});


//  ADMIN: Crear usuario
r.post("/usuarios/crear", requireAuth, requireAdmin, async (req, res) => {
  const { email, password, displayName, rol_id } = req.body;

  if (!email || !password || !displayName) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
  }

  if (![1, 2].includes(rol_id)) {
    return res.status(400).json({ error: "Rol inválido" });
  }

  try {
    // Verificar si el email ya existe
    const [exist] = await pool.query("SELECT id FROM usuarios WHERE email = ?", [email]);
    if (exist.length) {
      return res.status(409).json({ error: "El email ya está registrado" });
    }

    // Hashear contraseña
    const hash = await bcrypt.hash(password, 10);

    // Insertar usuario
    const [ins] = await pool.query(
      "INSERT INTO usuarios (email, password_hash, display_name, rol_id) VALUES (?, ?, ?, ?)",
      [email, hash, displayName, rol_id]
    );

    res.json({
      message: "Usuario creado correctamente",
      id: ins.insertId,
    });
  } catch (error) {
    console.error("Error creando usuario:", error);
    res.status(500).json({ error: "Error al crear usuario" });
  }
});

//  ADMIN: Editar usuario (email, nombre, contraseña opcional)
r.put("/usuarios/:id/editar", requireAuth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { email, displayName, password } = req.body;

  if (!email || !displayName) {
    return res.status(400).json({ error: "Email y nombre son requeridos" });
  }

  try {
    // Verificar si el email ya existe (excepto el usuario actual)
    const [emailExists] = await pool.query(
      "SELECT id FROM usuarios WHERE email = ? AND id != ?",
      [email, id]
    );

    if (emailExists.length) {
      return res.status(409).json({ error: "Este email ya está en uso" });
    }

    // Si se proporciona contraseña, actualizarla
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      await pool.query(
        "UPDATE usuarios SET email = ?, display_name = ?, password_hash = ? WHERE id = ?",
        [email, displayName, hash, id]
      );
    } else {
      // Solo actualizar email y nombre
      await pool.query(
        "UPDATE usuarios SET email = ?, display_name = ? WHERE id = ?",
        [email, displayName, id]
      );
    }

    res.json({ message: "Usuario actualizado correctamente" });
  } catch (error) {
    console.error("Error editando usuario:", error);
    res.status(500).json({ error: "Error al editar usuario" });
  }
});

export default r;

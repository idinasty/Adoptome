import { Router } from "express";
import { pool } from "../db.js";
import { requireAuth, requireAdmin } from "../middlewares/auth.js";

const r = Router();


r.get("/kpis", requireAuth, requireAdmin, async (_req, res) => {
  const [[total]] = await pool.query("SELECT COUNT(*) AS total_publicaciones FROM publicaciones");
  const [[adoptadas]] = await pool.query("SELECT COUNT(*) AS total_adoptadas FROM publicaciones WHERE adoptado=1");
  const [porTipo] = await pool.query(
    "SELECT tipo, COUNT(*) as total FROM publicaciones GROUP BY tipo"
  );
  const [porGenero] = await pool.query(
    "SELECT genero, COUNT(*) as total FROM publicaciones GROUP BY genero"
  );
  res.json({
    totalPublicaciones: total.total_publicaciones,
    totalAdoptadas: adoptadas.total_adoptadas,
    porTipo,
    porGenero
  });
});

export default r;

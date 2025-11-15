import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import pubRoutes from "./routes/publicaciones.js";
import dashRoutes from "./routes/dashboard.js";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json({ limit: "10mb" })); 
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/", (_, res) => res.json({ ok: true, api: "adopcion" }));
app.use("/auth", authRoutes);
app.use("/publicaciones", pubRoutes);
app.use("/dashboard", dashRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});

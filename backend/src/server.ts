import express from "express";
import cors from "cors";
import { getResultados } from "./routes/resultados.routes";
import { createPool } from "./config/db";

const app = express();

app.use(cors());
app.use(express.json());

// --- Rutas existentes ---
app.get("/api/resultados", getResultados);

// --- Ruta de prueba para DB ---
app.get("/api/test", async (req, res) => {
  try {
    const pool = await createPool();
    const result = await pool.query("SELECT 1");
    await pool.end();
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error test DB");
  }
});

app.listen(3001, () => console.log("Servidor escuchando en puerto 3001"));

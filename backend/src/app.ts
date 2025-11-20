import express from "express";
import cors from "cors";
import { getResultados } from "./routes/resultados.routes";

const app = express();

app.use(cors());
app.use(express.json());

// Ruta directa
app.get("/api/resultados", getResultados);

export default app;

import { Request, Response } from "express";
import { createPool } from "../config/db";

export const getResultados = async (req: Request, res: Response) => {
  try {
    const pool = await createPool(); // pool con token fresco
    const result = await pool.query(
      "SELECT * FROM public.resultado_final_geo_categorizado LIMIT 50"
    );
    res.json(result.rows);
    await pool.end();
  } catch (error) {
    console.error("Error consultando la base de datos:", error);
    res.status(500).send("Error consultando la base de datos");
  }
};

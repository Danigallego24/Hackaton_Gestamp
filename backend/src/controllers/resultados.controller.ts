import { Request, Response } from "express";
import { createPool } from "../config/db";

export const getResultados = async (req: Request, res: Response) => {
  try {
    const pool = await createPool();
    const result = await pool.query(
      "SELECT * FROM public.resultado_final_geo_categorizado LIMIT 50"
    );
    await pool.end();
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error consultando la base de datos");
  }
};

export const getProveedoresPorPais = async (req: Request, res: Response) => {
  const { countryCode } = req.params;
  try {
    const pool = await createPool();
    const result = await pool.query(
      "SELECT * FROM public.proveedores WHERE country_code = $1",
      [countryCode]
    );
    await pool.end();
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).send("Error consultando proveedores");
  }
};

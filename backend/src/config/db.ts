import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";
dotenv.config();

export async function createPool() {
  const pool = new Pool({
    host: process.env.POSTGRES_HOST,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD, // token temporal
    database: process.env.POSTGRES_DB,
    ssl: process.env.POSTGRES_SSL === "true",
  });

  await pool.connect(); // fuerza conexión
  return pool;
}

import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Create backend/.env from backend/.env.example.");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function healthCheckDb() {
  const client = await pool.connect();
  try {
    await client.query("SELECT 1");
  } finally {
    client.release();
  }
}

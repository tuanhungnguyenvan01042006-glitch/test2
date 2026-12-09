import pg from "pg";
import { env } from "./env.js";

/** Single shared connection pool for the whole API. */
export const pool = new pg.Pool({ connectionString: env.databaseUrl });

/** Small helper so controllers never touch the pool directly. */
export function query(text, params) {
  return pool.query(text, params);
}

/** Runs several statements inside one transaction. */
export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

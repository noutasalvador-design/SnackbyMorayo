import { Pool } from "pg";

const globalForDb = globalThis as unknown as { snackPool?: Pool };

export const db = globalForDb.snackPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined,
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 10000
});

if (process.env.NODE_ENV !== "production") globalForDb.snackPool = db;

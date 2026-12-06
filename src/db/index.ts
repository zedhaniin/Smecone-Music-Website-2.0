import "./env";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

function createPool(): mysql.Pool {
  if (process.env.DATABASE_URL) {
    return mysql.createPool({
      uri: process.env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 10,
    });
  }

  const host = process.env.TIDB_HOST || "127.0.0.1";
  const port = Number(process.env.TIDB_PORT || 4000);
  const user = process.env.TIDB_USER || "root";
  const password = process.env.TIDB_PASSWORD || "";
  const database = process.env.TIDB_DATABASE || "smecone_music";
  const isLocal = host === "127.0.0.1" || host === "localhost";

  return mysql.createPool({
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    ssl: isLocal
      ? undefined
      : {
          minVersion: "TLSv1.2",
          rejectUnauthorized: true,
        },
  });
}

const globalForDb = globalThis as unknown as {
  tidbPool?: mysql.Pool;
};

export const pool = globalForDb.tidbPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.tidbPool = pool;
}

export const db = drizzle(pool, { schema, mode: "default" });

import { existsSync, readFileSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

function loadEnvFile(filePath: string) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const host = process.env.TIDB_HOST || "127.0.0.1";
const port = Number(process.env.TIDB_PORT || 4000);
const user = process.env.TIDB_USER || "root";
const password = process.env.TIDB_PASSWORD || "";
const database = process.env.TIDB_DATABASE || "smecone_music";
const isLocal = host === "127.0.0.1" || host === "localhost";

const url =
  process.env.DATABASE_URL ||
  `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}${
    isLocal ? "" : '?ssl={"rejectUnauthorized":true}'
  }`;

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    url,
  },
});

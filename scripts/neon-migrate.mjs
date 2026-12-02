// Apply db/neon/*.sql to the Neon database in DATABASE_URL (run with `vercel env run -- node scripts/neon-migrate.mjs`).
import { readFileSync, readdirSync } from "node:fs";
import { Pool } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL is not set"); process.exit(1); }
const pool = new Pool({ connectionString: url });
const dir = new URL("../db/neon/", import.meta.url);
for (const file of readdirSync(dir).filter(name => name.endsWith(".sql")).sort()) {
  await pool.query(readFileSync(new URL(file, dir), "utf8"));
  console.log("applied", file);
}
const { rows } = await pool.query("select table_name from information_schema.tables where table_schema = 'public' order by 1");
console.log("tables:", rows.map(row => row.table_name).join(", "));
await pool.end();

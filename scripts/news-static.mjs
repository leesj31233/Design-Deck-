// Runs scripts/news-static.ts with the project's "@/" alias: node scripts/news-static.mjs <pack.json> <out dir>
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
await createJiti(import.meta.url, { alias: { "@": root.replace(/[\/]$/, "") } }).import("./news-static.ts");

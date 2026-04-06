import { ensureSchema, pool } from "../server/db.mjs";

try {
  await ensureSchema();
  console.log("Schema PostgreSQL aplicado com sucesso.");
} catch (error) {
  console.error("Falha ao aplicar schema PostgreSQL:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}

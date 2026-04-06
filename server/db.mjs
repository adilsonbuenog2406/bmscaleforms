import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

import { appConfig } from "./config.mjs";

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const schemaPath = path.resolve(__dirname, "../database/schema.sql");

export const pool = new Pool(appConfig.postgres);

export async function ensureSchema() {
  const schemaSql = await fs.readFile(schemaPath, "utf8");
  await pool.query(schemaSql);
}

export async function insertLeadSubmission(lead) {
  const query = `
    INSERT INTO public.lead_submissions (
      full_name,
      phone,
      company_segment,
      revenue_range,
      whatsapp_redirect_url,
      specialist_url,
      source_page,
      user_agent,
      ip_address,
      raw_payload
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
    RETURNING id, created_at;
  `;

  const values = [
    lead.nome,
    lead.telefone,
    lead.segmento,
    lead.faturamento,
    lead.whatsappUrl,
    lead.specialistUrl ?? null,
    lead.sourcePage ?? "/",
    lead.userAgent ?? null,
    lead.ipAddress ?? null,
    JSON.stringify(lead.rawPayload ?? {}),
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
}

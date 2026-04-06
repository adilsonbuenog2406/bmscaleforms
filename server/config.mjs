import dotenv from "dotenv";

dotenv.config();

function normalizeEnvValue(value) {
  if (typeof value !== "string") {
    return value;
  }

  let normalized = value.trim();

  while (
    normalized.length >= 2 &&
    ((normalized.startsWith('"') && normalized.endsWith('"')) ||
      (normalized.startsWith("'") && normalized.endsWith("'")))
  ) {
    normalized = normalized.slice(1, -1).trim();
  }

  if (normalized.endsWith('""')) {
    normalized = normalized.slice(0, -2);
  }

  if (normalized.endsWith('"') || normalized.endsWith("'")) {
    normalized = normalized.slice(0, -1);
  }

  return normalized;
}

function getPostgresConfig() {
  const connectionString = normalizeEnvValue(process.env.POSTGRES_URL);

  if (connectionString) {
    return {
      connectionString,
      ssl: connectionString.includes("sslmode=require") ? { rejectUnauthorized: false } : false,
    };
  }

  return {
    host: normalizeEnvValue(process.env.POSTGRES_HOST),
    port: Number(normalizeEnvValue(process.env.POSTGRES_PORT) || 5432),
    user: normalizeEnvValue(process.env.POSTGRES_USER),
    password: normalizeEnvValue(process.env.POSTGRES_PASSWORD),
    database: normalizeEnvValue(process.env.POSTGRES_DATABASE),
    ssl: false,
  };
}

export const appConfig = {
  apiPort: Number(normalizeEnvValue(process.env.PORT) || normalizeEnvValue(process.env.API_PORT) || 8787),
  postgres: getPostgresConfig(),
};

import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { appConfig } from "./config.mjs";
import { ensureSchema, insertLeadSubmission, pool } from "./db.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

const REVENUE_OPTIONS = new Set([
  "Menos que 30 mil/mês",
  "30 mil a 50 mil/mês",
  "50 mil a 100 mil/mês",
  "Acima de 100 mil/mês",
]);

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

const schemaReady = ensureSchema();

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

function getClientIp(request) {
  const forwarded = request.headers["x-forwarded-for"];

  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }

  return request.socket.remoteAddress ?? null;
}

function validateLeadPayload(payload) {
  if (!payload || typeof payload !== "object") {
    return "Payload inválido.";
  }

  if (typeof payload.nome !== "string" || payload.nome.trim().length < 2) {
    return "Nome inválido.";
  }

  if (typeof payload.telefone !== "string" || payload.telefone.replace(/\D/g, "").length < 10) {
    return "Telefone inválido.";
  }

  if (typeof payload.segmento !== "string" || payload.segmento.trim().length < 2) {
    return "Segmento inválido.";
  }

  if (typeof payload.faturamento !== "string" || !REVENUE_OPTIONS.has(payload.faturamento)) {
    return "Faturamento inválido.";
  }

  if (typeof payload.whatsappUrl !== "string" || !payload.whatsappUrl.startsWith("https://wa.me/")) {
    return "URL de WhatsApp inválida.";
  }

  return null;
}

async function readJsonBody(request) {
  return await new Promise((resolve, reject) => {
    let rawBody = "";

    request.on("data", (chunk) => {
      rawBody += chunk;

      if (rawBody.length > 50_000) {
        reject(new Error("Payload excede o tamanho permitido."));
        request.destroy();
      }
    });

    request.on("end", () => {
      try {
        resolve(rawBody ? JSON.parse(rawBody) : {});
      } catch {
        reject(new Error("JSON inválido."));
      }
    });

    request.on("error", reject);
  });
}

async function handleApi(request, response, pathname) {
  await schemaReady;

  if (request.method === "GET" && pathname === "/api/health") {
    sendJson(response, 200, { ok: true });
    return;
  }

  if (request.method === "POST" && pathname === "/api/leads") {
    const payload = await readJsonBody(request);
    const validationError = validateLeadPayload(payload);

    if (validationError) {
      sendJson(response, 400, { error: validationError });
      return;
    }

    const normalizedLead = {
      nome: payload.nome.trim(),
      telefone: payload.telefone.trim(),
      segmento: payload.segmento.trim(),
      faturamento: payload.faturamento,
      whatsappUrl: payload.whatsappUrl,
      specialistUrl: typeof payload.specialistUrl === "string" ? payload.specialistUrl : null,
      sourcePage: typeof payload.sourcePage === "string" ? payload.sourcePage : "/",
      userAgent: request.headers["user-agent"] ?? null,
      ipAddress: getClientIp(request),
      rawPayload: payload,
    };

    const createdLead = await insertLeadSubmission(normalizedLead);

    sendJson(response, 201, {
      ok: true,
      leadId: createdLead.id,
      createdAt: createdLead.created_at,
    });
    return;
  }

  sendJson(response, 404, { error: "Rota da API não encontrada." });
}

async function serveStatic(response, pathname) {
  const requestedPath = pathname === "/" ? "/index.html" : pathname;
  const normalizedPath = path.normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(distDir, normalizedPath);

  try {
    const stats = await fs.stat(filePath);

    if (stats.isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }

    const content = await fs.readFile(filePath);
    const extension = path.extname(filePath).toLowerCase();

    response.writeHead(200, {
      "Content-Type": CONTENT_TYPES[extension] ?? "application/octet-stream",
    });
    response.end(content);
  } catch {
    try {
      const fallback = await fs.readFile(path.join(distDir, "index.html"));
      response.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
      });
      response.end(fallback);
    } catch {
      response.writeHead(404, {
        "Content-Type": "text/plain; charset=utf-8",
      });
      response.end("Aplicação não encontrada. Rode `npm run build` antes de iniciar o servidor.");
    }
  }
}

const server = http.createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url ?? "/", `http://${request.headers.host ?? "127.0.0.1"}`);

    if (requestUrl.pathname.startsWith("/api/")) {
      await handleApi(request, response, requestUrl.pathname);
      return;
    }

    await serveStatic(response, requestUrl.pathname);
  } catch (error) {
    console.error("Erro no servidor:", error);
    sendJson(response, 500, { error: "Erro interno ao processar a solicitação." });
  }
});

server.listen(appConfig.apiPort, () => {
  console.log(`API Bueno Maestri ouvindo em http://127.0.0.1:${appConfig.apiPort}`);
});

process.on("SIGTERM", async () => {
  await pool.end();
  server.close();
});

process.on("SIGINT", async () => {
  await pool.end();
  server.close();
});

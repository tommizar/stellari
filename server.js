import { createServer } from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { mappedName, normalizeEmail } from "./identity.js";

const files = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/index.html": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/game.js": ["game.js", "text/javascript; charset=utf-8"],
  "/identity.js": ["identity.js", "text/javascript; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
};

function same(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createAppServer(password, sessionSecret) {
  if (typeof password !== "string" || !password) throw new Error("Imposta STELLARI_PASSWORD.");
  if (typeof sessionSecret !== "string" || sessionSecret.length < 32) throw new Error("Imposta STELLARI_SESSION_SECRET con almeno 32 caratteri casuali.");

  const sign = email => createHmac("sha256", sessionSecret).update("stellari-session:").update(email).digest("base64url");
  const tokenFor = email => `${Buffer.from(email).toString("base64url")}.${sign(email)}`;
  const sessionFor = token => {
    if (typeof token !== "string" || token.length > 4096) return null;
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const email = Buffer.from(parts[0], "base64url").toString("utf8");
    const name = mappedName(email);
    if (!name || email !== normalizeEmail(email) || !same(parts[1], sign(email))) return null;
    return { isAuthenticated: true, email, name };
  };
  const json = (res, status, value) => {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify(value));
  };

  return createServer(async (req, res) => {
    try {
      if (req.method === "POST" && req.url === "/api/login") {
        let body = "";
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 4096) return json(res, 413, { error: "Richiesta troppo grande." });
        }
        let credentials;
        try {
          credentials = JSON.parse(body);
        } catch {
          return json(res, 400, { error: "Richiesta non valida." });
        }
        const email = normalizeEmail(credentials?.email);
        const name = mappedName(email);
        if (!name || typeof credentials?.password !== "string" || !same(credentials.password, password)) {
          return json(res, 401, { error: "Email o password non valide." });
        }
        return json(res, 200, { isAuthenticated: true, email, name, token: tokenFor(email) });
      }
      if (req.method === "GET" && req.url === "/api/session") {
        const token = req.headers.authorization?.replace(/^Bearer /, "");
        const session = sessionFor(token);
        return session ? json(res, 200, session) : json(res, 401, { error: "Sessione non valida." });
      }
      const file = req.method === "GET" && files[req.url];
      if (!file) return json(res, 404, { error: "Pagina non trovata." });
      const contents = await readFile(new URL(file[0], import.meta.url));
      res.writeHead(200, { "Content-Type": file[1], "X-Content-Type-Options": "nosniff" });
      res.end(contents);
    } catch (error) {
      console.error("Errore del server:", error);
      if (!res.headersSent) json(res, 500, { error: "Errore del server." });
      else res.destroy();
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const server = createAppServer(process.env.STELLARI_PASSWORD, process.env.STELLARI_SESSION_SECRET);
  const port = Number(process.env.PORT || 8000);
  const host = process.env.HOST || "127.0.0.1";
  server.listen(port, host, () => console.log(`Stellari disponibile su http://${host}:${port}`));
}

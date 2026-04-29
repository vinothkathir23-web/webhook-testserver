const express = require("express");
const app = express();
const { oauthAuth } = require("./oauth_server");

app.use(express.json());

// ===== Basic Auth Middleware =====
function basicAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Basic ")) {
    return res.status(401).json({ error: "Missing Basic Auth" });
  }

  const decoded = Buffer.from(auth.split(" ")[1], "base64").toString();
  const [username, password] = decoded.split(":");

  if (username !== "admin" || password !== "secret") {
    return res.status(403).json({ error: "Invalid Basic credentials" });
  }
  next();
}

// ===== Bearer Auth Middleware (static token for demo) =====
function bearerAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || auth !== "Bearer test_token_123") {
    return res.status(401).json({ error: "Invalid Bearer token" });
  }
  next();
}

// Unified handler that logs headers and body and returns them in the response
function handleWebhook(req, res, authType) {
  console.log(`✅ ${authType} webhook received`);
  console.log("--- Headers ---");
  console.log(req.headers);
  console.log("--- Body ---");
  console.log(req.body);

  // respond with headers and body echoed back for easy inspection
  res.status(200).json({
    status: "ok",
    auth: authType,
    headers: req.headers,
    body: req.body,
  });
}

// Helper to register multiple methods (POST, PUT, PATCH)
function registerWebhook(path, middlewares, authType) {
  app.post(path, ...middlewares, (req, res) => handleWebhook(req, res, authType));
  app.put(path, ...middlewares, (req, res) => handleWebhook(req, res, authType));
  app.patch(path, ...middlewares, (req, res) => handleWebhook(req, res, authType));
}

// ===== Webhook Endpoints =====
registerWebhook("/webhook/basic", [basicAuth], "basic");
registerWebhook("/webhook/bearer", [bearerAuth], "bearer");
registerWebhook("/webhook/oauth", [oauthAuth], "oauth");

// No-auth endpoint: accepts POST/PUT/PATCH without any auth
registerWebhook("/webhook/noauth", [], "none");

// Health check
app.get("/", (req, res) => res.send("Webhook server running"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

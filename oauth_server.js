const express = require('express');
const app = express();
app.use(express.json());

// Simple in-memory token for demo; can be set with OAUTH_TOKEN env var
const TOKEN = process.env.OAUTH_TOKEN || 'oauth_token_abc';
const CLIENT_ID = process.env.OAUTH_CLIENT_ID || 'client';
const CLIENT_SECRET = process.env.OAUTH_CLIENT_SECRET || 'secret';

// Middleware exported for use by the webhook server
function oauthAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || auth !== `Bearer ${TOKEN}`) {
    return res.status(401).json({ error: 'Invalid OAuth token' });
  }
  next();
}

// Token endpoint (very small, demo-only)
// Accepts POST with JSON { grant_type: 'client_credentials', client_id, client_secret }
app.post('/token', (req, res) => {
  const { grant_type, client_id, client_secret } = req.body || {};
  if (grant_type !== 'client_credentials') {
    return res.status(400).json({ error: 'unsupported_grant_type' });
  }
  if (client_id !== CLIENT_ID || client_secret !== CLIENT_SECRET) {
    return res.status(401).json({ error: 'invalid_client' });
  }

  res.json({ access_token: TOKEN, token_type: 'Bearer', expires_in: 3600 });
});

app.get('/', (req, res) => res.send('OAuth server running'));

const PORT = process.env.OAUTH_PORT || 4000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`OAuth server running on port ${PORT}`));
}

module.exports = { oauthAuth, TOKEN };

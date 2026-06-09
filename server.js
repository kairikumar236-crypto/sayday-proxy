// ============================================================
//  SayDay AI — Groq Proxy Server
//  Keeps your Groq API key secret while letting anyone use
//  your app without entering their own key.
//
//  Deploy to: Railway / Render / Fly.io (all have free tiers)
// ============================================================

const express = require('express');
const cors    = require('cors');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Your Groq API key lives in an environment variable (NEVER hardcode it) ──
const GROQ_API_KEY = process.env.GROQ_API_KEY;

if (!GROQ_API_KEY) {
  console.error('❌  GROQ_API_KEY env variable is not set. Set it before starting the server.');
  process.exit(1);
}

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json({ limit: '20mb' }));   // allow image payloads

// CORS — replace '*' with your actual website URL after you deploy
// e.g. origin: 'https://sayday.netlify.app'
app.use(cors({ origin: '*' }));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({ status: 'SayDay proxy running ✅' });
});

// ── Main proxy endpoint ───────────────────────────────────────────────────────
// The HTML will POST to /api/chat with the same body format as Groq
app.post('/api/chat', async (req, res) => {
  try {
    // Forward the request body directly to Groq (no modifications needed)
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify(req.body),
    });

    const data = await groqRes.json();

    if (!groqRes.ok) {
      return res.status(groqRes.status).json(data);
    }

    res.json(data);

  } catch (err) {
    console.error('Proxy error:', err);
    res.status(500).json({ error: { message: 'Proxy server error: ' + err.message } });
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  SayDay proxy listening on port ${PORT}`);
});

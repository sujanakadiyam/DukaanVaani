// Tiny dependency-free server: serves /public and proxies /api/understand to the
// Claude API so the API key never reaches the browser. Needs Node 18+.
const http = require('http');
const fs = require('fs');
const path = require('path');

// Minimal .env loader (no dotenv dependency).
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !line.trim().startsWith('#') && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
} catch {}

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

function readBody(req, limit = 20000) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > limit) { reject(new Error('too large')); req.destroy(); } });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

async function understand(req, res) {
  const json = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
  if (!process.env.ANTHROPIC_API_KEY) return json(501, { error: 'no_api_key' });
  let body;
  try { body = JSON.parse(await readBody(req)); } catch { return json(400, { error: 'bad_request' }); }
  if (typeof body.text !== 'string' || typeof body.system !== 'string') return json(400, { error: 'bad_request' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 400, system: body.system.slice(0, 6000), messages: [{ role: 'user', content: body.text.slice(0, 500) }] }),
    });
    const data = await r.json();
    if (!r.ok) return json(502, { error: 'llm_error', detail: data.error?.message });
    const text = (data.content || []).map((b) => b.text || '').join('');
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return json(502, { error: 'no_json' });
    json(200, JSON.parse(match[0]));
  } catch (e) {
    json(502, { error: 'llm_unreachable' });
  }
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST' && url.pathname === '/api/understand') return understand(req, res);
  if (req.method !== 'GET') { res.writeHead(405); return res.end(); }
  const rel = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const file = path.join(PUBLIC, rel);
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
}).listen(PORT, HOST, () => {
  console.log(`Voice Khata running at http://${HOST}:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) console.log('No ANTHROPIC_API_KEY set: using the basic offline parser (see README).');
});

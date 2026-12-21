const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve(__dirname, 'dist');
const FALLBACK_API_URL =
  'https://phpstack-1529799-5896323.cloudwaysapps.com/en/stg-backend/api';

function readEnvValue(key) {
  if (process.env[key]) return process.env[key];
  try {
    const envPath = path.resolve(__dirname, '.env');
    if (!fs.existsSync(envPath)) return null;
    const raw = fs.readFileSync(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const k = trimmed.slice(0, eqIdx).trim();
      if (k === key) {
        return trimmed
          .slice(eqIdx + 1)
          .trim()
          .replace(/^["']|["']$/g, '');
      }
    }
  } catch {
    return null;
  }
  return null;
}

function getProxyConfig() {
  const rawApiUrl = readEnvValue('API_BaseURLs') || FALLBACK_API_URL;
  const parsed = new URL(rawApiUrl);
  const apiPathPrefix = parsed.pathname.replace(/\/$/, '') || '/en/stg-backend/api';
  return {
    protocol: parsed.protocol || 'https:',
    hostname: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : parsed.protocol === 'http:' ? 80 : 443,
    apiPathPrefix,
  };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.wasm': 'application/wasm',
};

const PROXY_CONFIG = getProxyConfig();

function proxyRequest(req, res) {
  const isHttps = PROXY_CONFIG.protocol === 'https:';
  const transport = isHttps ? https : http;

  const headers = {
    ...req.headers,
    host: PROXY_CONFIG.hostname,
  };
  delete headers.origin;
  delete headers.referer;

  const options = {
    hostname: PROXY_CONFIG.hostname,
    port: PROXY_CONFIG.port,
    path: req.url,
    method: req.method,
    headers,
    ...(isHttps ? { servername: PROXY_CONFIG.hostname } : {}),
  };

  const proxyReq = transport.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    console.error('API proxy error:', err.message);
    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
    }
    res.end(JSON.stringify({ error: 'Upstream API request failed' }));
  });

  req.pipe(proxyReq);
}

function sendFile(res, filePath, isHead, cacheControl) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
  });
  if (isHead) {
    res.end();
    return;
  }
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(500);
    }
    res.end('Internal Server Error');
  });
  stream.pipe(res);
}

const server = http.createServer((req, res) => {
  const rawUrl = req.url || '/';
  const pathname = rawUrl.split('?')[0];

  if (
    pathname === PROXY_CONFIG.apiPathPrefix ||
    pathname.startsWith(`${PROXY_CONFIG.apiPathPrefix}/`)
  ) {
    proxyRequest(req, res);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const relativePath = decodedPath.replace(/^\/+/, '');
  const candidate = path.resolve(DIST_DIR, relativePath);

  if (candidate !== DIST_DIR && !candidate.startsWith(`${DIST_DIR}${path.sep}`)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const isHead = req.method === 'HEAD';

  fs.stat(candidate, (err, stats) => {
    if (!err && stats.isFile()) {
      const isHashedAsset = decodedPath.startsWith('/_expo/static/');
      const cacheControl = isHashedAsset
        ? 'public, max-age=31536000, immutable'
        : 'no-cache';
      sendFile(res, candidate, isHead, cacheControl);
      return;
    }

    const indexPath = path.join(DIST_DIR, 'index.html');
    fs.stat(indexPath, (indexErr, indexStats) => {
      if (!indexErr && indexStats.isFile()) {
        sendFile(res, indexPath, isHead, 'no-cache');
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found (did you run `npx expo export --platform web`?)');
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(
    `Server listening on http://0.0.0.0:${PORT} | serving ${DIST_DIR} | proxying ${PROXY_CONFIG.apiPathPrefix} -> ${PROXY_CONFIG.protocol}//${PROXY_CONFIG.hostname}:${PROXY_CONFIG.port}`
  );
});

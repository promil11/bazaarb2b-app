const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

function resolveTargetFromEnv() {
  const fallback = {
    protocol: 'https:',
    hostname: 'phpstack-1529799-5896323.cloudwaysapps.com',
    port: 443,
  };
  try {
    const envPath = path.resolve(__dirname, '../../.env');
    if (!fs.existsSync(envPath)) return fallback;
    const raw = fs.readFileSync(envPath, 'utf8');
    let apiBaseUrl = null;
    let baseUrl = null;
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      if (key === 'API_BaseURLs' && val) apiBaseUrl = val;
      if (key === 'baseURL' && val) baseUrl = val;
    }
    const candidate = apiBaseUrl || baseUrl;
    if (!candidate) return fallback;
    const parsed = new URL(candidate);
    return {
      protocol: parsed.protocol || 'https:',
      hostname: parsed.hostname || fallback.hostname,
      port: parsed.port ? Number(parsed.port) : parsed.protocol === 'http:' ? 80 : 443,
    };
  } catch {
    return fallback;
  }
}

const TARGET = resolveTargetFromEnv();
const ERROR_LOG_PATH = path.join(__dirname, 'last_error.txt');

// Clear the log file at startup
fs.writeFileSync(ERROR_LOG_PATH, '', 'utf8');

const server = http.createServer((req, res) => {
  // Add CORS headers for the browser
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Max-Age', '86400');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // Handle local error logging endpoint
  if (req.method === 'POST' && req.url === '/log-error') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      fs.appendFileSync(ERROR_LOG_PATH, `[${new Date().toISOString()}] ${body}\n---\n`, 'utf8');
      res.writeHead(200);
      res.end('Logged successfully');
    });
    return;
  }

  const targetConfig = resolveTargetFromEnv();
  const isHttps = targetConfig.protocol === 'https:';
  const transport = isHttps ? https : http;

  const options = {
    hostname: targetConfig.hostname,
    port: targetConfig.port,
    path: req.url,
    method: req.method,
    ...(isHttps ? { rejectUnauthorized: false, servername: targetConfig.hostname } : {}),
    headers: {
      ...req.headers,
      host: targetConfig.hostname, // Override host header to match target
    },
  };

  // Remove browser-specific headers that might cause the target to reject the request
  delete options.headers.origin;
  delete options.headers.referer;

  const proxyReq = transport.request(options, (proxyRes) => {
    const responseHeaders = { ...proxyRes.headers };
    delete responseHeaders['cross-origin-resource-policy'];
    delete responseHeaders['cross-origin-opener-policy'];
    delete responseHeaders['x-frame-options'];
    delete responseHeaders['access-control-allow-origin'];
    delete responseHeaders['access-control-allow-methods'];
    delete responseHeaders['access-control-allow-headers'];
    delete responseHeaders['access-control-allow-credentials'];

    responseHeaders['access-control-allow-origin'] = '*';
    responseHeaders['access-control-allow-methods'] = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
    responseHeaders['access-control-allow-headers'] = '*';

    res.writeHead(proxyRes.statusCode, responseHeaders);
    proxyRes.pipe(res);
  });

  // Pipe request body if any, and pipe response back
  req.pipe(proxyReq);

  proxyReq.on('error', (err) => {
    console.error('Proxy Error:', err);
    res.writeHead(500);
    res.end('Proxy Error');
  });
});

server.listen(8085, () => {
  console.log(`CORS Proxy running on http://localhost:8085 -> ${TARGET.protocol}//${TARGET.hostname}`);
});

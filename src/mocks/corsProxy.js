const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const TARGET_HOST = 'phpstack-1529799-5896323.cloudwaysapps.com';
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

  const options = {
    hostname: TARGET_HOST,
    port: 443,
    path: req.url,
    method: req.method,
    headers: {
      ...req.headers,
      host: TARGET_HOST, // Override host header to match target
    }
  };

  // Remove browser-specific headers that might cause the target to reject the request
  delete options.headers.origin;
  delete options.headers.referer;

  const proxyReq = https.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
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
  console.log('CORS Proxy running on http://localhost:8085');
});


const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const BACKEND_HOST = 'localhost';
const BACKEND_PORT = 8080;
const BACKEND_PREFIX = '/ssm-ordering-system-server';
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

function send(res, status, body, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': contentType });
  res.end(body);
}

function serveStatic(res, pathname) {
  let filePath = pathname === '/' ? '/index.html' : pathname;
  filePath = path.normalize(filePath).replace(/^([.][.][/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, filePath);
  if (!fullPath.startsWith(PUBLIC_DIR)) return send(res, 403, 'Forbidden');

  fs.readFile(fullPath, (err, data) => {
    if (err) return send(res, 404, 'Not Found');
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function rewriteSetCookie(setCookieHeaders) {
  if (!setCookieHeaders) return undefined;
  return setCookieHeaders.map((cookie) => {
    let rewritten = cookie.replace(/Path=\/ssm-ordering-system-server/ig, 'Path=/');
    rewritten = rewritten.replace(/;\s*Secure/ig, '');
    return rewritten;
  });
}

function proxyRequest(req, res, pathnameWithQuery) {
  const targetPath = BACKEND_PREFIX + pathnameWithQuery.replace(/^\/backend/, '');
  const options = {
    hostname: BACKEND_HOST,
    port: BACKEND_PORT,
    path: targetPath,
    method: req.method,
    headers: {
      ...req.headers,
      host: `${BACKEND_HOST}:${BACKEND_PORT}`,
      connection: 'close'
    }
  };

  const proxy = http.request(options, (proxyRes) => {
    const headers = { ...proxyRes.headers };
    if (headers['set-cookie']) headers['set-cookie'] = rewriteSetCookie(headers['set-cookie']);
    delete headers['content-encoding'];
    res.writeHead(proxyRes.statusCode || 500, headers);
    proxyRes.pipe(res);
  });

  proxy.on('error', (err) => {
    const body = JSON.stringify({
      code: 500,
      msg: '前端代理连接后端失败，请先确认 Tomcat 已启动，后端地址为 http://localhost:8080/ssm-ordering-system-server',
      error: err.message
    });
    send(res, 500, body, 'application/json; charset=utf-8');
  });

  req.pipe(proxy);
}

http.createServer((req, res) => {
  const parsed = url.parse(req.url);
  const pathname = parsed.pathname || '/';
  if (pathname.startsWith('/backend/')) {
    return proxyRequest(req, res, pathname + (parsed.search || ''));
  }
  serveStatic(res, pathname);
}).listen(PORT, () => {
  console.log(`前端已启动: http://localhost:${PORT}`);
  console.log(`代理后端: http://${BACKEND_HOST}:${BACKEND_PORT}${BACKEND_PREFIX}`);
});

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, 'dist');
const INDEX_FILE = path.join(DIST_DIR, 'index.html');
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.cjs': 'text/javascript; charset=utf-8',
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
  '.txt': 'text/plain; charset=utf-8',
};

const ASSET_PREFIXES = ['/assets/', '/sprites/', '/Frames/', '/src/', '/@', '/node_modules/'];

const IIFE_FILE = path.join(DIST_DIR, 'assets', 'app.iife.js');

function hasValidClassicBuild() {
  if (!fs.existsSync(INDEX_FILE) || !fs.existsSync(IIFE_FILE)) return false;
  try {
    const html = fs.readFileSync(INDEX_FILE, 'utf8');
    const scriptTags = html.match(/<script\b[^>]*>/gi) || [];
    const hasClassicBundle = scriptTags.some((t) => /\bsrc="\/assets\/app\.iife\.js"/i.test(t));
    const hasModuleScript = scriptTags.some((t) => /\btype="module"/i.test(t));
    return hasClassicBundle && !hasModuleScript;
  } catch {
    return false;
  }
}

if (!hasValidClassicBuild()) {
  console.log('[server] dist/ missing or outdated — running production classic-IIFE build...');
  const viteBin = path.join(__dirname, 'node_modules', 'vite', 'bin', 'vite.js');
  const buildClassicScript = path.join(__dirname, 'scripts', 'build-classic.mjs');
  try {
    if (!fs.existsSync(viteBin)) {
      throw new Error(`Vite binary not found at ${viteBin}`);
    }
    execFileSync(process.execPath, [viteBin, 'build'], { cwd: __dirname, stdio: 'inherit' });
    execFileSync(process.execPath, [buildClassicScript], { cwd: __dirname, stdio: 'inherit' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[server] Auto-build failed: ${msg}`);
    process.exit(1);
  }
}

if (!fs.existsSync(INDEX_FILE)) {
  console.error(`[server] Missing ${INDEX_FILE} after build.`);
  process.exit(1);
}

function sendText(res, status, message) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  });
  res.end(message);
}

function isAssetLike(pathname) {
  if (path.posix.extname(pathname) !== '') return true;
  return ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    sendText(res, 405, 'Method Not Allowed');
    return;
  }

  let pathname = '/';
  try {
    const reqUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    pathname = decodeURIComponent(reqUrl.pathname);
  } catch {
    sendText(res, 400, 'Bad Request');
    return;
  }

  if (pathname.includes('\0')) {
    sendText(res, 400, 'Bad Request');
    return;
  }

  // Normalize and prevent path traversal outside DIST_DIR
  const relPath = path.posix.normalize(pathname).replace(/^\/+/, '');
  const candidate = path.resolve(DIST_DIR, relPath);
  if (candidate !== DIST_DIR && !candidate.startsWith(DIST_DIR + path.sep)) {
    sendText(res, 403, 'Forbidden');
    return;
  }

  let fileToServe = candidate;
  let stat = null;
  try {
    stat = fs.statSync(fileToServe);
    if (stat.isDirectory()) {
      fileToServe = path.join(fileToServe, 'index.html');
      stat = fs.statSync(fileToServe);
    }
  } catch {
    stat = null;
  }

  if (!stat || !stat.isFile()) {
    // Strictly return 404 for missing assets (never return index.html for JS/CSS/PNG/JSON)
    if (isAssetLike(pathname)) {
      sendText(res, 404, `Not Found: ${pathname}`);
      return;
    }
    // SPA fallback for valid extensionless navigation routes
    fileToServe = INDEX_FILE;
    try {
      stat = fs.statSync(fileToServe);
    } catch {
      sendText(res, 500, 'Missing dist/index.html');
      return;
    }
  }

  const ext = path.extname(fileToServe).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const isHtml = ext === '.html' || ext === '.htm';
  const cacheControl = isHtml
    ? 'no-cache, no-store, must-revalidate'
    : 'public, max-age=300';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': String(stat.size),
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': cacheControl,
  });

  if (method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(fileToServe);
  stream.on('error', () => {
    if (!res.headersSent) {
      sendText(res, 500, 'Internal Server Error');
    } else {
      res.destroy();
    }
  });
  stream.pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`Server started on port ${PORT}. Serving dist/ from ${DIST_DIR} (classic IIFE recovery mode).`);
});

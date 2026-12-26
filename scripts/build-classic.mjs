import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const distAssetsDir = path.join(distDir, 'assets');
const distIndexPath = path.join(distDir, 'index.html');
const outfile = path.join(distAssetsDir, 'app.iife.js');

if (!fs.existsSync(distIndexPath)) {
  console.error('[build-classic] dist/index.html not found. Run vite build first.');
  process.exit(1);
}

fs.mkdirSync(distAssetsDir, { recursive: true });

const rawBase =
  process.env.GITHUB_PAGES === 'true'
    ? '/DUDU-BUBU/'
    : process.env.VITE_BASE_PATH || '/';
const base =
  rawBase === './' || rawBase === '.'
    ? './'
    : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/+$/, '/');
const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

await esbuild.build({
  entryPoints: [path.join(rootDir, 'src', 'entry-classic.tsx')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  jsx: 'automatic',
  outfile,
  minify: true,
  sourcemap: false,
  legalComments: 'none',
  define: {
    'process.env.NODE_ENV': '"production"',
    'import.meta.env.DEV': 'false',
    'import.meta.env.PROD': 'true',
    'import.meta.env.MODE': '"production"',
    'import.meta.env.BASE_URL': JSON.stringify(base),
    'import.meta': JSON.stringify({
      env: { DEV: false, PROD: true, MODE: 'production', BASE_URL: base },
    }),
  },
  loader: {
    '.png': 'file',
    '.jpg': 'file',
    '.jpeg': 'file',
    '.svg': 'file',
    '.webp': 'file',
  },
});

const iifeCode = fs.readFileSync(outfile, 'utf8');
if (/\bimport\.meta\b/.test(iifeCode)) {
  console.error('[build-classic] Unreplaced import.meta remained in dist/assets/app.iife.js');
  process.exit(1);
}

let html = fs.readFileSync(distIndexPath, 'utf8');

// Remove crossorigin attribute from compiled stylesheet links so classic same-origin loading works reliably
html = html.replace(
  /<link\s+([^>]*rel="stylesheet"[^>]*?)\s+crossorigin(?:="[^"]*")?([^>]*)>/gi,
  '<link $1$2>'
);

// Ensure compiled Tailwind CSS emitted as a dynamic chunk (e.g. dist/assets/src-*.css) is linked in <head>
const cssFiles = fs
  .readdirSync(distAssetsDir)
  .filter((name) => name.toLowerCase().endsWith('.css'))
  .sort();
for (const cssFile of cssFiles) {
  const href = `${base}assets/${cssFile}`;
  if (!html.includes(`href="${href}"`)) {
    html = html.replace('</head>', `    <link rel="stylesheet" href="${href}" />\n  </head>`);
  }
}

// Replace module entry script (and any modulepreload hints) with classic deferred IIFE bundle
html = html.replace(/<link\s+rel="modulepreload"[^>]*>\s*/gi, '');
html = html.replace(
  /<script\b(?=[^>]*\btype="module")[^>]*\bsrc="[^"]*assets\/index-[^"]+\.js"[^>]*><\/script>/gi,
  `<script defer src="${base}assets/app.iife.js"></script>`
);

// Remove any remaining inline or external <script type="module"> blocks emitted into dist/index.html
html = html.replace(/<script\b[^>]*\btype="module"[^>]*>[\s\S]*?<\/script>\s*/gi, '');

// Inspect only actual HTML opening <script ...> and <link ...> tags (ignore inline classic JS string literals)
const scriptAndLinkTags = html.match(/<(?:script|link)\b[^>]*>/gi) || [];
const forbiddenInTags = ['/@vite/client', '/@react-refresh', '/src/main.tsx', 'html-proxy', 'type="module"'];
for (const tag of scriptAndLinkTags) {
  for (const token of forbiddenInTags) {
    if (tag.toLowerCase().includes(token.toLowerCase())) {
      console.error(`[build-classic] Forbidden token "${token}" remained in HTML tag: ${tag}`);
      process.exit(1);
    }
  }
  if (/^<script\b/i.test(tag) && /\bcrossorigin\b/i.test(tag)) {
    console.error(`[build-classic] Forbidden crossorigin on script tag: ${tag}`);
    process.exit(1);
  }
  if (/^<link\b/i.test(tag) && /rel="stylesheet"/i.test(tag) && /\bcrossorigin\b/i.test(tag)) {
    console.error(`[build-classic] Forbidden crossorigin on stylesheet tag: ${tag}`);
    process.exit(1);
  }
}

const expectedScriptRe = new RegExp(`^<script\\b[^>]*\\bsrc="${escapeRegExp(base)}assets\\/app\\.iife\\.js"`, 'i');
if (!scriptAndLinkTags.some((t) => expectedScriptRe.test(t))) {
  console.error(`[build-classic] Expected classic <script defer src="${base}assets/app.iife.js"></script> tag was not found in dist/index.html.`);
  process.exit(1);
}

const expectedCssRe = new RegExp(`^<link\\b[^>]*rel="stylesheet"[^>]*href="${escapeRegExp(base)}assets\\/`, 'i');
if (cssFiles.length > 0 && !scriptAndLinkTags.some((t) => expectedCssRe.test(t))) {
  console.error(`[build-classic] Expected compiled stylesheet <link rel="stylesheet" href="${base}assets/..."> tag was not found in dist/index.html.`);
  process.exit(1);
}

fs.writeFileSync(distIndexPath, html, 'utf8');
const stat = fs.statSync(outfile);
console.log(
  `[build-classic] Wrote dist/assets/app.iife.js (${stat.size} bytes, base=${base}), linked ${cssFiles.length} CSS file(s), and updated dist/index.html (classic IIFE, no type="module").`
);

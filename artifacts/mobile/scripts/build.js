const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");

function log(msg) {
  console.log(`[build] ${msg}`);
}

function run(cmd, opts = {}) {
  log(`Running: ${cmd}`);
  execSync(cmd, { stdio: "inherit", cwd: projectRoot, ...opts });
}

async function main() {
  log("Starting Albayaan Hub web/PWA build...");

  // Clean dist
  const distDir = path.join(projectRoot, "dist");
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true });
    log("Cleaned dist/");
  }

  // Export web bundle
  run("pnpm exec expo export --platform web --output-dir dist");

  // Write service worker
  const swContent = `
const CACHE_NAME = 'albayaan-hub-v1';
const STATIC_ASSETS = ['/'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
`.trim();

  fs.writeFileSync(path.join(distDir, "sw.js"), swContent);
  log("Service worker written");

  // Write manifest.json
  const manifest = {
    name: "Albayaan Hub",
    short_name: "Albayaan",
    description: "Multi-business management dashboard for Albayaan Online College, Royal Homes, AAMA Design & more.",
    start_url: "/",
    display: "standalone",
    background_color: "#070B14",
    theme_color: "#3B82F6",
    orientation: "portrait",
    lang: "en",
    icons: [
      { src: "/assets/images/icon.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
      { src: "/assets/images/icon.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
    ],
    categories: ["business", "productivity", "education"],
    shortcuts: [
      { name: "Dashboard", url: "/", icons: [{ src: "/assets/images/icon.png", sizes: "96x96" }] },
      { name: "College", url: "/(tabs)/college", icons: [{ src: "/assets/images/icon.png", sizes: "96x96" }] }
    ]
  };

  fs.writeFileSync(path.join(distDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  log("manifest.json written");

  // Inject SW registration + manifest link into index.html
  const indexPath = path.join(distDir, "index.html");
  if (fs.existsSync(indexPath)) {
    let html = fs.readFileSync(indexPath, "utf8");

    if (!html.includes("manifest.json")) {
      html = html.replace(
        "</head>",
        `  <link rel="manifest" href="/manifest.json" />\n  <meta name="theme-color" content="#3B82F6" />\n  <meta name="mobile-web-app-capable" content="yes" />\n  <meta name="apple-mobile-web-app-capable" content="yes" />\n  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />\n  <meta name="apple-mobile-web-app-title" content="Albayaan Hub" />\n  <link rel="apple-touch-icon" href="/assets/images/icon.png" />\n</head>`
      );
    }

    if (!html.includes("sw.js")) {
      html = html.replace(
        "</body>",
        `  <script>if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js'); }); }</script>\n</body>`
      );
    }

    fs.writeFileSync(indexPath, html);
    log("index.html patched with PWA metadata");
  }

  log("Build complete! Output: dist/");
  log("Deploy with: pnpm serve");
}

main().catch((err) => {
  console.error("Build failed:", err.message);
  process.exit(1);
});

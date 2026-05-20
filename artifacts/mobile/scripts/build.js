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

// ─── App details ────────────────────────────────────────────────────────────
const APP = {
  name: "work.al'bayaan.",
  shortName: "Al-Bayaan hub",
  description: "Professional educational mobile web application for teachers and job opportunities.",
  themeColor: "#0d47a1",
  backgroundColor: "#ffffff",
  display: "standalone",
  orientation: "portrait",
  lang: "en",
  startUrl: "/",
  categories: ["education", "productivity"],
};

// All required icon sizes
const ICON_SIZES = [72, 96, 128, 144, 152, 192, 384, 512];

// ─── Icon generation ─────────────────────────────────────────────────────────
async function generateIcons(distDir) {
  const sharp = require("sharp");
  const iconsDir = path.join(distDir, "icons");
  fs.mkdirSync(iconsDir, { recursive: true });

  const sourceIcon = path.join(projectRoot, "assets", "images", "icon.png");
  if (!fs.existsSync(sourceIcon)) {
    throw new Error(`Source icon not found: ${sourceIcon}`);
  }

  log(`Generating ${ICON_SIZES.length} icon sizes from ${sourceIcon}...`);

  await Promise.all(
    ICON_SIZES.map(async (size) => {
      const outPath = path.join(iconsDir, `icon-${size}x${size}.png`);
      await sharp(sourceIcon)
        .resize(size, size, { fit: "contain", background: { r: 13, g: 71, b: 161, alpha: 1 } })
        .png({ quality: 95 })
        .toFile(outPath);
      log(`  ✓ icon-${size}x${size}.png`);
    })
  );

  // Also copy 192 and 512 as maskable with white background for Android adaptive icons
  await Promise.all([192, 512].map(async (size) => {
    const outPath = path.join(iconsDir, `icon-${size}x${size}-maskable.png`);
    await sharp(sourceIcon)
      .resize(Math.round(size * 0.8), Math.round(size * 0.8), { fit: "contain", background: { r: 13, g: 71, b: 161, alpha: 1 } })
      .extend({
        top: Math.round(size * 0.1),
        bottom: Math.round(size * 0.1),
        left: Math.round(size * 0.1),
        right: Math.round(size * 0.1),
        background: { r: 13, g: 71, b: 161, alpha: 1 },
      })
      .png({ quality: 95 })
      .toFile(outPath);
    log(`  ✓ icon-${size}x${size}-maskable.png`);
  }));

  // Copy original icon to icons folder
  fs.copyFileSync(sourceIcon, path.join(iconsDir, "icon.png"));
  log("  ✓ icon.png (original 1024x1024)");

  log(`Icons generated → dist/icons/`);
  return iconsDir;
}

// ─── manifest.json ───────────────────────────────────────────────────────────
function writeManifest(distDir) {
  const icons = [
    ...ICON_SIZES.map((size) => ({
      src: `/icons/icon-${size}x${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
      purpose: "any",
    })),
    { src: "/icons/icon-192x192-maskable.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
    { src: "/icons/icon-512x512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    { src: "/icons/icon.png", sizes: "1024x1024", type: "image/png", purpose: "any" },
  ];

  const manifest = {
    name: APP.name,
    short_name: APP.shortName,
    description: APP.description,
    start_url: APP.startUrl,
    scope: "/",
    display: APP.display,
    orientation: APP.orientation,
    background_color: APP.backgroundColor,
    theme_color: APP.themeColor,
    lang: APP.lang,
    categories: APP.categories,
    prefer_related_applications: false,
    icons,
    screenshots: [
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        form_factor: "narrow",
        label: "Al-Bayaan Dashboard",
      },
    ],
    shortcuts: [
      {
        name: "Dashboard",
        short_name: "Home",
        description: "Go to main dashboard",
        url: "/",
        icons: [{ src: "/icons/icon-96x96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "College",
        short_name: "College",
        description: "Student management",
        url: "/#college",
        icons: [{ src: "/icons/icon-96x96.png", sizes: "96x96", type: "image/png" }],
      },
    ],
    related_applications: [],
  };

  fs.writeFileSync(path.join(distDir, "manifest.json"), JSON.stringify(manifest, null, 2));
  log("manifest.json written");
}

// ─── service-worker.js ───────────────────────────────────────────────────────
function writeServiceWorker(distDir, jsBundle) {
  const safeName = APP.name.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  const sw = `// Albayaan Hub — Service Worker
// Generated: ${new Date().toISOString()}

const CACHE_VERSION = 'v2';
const CACHE_NAME = 'albayaan-hub-' + CACHE_VERSION;
const STATIC_CACHE = 'albayaan-static-' + CACHE_VERSION;
const DYNAMIC_CACHE = 'albayaan-dynamic-' + CACHE_VERSION;

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  ${jsBundle ? `'${jsBundle}',` : ""}
  '/icons/icon-72x72.png',
  '/icons/icon-96x96.png',
  '/icons/icon-128x128.png',
  '/icons/icon-144x144.png',
  '/icons/icon-152x152.png',
  '/icons/icon-192x192.png',
  '/icons/icon-192x192-maskable.png',
  '/icons/icon-384x384.png',
  '/icons/icon-512x512.png',
  '/icons/icon-512x512-maskable.png',
];

// ── Install: precache all static assets ──────────────────────────────────────
self.addEventListener('install', (event) => {
  console.log('[SW] Installing v' + CACHE_VERSION);
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      console.log('[SW] Precaching', PRECACHE_URLS.length, 'urls');
      return cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: 'reload' })));
    }).then(() => self.skipWaiting())
  );
});

// ── Activate: clean old caches ───────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating v' + CACHE_VERSION);
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('albayaan-') && key !== STATIC_CACHE && key !== DYNAMIC_CACHE)
          .map((key) => {
            console.log('[SW] Deleting old cache:', key);
            return caches.delete(key);
          })
      )
    ).then(() => self.clients.claim())
  );
});

// ── Fetch: stale-while-revalidate for HTML, cache-first for assets ───────────
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip cross-origin requests
  if (url.origin !== self.location.origin) return;

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  const isHtml = request.headers.get('accept')?.includes('text/html');
  const isAsset = /\\/_expo\\/|\\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$/.test(url.pathname);

  if (isHtml) {
    // HTML: network-first, fallback to cache
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
  } else if (isAsset) {
    // Static assets: cache-first (immutable)
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          const clone = response.clone();
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
          return response;
        });
      })
    );
  } else {
    // Everything else: stale-while-revalidate
    event.respondWith(
      caches.open(DYNAMIC_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const networkFetch = fetch(request).then((response) => {
            cache.put(request, response.clone());
            return response;
          });
          return cached || networkFetch;
        })
      )
    );
  }
});

// ── Push notifications placeholder ───────────────────────────────────────────
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? {};
  const title = data.title || '${safeName}';
  const options = {
    body: data.body || 'You have a new notification',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    data: { url: data.url || '/' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data?.url || '/'));
});
`;

  fs.writeFileSync(path.join(distDir, "service-worker.js"), sw);
  // Also keep sw.js as alias for backward compatibility
  fs.writeFileSync(path.join(distDir, "sw.js"), sw);
  log("service-worker.js + sw.js written");
}

// ─── Patch index.html ────────────────────────────────────────────────────────
function patchIndexHtml(distDir) {
  const indexPath = path.join(distDir, "index.html");
  if (!fs.existsSync(indexPath)) {
    log("WARN: index.html not found, skipping HTML patch");
    return;
  }

  let html = fs.readFileSync(indexPath, "utf8");

  // Remove any existing injected blocks from previous builds
  html = html.replace(/<!-- PWA:START -->[\s\S]*?<!-- PWA:END -->/g, "");

  const pwaMeta = `<!-- PWA:START -->
  <!-- Primary meta tags -->
  <meta name="application-name" content="${APP.name}" />
  <meta name="description" content="${APP.description}" />
  <meta name="keywords" content="education, teachers, jobs, Islamic, Al-Bayaan, learning, productivity" />
  <meta name="author" content="Al-Bayaan" />
  <meta name="robots" content="index, follow" />

  <!-- PWA / Theme -->
  <meta name="theme-color" content="${APP.themeColor}" />
  <meta name="background-color" content="${APP.backgroundColor}" />

  <!-- Web App Manifest -->
  <link rel="manifest" href="/manifest.json" />

  <!-- iOS / Apple -->
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="${APP.shortName}" />
  <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png" />
  <link rel="apple-touch-icon" sizes="144x144" href="/icons/icon-144x144.png" />
  <link rel="apple-touch-icon" sizes="128x128" href="/icons/icon-128x128.png" />
  <link rel="apple-touch-icon" sizes="96x96"   href="/icons/icon-96x96.png" />
  <link rel="apple-touch-icon" sizes="72x72"   href="/icons/icon-72x72.png" />
  <link rel="apple-touch-icon"                  href="/icons/icon-152x152.png" />

  <!-- Android / Chrome -->
  <meta name="mobile-web-app-capable" content="yes" />
  <link rel="icon" type="image/png" sizes="512x512" href="/icons/icon-512x512.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192x192.png" />
  <link rel="icon" type="image/png" sizes="128x128" href="/icons/icon-128x128.png" />
  <link rel="icon" type="image/png" sizes="96x96"   href="/icons/icon-96x96.png" />
  <link rel="icon" type="image/png" sizes="72x72"   href="/icons/icon-72x72.png" />

  <!-- MS Tiles -->
  <meta name="msapplication-TileColor" content="${APP.themeColor}" />
  <meta name="msapplication-TileImage" content="/icons/icon-144x144.png" />
  <meta name="msapplication-config" content="none" />

  <!-- Open Graph -->
  <meta property="og:type"        content="website" />
  <meta property="og:url"         content="/" />
  <meta property="og:title"       content="${APP.name}" />
  <meta property="og:description" content="${APP.description}" />
  <meta property="og:image"       content="/icons/icon-512x512.png" />

  <!-- Twitter Card -->
  <meta name="twitter:card"        content="summary_large_image" />
  <meta name="twitter:title"       content="${APP.name}" />
  <meta name="twitter:description" content="${APP.description}" />
  <meta name="twitter:image"       content="/icons/icon-512x512.png" />

  <!-- Service Worker Registration -->
  <script>
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker
          .register('/service-worker.js')
          .then(function (reg) {
            console.log('[App] Service worker registered:', reg.scope);
          })
          .catch(function (err) {
            console.warn('[App] Service worker failed:', err);
          });
      });
    }
  </script>
<!-- PWA:END -->`;

  // Strip any old manifest/PWA meta that expo injected to avoid duplicates
  html = html
    .replace(/<link rel="manifest"[^>]*>/g, "")
    .replace(/<meta name="theme-color"[^>]*>/g, "")
    .replace(/<meta name="mobile-web-app-capable"[^>]*>/g, "")
    .replace(/<meta name="apple-mobile-web-app-capable"[^>]*>/g, "")
    .replace(/<meta name="apple-mobile-web-app-status-bar-style"[^>]*>/g, "")
    .replace(/<meta name="apple-mobile-web-app-title"[^>]*>/g, "")
    .replace(/<link rel="apple-touch-icon"[^>]*>/g, "")
    .replace(/<script>if \('serviceWorker'[\s\S]*?<\/script>/g, "");

  // Fix the title
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${APP.name}</title>`);

  // Inject before </head>
  html = html.replace("</head>", `${pwaMeta}\n</head>`);

  fs.writeFileSync(indexPath, html);
  log("index.html patched with complete PWA metadata");
}

// ─── Main ────────────────────────────────────────────────────────────────────
async function main() {
  log("═══════════════════════════════════════════════════");
  log("  Albayaan Hub — Full PWA Build");
  log("═══════════════════════════════════════════════════");

  // Clean dist
  const distDir = path.join(projectRoot, "dist");
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true });
    log("Cleaned dist/");
  }

  // Step 1: Expo web export
  log("\n[1/4] Exporting Expo web bundle...");
  run("pnpm exec expo export --platform web --output-dir dist");

  // Step 2: Generate icons
  log("\n[2/4] Generating icons...");
  await generateIcons(distDir);

  // Step 3: Find the JS bundle path for precaching
  let jsBundlePath = null;
  const staticJsDir = path.join(distDir, "_expo", "static", "js", "web");
  if (fs.existsSync(staticJsDir)) {
    const bundles = fs.readdirSync(staticJsDir).filter((f) => f.endsWith(".js"));
    if (bundles.length > 0) {
      jsBundlePath = `/_expo/static/js/web/${bundles[0]}`;
    }
  }

  // Step 4: Write PWA files
  log("\n[3/4] Writing PWA files...");
  writeManifest(distDir);
  writeServiceWorker(distDir, jsBundlePath);

  // Step 5: Patch HTML
  log("\n[4/4] Patching index.html...");
  patchIndexHtml(distDir);

  // Summary
  log("\n═══════════════════════════════════════════════════");
  log("  Build complete!");
  log(`  Output: ${distDir}`);
  log("");
  log("  Files created:");
  log("  ├── dist/index.html       — patched with all PWA meta tags");
  log("  ├── dist/manifest.json    — full PWA manifest for PWABuilder");
  log("  ├── dist/service-worker.js— comprehensive offline service worker");
  log("  ├── dist/sw.js            — alias for service-worker.js");
  log("  └── dist/icons/           — all 8 sizes + 2 maskable variants");
  ICON_SIZES.forEach((s) => log(`       ├── icon-${s}x${s}.png`));
  log("       ├── icon-192x192-maskable.png");
  log("       └── icon-512x512-maskable.png");
  log("");
  log("  ✓ Ready for PWABuilder APK generation");
  log("    → pwabuilder.com → enter your deployed URL → Build APK");
  log("═══════════════════════════════════════════════════");
}

main().catch((err) => {
  console.error("\n[build] FAILED:", err.message);
  process.exit(1);
});

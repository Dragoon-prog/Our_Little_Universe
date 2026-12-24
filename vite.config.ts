import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

const KNOWN_ROUTES: Record<string, string> = {
  '/': '/index.html',
  '/index.html': '/index.html',
  '/worlds/ocean': '/worlds/ocean/index.html',
  '/worlds/ocean/': '/worlds/ocean/index.html',
  '/worlds/ocean/index.html': '/worlds/ocean/index.html',
  '/worlds/sunflower': '/worlds/sunflower/index.html',
  '/worlds/sunflower/': '/worlds/sunflower/index.html',
  '/worlds/sunflower/index.html': '/worlds/sunflower/index.html',
  '/worlds/smiski': '/worlds/smiski/index.html',
  '/worlds/smiski/': '/worlds/smiski/index.html',
  '/worlds/smiski/index.html': '/worlds/smiski/index.html',
  '/404': '/404.html',
  '/404.html': '/404.html',
};

function mpaFallbackPlugin(): Plugin {
  return {
    name: 'mpa-clean-routes',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || '/';
        const pathname = rawUrl.split('?')[0].split('#')[0];

        // Allow Vite internal paths, API routes, source modules, and static assets through.
        if (
          pathname.startsWith('/@') ||
          pathname.startsWith('/src/') ||
          pathname.startsWith('/node_modules/') ||
          pathname.startsWith('/assets/') ||
          pathname.startsWith('/api/') ||
          pathname.startsWith('/__') ||
          pathname === '/favicon.ico'
        ) {
          return next();
        }

        // Exact known page route
        if (KNOWN_ROUTES[pathname]) {
          req.url = KNOWN_ROUTES[pathname] + (rawUrl.includes('?') ? rawUrl.slice(rawUrl.indexOf('?')) : '');
          return next();
        }

        // If it looks like a file request with an extension (e.g. .js, .css, .png, .svg, .wasm)
        const lastSegment = pathname.split('/').pop() || '';
        if (lastSegment.includes('.')) {
          return next();
        }

        // Unknown route: serve 404.html through Vite transform with 404 status
        const notFoundPath = path.resolve(__dirname, '404.html');
        if (fs.existsSync(notFoundPath)) {
          const html = fs.readFileSync(notFoundPath, 'utf-8');
          server.transformIndexHtml(rawUrl, html).then(
            (transformed) => {
              res.statusCode = 404;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.end(transformed);
            },
            () => next(),
          );
          return;
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || '/';
        const pathname = rawUrl.split('?')[0].split('#')[0];
        if (KNOWN_ROUTES[pathname]) {
          req.url = KNOWN_ROUTES[pathname];
          return next();
        }
        const lastSegment = pathname.split('/').pop() || '';
        if (lastSegment.includes('.') || pathname.startsWith('/assets/')) {
          return next();
        }
        const notFoundDist = path.resolve(__dirname, 'dist/404.html');
        if (fs.existsSync(notFoundDist)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(fs.readFileSync(notFoundDist, 'utf-8'));
          return;
        }
        next();
      });
    },
  };
}

function normalizeBasePath(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed || trimmed === './') {
    return './';
  }
  if (trimmed === '/') {
    return '/';
  }
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export default defineConfig(({ command }) => {
  return {
    base: command === 'build' ? normalizeBasePath(process.env.VITE_BASE_PATH) : '/',
    appType: 'mpa' as const,
    plugins: [
      mpaFallbackPlugin(),
      react(),
      tailwindcss(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          ocean: path.resolve(__dirname, 'worlds/ocean/index.html'),
          sunflower: path.resolve(__dirname, 'worlds/sunflower/index.html'),
          smiski: path.resolve(__dirname, 'worlds/smiski/index.html'),
          notFound: path.resolve(__dirname, '404.html'),
        },
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react', 'three', 'gsap'],
    },
    resolve: {
      dedupe: ['react', 'react-dom', 'three'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

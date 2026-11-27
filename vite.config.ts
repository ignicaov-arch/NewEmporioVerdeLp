import { readFileSync } from 'fs';
import { resolve } from 'path';
import { defineConfig, type Plugin } from 'vite';

const CLEAN_MPA_ROUTES = new Set(['/linkbio', '/privacidade', '/termos']);
const REVIEWS_JSON_PATH = resolve(__dirname, 'public/data/google-reviews.json');

function handleMpaOrApi(
  req: { url?: string },
  res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (b: string) => void }
): boolean {
  if (!req.url) return false;
  const [pathname, query] = req.url.split('?');
  const normalized = pathname.replace(/\/+$/, '');
  if (normalized === '/api/google-reviews') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(readFileSync(REVIEWS_JSON_PATH, 'utf8'));
    return true;
  }
  if (CLEAN_MPA_ROUTES.has(normalized)) {
    req.url = `${normalized}/index.html${query ? `?${query}` : ''}`;
  }
  return false;
}

function mpaCleanUrls(): Plugin {
  return {
    name: 'mpa-clean-urls',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!handleMpaOrApi(req, res)) next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!handleMpaOrApi(req, res)) next();
      });
    }
  };
}

export default defineConfig({
  base: '/',
  appType: 'mpa',
  plugins: [mpaCleanUrls()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        linkbio: resolve(__dirname, 'linkbio/index.html'),
        privacidade: resolve(__dirname, 'privacidade/index.html'),
        termos: resolve(__dirname, 'termos/index.html'),
        notFound: resolve(__dirname, '404.html')
      }
    }
  }
});

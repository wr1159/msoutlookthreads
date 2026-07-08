import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Dev-only middleware that serves the Vercel serverless function in `api/` so
// `npm run dev` exercises the real `/api/feed` proxy (live Threads fetching),
// not just the client demo fallback. In production Vercel runs the function.
function apiDevServer(): Plugin {
  return {
    name: 'api-dev-server',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/feed')) return next();
        try {
          const url = new URL(req.url, 'http://localhost');
          const query = Object.fromEntries(url.searchParams);
          const mod = await server.ssrLoadModule('/api/feed.ts');
          const vReq = { query, headers: req.headers, method: req.method };
          const vRes = {
            setHeader: (k: string, v: string) => res.setHeader(k, v),
            status(code: number) {
              res.statusCode = code;
              return this;
            },
            json(obj: unknown) {
              res.setHeader('content-type', 'application/json');
              res.end(JSON.stringify(obj));
              return this;
            },
          };
          await mod.default(vReq, vRes);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('content-type', 'application/json');
          res.end(
            JSON.stringify({
              posts: [],
              demo: true,
              reason: `Dev API error: ${err instanceof Error ? err.message : String(err)}`,
            }),
          );
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiDevServer()],
});

import type { IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

/**
 * Monta `/api/invitation` en el dev server con el mismo handler que usa Vercel,
 * para que `pnpm dev` y los e2e se comporten igual que producción.
 */
function invitationApiPlugin(): Plugin {
  return {
    name: 'cumple-invitation-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? '').split('?')[0];
        if (pathname !== '/api/invitation' && pathname !== '/api/invitation/') {
          next();
          return;
        }
        void (async () => {
          try {
            const mod = await server.ssrLoadModule('/api/invitation.ts');
            const handler = mod.default as unknown as (
              request: IncomingMessage,
              response: ServerResponse,
            ) => Promise<void>;
            await handler(req, res);
          } catch (error) {
            console.error('[dev/api/invitation] failed', error);
            if (!res.headersSent) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify({ error: 'Error interno de la API de invitación.' }));
            }
          }
        })();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Los e2e fuerzan modo local (sin base compartida) para ser deterministas
  // aunque exista `.env` o el shell tenga DATABASE_URL exportado.
  if (process.env.CUMPLE_E2E_LOCAL === '1') {
    delete process.env.DATABASE_URL;
    delete process.env.DIRECT_URL;
  } else {
    // Carga DATABASE_URL / DIRECT_URL desde .env para el middleware local.
    const env = loadEnv(mode, process.cwd(), '');
    for (const key of ['DATABASE_URL', 'DIRECT_URL'] as const) {
      if (!process.env[key] && env[key]) process.env[key] = env[key];
    }
  }

  return {
    plugins: [react(), invitationApiPlugin()],
    test: {
      environment: 'jsdom',
      include: ['tests/unit/**/*.test.{ts,tsx}'],
    },
  };
});

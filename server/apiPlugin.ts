import type { Plugin, Connect } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { addThought, deleteThought, getBrainData, getTelemetry } from './realData';

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 32_768) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function registerApiMiddleware(middlewares: Connect.Server) {
  middlewares.use(async (req, res, next) => {
    const urlStr = req.url || '';
    if (!urlStr.startsWith('/api/')) {
      return next();
    }

    const parsedUrl = new URL(urlStr, 'http://127.0.0.1');
    const pathname = parsedUrl.pathname;

    try {
      if (req.method === 'GET' && pathname === '/api/brain-data') {
        const refresh = parsedUrl.searchParams.get('refresh') === '1';
        const data = await getBrainData(refresh);
        return sendJson(res, 200, data);
      }

      if (req.method === 'GET' && pathname === '/api/telemetry') {
        const data = await getTelemetry();
        return sendJson(res, 200, data);
      }

      if (req.method === 'POST' && pathname === '/api/thoughts') {
        const body = await readJsonBody(req);
        const label = typeof body.label === 'string' ? body.label : '';
        const note = typeof body.note === 'string' ? body.note : '';
        const created = await addThought(label, note);
        return sendJson(res, 201, { thought: created });
      }

      if (req.method === 'DELETE' && pathname.startsWith('/api/thoughts/')) {
        const id = decodeURIComponent(pathname.slice('/api/thoughts/'.length));
        const ok = await deleteThought(id);
        return sendJson(res, ok ? 200 : 404, { deleted: ok, id });
      }

      return sendJson(res, 404, { error: 'Unknown API endpoint' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Internal server error';
      return sendJson(res, 400, { error: message });
    }
  });
}

export function apiPlugin(): Plugin {
  return {
    name: 'second-brain-api-plugin',
    configureServer(server) {
      registerApiMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      registerApiMiddleware(server.middlewares);
    },
  };
}

import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { buildSatireBrainData, buildSatireTelemetry, scrubText } from './satireData.mjs';

const PORT = Number(process.env.PORT || 3077);
const DIST_DIR = path.resolve(process.env.DIST_DIR || '/app/dist');
const DATA_DIR = path.resolve(process.env.DATA_DIR || '/app/data');
const THOUGHTS_PATH = path.join(DATA_DIR, 'thoughts.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 32_768) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

async function readThoughts() {
  try {
    const raw = await fs.readFile(THOUGHTS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeThoughts(list) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${THOUGHTS_PATH}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(list, null, 2), 'utf8');
  await fs.rename(tmp, THOUGHTS_PATH);
}

async function serveStatic(res, reqPathname) {
  let rel = reqPathname === '/' ? '/index.html' : reqPathname;
  let fullPath = path.resolve(DIST_DIR, `.${rel}`);
  if (!fullPath.startsWith(DIST_DIR)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }
  try {
    const st = await fs.stat(fullPath);
    if (st.isDirectory()) fullPath = path.join(fullPath, 'index.html');
  } catch {
    fullPath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(fullPath).toLowerCase();
  res.statusCode = 200;
  res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
  if (reqPathname.startsWith('/assets/')) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else {
    res.setHeader('Cache-Control', 'no-cache');
  }
  createReadStream(fullPath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
  const pathname = parsedUrl.pathname;

  try {
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, host: 'APEX-MIND-01' });
    }
    if (req.method === 'GET' && pathname === '/api/brain-data') {
      const thoughts = await readThoughts();
      return sendJson(res, 200, buildSatireBrainData(thoughts));
    }
    if (req.method === 'GET' && pathname === '/api/telemetry') {
      return sendJson(res, 200, buildSatireTelemetry());
    }
    if (req.method === 'POST' && pathname === '/api/thoughts') {
      const body = await readJsonBody(req);
      const cleanLabel = scrubText(typeof body.label === 'string' ? body.label : '').slice(0, 100);
      if (!cleanLabel) return sendJson(res, 400, { error: 'Thought text cannot be empty' });
      const cleanNote =
        scrubText(typeof body.note === 'string' ? body.note : '').slice(0, 260) ||
        'Monetizable alpha fragment injected into wealth cortex.';
      const thoughts = await readThoughts();
      const entry = {
        id: `thought-${Date.now().toString(36)}`,
        label: cleanLabel,
        note: cleanNote,
        createdAt: new Date().toISOString(),
        tags: ['thought', 'alpha'],
      };
      thoughts.unshift(entry);
      await writeThoughts(thoughts);
      return sendJson(res, 201, {
        thought: {
          id: entry.id,
          label: entry.label,
          kind: 'thought',
          category: 'thought',
          summary: entry.note,
          openIssues: 0,
          closedIssues: 0,
          issueSamples: [],
          recentCommits: [],
          tags: entry.tags,
          featuredIn3D: true,
          activityScore: 2.8,
          createdAt: entry.createdAt,
        },
      });
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/thoughts/')) {
      const id = decodeURIComponent(pathname.slice('/api/thoughts/'.length));
      const thoughts = await readThoughts();
      const next = thoughts.filter((t) => t.id !== id);
      if (next.length === thoughts.length) {
        return sendJson(res, 404, { deleted: false, id });
      }
      await writeThoughts(next);
      return sendJson(res, 200, { deleted: true, id });
    }
    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'Unknown API endpoint' });
    }
    return await serveStatic(res, pathname);
  } catch (err) {
    return sendJson(res, 500, { error: err instanceof Error ? err.message : 'Internal error' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Second Brain Cockpit (APEX-MIND-01) listening on http://0.0.0.0:${PORT}`);
});

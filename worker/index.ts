// Cloudflare Worker entrypoint for Second Brain Cockpit.
// 100% synthetic satirical CryptoBro, SMMA agency, and dropshipping data. Zero personal data, stateless writes.
// @ts-expect-error ESM satire data module
import { buildSatireBrainData, buildSatireTelemetry, scrubText } from '../server/satireData.mjs';

const DEFAULT_THOUGHTS = [
  {
    id: 'thought-lambo-thumb',
    label: 'Rent Lambo for Thumbnail',
    note: 'Need 2-hour exotic rental to film 47 shorts about escaping the 9-to-5 matrix.',
    createdAt: '2026-12-08T04:01:00Z',
    tags: ['content', 'flex'],
  },
  {
    id: 'thought-4am-watch',
    label: 'Fake 4AM Watch Photo',
    note: 'Set watch forward 4 hours, photograph next to ice water, caption: While they sleep.',
    createdAt: '2026-12-08T04:15:00Z',
    tags: ['mindset', 'optics'],
  },
  {
    id: 'thought-brain-presale',
    label: 'Launch $BRAIN Presale',
    note: 'Zero utility governance token for holders of the Inner Circle Platinum Mastermind.',
    createdAt: '2026-12-08T05:30:00Z',
    tags: ['crypto', 'alpha'],
  },
  {
    id: 'thought-skool-hike',
    label: 'Raise Skool to $1,997/mo',
    note: "Doubling the price doubles perceived value. Add a fake 'Only 2 Spots Left' banner.",
    createdAt: '2026-12-08T06:45:00Z',
    tags: ['agency', 'mrr'],
  },
  {
    id: 'thought-oat-milk',
    label: 'Buy Organic Oat Milk',
    note: 'Bio-optimized lipid fuel for 10x morning manifestation sprint.',
    createdAt: '2026-12-08T07:12:00Z',
    tags: ['biohack', 'fuel'],
  },
];

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'GET' && pathname === '/api/health') {
      return jsonResponse({ ok: true, host: 'APEX-MIND-01', edge: true });
    }

    if (request.method === 'GET' && pathname === '/api/brain-data') {
      return jsonResponse(buildSatireBrainData(DEFAULT_THOUGHTS));
    }

    if (request.method === 'GET' && pathname === '/api/telemetry') {
      return jsonResponse(buildSatireTelemetry());
    }

    if (request.method === 'POST' && pathname === '/api/thoughts') {
      try {
        const body = (await request.json()) as { label?: unknown; note?: unknown };
        const cleanLabel = scrubText(typeof body.label === 'string' ? body.label : '').slice(0, 100);
        if (!cleanLabel) return jsonResponse({ error: 'Thought text cannot be empty' }, 400);
        const cleanNote =
          scrubText(typeof body.note === 'string' ? body.note : '').slice(0, 260) ||
          'Monetizable alpha fragment injected into wealth cortex.';
        const id = `thought-${Date.now().toString(36)}`;
        return jsonResponse(
          {
            thought: {
              id,
              label: cleanLabel,
              kind: 'thought',
              category: 'thought',
              summary: cleanNote,
              openIssues: 0,
              closedIssues: 0,
              issueSamples: [],
              recentCommits: [],
              tags: ['thought', 'alpha'],
              featuredIn3D: true,
              activityScore: 2.8,
              createdAt: new Date().toISOString(),
            },
          },
          201
        );
      } catch {
        return jsonResponse({ error: 'Invalid JSON body' }, 400);
      }
    }

    if (request.method === 'DELETE' && pathname.startsWith('/api/thoughts/')) {
      const id = decodeURIComponent(pathname.slice('/api/thoughts/'.length));
      return jsonResponse({ deleted: true, id }, 200);
    }

    if (pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'Unknown API endpoint' }, 404);
    }

    return new Response('Not Found', { status: 404 });
  },
};

import fs from 'node:fs/promises';
import path from 'node:path';
import type { BrainDataPayload, BrainNode, TelemetryPayload } from '../src/types';
// @ts-expect-error ESM satire data module
import { buildSatireBrainData, buildSatireTelemetry, scrubText } from './satireData.mjs';

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
const THOUGHTS_PATH = path.join(DATA_DIR, 'thoughts.json');

interface RawThought {
  id: string;
  label: string;
  note: string;
  createdAt: string;
  tags?: string[];
}

async function readThoughts(): Promise<RawThought[]> {
  try {
    const raw = await fs.readFile(THOUGHTS_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getBrainData(_forceRefresh = false): Promise<BrainDataPayload> {
  const thoughts = await readThoughts();
  return buildSatireBrainData(thoughts) as BrainDataPayload;
}

export async function getTelemetry(): Promise<TelemetryPayload> {
  return buildSatireTelemetry() as TelemetryPayload;
}

export async function addThought(label: string, note = ''): Promise<BrainNode> {
  const cleanLabel = scrubText(label).slice(0, 100);
  if (!cleanLabel) throw new Error('Thought text cannot be empty');
  const cleanNote =
    scrubText(note).slice(0, 260) || 'Monetizable alpha fragment injected into wealth cortex.';
  const thoughts = await readThoughts();
  const entry: RawThought = {
    id: `thought-${Date.now().toString(36)}`,
    label: cleanLabel,
    note: cleanNote,
    createdAt: new Date().toISOString(),
    tags: ['thought', 'alpha'],
  };
  thoughts.unshift(entry);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(THOUGHTS_PATH, JSON.stringify(thoughts, null, 2), 'utf8');
  return {
    id: entry.id,
    label: entry.label,
    kind: 'thought',
    category: 'thought',
    summary: entry.note,
    openIssues: 0,
    closedIssues: 0,
    issueSamples: [],
    recentCommits: [],
    tags: entry.tags || ['thought'],
    featuredIn3D: true,
    activityScore: 2.8,
    createdAt: entry.createdAt,
  };
}

export async function deleteThought(id: string): Promise<boolean> {
  const thoughts = await readThoughts();
  const next = thoughts.filter((t) => t.id !== id);
  if (next.length === thoughts.length) return false;
  await fs.writeFile(THOUGHTS_PATH, JSON.stringify(next, null, 2), 'utf8');
  return true;
}

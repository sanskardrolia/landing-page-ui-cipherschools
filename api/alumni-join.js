/* global process */
// POST /api/alumni-join (Vercel function). The logic lives in ./_alumniJoin.js.
import { handleAlumniJoin } from './_alumniJoin.js';

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return Response.json({ ok: false, error: 'Bad request.' }, { status: 400 });
  const { status, body: out } = await handleAlumniJoin(body, process.env);
  return Response.json(out, { status });
}

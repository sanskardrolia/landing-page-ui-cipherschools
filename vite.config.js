/* global process */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { handleAlumniJoin } from './api/_alumniJoin.js'

// Serves POST /api/alumni-join in `npm run dev` with the same code as the Vercel function.
// Without ALUMNI_SHEET_WEBHOOK in .env.local it only logs the entry.
const devApi = (env) => ({
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use('/api/alumni-join', (req, res) => {
      const send = (status, body) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(body)); };
      if (req.method !== 'POST') return send(405, { ok: false });
      let raw = '';
      req.on('data', (c) => { raw += c; if (raw.length > 10000) req.destroy(); });
      req.on('end', async () => {
        let body = null;
        try { body = JSON.parse(raw); } catch { /* bad JSON */ }
        if (!body) return send(400, { ok: false, error: 'Bad request.' });
        const out = await handleAlumniJoin(body, env, { dev: true });
        send(out.status, out.body);
      });
    });
  }
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), devApi(loadEnv(mode, process.cwd(), 'ALUMNI_'))],
}))

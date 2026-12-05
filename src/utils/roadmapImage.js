import QRCode from 'qrcode';
import { CATALOG } from '../data/goalTracks';

/* ══════════════════════════════════════════════════════════════
   Downloadable roadmap: a one-page PDF (A4 width, height grows
   with the number of stages), in the home page's system: a dark
   header that warms into orange, cream page, white cards, Outfit
   and DM Mono, 6px corners, orange nodes with ink numbers.
   The page is drawn on a canvas, then wrapped in a small PDF by
   hand (no PDF library), with a clickable link over the QR code
   that opens this roadmap on the site (/?goal=<id>#roadmap).
   ══════════════════════════════════════════════════════════════ */

/* layout units: 2 per PDF point, so A4 (595pt) is 1190 wide */
const W = 1190;
const A4_H = 1684;
const PX = 2; // canvas pixels per layout unit (crisp in print)
const M = 88; // side margin

const C = {
  dark: '#140A05', ink: '#1A120C', body: '#4A4038', mut: '#7A6F66',
  cream: '#F6F3EF', cream2: '#FBF8F5', line: 'rgba(26,18,12,0.10)',
  acc: '#F3912E', accTx: '#A84F08', accSoft: '#FFEBD8', light: '#FFF6EF'
};
const SANS = "'Outfit', system-ui, -apple-system, 'Segoe UI', sans-serif";
const MONO = "'DM Mono', ui-monospace, Menlo, monospace";

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

/* wrap text into lines that fit maxW */
const wrap = (ctx, text, maxW) => {
  const lines = [];
  let cur = '';
  text.split(' ').forEach((w) => {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > maxW && cur) { lines.push(cur); cur = w; } else cur = next;
  });
  if (cur) lines.push(cur);
  return lines;
};

const text = (ctx, str, x, y, { font, color, spacing = 0 }) => {
  ctx.font = font;
  ctx.fillStyle = color;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
};

/* make sure the page fonts are ready before drawing (falls back silently) */
const loadFonts = async () => {
  if (!document.fonts?.load) return;
  try {
    await Promise.all(['400 20px Outfit', '500 20px Outfit', '400 20px "DM Mono"', '500 20px "DM Mono"'].map((f) => document.fonts.load(f)));
  } catch { /* system fallback */ }
};

export const roadmapLink = (trackId) => `${window.location.origin}/?goal=${encodeURIComponent(trackId)}&utm_source=roadmap_qr#roadmap`;

/* ── draw the page ── */
const STAGE_H = 132;
const STAGE_GAP = 16;
const HEAD_H = 420;

const drawRoadmap = async (track) => {
  await loadFonts();
  const weeks = track.stages.reduce((a, s) => a + s.weeks, 0);
  const stagesTop = HEAD_H + 168;
  const stagesH = track.stages.length * (STAGE_H + STAGE_GAP) - STAGE_GAP;
  const footTop = stagesTop + stagesH + 56;
  const H = Math.max(A4_H, footTop + 260 + 96);

  const canvas = document.createElement('canvas');
  canvas.width = W * PX;
  canvas.height = H * PX;
  const ctx = canvas.getContext('2d');
  ctx.scale(PX, PX);
  ctx.textBaseline = 'alphabetic';

  // page
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, H);

  // header: dark that warms into orange at the bottom edge
  const g = ctx.createLinearGradient(0, 0, 0, HEAD_H);
  g.addColorStop(0, C.dark);
  g.addColorStop(0.55, '#2E1408');
  g.addColorStop(0.85, '#7A2E0C');
  g.addColorStop(1, '#C85A1A');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, HEAD_H);
  const glow = ctx.createRadialGradient(W * 0.82, HEAD_H, 0, W * 0.82, HEAD_H, 520);
  glow.addColorStop(0, 'rgba(243,145,46,0.55)');
  glow.addColorStop(1, 'rgba(243,145,46,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, HEAD_H);

  // brand row
  ctx.fillStyle = C.acc;
  ctx.beginPath(); ctx.arc(M + 12, 96, 12, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'CipherSchools', M + 34, 105, { font: `500 28px ${SANS}`, color: C.light, spacing: -0.4 });
  ctx.font = `400 18px ${MONO}`;
  const tag = 'YOUR ROADMAP';
  const tagW = ctx.measureText(tag).width + 28;
  ctx.strokeStyle = 'rgba(255,246,239,0.28)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, W - M - tagW, 78, tagW, 36, 6);
  ctx.stroke();
  text(ctx, tag, W - M - tagW + 14, 102, { font: `400 18px ${MONO}`, color: 'rgba(255,246,239,0.8)' });

  // title + blurb
  ctx.font = `500 64px ${SANS}`;
  const titleLines = wrap(ctx, track.title, W - 2 * M).slice(0, 2);
  titleLines.forEach((l, i) => text(ctx, l, M, 216 + i * 70, { font: `500 64px ${SANS}`, color: C.light, spacing: -2.2 }));
  ctx.font = `400 24px ${SANS}`;
  const blurbY = 216 + (titleLines.length - 1) * 70 + 54;
  wrap(ctx, track.blurb, 760).slice(0, 3).forEach((l, i) => text(ctx, l, M, blurbY + i * 34, { font: `400 24px ${SANS}`, color: 'rgba(255,246,239,0.78)' }));

  // three facts on a white card that overlaps the header
  const fy = HEAD_H - 56;
  const fw = W - 2 * M;
  ctx.save();
  ctx.shadowColor = 'rgba(26,18,12,0.12)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#fff';
  roundRect(ctx, M, fy, fw, 112, 6); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.5;
  roundRect(ctx, M, fy, fw, 112, 6); ctx.stroke();
  const facts = [
    ['Stages', String(track.stages.length)],
    ['Time', `About ${weeks} weeks`],
    ['Pace', '8–10 hrs a week'],
    ['Best plan', track.plan]
  ];
  const cw = fw / facts.length;
  facts.forEach(([k, v], i) => {
    const x = M + i * cw;
    if (i) { ctx.fillStyle = C.line; ctx.fillRect(x, fy + 24, 1.5, 64); }
    text(ctx, k.toUpperCase(), x + 28, fy + 44, { font: `400 15px ${MONO}`, color: C.mut, spacing: 1 });
    text(ctx, v, x + 28, fy + 82, { font: `500 28px ${SANS}`, color: i === 3 ? C.accTx : C.ink, spacing: -0.6 });
  });

  // section label
  text(ctx, 'The path, in order', M, stagesTop - 32, { font: `500 30px ${SANS}`, color: C.ink, spacing: -0.8 });

  // spine
  const nx = M + 24;
  ctx.fillStyle = 'rgba(26,18,12,0.14)';
  ctx.fillRect(nx - 1, stagesTop + STAGE_H / 2, 2, stagesH - STAGE_H);

  const cardX = M + 76;
  const cardW = W - M - cardX;
  let runWeek = 1;
  track.stages.forEach((s, i) => {
    const y = stagesTop + i * (STAGE_H + STAGE_GAP);
    const cy = y + STAGE_H / 2;
    // node: orange fill, ink number
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(nx, cy, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.acc; ctx.beginPath(); ctx.arc(nx, cy, 21, 0, Math.PI * 2); ctx.fill();
    ctx.font = `500 19px ${MONO}`;
    const n = String(i + 1).padStart(2, '0');
    text(ctx, n, nx - ctx.measureText(n).width / 2, cy + 7, { font: `500 19px ${MONO}`, color: C.ink });

    // card
    ctx.fillStyle = '#fff';
    roundRect(ctx, cardX, y, cardW, STAGE_H, 6); ctx.fill();
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.5;
    roundRect(ctx, cardX, y, cardW, STAGE_H, 6); ctx.stroke();

    text(ctx, s.title, cardX + 28, y + 46, { font: `500 27px ${SANS}`, color: C.ink, spacing: -0.5 });
    // week range on the right
    const range = s.weeks > 1 ? `WEEKS ${runWeek}–${runWeek + s.weeks - 1}` : `WEEK ${runWeek}`;
    runWeek += s.weeks;
    ctx.font = `400 15px ${MONO}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '1px';
    const rw = ctx.measureText(range).width;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    text(ctx, range, cardX + cardW - 28 - rw, y + 44, { font: `400 15px ${MONO}`, color: C.mut, spacing: 1 });

    // module tag
    const mod = CATALOG[s.mod];
    ctx.font = `500 17px ${SANS}`;
    const mt = mod.title;
    const mw = ctx.measureText(mt).width + 24;
    ctx.fillStyle = C.accSoft;
    roundRect(ctx, cardX + 28, y + 62, mw, 30, 5); ctx.fill();
    text(ctx, mt, cardX + 40, y + 83, { font: `500 17px ${SANS}`, color: C.accTx });

    // topics
    ctx.font = `400 19px ${SANS}`;
    const topics = wrap(ctx, s.topics.join('  ·  '), cardW - 56 - mw - 24)[0] || '';
    text(ctx, topics, cardX + 28 + mw + 20, y + 84, { font: `400 19px ${SANS}`, color: C.mut });
  });

  // footer: QR card
  const qrSize = 196;
  const qrX = W - M - 32 - qrSize;
  const qrY = footTop + 32;
  ctx.fillStyle = '#fff';
  roundRect(ctx, M, footTop, W - 2 * M, 260, 6); ctx.fill();
  ctx.strokeStyle = C.line; ctx.lineWidth = 1.5;
  roundRect(ctx, M, footTop, W - 2 * M, 260, 6); ctx.stroke();
  const qr = await QRCode.toDataURL(roadmapLink(track.id), { margin: 0, width: 400, color: { dark: C.ink, light: '#FFFFFF' } });
  const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = qr; });
  ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

  text(ctx, 'START TODAY', M + 40, footTop + 62, { font: `400 15px ${MONO}`, color: C.accTx, spacing: 1 });
  text(ctx, 'Scan to open this roadmap', M + 40, footTop + 108, { font: `500 38px ${SANS}`, color: C.ink, spacing: -1.2 });
  ctx.font = `400 21px ${SANS}`;
  wrap(ctx, 'Lectures, practice, proctored tests and A.I. mock interviews for every stage. Free to start.', 560)
    .forEach((l, i) => text(ctx, l, M + 40, footTop + 152 + i * 30, { font: `400 21px ${SANS}`, color: C.body }));
  text(ctx, 'cipherschools.com', M + 40, footTop + 226, { font: `500 20px ${SANS}`, color: C.ink });

  // legal line
  text(ctx, `© ${new Date().getFullYear()} CipherSchools · Placement prep for college students`, M, H - 52, { font: `400 16px ${SANS}`, color: C.mut });

  return { canvas, H, qrRect: [qrX, qrY, qrSize, qrSize] };
};

/* ── wrap a JPEG in a one-page PDF, with a link annotation ── */
const buildPdf = (jpeg, imgW, imgH, pageW, pageH, link) => {
  const enc = new TextEncoder();
  const chunks = [];
  const offsets = [];
  let size = 0;
  const push = (part) => { const b = typeof part === 'string' ? enc.encode(part) : part; chunks.push(b); size += b.length; };
  const obj = (n, body) => { offsets[n] = size; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
  const f = (v) => Number(v.toFixed(2));
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

  const content = `q ${f(pageW)} 0 0 ${f(pageH)} 0 0 cm /Im0 Do Q`;
  const [lx, ly, lw, lh] = link.rect;

  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(pageW)} ${f(pageH)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R /Annots [6 0 R] >>`));
  obj(4, () => {
    push(`<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    push(jpeg);
    push('\nendstream');
  });
  obj(5, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  obj(6, () => push(`<< /Type /Annot /Subtype /Link /Rect [${f(lx)} ${f(ly)} ${f(lx + lw)} ${f(ly + lh)}] /Border [0 0 0] /A << /S /URI /URI (${esc(link.uri)}) >> >>`));
  obj(7, () => push(`<< /Title (${esc(link.title)}) /Producer (CipherSchools) >>`));

  const xref = size;
  push(`xref\n0 8\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`);
  push(`trailer\n<< /Size 8 /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(chunks, { type: 'application/pdf' });
};

export const downloadRoadmap = async (track) => {
  const { canvas, H, qrRect } = await drawRoadmap(track);
  const jpegBlob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.92));
  const jpeg = new Uint8Array(await jpegBlob.arrayBuffer());

  // layout units → PDF points (2:1); PDF y runs bottom-up
  const pageW = W / 2;
  const pageH = H / 2;
  const [qx, qy, qw, qh] = qrRect;
  const pdf = buildPdf(jpeg, canvas.width, canvas.height, pageW, pageH, {
    rect: [qx / 2, pageH - (qy + qh) / 2, qw / 2, qh / 2],
    uri: roadmapLink(track.id),
    title: `${track.title} · CipherSchools roadmap`
  });

  const url = URL.createObjectURL(pdf);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cipherschools-roadmap-${track.id}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};

/* for previews and tests: the drawn page as a PNG data URL */
export const renderRoadmapPreview = async (track) => (await drawRoadmap(track)).canvas.toDataURL('image/png');

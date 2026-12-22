import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Camera, Check, ChevronDown, CircleAlert, CircleCheck, Globe, LoaderCircle, Mic, Search, Ticket, Wifi, X } from 'lucide-react';
import { AREAS, findArea, findIssue, searchIssues } from '../data/troubleshoot';
import { loadTickets, saveTickets, settle } from '../utils/supportTickets';
import { TicketForm, TicketList } from './DashboardTickets';
import './DashboardTroubleshoot.css';

/* ══════════════════════════════════════════════════════════════
   Troubleshoot: /dashboard/troubleshoot
   One page, three views (?view=):
   - fix (default): pick an area or search, follow the steps
     (?area=lectures&issue=no-sound opens one directly)
   - ticket: raise a ticket about an issue
   - tickets: every ticket; ?id= opens one
   Pages that send learners here pass { where: { label, path } } as
   router state, so the ticket says what they were looking at.
   ══════════════════════════════════════════════════════════════ */

/* ─────────────── Device check ─────────────── */

const isChrome = () => {
  const brands = navigator.userAgentData?.brands;
  if (brands) return brands.some((b) => b.brand === 'Google Chrome');
  return /Chrome\/|CriOS\//.test(navigator.userAgent) && !/Edg|OPR|SamsungBrowser/.test(navigator.userAgent);
};

const WHY = {
  NotAllowedError: 'Blocked. Allow it in your browser',
  NotFoundError: 'Not found. Plug one in',
  NotReadableError: 'In use by another app'
};
const tryDevice = async (want) => {
  if (!navigator.mediaDevices?.getUserMedia) return 'Not supported in this browser';
  try {
    const stream = await navigator.mediaDevices.getUserMedia(want);
    stream.getTracks().forEach((t) => t.stop());
    return '';
  } catch (e) {
    return WHY[e.name] || 'Could not be opened';
  }
};

const DeviceCheck = ({ rows, setRows }) => {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    const camera = await tryDevice({ video: true });
    const mic = await tryDevice({ audio: true });
    setRows([
      { id: 'Camera', Icon: Camera, bad: camera },
      { id: 'Microphone', Icon: Mic, bad: mic },
      { id: 'Internet', Icon: Wifi, bad: navigator.onLine ? '' : 'You are offline' },
      { id: 'Browser', Icon: Globe, bad: isChrome() ? '' : 'Tests need Google Chrome' }
    ]);
    setBusy(false);
  };
  return (
    <div className="dx-ts-device">
      {rows && !busy && (
        <ul aria-label="Device check results">
          {rows.map((r) => (
            <li key={r.id} className={r.bad ? 'is-bad' : ''}>
              <r.Icon size={15} /> <span>{r.id}</span>
              <em>{r.bad || 'Working'}</em>
              {r.bad ? <CircleAlert size={15} /> : <CircleCheck size={15} />}
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={run} disabled={busy}>
        {busy ? <><LoaderCircle size={14} className="dx-ts-spin" /> Checking. Choose Allow if asked</> : <><Camera size={14} /> {rows ? 'Check again' : 'Check my camera and mic'}</>}
      </button>
    </div>
  );
};

/* ─────────────── One issue ─────────────── */

const Issue = ({ issue, open, showArea, onToggle, onRaise, device, setDevice }) => {
  const [fixed, setFixed] = useState(false);
  const ref = useRef(null);
  // Opened from a link or a suggestion: bring it into view
  useEffect(() => { if (open) ref.current?.scrollIntoView({ block: 'nearest' }); }, [open]);

  return (
    <li ref={ref} className={`dx-ts-issue ${open ? 'is-open' : ''}`}>
      <h3>
        <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={`ts-${issue.id}`}>
          <span>{issue.title}</span>
          {showArea && <em>{issue.area.label}</em>}
          <ChevronDown size={17} />
        </button>
      </h3>
      {open && (
        <div id={`ts-${issue.id}`} className="dx-ts-body">
          <ol>
            {issue.steps.map((s) => (
              <li key={s.text || s}><span>{s.text || s}{s.to && <> <Link to={s.to}>{s.link}</Link></>}</span></li>
            ))}
          </ol>
          {issue.device && <DeviceCheck rows={device} setRows={setDevice} />}
          <div className="dx-ts-ask" role={fixed ? 'status' : undefined}>
            {fixed ? <span className="is-ok"><CircleCheck size={16} /> Good to hear. You can carry on.</span> : (
              <>
                <span>Did that fix it?</span>
                <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={() => setFixed(true)}><Check size={14} /> Yes</button>
                <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={onRaise}><Ticket size={14} /> No, raise a ticket</button>
              </>
            )}
          </div>
        </div>
      )}
    </li>
  );
};

/* ─────────────── Page ─────────────── */

const VIEWS = ['fix', 'ticket', 'tickets'];
const BLANK = { topic: 'lectures', issue: '', message: '', where: null, device: '' };

const DashboardTroubleshoot = ({ ctx }) => {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const from = state?.where || null; // the page the learner came from
  const view = VIEWS.includes(params.get('view')) ? params.get('view') : 'fix';
  const openIssue = findIssue(params.get('issue'));
  const area = openIssue?.area || findArea(params.get('area')) || AREAS[0];

  const [query, setQuery] = useState('');
  const [device, setDevice] = useState(null); // last device check, sent with a ticket
  const [tickets, setTickets] = useState(loadTickets);
  const [sent, setSent] = useState(null);
  const [draft, setDraft] = useState(() => {
    const topic = params.get('topic') || area.id;
    return { ...BLANK, topic, issue: openIssue?.id || '', where: from };
  });

  // The page they came from travels along as router state while they move around here
  const go = (next, replace = false) => setParams(next, { state, replace });

  // Keep storage in step, and let a pending "support" answer land while the page is open
  useEffect(() => { saveTickets(tickets); }, [tickets]);
  useEffect(() => {
    const due = tickets.map((t) => t.replyDueAt).filter(Boolean);
    if (!due.length) return undefined;
    const t = setTimeout(() => setTickets((l) => settle(l)), Math.max(0, Math.min(...due) - Date.now()) + 50);
    return () => clearTimeout(t);
  }, [tickets]);

  const replied = tickets.filter((t) => t.status === 'replied').length;
  const results = query.trim() ? searchIssues(query) : null;
  const listed = results || area.issues.map((i) => ({ ...i, area }));

  const deviceNote = device ? device.map((r) => `${r.id} ${r.bad ? r.bad.toLowerCase() : 'working'}`).join(', ') : '';
  const raise = (issue) => {
    setSent(null);
    setDraft((d) => ({
      ...d, topic: issue ? issue.area.id : area.id, issue: issue?.id || '',
      device: issue?.device ? deviceNote : '',
      message: d.message || (!issue && query.trim()) || ''
    }));
    go({ view: 'ticket' });
  };
  const openGuide = (issue) => { setQuery(''); go({ area: issue.area.id, issue: issue.id }); };
  const another = () => { setSent(null); setDraft({ ...BLANK, topic: draft.topic, where: null }); };
  const show = (v) => { if (v === 'ticket' && sent) another(); go(v === 'fix' ? { area: area.id } : { view: v }); };

  return (
    <div className="dx-ts">
      {from?.path && (
        <Link to={from.path} className="dx-ts-from"><ArrowLeft size={15} /> Back to {from.label}</Link>
      )}

      <div className="dx-ov-tabs dx-ts-tabs" role="tablist" aria-label="Troubleshoot">
        {[['fix', 'Fix an issue'], ['ticket', 'Raise a ticket'], ['tickets', 'My tickets']].map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? 'active' : ''} onClick={() => show(k)}>
            {l}{k === 'tickets' && replied > 0 && <b className="dx-tk-badge" aria-label={`${replied} with a reply`}>{replied}</b>}
          </button>
        ))}
      </div>

      {view === 'fix' && (
        <>
          <div className="dx-ts-search">
            <Search size={17} />
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Describe what's wrong, like no sound or test locked" aria-label="Search issues" />
            {query && <button type="button" className="dx-icon-btn" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>}
          </div>

          {!results && (
            <div className="dx-ts-areas" role="group" aria-label="What do you need help with?">
              {AREAS.map((a) => (
                <button key={a.id} type="button" aria-pressed={a.id === area.id} className={a.id === area.id ? 'is-on' : ''} onClick={() => go({ area: a.id }, true)}>
                  <a.Icon size={20} />
                  <strong>{a.label}</strong>
                  <span>{a.note}</span>
                </button>
              ))}
            </div>
          )}

          {listed.length > 0 ? (
            <ul className="dx-ts-issues" aria-label={results ? 'Search results' : `${area.label} issues`}>
              {listed.map((i) => {
                const open = openIssue?.id === i.id;
                return (
                  <Issue key={i.id} issue={i} open={open} showArea={!!results} device={device} setDevice={setDevice}
                    onToggle={() => go(open ? { area: i.area.id } : { area: i.area.id, issue: i.id }, true)} onRaise={() => raise(i)} />
                );
              })}
            </ul>
          ) : <p className="dx-ts-none">No guide for that yet. Raise a ticket and we will look into it.</p>}

          <div className="dx-ts-stuck">
            <div>
              <strong>Not listed here?</strong>
              <span>Raise a ticket. We usually reply within a day.</span>
            </div>
            <button type="button" className="dx-btn dx-btn-primary" onClick={() => raise(null)}><Ticket size={16} /> Raise a ticket</button>
          </div>
        </>
      )}

      {view === 'ticket' && (
        <TicketForm ctx={ctx} draft={draft} setDraft={setDraft} tickets={tickets} setTickets={setTickets} sent={sent} setSent={setSent}
          onOpenIssue={openGuide} onView={(id) => go({ view: 'tickets', id })} onRaiseAnother={another} />
      )}

      {view === 'tickets' && (
        <TicketList tickets={tickets} setTickets={setTickets} openId={params.get('id')} onOpen={(id) => go(id ? { view: 'tickets', id } : { view: 'tickets' })} />
      )}
    </div>
  );
};

export default DashboardTroubleshoot;

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, CircleCheck, Inbox, LifeBuoy, Lock, MessageSquareHeart, RotateCcw, Send, Star, X } from 'lucide-react';

/* ══════════════════════════════════════════════════════════════
   Support & Feedback dialog (profile menu). Three tabs:
   - Get help: topic + message → a ticket
   - Share feedback: rating + message → a ticket
   - My tickets: every ticket with its number and status; open one to
     read the thread, reply, close it, or reopen a closed one.
   DEMO: tickets live in localStorage, and "CipherSchools Support" answers
   a few seconds after each message, so the whole loop can be tried.
   ══════════════════════════════════════════════════════════════ */

const KEY = 'cs_dash_tickets';
const LEGACY_KEY = 'cs_dash_support'; // submissions saved before tickets existed
const TOPICS = ['Lectures or content', 'Practice or tests', 'Mock interviews', 'Payment or billing', 'Account or login', 'Something else'];
const RATINGS = ['Poor', 'Okay', 'Good', 'Great', 'Loving it'];
const REPLY_DELAY = 6000; // DEMO: how long "support" takes to answer

const STATUS = {
  open: { label: 'Open', hint: 'Waiting on support' },
  replied: { label: 'Replied', hint: 'Support replied' },
  closed: { label: 'Closed', hint: 'Closed' },
};

const DAY = 86400000;
const ago = (iso) => {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
const stamp = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const isoAgo = (ms) => new Date(Date.now() - ms).toISOString();

const subjectOf = (t) => (t.mode === 'help' ? t.topic : `Feedback · ${RATINGS[(t.rating || 1) - 1]}`);

// what "support" says back (DEMO)
const autoReply = (t, isFollowUp) => {
  if (t.mode === 'feedback') {
    return isFollowUp
      ? 'Thanks for adding that. We have shared it with the product team as well.'
      : 'Thank you for the feedback! We read every note, and this one has gone to the product team. We will update this ticket if anything changes because of it.';
  }
  return isFollowUp
    ? 'Thanks for the details. We have passed this to the right team and will update you here.'
    : `Hi! Thanks for reaching out about ${t.topic.toLowerCase()}. We are looking into it now. If you can, reply with the lecture or problem name, or where you saw it, so we can fix it faster.`;
};

// DEMO: two example tickets on first open, so the list isn't empty
const SAMPLES = () => [
  {
    id: 'CS-10231', mode: 'help', topic: 'Practice or tests', status: 'replied', sample: true,
    createdAt: isoAgo(3 * DAY), updatedAt: isoAgo(2 * DAY),
    messages: [
      { from: 'you', at: isoAgo(3 * DAY), text: 'The MERN practice workspace got stuck on "Installing packages" for more than 5 minutes.' },
      { from: 'support', at: isoAgo(2 * DAY), text: 'Sorry about that! A slow package mirror caused it, and we fixed it yesterday. Could you open the workspace again and tell us if it loads?' },
    ],
  },
  {
    id: 'CS-10198', mode: 'feedback', rating: 4, status: 'closed', sample: true,
    createdAt: isoAgo(9 * DAY), updatedAt: isoAgo(7 * DAY),
    messages: [
      { from: 'you', at: isoAgo(9 * DAY), text: 'Loving the mock interviews. It would be great to get a transcript after each one.' },
      { from: 'support', at: isoAgo(8 * DAY), text: 'Thanks! Transcripts are on our list. We will let you know here when they ship.' },
      { from: 'system', at: isoAgo(7 * DAY), text: 'You closed this ticket.' },
    ],
  },
];

const newNumber = (list) => {
  let n;
  do n = `CS-${10300 + Math.floor(Math.random() * 89000)}`; while (list.some((t) => t.id === n));
  return n;
};

// a due "support" answer becomes a real message
const settle = (list) => {
  const now = Date.now();
  let changed = false;
  const next = list.map((t) => {
    if (!t.replyDueAt || t.replyDueAt > now || t.status === 'closed') return t;
    changed = true;
    const at = new Date(t.replyDueAt).toISOString();
    const followUp = t.messages.some((m) => m.from === 'support');
    const rest = { ...t };
    delete rest.replyDueAt;
    return { ...rest, status: 'replied', updatedAt: at, messages: [...t.messages, { from: 'support', at, text: autoReply(t, followUp) }] };
  });
  return changed ? next : list;
};

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return settle(JSON.parse(raw));
    // first open: earlier submissions become tickets, plus the two examples
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]');
    const list = SAMPLES();
    legacy.forEach((s) => list.unshift({
      id: newNumber(list), mode: s.mode, topic: s.topic, rating: s.rating, status: 'open',
      createdAt: s.at, updatedAt: s.at, messages: [{ from: 'you', at: s.at, text: s.message }],
    }));
    return settle(list);
  } catch {
    return SAMPLES();
  }
};
const save = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50))); } catch { /* storage blocked */ } };

const StatusPill = ({ status }) => <span className={`dx-tk-status is-${status}`}>{STATUS[status].label}</span>;

const DashboardSupport = ({ ctx, onClose }) => {
  const [mode, setMode] = useState('help'); // help · feedback · tickets
  const [topic, setTopic] = useState(TOPICS[0]);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(null); // the ticket just created
  const [tickets, setTickets] = useState(load);
  const [openId, setOpenId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [reply, setReply] = useState('');
  const [confirmClose, setConfirmClose] = useState(false);
  const threadRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // keep storage in step, and let a pending "support" answer land while the dialog is open
  useEffect(() => { save(tickets); }, [tickets]);
  useEffect(() => {
    const due = tickets.map((t) => t.replyDueAt).filter(Boolean);
    if (!due.length) return undefined;
    const t = setTimeout(() => setTickets((l) => settle(l)), Math.max(0, Math.min(...due) - Date.now()) + 50);
    return () => clearTimeout(t);
  }, [tickets]);

  const ticket = tickets.find((t) => t.id === openId) || null;
  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [ticket?.messages.length, openId]);

  const update = (id, fn) => setTickets((l) => l.map((t) => (t.id === id ? fn(t) : t)));

  const canSend = message.trim().length >= 10 && (mode === 'help' || rating > 0);
  const submit = (e) => {
    e.preventDefault();
    if (!canSend) return;
    const at = new Date().toISOString();
    const t = {
      id: newNumber(tickets), mode, topic: mode === 'help' ? topic : null, rating: mode === 'feedback' ? rating : null,
      status: 'open', createdAt: at, updatedAt: at, plan: ctx.planId, replyDueAt: Date.now() + REPLY_DELAY,
      messages: [{ from: 'you', at, text: message.trim() }],
    };
    setTickets((l) => [t, ...l]);
    setSent(t);
    setMessage('');
    setRating(0);
  };

  const sendReply = (e) => {
    e.preventDefault();
    const text = reply.trim();
    if (!text || !ticket) return;
    const at = new Date().toISOString();
    update(ticket.id, (t) => ({ ...t, status: 'open', updatedAt: at, replyDueAt: Date.now() + REPLY_DELAY, messages: [...t.messages, { from: 'you', at, text }] }));
    setReply('');
  };
  const closeTicket = () => {
    const at = new Date().toISOString();
    update(ticket.id, (t) => {
      const rest = { ...t };
      delete rest.replyDueAt;
      return { ...rest, status: 'closed', updatedAt: at, messages: [...t.messages, { from: 'system', at, text: 'You closed this ticket.' }] };
    });
    setConfirmClose(false);
  };
  const reopenTicket = () => {
    const at = new Date().toISOString();
    update(ticket.id, (t) => ({ ...t, status: 'open', updatedAt: at, messages: [...t.messages, { from: 'system', at, text: 'You reopened this ticket.' }] }));
  };

  const switchMode = (m) => { setMode(m); setSent(null); setOpenId(null); setConfirmClose(false); };
  const viewTicket = (id) => { setMode('tickets'); setSent(null); setOpenId(id); setReply(''); setConfirmClose(false); };

  const email = ctx.enrollment.learner?.email;
  const counts = { all: tickets.length, active: tickets.filter((t) => t.status !== 'closed').length, closed: tickets.filter((t) => t.status === 'closed').length };
  const shown = tickets
    .filter((t) => filter === 'all' || (filter === 'closed' ? t.status === 'closed' : t.status !== 'closed'))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  const unread = tickets.filter((t) => t.status === 'replied').length;

  return (
    <div className="dx-ad-backdrop" onClick={onClose}>
      <div className={`dx-ad dx-support${mode === 'tickets' ? ' is-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="dx-support-title" onClick={(e) => e.stopPropagation()}>
        <header className="dx-ad-head">
          <span className="dx-ad-icon"><LifeBuoy size={18} /></span>
          <div className="dx-ad-titles">
            <h2 id="dx-support-title">Support & Feedback</h2>
            <p>We usually reply within a day.</p>
          </div>
          <button type="button" className="dx-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>

        <div className="dx-support-tabs is-3" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'help'} className={mode === 'help' ? 'is-on' : ''} onClick={() => switchMode('help')}><LifeBuoy size={14} /> Get help</button>
          <button type="button" role="tab" aria-selected={mode === 'feedback'} className={mode === 'feedback' ? 'is-on' : ''} onClick={() => switchMode('feedback')}><MessageSquareHeart size={14} /> Share feedback</button>
          <button type="button" role="tab" aria-selected={mode === 'tickets'} className={mode === 'tickets' ? 'is-on' : ''} onClick={() => switchMode('tickets')}>
            <Inbox size={14} /> My tickets{unread > 0 && <b className="dx-tk-badge" aria-label={`${unread} with a reply`}>{unread}</b>}
          </button>
        </div>

        {sent ? (
          <div className="dx-support-done" role="status">
            <CircleCheck size={28} />
            <p>{sent.mode === 'help' ? 'Request sent' : 'Thanks for the feedback'}</p>
            <span className="dx-tk-made">Ticket <b>#{sent.id}</b> created</span>
            <span>{sent.mode === 'help' ? `We'll reply on this ticket${email ? ` and at ${email}` : ''}.` : 'It helps us decide what to build next.'}</span>
            <div className="dx-support-actions">
              <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={onClose}>Done</button>
              <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" onClick={() => viewTicket(sent.id)}>View ticket</button>
            </div>
          </div>
        ) : mode === 'tickets' ? (
          ticket ? (
            /* ── one ticket: thread, reply, close ── */
            <div className="dx-tk-detail">
              <div className="dx-tk-detail-head">
                <button type="button" className="dx-icon-btn" onClick={() => { setOpenId(null); setConfirmClose(false); }} aria-label="Back to my tickets"><ArrowLeft size={17} /></button>
                <div className="dx-tk-detail-titles">
                  <strong>#{ticket.id} · {subjectOf(ticket)}</strong>
                  <span>Opened {stamp(ticket.createdAt)}{ticket.sample ? ' · Sample' : ''}</span>
                </div>
                <StatusPill status={ticket.status} />
              </div>

              <ol className="dx-tk-thread" ref={threadRef} aria-label="Conversation">
                {ticket.messages.map((m, i) => (
                  m.from === 'system'
                    ? <li key={i} className="dx-tk-sys">{m.text} · {ago(m.at)}</li>
                    : (
                      <li key={i} className={`dx-tk-msg is-${m.from}`}>
                        <span className="dx-tk-who">{m.from === 'you' ? 'You' : 'CipherSchools Support'} · {ago(m.at)}</span>
                        <p>{m.text}</p>
                      </li>
                    )
                ))}
                {ticket.replyDueAt && ticket.status !== 'closed' && <li className="dx-tk-sys is-typing">Support is looking at this…</li>}
              </ol>

              {ticket.status === 'closed' ? (
                <div className="dx-tk-closed">
                  <Lock size={14} /> <span>This ticket is closed. Still need help with it?</span>
                  <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={reopenTicket}><RotateCcw size={14} /> Reopen</button>
                </div>
              ) : confirmClose ? (
                <div className="dx-tk-confirm" role="alertdialog" aria-label="Close this ticket?">
                  <span>Close this ticket? Do this once your issue is sorted. You can reopen it later.</span>
                  <div className="dx-support-actions">
                    <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={() => setConfirmClose(false)}>Keep open</button>
                    <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" onClick={closeTicket}>Close ticket</button>
                  </div>
                </div>
              ) : (
                <form className="dx-tk-reply" onSubmit={sendReply}>
                  <textarea rows={2} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a reply…" aria-label="Your reply"
                    onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) sendReply(e); }} />
                  <div className="dx-tk-reply-row">
                    <button type="button" className="dx-tk-close-link" onClick={() => setConfirmClose(true)}><Lock size={13} /> Close ticket</button>
                    <button type="submit" className="dx-btn dx-btn-primary dx-btn-sm" disabled={!reply.trim()}><Send size={14} /> Send reply</button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* ── all tickets ── */
            <div className="dx-tk-list-wrap">
              <div className="dx-tk-filters" role="group" aria-label="Show">
                {[['all', 'All'], ['active', 'Active'], ['closed', 'Closed']].map(([k, l]) => (
                  <button key={k} type="button" className={filter === k ? 'is-on' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l} <span>{counts[k]}</span></button>
                ))}
              </div>
              {shown.length ? (
                <ul className="dx-tk-list">
                  {shown.map((t) => (
                    <li key={t.id}>
                      <button type="button" className={`dx-tk-row${t.status === 'replied' ? ' is-new' : ''}`} onClick={() => viewTicket(t.id)}>
                        <span className="dx-tk-row-main">
                          <span className="dx-tk-row-top"><b>#{t.id}</b> <span>{subjectOf(t)}</span>{t.sample && <em>Sample</em>}</span>
                          <span className="dx-tk-row-text">{t.messages.filter((m) => m.from !== 'system').at(-1)?.text}</span>
                        </span>
                        <span className="dx-tk-row-side">
                          <StatusPill status={t.status} />
                          <small>{ago(t.updatedAt)}</small>
                        </span>
                        <ChevronRight size={16} className="dx-tk-row-go" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="dx-tk-empty">{filter === 'closed' ? 'No closed tickets.' : 'No active tickets. Ask for help or share feedback and it shows up here.'}</p>
              )}
            </div>
          )
        ) : (
          <form onSubmit={submit} className="dx-support-form">
            {mode === 'help' ? (
              <div className="dx-support-field">
                <span>What's it about?</span>
                <div className="dx-support-chips">
                  {TOPICS.map((t) => (
                    <button key={t} type="button" className={topic === t ? 'is-on' : ''} aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="dx-support-field">
                <span>How's your experience so far?</span>
                <div className="dx-support-stars" role="radiogroup" aria-label="Rating">
                  {RATINGS.map((r, i) => (
                    <button key={r} type="button" role="radio" aria-checked={rating === i + 1} aria-label={r} title={r} className={rating > i ? 'is-on' : ''} onClick={() => setRating(i + 1)}><Star size={20} /></button>
                  ))}
                  {rating > 0 && <em>{RATINGS[rating - 1]}</em>}
                </div>
              </div>
            )}

            <label className="dx-support-field">
              <span>{mode === 'help' ? 'Describe the issue' : 'What should we keep or change?'}</span>
              <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={mode === 'help' ? 'What happened, and where in the dashboard?' : 'Tell us anything…'} />
              <small>{message.trim().length < 10 ? 'At least 10 characters' : `${message.trim().length} characters`}</small>
            </label>

            <div className="dx-support-actions">
              <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={onClose}>Cancel</button>
              <button type="submit" className="dx-btn dx-btn-primary dx-btn-sm" disabled={!canSend}>{mode === 'help' ? 'Send request' : 'Send feedback'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default DashboardSupport;

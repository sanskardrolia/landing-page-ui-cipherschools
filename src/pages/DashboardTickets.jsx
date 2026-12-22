import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, CircleCheck, Lock, MapPin, RotateCcw, Send, X } from 'lucide-react';
import { ALL_ISSUES, TICKET_TOPICS, findArea, findIssue, searchIssues } from '../data/troubleshoot';
import { REPLY_DELAY, STATUS_LABEL, ago, newNumber, stamp, subjectOf } from '../utils/supportTickets';

/* The Troubleshoot page's two ticket views: raise one, and read / reply to them. */

const MIN = 10;

/* ─────────────── Raise a ticket ─────────────── */

export const TicketForm = ({ ctx, draft, setDraft, tickets, setTickets, onOpenIssue, onView, onRaiseAnother, sent, setSent }) => {
  const { topic, issue, message, where, device } = draft;
  const patch = (p) => setDraft((d) => ({ ...d, ...p }));
  const area = findArea(topic);
  const email = ctx.enrollment.learner?.email;

  // Fixes worth trying before sending: what the message sounds like, else the topic's own
  const typed = area && message.trim().length >= MIN ? searchIssues(message).filter((i) => i.area.id === topic) : [];
  const fixes = (typed.length ? typed : ALL_ISSUES.filter((i) => i.area.id === topic)).filter((i) => i.id !== issue).slice(0, 3);

  const left = MIN - message.trim().length;
  const canSend = left <= 0;

  const submit = (e) => {
    e.preventDefault();
    if (!canSend) return;
    const at = new Date().toISOString();
    const t = {
      id: newNumber(tickets), status: 'open', createdAt: at, updatedAt: at, plan: ctx.planId, replyDueAt: Date.now() + REPLY_DELAY,
      topic: TICKET_TOPICS.find((x) => x.id === topic)?.label,
      issue: area && issue ? findIssue(issue)?.title : null,
      where: where || null,
      device: device || null,
      messages: [{ from: 'you', at, text: message.trim() }]
    };
    setTickets((l) => [t, ...l]);
    setSent(t);
  };

  if (sent) {
    return (
      <section className="dx-ts-panel dx-support-done" role="status">
        <CircleCheck size={30} />
        <p>Ticket raised</p>
        <span className="dx-tk-made">Ticket <b>#{sent.id}</b></span>
        <span>We&apos;ll reply on this ticket{email ? ` and at ${email}` : ''}, usually within a day.</span>
        <div className="dx-support-actions">
          <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={onRaiseAnother}>Raise another</button>
          <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" onClick={() => onView(sent.id)}>View ticket</button>
        </div>
      </section>
    );
  }

  return (
    <div className={`dx-ts-split ${fixes.length ? '' : 'is-single'}`}>
      <form onSubmit={submit} className="dx-ts-panel dx-support-form">
        <div className="dx-support-field">
          <span>What is it about?</span>
          <div className="dx-support-chips">
            {TICKET_TOPICS.map((t) => (
              <button key={t.id} type="button" className={topic === t.id ? 'is-on' : ''} aria-pressed={topic === t.id} onClick={() => patch({ topic: t.id, issue: t.id === topic ? issue : '' })}>{t.label}</button>
            ))}
          </div>
        </div>
        {area && (
          <label className="dx-support-field">
            <span>Which issue?</span>
            <select value={issue} onChange={(e) => patch({ issue: e.target.value })}>
              <option value="">Something else</option>
              {area.issues.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
            </select>
          </label>
        )}
        <label className="dx-support-field">
          <span>What happened?</span>
          <textarea rows={5} value={message} onChange={(e) => patch({ message: e.target.value })}
            placeholder="What you were doing, what you saw, and when" />
          {left > 0 && message.length > 0 && <small>{left} more {left === 1 ? 'character' : 'characters'}</small>}
        </label>

        {(where || device) && (
          <div className="dx-ts-attached">
            <span>Sent with this ticket</span>
            {where && (
              <span className="dx-ts-chip"><MapPin size={13} /> <em>{where.label}</em>
                <button type="button" onClick={() => patch({ where: null })} aria-label={`Remove ${where.label}`}><X size={13} /></button>
              </span>
            )}
            {device && (
              <span className="dx-ts-chip"><em>Device check: {device}</em>
                <button type="button" onClick={() => patch({ device: '' })} aria-label="Remove device check"><X size={13} /></button>
              </span>
            )}
          </div>
        )}

        <div className="dx-support-actions">
          <button type="submit" className="dx-btn dx-btn-primary" disabled={!canSend}><Send size={15} /> Raise ticket</button>
        </div>
      </form>

      {fixes.length > 0 && (
        <aside className="dx-ts-side">
          <h3>Try these first</h3>
          <ul className="dx-ts-quick">
            {fixes.map((i) => (
              <li key={i.id}><button type="button" onClick={() => onOpenIssue(i)}><span>{i.title}</span><ChevronRight size={15} /></button></li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
};

/* ─────────────── My tickets ─────────────── */

const StatusPill = ({ status }) => <span className={`dx-tk-status is-${status}`}>{STATUS_LABEL[status]}</span>;

const Thread = ({ ticket, update, onBack }) => {
  const [reply, setReply] = useState('');
  const [confirmClose, setConfirmClose] = useState(false);
  const threadRef = useRef(null);
  useEffect(() => { if (threadRef.current) threadRef.current.scrollTop = threadRef.current.scrollHeight; }, [ticket.messages.length]);

  const sendReply = (e) => {
    e.preventDefault();
    const text = reply.trim();
    if (!text) return;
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
  const reopen = () => {
    const at = new Date().toISOString();
    update(ticket.id, (t) => ({ ...t, status: 'open', updatedAt: at, messages: [...t.messages, { from: 'system', at, text: 'You reopened this ticket.' }] }));
  };
  const facts = [ticket.issue && ticket.topic, ticket.where?.label, ticket.device && `Device check: ${ticket.device}`].filter(Boolean);

  return (
    <section className="dx-ts-panel dx-tk-detail" aria-label={`Ticket ${ticket.id}`}>
      <div className="dx-tk-detail-head">
        <button type="button" className="dx-icon-btn dx-ts-back" onClick={onBack} aria-label="Back to my tickets"><ArrowLeft size={17} /></button>
        <div className="dx-tk-detail-titles">
          <strong>{subjectOf(ticket)}</strong>
          <span>#{ticket.id} · Opened {stamp(ticket.createdAt)}{ticket.sample ? ' · Sample' : ''}</span>
        </div>
        <StatusPill status={ticket.status} />
      </div>
      {facts.length > 0 && <p className="dx-ts-facts">{facts.join(' · ')}</p>}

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
          <Lock size={14} /> <span>This ticket is closed.</span>
          <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={reopen}><RotateCcw size={14} /> Reopen</button>
        </div>
      ) : confirmClose ? (
        <div className="dx-tk-confirm" role="group" aria-label="Close this ticket?">
          <span>Close this ticket? You can reopen it later.</span>
          <div className="dx-support-actions">
            <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={() => setConfirmClose(false)}>Keep open</button>
            <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" onClick={closeTicket}>Close ticket</button>
          </div>
        </div>
      ) : (
        <form className="dx-tk-reply" onSubmit={sendReply}>
          <textarea rows={2} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a reply" aria-label="Your reply"
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) sendReply(e); }} />
          <div className="dx-tk-reply-row">
            <button type="button" className="dx-tk-close-link" onClick={() => setConfirmClose(true)}><Lock size={13} /> Close ticket</button>
            <button type="submit" className="dx-btn dx-btn-primary dx-btn-sm" disabled={!reply.trim()}><Send size={14} /> Send reply</button>
          </div>
        </form>
      )}
    </section>
  );
};

export const TicketList = ({ tickets, setTickets, openId, onOpen }) => {
  const [filter, setFilter] = useState('all');
  const update = (id, fn) => setTickets((l) => l.map((t) => (t.id === id ? fn(t) : t)));
  const isClosed = (t) => t.status === 'closed';
  const counts = { all: tickets.length, active: tickets.filter((t) => !isClosed(t)).length, closed: tickets.filter(isClosed).length };
  const shown = tickets
    .filter((t) => filter === 'all' || (filter === 'closed') === isClosed(t))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  const ticket = tickets.find((t) => t.id === openId) || null;

  return (
    <div className={`dx-ts-tickets ${ticket ? 'has-open' : ''}`}>
      <div className="dx-ts-list">
        <div className="dx-tk-filters" role="group" aria-label="Show">
          {[['all', 'All'], ['active', 'Active'], ['closed', 'Closed']].map(([k, l]) => (
            <button key={k} type="button" className={filter === k ? 'is-on' : ''} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l} <span>{counts[k]}</span></button>
          ))}
        </div>
        {shown.length ? (
          <ul className="dx-tk-list">
            {shown.map((t) => (
              <li key={t.id}>
                <button type="button" className={`dx-tk-row ${t.id === openId ? 'is-open' : ''}`} aria-current={t.id === openId || undefined} onClick={() => onOpen(t.id)}>
                  <span className="dx-tk-row-main">
                    <span className="dx-ts-row-title">{subjectOf(t)}</span>
                    <span className="dx-tk-row-text">#{t.id} · {ago(t.updatedAt)}{t.sample ? ' · Sample' : ''}</span>
                  </span>
                  <StatusPill status={t.status} />
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="dx-tk-empty">{filter === 'closed' ? 'No closed tickets.' : 'No active tickets.'}</p>}
      </div>
      {ticket
        ? <Thread key={ticket.id} ticket={ticket} update={update} onBack={() => onOpen(null)} />
        : <div className="dx-ts-pick">Pick a ticket to read it</div>}
    </div>
  );
};

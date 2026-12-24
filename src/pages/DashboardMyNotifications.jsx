import { useState } from 'react';
import { Bell, CheckCheck, ChevronDown } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import AiOrb from '../components/AiOrb';
import { useNotifications, whenLabel } from '../utils/notifications';

/* ══════════════════════════════════════════════════════════════
   My Notifications — /dashboard/notifications
   Everything from the bell on one page (same feed and read state).
   Opening a row marks it read, then goes where it points or unfolds its
   longer message. An unread message starts unfolded.
   ══════════════════════════════════════════════════════════════ */

const Message = ({ id, blocks }) => (
  <div className="dx-nt-msg" id={id}>
    {blocks.map((b, i) => {
      if (typeof b === 'string') return <p key={i}>{b}</p>;
      if (b.list) return <ul key={i}>{b.list.map(([label, text]) => <li key={label}><b>{label}:</b> {text}</li>)}</ul>;
      return <p key={i}><b>{b.head}</b>{b.text && ` ${b.text}`}</p>;
    })}
  </div>
);

const DashboardMyNotifications = ({ ctx }) => {
  const { list, unread, markRead, markAllRead } = useNotifications(ctx);
  const navigate = useNavigate();
  const asked = useLocation().state?.open; // the one tapped in the bell
  const [openId, setOpenId] = useState(() => asked || list.find((n) => n.message && n.unread)?.id || null);
  const open = (n) => {
    markRead([n.id]);
    if (n.message) setOpenId((id) => (id === n.id ? null : n.id));
    else if (n.to) navigate(n.to);
  };

  if (!list.length) {
    return (
      <section className="dx-nt dx-nt-empty">
        <span className="dx-nt-icon" aria-hidden="true"><Bell size={20} /></span>
        <h2>No notifications</h2>
        <p>New updates will show up here.</p>
      </section>
    );
  }

  return (
    <section className="dx-nt" aria-labelledby="dx-nt-h">
      <header className="dx-nt-head">
        <h2 id="dx-nt-h" aria-live="polite">{unread ? `${unread} Unread` : 'All caught up'}</h2>
        {unread > 0 && <button type="button" className="dx-btn dx-btn-ghost" onClick={markAllRead}><CheckCheck size={16} /> Mark All as Read</button>}
      </header>
      <ul>
        {list.map((n) => (
          <li key={n.id}>
            <button type="button" className={`dx-nt-row ${n.unread ? 'is-unread' : ''} ${n.to || n.message ? '' : 'is-static'}`} onClick={() => open(n)}
              aria-expanded={n.message ? openId === n.id : undefined} aria-controls={n.message && openId === n.id ? `dx-nt-${n.id}` : undefined}>
              <span className="dx-nt-icon">{n.orb ? <AiOrb size={22} still /> : <n.Icon size={20} />}</span>
              <span className="dx-nt-text"><b>{n.title}</b><small>{n.body}</small></span>
              <span className="dx-nt-when">
                <time dateTime={n.at}>{whenLabel(n.at)}</time>
                <i aria-hidden="true" />
                {n.unread && <span className="dx-sr">Unread</span>}
                {n.message && <ChevronDown size={16} className="dx-nt-chev" aria-hidden="true" />}
              </span>
            </button>
            {n.message && openId === n.id && <Message id={`dx-nt-${n.id}`} blocks={n.message} />}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default DashboardMyNotifications;

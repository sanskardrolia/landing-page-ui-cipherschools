import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import AiOrb from '../components/AiOrb';
import { useNotifications, whenLabel } from '../utils/notifications';

/* ══════════════════════════════════════════════════════════════
   Notifications — the bell in the dashboard top bar: a quick look at
   the feed (utils/notifications.js). "See all" opens the full page.
   ══════════════════════════════════════════════════════════════ */

const Notifications = ({ ctx }) => {
  const [open, setOpen] = useState(false);
  const { list, unread, markRead, markAllRead } = useNotifications(ctx);
  const wrap = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open]);

  const openItem = (n) => {
    markRead([n.id]);
    if (n.message) { setOpen(false); navigate('/dashboard/notifications', { state: { open: n.id } }); }
    else if (n.to) { setOpen(false); navigate(n.to); }
  };

  return (
    <div className="dx-notif" ref={wrap}>
      <button type="button" className={`dx-icon-btn dx-notif-btn ${open ? 'is-open' : ''}`} onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog" aria-expanded={open} aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} title="Notifications">
        <Bell size={17} />
        {unread > 0 && <span className="dx-notif-count">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="dx-notif-pop" role="dialog" aria-label="Notifications">
          <div className="dx-notif-head">
            <strong>Notifications</strong>
            {unread > 0 && (
              <button type="button" onClick={markAllRead}><CheckCheck size={14} /> Mark all as read</button>
            )}
          </div>
          {list.length === 0 && <p className="dx-notif-none">No notifications</p>}
          <ul className="dx-notif-list" hidden={!list.length}>
            {list.map((n) => {
              const isUnread = n.unread;
              return (
                <li key={n.id}>
                  <button type="button" className={`dx-notif-item ${isUnread ? 'is-unread' : ''} ${n.to || n.message ? '' : 'is-static'}`} onClick={() => openItem(n)}>
                    <span className="dx-notif-icon">{n.orb ? <AiOrb size={18} still /> : <n.Icon size={16} />}</span>
                    <span className="dx-notif-text">
                      <b>{n.title}</b>
                      <small>{n.body}</small>
                      <em>{whenLabel(n.at)}</em>
                    </span>
                    {isUnread && <i className="dx-notif-dot" aria-label="Unread" />}
                  </button>
                </li>
              );
            })}
          </ul>
          {list.length > 0 && <button type="button" className="dx-notif-all" onClick={() => { setOpen(false); navigate('/dashboard/notifications'); }}>See all notifications</button>}
        </div>
      )}
    </div>
  );
};

export default Notifications;

import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, Copy, Flame, Lock, Wallet } from 'lucide-react';
import { CheckinDots, Coin, LevelBadge, MissionRow } from '../components/CipherCoinParts';
import {
  CHECKIN_LADDER, DAILY_REWARD, LEVELS, WEEKLY_TIERS, buildMissions, fmtCoins, referralCode
} from '../utils/cipherCoins';
import { REFERRAL_CASH, rupees, useWallet } from '../utils/wallet';
import { REFERRAL_OFF } from '../checkout/codes';

/* ══════════════════════════════════════════════════════════════
   CipherCoins — /dashboard/coins
   Top: streak card + level card + wallet card. Tabs: Missions ·
   Wallet · Levels · How to earn · Rewards (coming soon) · History.
   Coins come from learning; wallet cash (₹) comes from referrals.
   Check-in is automatic on the first visit of the day.
   ══════════════════════════════════════════════════════════════ */

const TABS = [
  { id: 'missions', label: 'Missions' },
  { id: 'wallet', label: 'Wallet' },
  { id: 'levels', label: 'Levels' },
  { id: 'earn', label: 'How to earn' },
  { id: 'rewards', label: 'Goodies', soon: true },
  { id: 'history', label: 'History' }
];

const EARN = [
  { title: 'Daily missions', coins: `+${DAILY_REWARD} each`, how: 'Sign in, solve the Problem of the Day and share your progress on LinkedIn. Resets at midnight.' },
  { title: 'Weekly practice', coins: WEEKLY_TIERS.map(([, r]) => `+${r}`).join(' · '), how: `Solve ${WEEKLY_TIERS.map(([n]) => n).join(', ')} questions in a week (Monday to Sunday).` },
  { title: 'Learning streaks', coins: '+3 · +7 · +14 · +30', how: '3, 7, 14 and 30 days in a row with a question, test or mock: one coin per day of the streak.' },
  { title: 'Referrals', coins: `${rupees(REFERRAL_CASH)} cash`, cash: true, how: `Paid into your wallet, not as coins, when a friend buys a plan with your code. They get ${rupees(REFERRAL_OFF)} off.` },
  { title: 'Bonuses', coins: '30–100', how: 'Welcome bonus, a complete profile, your first finished Planner task.' }
];

const REWARDS = [
  { title: 'Resume review by an expert', cost: 1500 },
  { title: 'Extra mock interview', cost: 2500 },
  { title: 'Certificate of excellence', cost: 3000 },
  { title: '1:1 mentor session', cost: 3500 },
  { title: 'CipherSchools merch', cost: 4000 },
  { title: '1-month plan extension', cost: 5000 }
];

const fmtWhen = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

const DashboardCoins = ({ ctx }) => {
  const { coins } = ctx;
  const { level } = coins;
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'missions';
  const setTab = (id) => setParams(id === 'missions' ? {} : { tab: id }, { replace: true });
  const [copied, setCopied] = useState(false);

  const { groups } = buildMissions(ctx, coins);
  const ready = groups.flatMap((g) => g.items).filter((m) => m.status === 'ready');
  const code = referralCode(ctx.enrollment.learner?.name || 'Learner');
  const link = `${window.location.origin}/premium?ref=${code}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  };
  const today = CHECKIN_LADDER[coins.ladderPos];
  const wallet = useWallet(ctx.preview);

  return (
    <div className="dx-cc">
      <section className="dx-cc-top">
        {/* Streak */}
        <div className="dx-cc-streak">
          <div className="dx-cc-streak-num">
            <strong>{coins.checkinStreak}</strong>
            <span>day streak</span>
          </div>
          <CheckinDots coins={coins} onDark />
          <small>Checked in today · +{today}</small>
          <Flame className="dx-cc-streak-art" strokeWidth={1.6} aria-hidden="true" />
        </div>

        {/* Level + balance */}
        <div className="dx-cc-level">
          <LevelBadge level={level.level} state="current" size={72} />
          <div className="dx-cc-level-text">
            <small>Level {level.level}</small>
            <strong><Coin size={20} /> {fmtCoins(coins.balance)}</strong>
            {level.next ? (
              <>
                <span className="dx-cc-bar" aria-hidden="true"><span style={{ width: `${level.pct}%` }} /></span>
                <em>{fmtCoins(level.next - coins.earned)} coins to Level {level.level + 1}</em>
              </>
            ) : <em>Top level reached</em>}
          </div>
        </div>

        {/* Wallet: referral cash, spendable on any purchase */}
        <button type="button" className="dx-cc-wallet" onClick={() => setTab('wallet')}>
          <span className="dx-cc-wallet-ico"><Wallet size={22} /></span>
          <span className="dx-cc-level-text">
            <small>Wallet</small>
            <strong>{rupees(wallet.balance)}</strong>
            <em>Referral cash · use on any purchase</em>
          </span>
          <ArrowRight size={16} className="dx-cc-wallet-go" />
        </button>
      </section>

      <div className="dx-cc-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'is-on' : ''} onClick={() => setTab(t.id)}>
            {t.label}
            {t.soon && <em>Soon</em>}
            {t.id === 'missions' && ready.length > 0 && <span className="dx-cc-count">{ready.length}</span>}
          </button>
        ))}
      </div>

      {tab === 'missions' && (
        <div className="dx-cc-missions">
          {ready.length > 1 && (
            <div className="dx-cc-ready">
              <span>{ready.length} missions ready · <b>+{fmtCoins(ready.reduce((a, m) => a + m.reward, 0))}</b></span>
              <button type="button" className="dx-ms-cta is-claim" onClick={() => coins.claimMany(ready)}>Claim all</button>
            </div>
          )}
          <div className="dx-cc-list">
            {groups.map((g) => (
              <section key={g.id} className="dx-cc-group">
                <header><h3>{g.title}</h3><span>{g.note}</span></header>
                {g.items.map((m) => <MissionRow key={m.key} m={m} onClaim={coins.claim} onAction={m.action === 'linkedin' ? coins.submitLinkedIn : undefined} />)}
              </section>
            ))}
            <section className="dx-cc-group dx-cc-ref">
              <header><h3>Refer a friend</h3><span>+{rupees(REFERRAL_CASH)} wallet cash per friend</span></header>
              <p>When a friend buys a plan with your code, {rupees(REFERRAL_CASH)} goes into your wallet and they get {rupees(REFERRAL_OFF)} off.</p>
              <div className="dx-cc-code">
                <strong>{code}</strong>
                <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={copy}>{copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy invite link</>}</button>
              </div>
              <small className="dx-cc-muted">Friends joined: 0</small>
            </section>
          </div>
        </div>
      )}

      {tab === 'wallet' && (
        <div className="dx-cc-walletp">
          <section className="dx-cc-panel dx-wl-bal">
            <span className="dx-cc-wallet-ico"><Wallet size={24} /></span>
            <div>
              <small>Wallet balance</small>
              <strong>{rupees(wallet.balance)}</strong>
              <p>Use it on any CipherSchools purchase: a plan, an upgrade or anything we launch later. It's applied at checkout.</p>
            </div>
            <Link to="/premium" className="dx-btn dx-btn-primary">Use on a plan <ArrowRight size={15} /></Link>
          </section>

          <section className="dx-cc-panel dx-wl-how">
            <h3>Fill your wallet</h3>
            <ol>
              <li><span>1</span>Share your referral code</li>
              <li><span>2</span>A friend buys a plan with it and gets {rupees(REFERRAL_OFF)} off</li>
              <li><span>3</span>{rupees(REFERRAL_CASH)} lands in your wallet</li>
            </ol>
            <div className="dx-cc-code">
              <strong>{code}</strong>
              <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={copy}>{copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy invite link</>}</button>
            </div>
          </section>

          <section className="dx-cc-panel dx-cc-history">
            <h3 className="dx-wl-h">Transactions</h3>
            {wallet.txns.length ? (
              <ul>
                {[...wallet.txns].reverse().map((t) => (
                  <li key={`${t.id}:${t.at}`}>
                    <span><strong>{t.label}</strong><small>{fmtWhen(t.at)}</small></span>
                    <b className={t.amount < 0 ? 'is-out' : ''}>{t.amount < 0 ? '−' : '+'}{rupees(Math.abs(t.amount))}</b>
                  </li>
                ))}
              </ul>
            ) : <p className="dx-cc-muted">No transactions yet. Refer a friend to add cash.</p>}
          </section>
        </div>
      )}

      {tab === 'levels' && (
        <section className="dx-cc-panel">
          <div className="dx-cc-levels">
            {LEVELS.map((need, i) => {
              const n = i + 1;
              const state = n < level.level ? 'passed' : n === level.level ? 'current' : 'locked';
              return (
                <div key={n} className={`dx-cc-lv is-${state}`}>
                  <LevelBadge level={n} state={state} size={60} />
                  <strong>Level {n}</strong>
                  <small>{state === 'passed' ? 'Passed' : state === 'current' ? 'Your level' : `${fmtCoins(need)} coins`}</small>
                </div>
              );
            })}
          </div>
          <p className="dx-cc-muted">Levels go by the coins you've earned in total, so spending coins later never drops your level.</p>
        </section>
      )}

      {tab === 'earn' && (
        <section className="dx-cc-panel dx-cc-earn">
          <ul>
            {EARN.map((e) => (
              <li key={e.title}>
                <span><strong>{e.title}</strong><small>{e.how}</small></span>
                <span className="dx-ms-reward">{e.cash ? <span className="dx-cash-ico"><Wallet size={11} /></span> : <Coin size={13} />} {e.coins}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'rewards' && (
        <section className="dx-cc-panel">
          <p className="dx-cc-muted dx-cc-soon">The rewards store is coming soon. Coins you earn now carry over.</p>
          <ul className="dx-cc-rewards">
            {REWARDS.map((r) => (
              <li key={r.title}>
                <span><strong>{r.title}</strong><small><Coin size={12} /> {fmtCoins(r.cost)}</small></span>
                <span className="dx-cc-lock"><Lock size={13} /> Soon</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === 'history' && (
        <section className="dx-cc-panel dx-cc-history">
          {coins.store.ledger.length ? (
            <ul>
              {[...coins.store.ledger].reverse().slice(0, 50).map((e) => (
                <li key={`${e.id}:${e.at}`}>
                  <span><strong>{e.label}</strong><small>{fmtWhen(e.at)}</small></span>
                  <b>+{fmtCoins(e.amount)}</b>
                </li>
              ))}
            </ul>
          ) : <p className="dx-cc-muted">No coins yet.</p>}
        </section>
      )}
    </div>
  );
};

export default DashboardCoins;

import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Banknote, Building2, Check, CircleCheck, Clock, Copy, CreditCard, Flame, Smartphone, Wallet } from 'lucide-react';
import { CheckinDots, Coin, LevelBadge, MissionRow } from '../components/CipherCoinParts';
import {
  CHECKIN_LADDER, DAILY_REWARD, LEVELS, WEEKLY_TIERS, buildMissions, fmtCoins, referralCode
} from '../utils/cipherCoins';
import { PAYOUT_DAYS, REFERRAL_CASH, cashOutWallet, isPayoutTxn, payoutStatus, rupees, useWallet } from '../utils/wallet';
import { Dialog } from './DashboardModuleView';
import { getEnrollment } from '../utils/enrollment';
import { REFERRAL_OFF } from '../checkout/codes';

/* ══════════════════════════════════════════════════════════════
   CipherCoins — /dashboard/coins
   Top: streak card + level card + wallet card. Tabs: Missions ·
   Wallet · Levels · How to earn · Goodies (coming soon) · History.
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
  { title: 'Daily missions', coins: `+${DAILY_REWARD} each`, how: 'Sign in and solve the Problem of the Day. Resets at midnight.' },
  { title: 'Weekly practice', coins: WEEKLY_TIERS.map(([, r]) => `+${r}`).join(' · '), how: `Solve ${WEEKLY_TIERS.map(([n]) => n).join(', ')} questions in a week (Monday to Sunday).` },
  { title: 'Learning streaks', coins: '+3 · +7 · +14 · +30', how: '3, 7, 14 and 30 days in a row with a question, test or mock: one coin per day of the streak.' },
  { title: 'Referrals', coins: `${rupees(REFERRAL_CASH)} cash`, cash: true, how: `Paid into your wallet, not as coins, when a friend buys a plan with your code. They get ${rupees(REFERRAL_OFF)} off.` },
  { title: 'Bonuses', coins: '30–100', how: 'Welcome bonus, a complete profile, your first finished Planner task.' }
];

const PAY_ICONS = { upi: Smartphone, card: CreditCard, netbanking: Building2, wallet: Wallet };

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
  const [cashOut, setCashOut] = useState(null); // null · { amount } (confirm) · { amount, done: true }
  const [cashAgree, setCashAgree] = useState(false);
  const openCashOut = () => { setCashAgree(false); setCashOut({ amount: wallet.balance }); };
  // the UPI / card the plan was bought with: cash-outs go back to that same account
  const payMethod = getEnrollment()?.payMethod;
  const PayIcon = PAY_ICONS[payMethod?.type] || CreditCard;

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
                {g.items.map((m) => <MissionRow key={m.key} m={m} onClaim={coins.claim} />)}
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
              <p>Keep it to use on any CipherSchools purchase, or cash it out to your bank account.</p>
            </div>
            <div className="dx-wl-actions">
              <Link to="/premium" className="dx-btn dx-btn-primary">Use on a plan <ArrowRight size={15} /></Link>
              <button type="button" className="dx-btn dx-btn-ghost" disabled={!wallet.balance || ctx.preview} onClick={openCashOut}>
                <Banknote size={15} /> Cash out to bank
              </button>
            </div>
          </section>

          {/* what the learner can do with referral cash: keep it, or cash out */}
          <section className="dx-cc-panel dx-wl-choice">
            <h3>Your referral cash, your choice</h3>
            <div className="dx-wl-opts">
              <div className="dx-wl-opt">
                <span className="dx-wl-opt-ico"><Wallet size={18} /></span>
                <strong>Keep it in your wallet</strong>
                <p>Use it anywhere on CipherSchools: a plan, an upgrade or anything we launch later. It&apos;s applied at checkout.</p>
              </div>
              <div className="dx-wl-opt">
                <span className="dx-wl-opt-ico is-bank"><Banknote size={18} /></span>
                <strong>Cash out to your bank</strong>
                <p>Get instant cash in your bank account. Bank transfers usually take {PAYOUT_DAYS} business days.</p>
              </div>
            </div>
          </section>

          <section className="dx-cc-panel dx-wl-how">
            <h3>Fill your wallet</h3>
            <ol>
              <li><span>1</span>Share your referral code</li>
              <li><span>2</span>A friend buys a plan with it and gets {rupees(REFERRAL_OFF)} off</li>
              <li><span>3</span>{rupees(REFERRAL_CASH)} is received in your wallet instantly</li>
              <li><span>4</span>Keep it for any purchase, or cash out to your bank</li>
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
                    <span>
                      <strong>{t.label}</strong>
                      <small>{fmtWhen(t.at)}</small>
                      {isPayoutTxn(t) && (() => {
                        const p = payoutStatus(t);
                        return (
                          <ol className="dx-wl-steps" aria-label="Cash-out status">
                            <li className="is-done"><CircleCheck size={13} /> Taken from your wallet · {fmtWhen(t.at)}</li>
                            {p.stage === 'paid'
                              ? <li className="is-done"><CircleCheck size={13} /> Paid to your bank account · {fmtWhen(p.eta.toISOString())}</li>
                              : <li className="is-wait"><Clock size={13} /> Processing to your bank account · usually takes {PAYOUT_DAYS} business days (by {fmtWhen(p.eta.toISOString())})</li>}
                          </ol>
                        );
                      })()}
                    </span>
                    <b className={t.amount < 0 ? 'is-out' : ''}>{t.amount < 0 ? '−' : '+'}{rupees(Math.abs(t.amount))}</b>
                  </li>
                ))}
              </ul>
            ) : <p className="dx-cc-muted">No transactions yet. Refer a friend to add cash.</p>}
          </section>

          {cashOut && (
            <Dialog title={cashOut.done ? 'Cash-out requested' : 'Cash out to your bank'} onClose={() => setCashOut(null)}>
              {cashOut.done ? (
                <>
                  <p className="dx-wl-dlg-big"><CircleCheck size={20} /> {rupees(cashOut.amount)} is on its way</p>
                  <p className="dx-muted">It&apos;s been taken from your wallet and is being processed to the bank account behind {payMethod?.label || 'the UPI / card you paid with'}. This usually takes {PAYOUT_DAYS} business days. You can follow it under Transactions.</p>
                  <div className="dx-dialog-actions">
                    <button type="button" className="dx-btn dx-btn-primary" onClick={() => setCashOut(null)}>Done</button>
                  </div>
                </>
              ) : (
                <>
                  <p className="dx-wl-dlg-big">{rupees(cashOut.amount)}</p>
                  <p className="dx-muted">Your whole wallet balance goes to your bank account. Bank transfers usually take {PAYOUT_DAYS} business days. Prefer to spend it on CipherSchools instead? Keep it in your wallet.</p>

                  <div className="dx-wl-paidwith">
                    <span className="dx-wl-paidwith-ico"><PayIcon size={18} /></span>
                    <span>
                      <small>Cash goes to the account you paid with</small>
                      <strong>{payMethod?.label || 'The UPI / card used for your plan'}</strong>
                    </span>
                  </div>

                  <label className="dx-wl-agree">
                    <input type="checkbox" checked={cashAgree} onChange={(e) => setCashAgree(e.target.checked)} />
                    <span>I understand my cash will be sent to the same bank account I chose to pay with (UPI / Card).</span>
                  </label>

                  <div className="dx-dialog-actions">
                    <button type="button" className="dx-btn dx-btn-ghost" onClick={() => setCashOut(null)}>Keep in wallet</button>
                    <button type="button" className="dx-btn dx-btn-primary" disabled={!cashAgree} onClick={() => { const n = cashOutWallet(cashOut.amount); setCashOut(n ? { amount: n, done: true } : null); }}>
                      <Banknote size={15} /> Cash out {rupees(cashOut.amount)}
                    </button>
                  </div>
                </>
              )}
            </Dialog>
          )}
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
          {/* Goodies store isn't open yet: no rewards listed, just what to do meanwhile */}
          <div className="dx-cc-goodies">
            <Coin size={44} />
            <span className="dx-cc-goodies-tag">Coming soon</span>
            <h2>Goodies are on their way</h2>
            <p>Don&apos;t worry, start collecting coins now. When rewards launch, we&apos;ll let you know, and every coin you&apos;ve earned will be ready to spend.</p>
            <button type="button" className="dx-btn dx-btn-primary" onClick={() => setTab('missions')}>Start collecting coins <ArrowRight size={15} /></button>
          </div>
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

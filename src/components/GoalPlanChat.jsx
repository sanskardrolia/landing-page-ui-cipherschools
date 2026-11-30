import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Clock, Download, Loader2, Sparkles } from 'lucide-react';
import { CATALOG, GOAL_SUGGESTIONS } from '../data/goalTracks';
import { matchGoal, timeframeWeeks, trackById } from '../utils/goalMatch';
import { downloadRoadmap } from '../utils/roadmapImage';
import { PLANS_12M_DATA } from '../pages/PremiumPage';
import './GoalPlanChat.css';

/* ══════════════════════════════════════════════════════════════
   Pricing › "Describe your goal" chat, above the plan cards.
   A ChatGPT/Gemini-style composer: type a goal (or tap one), get a
   short answer with the plan that fits, the path it covers and a
   one-tap checkout. The matching plan card below is highlighted.
   Uses the same goal matcher as the home page advisor (no model:
   answers come from data/goalTracks.js).
   ══════════════════════════════════════════════════════════════ */

const PLACEHOLDERS = ['crack campus placements in 6 months', 'get into Google or Amazon', 'become a full stack developer', 'build AI apps with LLMs'];
const planByName = (name) => PLANS_12M_DATA.find((p) => p.name === name) || null;
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const GoalPlanChat = ({ actions, plansRef, onHome = false }) => {
  const [text, setText] = useState('');
  const [turns, setTurns] = useState([]); // [{ q, track, fallback }]
  const [busy, setBusy] = useState(false);
  const [ph, setPh] = useState(0);
  const [dl, setDl] = useState(null); // track id being downloaded
  const timer = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setPh((i) => (i + 1) % PLACEHOLDERS.length), 3200);
    return () => { clearInterval(t); clearTimeout(timer.current); };
  }, []);

  // highlight the plan the last answer picked, in the cards below
  const last = turns[turns.length - 1];
  const pickedId = last ? planByName(last.track.plan)?.id : null;
  useEffect(() => {
    const cards = document.querySelectorAll('.pr-card');
    cards.forEach((c) => c.classList.toggle('is-goal-pick', !!pickedId && c.classList.contains(`pr-card-${pickedId}`)));
    return () => cards.forEach((c) => c.classList.remove('is-goal-pick'));
  }, [pickedId]);

  const ask = (raw) => {
    const q = raw.trim();
    if (!q || busy) return;
    setText('');
    setBusy(true);
    const matches = matchGoal(q);
    const track = matches[0]?.track || trackById('placements');
    timer.current = setTimeout(() => {
      setTurns((t) => [...t, { q, track, fallback: !matches.length, weeksWanted: timeframeWeeks(q) }]);
      setBusy(false);
    }, reduced() ? 150 : 1300);
  };

  // same PNG roadmap (with QR back to it) as the home page advisor
  const download = async (track) => {
    setDl(track.id);
    try { await downloadRoadmap(track); } finally { setDl(null); }
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(text); }
  };

  const toPlans = () => plansRef?.current?.querySelector('.pr-cards')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  return (
    <section className={`gpc ${onHome ? 'is-home' : ''}`} aria-labelledby="gpc-h">
      <div className="gpc-head">
        <span className="gpc-badge"><Sparkles size={13} /> Not sure which plan?</span>
        <h2 id="gpc-h">Describe your goal. <span>We&apos;ll pick the plan.</span></h2>
      </div>

      {(turns.length > 0 || busy) && (
        <div className="gpc-thread" aria-live="polite">
          {turns.map(({ q, track, fallback, weeksWanted }, i) => {
            const plan = planByName(track.plan);
            const weeks = track.stages.reduce((a, s) => a + s.weeks, 0);
            const hrs = weeksWanted ? Math.min(40, Math.ceil((weeks * 9) / weeksWanted)) : null;
            return (
              <div key={i} className="gpc-turn">
                <p className="gpc-user">{q}</p>
                <div className="gpc-bot">
                  <img className="gpc-avatar" src="/cipherschools-logo.png" alt="" />
                  <div className="gpc-answer">
                    {fallback && <p className="gpc-note">I couldn&apos;t match that exactly, so here&apos;s where most goals like it start.</p>}
                    <div className="gpc-card">
                      <div className="gpc-card-head">
                        <span className="gpc-plan">{plan?.name || track.plan}</span>
                        <span className="gpc-for">Recommended for</span>
                        <b className="gpc-track">{track.title}</b>
                      </div>
                      <p className="gpc-why">{track.blurb}</p>
<p className="gpc-meta">
                        <span><Clock size={13} /> About {weeks} weeks at 8–10 hrs/week</span>
                        {hrs && <span className="is-hot">For your timeline: about {hrs} hrs/week</span>}
                        <button type="button" className="gpc-dl" onClick={() => download(track)} disabled={dl === track.id}>
                          {dl === track.id ? <Loader2 size={14} className="gpc-spin" /> : <Download size={14} />} Download roadmap
                        </button>
                      </p>
                      {/* the roadmap: stage by stage, with the course and topics each uses */}
                      <ol className="gpc-map" aria-label="Your roadmap">
                        {track.stages.map((st, si) => (
                          <li key={st.title}>
                            <span className="gpc-node">{si + 1}</span>
                            <div className="gpc-step">
                              <b>{st.title}</b>
                              <span className="gpc-mod">{CATALOG[st.mod]?.title} · {st.weeks} wk</span>
                              <span className="gpc-topics">{st.topics.map((t) => <i key={t}>{t}</i>)}</span>
                            </div>
                          </li>
                        ))}
                      </ol>
                      {plan && (
                        <div className="gpc-cta">
                          <span className="gpc-price"><strong>{plan.monthlyPriceFormatted}</strong>/mo <s>{plan.originalMonthlyPrice}</s> <em>{plan.discount}</em></span>
                          <span className="gpc-cta-btns">
                            <button type="button" className="gpc-btn" onClick={toPlans}>Compare plans <ArrowDown size={15} /></button>
                            <button type="button" className="gpc-btn is-primary" onClick={() => actions.handleOpenCheckout(plan)}>
                              {actions.ctaLabel(plan, `Get ${plan.name}`)} <ArrowRight size={15} />
                            </button>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {busy && (
            <div className="gpc-bot">
              <img className="gpc-avatar" src="/cipherschools-logo.png" alt="" />
              <span className="gpc-typing" role="status">Matching your goal to our plans<i /><i /><i /></span>
            </div>
          )}
        </div>
      )}

      <form className="gpc-box" onSubmit={(e) => { e.preventDefault(); ask(text); }} onClick={() => inputRef.current?.focus()}>
        <textarea
          ref={inputRef} rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey}
          placeholder={turns.length ? 'Ask about another goal…' : `I want to ${PLACEHOLDERS[ph]}…`} aria-label="Describe your goal"
        />
        <button type="submit" className="gpc-send" disabled={!text.trim() || busy} aria-label="Find my plan"><ArrowUp size={18} /></button>
      </form>

      <div className="gpc-chips" role="group" aria-label="Example goals">
        {GOAL_SUGGESTIONS.slice(0, 4).map((s) => (
          <button key={s} type="button" onClick={() => ask(s)} disabled={busy}>{s}</button>
        ))}
      </div>
    </section>
  );
};

export default GoalPlanChat;

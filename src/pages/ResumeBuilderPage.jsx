import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Eye,
  FileText,
  ScanSearch,
  FolderGit2,
  Pencil,
  GraduationCap,
  ListPlus,
  Plus,
  Sparkles,
  Target,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { ScaledPage, BeginnerResume, ExperiencedResume, ModernResume } from '../components/ResumeTemplates';
import {
  TEMPLATE_IDS,
  TEMPLATE_NAMES,
  SCORE_TYPES,
  emptyResume,
  emptyEducation,
  emptyExperience,
  emptySkill,
  emptyProject,
  emptyCertification,
  emptyAdditional,
  fullName,
  formatRange,
  yearRange,
} from '../utils/resumeData';
import {
  readHandoff,
  writeHandoff,
  scoreBuilder,
  deriveFixes,
  applyFix,
} from '../utils/resumeAtsBridge';
import { CURRENT_ID_KEY, DRAFT_META_KEY, getEntry, newResumeId, upsertEntry } from '../utils/resumeLibrary';
import ResumeFeedbackPanel from '../components/ResumeFeedbackPanel';
import './ResumeBuilderPage.css';

const STORAGE_KEY = 'cs-resume-builder:v1';

const TEMPLATE_COMPONENTS = {
  beginner: BeginnerResume,
  experienced: ExperiencedResume,
  modern: ModernResume,
};

const SECTIONS = [
  { key: 'personal', label: 'Personal info', icon: User, hint: 'How recruiters will reach you.' },
  { key: 'education', label: 'Education', icon: GraduationCap, hint: 'Most recent first.' },
  { key: 'experience', label: 'Experience', icon: Briefcase, hint: 'Jobs and internships, most recent first.' },
  { key: 'skills', label: 'Skills', icon: Wrench, hint: 'Separate skills with commas.' },
  { key: 'projects', label: 'Projects', icon: FolderGit2, hint: 'What you built and what it achieved.' },
  { key: 'certifications', label: 'Certifications', icon: Award, hint: 'Courses and certificates worth showing.' },
  { key: 'additional', label: 'Additional', icon: ListPlus, hint: 'Any other section, with your own heading.' },
];

// Sections that must be filled before the in-editor ATS check unlocks
const ATS_MIN_SECTIONS = 6;
const ATS_MIN_JD_CHARS = 200;

// The builder exports a real-text PDF, so the file checks are known; only the layout depends on the template
const builderDocMetrics = (data, template) => {
  const dated = [...data.education.map((e) => e.gradYear), ...data.experience.map((e) => e.startDate)];
  const months = data.experience.reduce((sum, e) => {
    const [sy, sm] = (e.startDate || '').split('-').map(Number);
    if (!sy) return sum;
    const now = new Date();
    const [ey, em] = e.current || !e.endDate ? [now.getFullYear(), now.getMonth() + 1] : e.endDate.split('-').map(Number);
    return sum + Math.max(0, (ey - sy) * 12 + ((em || 1) - (sm || 1)));
  }, 0);
  return {
    file_format: 'pdf',
    has_text_layer: true,
    column_count: template === 'modern' ? 2 : 1,
    table_count: 0,
    text_box_count: 0,
    header_footer_contact: false,
    headings_recognized: true,
    headings_unknown_count: 0,
    date_format_consistent: true,
    dated_items_ratio: dated.length ? dated.filter(Boolean).length / dated.length : 1,
    has_images: false,
    has_icons: false,
    parse_rate: 1,
    has_unreadable_chars: false,
    months_of_experience: months,
    page_count: 1,
    has_sensitive_info: false,
    language_issues_count: 0,
  };
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR + 6 - 1980 }, (_, i) => String(THIS_YEAR + 5 - i));

const TITLE_KEY = 'cs-resume-builder:title';
const DEFAULT_TITLE = 'Edit your resume';

const loadTitle = () => {
  try {
    return localStorage.getItem(TITLE_KEY) || DEFAULT_TITLE;
  } catch {
    return DEFAULT_TITLE;
  }
};

/* Inline-editable heading: click the text or the pencil to rename, Enter/blur saves, Esc cancels */
const EditableTitle = ({ value, onChange }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const start = () => { setDraft(value); setEditing(true); };
  const commit = () => {
    onChange(draft.trim() || DEFAULT_TITLE);
    setEditing(false);
  };

  if (editing) {
    // onMouseDown preventDefault keeps the input focused, so clicking Save/Cancel doesn't trigger the blur-commit first
    const keepFocus = (e) => e.preventDefault();
    return (
      <span className="rb-title-edit">
        <input
          ref={inputRef}
          className="rb-editor-title rb-title-input"
          value={draft}
          maxLength={60}
          aria-label="Resume name"
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') setEditing(false);
          }}
        />
        <button type="button" className="rb-title-action rb-title-action--save" onMouseDown={keepFocus} onClick={commit} aria-label="Save name">
          <Check size={12} strokeWidth={2.6} />
        </button>
        <button type="button" className="rb-title-action rb-title-action--cancel" onMouseDown={keepFocus} onClick={() => setEditing(false)} aria-label="Cancel renaming">
          <X size={12} strokeWidth={2.6} />
        </button>
      </span>
    );
  }
  return (
    <button type="button" className="rb-title-btn" onClick={start} aria-label="Rename resume">
      <h1 className="rb-editor-title">{value}</h1>
      <Pencil size={13} className="rb-title-pencil" />
    </button>
  );
};

const loadDraft = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.personal ? { ...emptyResume(), ...parsed } : null;
  } catch {
    return null;
  }
};

/* ─────────────────────────────── Form primitives ─────────────────────────────── */

const Field = ({ label, hint, full, children }) => (
  <label className={`rb-field ${full ? 'rb-field--full' : ''}`}>
    <span className="rb-label">{label}</span>
    {children}
    {hint && <span className="rb-hint">{hint}</span>}
  </label>
);

const TextInput = ({ value, onChange, ...rest }) => (
  <input className="rb-input" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
);

// Month + year as two native selects (works everywhere, incl. desktop Safari)
const MonthYear = ({ value, onChange, disabled, label }) => {
  const [y = '', m = ''] = (value || '').split('-');
  const set = (ny, nm) => onChange(ny || nm ? `${ny}-${nm}` : '');
  return (
    <div className="rb-split" role="group" aria-label={label}>
      <select className="rb-input" value={m} disabled={disabled} aria-label={`${label} month`}
        onChange={(e) => set(y || String(THIS_YEAR), e.target.value)}>
        <option value="">Month</option>
        {MONTHS.map((mo, i) => <option key={mo} value={String(i + 1).padStart(2, '0')}>{mo}</option>)}
      </select>
      <select className="rb-input" value={y} disabled={disabled} aria-label={`${label} year`}
        onChange={(e) => set(e.target.value, m)}>
        <option value="">Year</option>
        {YEARS.map((yr) => <option key={yr} value={yr}>{yr}</option>)}
      </select>
    </div>
  );
};

const YearSelect = ({ value, onChange, label }) => (
  <select className="rb-input" value={value} aria-label={label} onChange={(e) => onChange(e.target.value)}>
    <option value="">Year</option>
    {YEARS.map((yr) => <option key={yr} value={yr}>{yr}</option>)}
  </select>
);

/* Textarea where Enter continues a "- " bullet; Enter on an empty bullet ends the list */
const BulletArea = ({ value, onChange, placeholder, rows = 5 }) => {
  const ref = useRef(null);
  const caret = useRef(null);

  useEffect(() => {
    if (caret.current !== null && ref.current) {
      ref.current.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  });

  const handleKeyDown = (e) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    const el = e.currentTarget;
    const { selectionStart: start, selectionEnd: end } = el;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const line = value.slice(lineStart, start);
    if (!/^\s*-/.test(line)) return;
    e.preventDefault();
    if (/^\s*-\s*$/.test(line)) {
      onChange(value.slice(0, lineStart) + value.slice(end));
      caret.current = lineStart;
      return;
    }
    const insert = '\n- ';
    onChange(value.slice(0, start) + insert + value.slice(end));
    caret.current = start + insert.length;
  };

  return (
    <textarea
      ref={ref}
      className="rb-input rb-textarea"
      rows={rows}
      value={value}
      placeholder={placeholder}
      onKeyDown={handleKeyDown}
      onFocus={() => { if (!value) onChange('- '); }}
      onBlur={() => { if (value.trim() === '-') onChange(''); }}
      onChange={(e) => onChange(e.target.value)}
    />
  );
};

const Checkbox = ({ checked, onChange, children }) => (
  <label className="rb-check">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span className="rb-check-box" aria-hidden="true"><Check size={12} strokeWidth={3} /></span>
    <span>{children}</span>
  </label>
);

/* Collapsible card for one entry in a repeatable section */
const ItemCard = ({ title, subtitle, index, total, open, onToggle, onMove, onRemove, children }) => (
  <div className={`rb-item ${open ? 'is-open' : ''}`}>
    <div className="rb-item-head">
      <button type="button" className="rb-item-toggle" onClick={onToggle} aria-expanded={open}>
        <span className="rb-item-text">
          <strong>{title}</strong>
          {subtitle && <span>{subtitle}</span>}
        </span>
        <ChevronDown size={16} className="rb-item-chevron" />
      </button>
      <div className="rb-item-actions">
        <button type="button" className="rb-icon-btn" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move up">
          <ArrowUp size={15} />
        </button>
        <button type="button" className="rb-icon-btn" onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Move down">
          <ArrowDown size={15} />
        </button>
        <button type="button" className="rb-icon-btn rb-icon-btn--danger" onClick={onRemove} aria-label="Remove">
          <Trash2 size={15} />
        </button>
      </div>
    </div>
    {open && <div className="rb-item-body">{children}</div>}
  </div>
);

const AddButton = ({ onClick, children }) => (
  <button type="button" className="rb-add" onClick={onClick}>
    <Plus size={16} />
    <span>{children}</span>
  </button>
);

const EmptyNote = ({ children }) => <p className="rb-empty">{children}</p>;

/* Plus tip inside the Experience and Projects editors. What it says follows what the
   learner has filled in so far; hiding it keeps it hidden for the rest of the visit. */
const PLUS_TIP_OFF = 'cs_rb_plus_tip_off';
const plusTipFor = (key, resume) => {
  if (key === 'experience') {
    const jobs = resume.experience.filter((e) => e.employer || e.title).length;
    return jobs === 0
      ? { title: 'No internship yet?', body: 'Build real full-stack projects with Plus and list them under Projects. For freshers, they count as much as an internship.' }
      : { title: 'Your experience gets you shortlisted.', body: 'Plus gets you through the rounds that follow, with DSA practice, proctored tests and mock interviews.' };
  }
  const built = resume.projects.filter((p) => p.title).length;
  if (built === 0) return { title: 'Nothing to list here yet?', body: 'Build and deploy a MERN or Java project with Plus, then add it here with a live link.' };
  if (built === 1) return { title: 'Recruiters look for 2 or 3 projects.', body: 'Build your next one with Plus: a full-stack app you deploy and can talk through in the interview.' };
  return { title: 'Interviewers will ask about these projects.', body: 'Practise explaining them in a mock interview with Plus, before the real one.' };
};

const PlusTip = ({ section, resume }) => {
  const [off, setOff] = useState(() => { try { return sessionStorage.getItem(PLUS_TIP_OFF) === '1'; } catch { return false; } });
  if (off) return null;
  const tip = plusTipFor(section, resume);
  const hide = () => { try { sessionStorage.setItem(PLUS_TIP_OFF, '1'); } catch { /* storage off */ } setOff(true); };
  return (
    <aside className="rb-plus-tip" aria-label="CipherSchools Plus">
      <span className="rb-plus-tip-tag"><Sparkles size={12} /> Plus</span>
      <div className="rb-plus-tip-text">
        <b>{tip.title}</b>
        <span>{tip.body}</span>
      </div>
      {/* a new tab, so the resume stays open here */}
      <a className="rb-plus-tip-cta" href="/premium#plans" target="_blank" rel="noopener noreferrer">
        Upgrade to Plus <ChevronRight size={14} />
      </a>
      <button type="button" className="rb-plus-tip-x" onClick={hide} aria-label="Hide Plus tips"><X size={14} /></button>
    </aside>
  );
};

/* Number that counts to its new value */
const AnimatedNumber = ({ value }) => {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const from = fromRef.current;
    if (from === value) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = reduce ? 0 : 900;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - (1 - t) ** 3;
      setShown(Math.round(from + (value - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
      else fromRef.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <>{shown}</>;
};

const scoreTone = (score) => (score >= 80 ? 'good' : score >= 60 ? 'fair' : 'poor');

const ScoreRing = ({ score, size = 64, stroke = 6, glowing }) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className={`rb-ring rb-tone-${scoreTone(score)} ${glowing ? 'is-glowing' : ''}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E5E7EB" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (score / 100) * c}
          transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.16, 1, 0.3, 1)' }} />
      </svg>
      <span className="rb-ring-num"><AnimatedNumber value={score} /></span>
    </span>
  );
};

const PILLAR_LABELS = [
  { key: 'atsCompatibility', label: 'ATS compatibility' },
  { key: 'keywordMatch', label: 'Keywords' },
  { key: 'resumeImpact', label: 'Impact' },
];

/* ─────────────────────────────── Page ─────────────────────────────── */

const ResumeBuilderPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const templateParam = searchParams.get('template');
  // Opened from "My Saved Resumes" (?id=...): load that specific resume instead of the last draft
  const [savedEntry] = useState(() => {
    const id = searchParams.get('id');
    return id ? getEntry(id) : null;
  });
  const [resumeId] = useState(() => {
    if (savedEntry) return savedEntry.id;
    try {
      return localStorage.getItem(CURRENT_ID_KEY) || newResumeId();
    } catch {
      return newResumeId();
    }
  });
  const template = TEMPLATE_IDS.includes(templateParam)
    ? templateParam
    : (savedEntry && TEMPLATE_IDS.includes(savedEntry.template) ? savedEntry.template : 'beginner');

  const [resume, setResume] = useState(() => (savedEntry ? { ...emptyResume(), ...savedEntry.resume } : (loadDraft() || emptyResume())));
  const [active, setActive] = useState(0); // open accordion section, -1 = all collapsed
  const [openIds, setOpenIds] = useState(() => new Set([resume.education[0]?.id].filter(Boolean)));
  const [previewOpen, setPreviewOpen] = useState(false);
  const [resumeTitle, setResumeTitle] = useState(() => (savedEntry ? savedEntry.title : loadTitle()));
  const [feedbackOpen, setFeedbackOpen] = useState(false); // slide-in feedback form, opened after download
  const sectionRefs = useRef({});
  const scrollTarget = useRef(null);

  /* ── ATS hand-off (arrived from an ATS report with "Copy data from my resume") ── */
  const fromAts = searchParams.get('from') === 'ats';
  const [handoff, setHandoff] = useState(() => {
    const h = fromAts ? readHandoff() : null;
    if (!h || h.initialFixes) return h;
    // First visit: remember the starting fix list and pillar scores
    const first = scoreBuilder(resume, { docMetrics: h.docMetrics, jd: h.jd, meta: h.meta });
    const next = {
      ...h,
      initialFixes: deriveFixes(first),
      initialPillars: Object.fromEntries(PILLAR_LABELS.map((pl) => [pl.key, first.cards[pl.key].score])),
    };
    writeHandoff(next);
    return next;
  });
  const [glow, setGlow] = useState(null); // { kind, at }
  // Open on arrival only if there is something left to fix
  const [fixesOpen, setFixesOpen] = useState(() => {
    if (!handoff?.initialFixes) return true;
    const pending = deriveFixes(scoreBuilder(resume, { docMetrics: handoff.docMetrics, jd: handoff.jd, meta: handoff.meta }));
    return pending.length > 0;
  });
  const [sectionGlow, setSectionGlow] = useState(null);

  /* ── In-editor ATS check (building from scratch: no download / re-upload needed) ── */
  const [checkOpen, setCheckOpen] = useState(false);
  const [checkMode, setCheckMode] = useState('resume'); // 'resume' | 'jd'
  const [jdText, setJdText] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [checkError, setCheckError] = useState('');
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [showAllFixes, setShowAllFixes] = useState(false);
  const atsCtx = handoff ? { docMetrics: handoff.docMetrics, jd: handoff.jd, meta: handoff.meta } : null;
  const analysis = useMemo(
    () => (handoff ? scoreBuilder(resume, { docMetrics: handoff.docMetrics, jd: handoff.jd, meta: handoff.meta }) : null),
    [resume, handoff],
  );
  const currentFixes = useMemo(() => deriveFixes(analysis), [analysis]);
  const fixList = handoff?.initialFixes || [];
  const pendingKinds = new Set(currentFixes.map((f) => f.kind));
  const pendingAuto = fixList.filter((f) => f.auto && pendingKinds.has(f.kind));
  const liveScore = analysis?.overall?.score ?? 0;

  // Clear the glow after the animation
  useEffect(() => {
    if (!glow) return undefined;
    const t = setTimeout(() => setGlow(null), 1800);
    return () => clearTimeout(t);
  }, [glow]);

  useEffect(() => {
    if (!sectionGlow) return undefined;
    const t = setTimeout(() => setSectionGlow(null), 1600);
    return () => clearTimeout(t);
  }, [sectionGlow]);

  // After a section opens from code (Next, "Show me"), bring its header into view
  useEffect(() => {
    const key = scrollTarget.current;
    if (!key) return;
    scrollTarget.current = null;
    sectionRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [active]);

  const Template = TEMPLATE_COMPONENTS[template];

  // Autosave the draft
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const json = JSON.stringify(resume);
        const prev = JSON.parse(localStorage.getItem(DRAFT_META_KEY) || '{}') || {};
        // the template picker shows which template the draft uses and when it was last edited
        const changed = localStorage.getItem(STORAGE_KEY) !== json || prev.template !== template;
        localStorage.setItem(DRAFT_META_KEY, JSON.stringify({ template, updatedAt: changed || !prev.updatedAt ? Date.now() : prev.updatedAt }));
        localStorage.setItem(STORAGE_KEY, json);
        localStorage.setItem(CURRENT_ID_KEY, resumeId);
        localStorage.setItem(TITLE_KEY, resumeTitle);
      } catch {
        /* storage unavailable: keep working in memory */
      }
      // Keep the "My Saved Resumes" list in sync (skip blank resumes)
      const p = resume.personal || {};
      if (p.firstName || p.lastName || p.email) {
        upsertEntry({ id: resumeId, title: resumeTitle, template, resume });
      }
    }, 400);
    return () => clearTimeout(t);
  }, [resume, resumeTitle, template, resumeId]);

  // Lock page scroll behind the mobile preview
  useEffect(() => {
    document.body.style.overflow = previewOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [previewOpen]);

  useEffect(() => {
    document.title = 'Resume Builder | CipherSchools';
  }, []);

  // Sit below the site's fixed navbar, whose height changes on scroll
  const rootRef = useRef(null);
  useEffect(() => {
    const navbar = document.querySelector('.navbar');
    const root = rootRef.current;
    if (!navbar || !root) return undefined;
    const update = () => root.style.setProperty('--rb-nav-h', `${navbar.offsetHeight}px`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(navbar);
    return () => ro.disconnect();
  }, []);

  /* ── state helpers ── */
  const setPersonal = (field, value) =>
    setResume((r) => ({ ...r, personal: { ...r.personal, [field]: value } }));

  const updateItem = (key, id, patch) =>
    setResume((r) => ({ ...r, [key]: r[key].map((it) => (it.id === id ? { ...it, ...patch } : it)) }));

  const addItem = (key, factory) => {
    const item = factory();
    setResume((r) => ({ ...r, [key]: [...r[key], item] }));
    setOpenIds((s) => new Set(s).add(item.id));
  };

  const removeItem = (key, id) =>
    setResume((r) => ({ ...r, [key]: r[key].filter((it) => it.id !== id) }));

  const moveItem = (key, id, dir) =>
    setResume((r) => {
      const list = [...r[key]];
      const i = list.findIndex((it) => it.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return r;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...r, [key]: list };
    });

  const toggleOpen = (id) =>
    setOpenIds((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const cardProps = (key, item, index, list) => ({
    index,
    total: list.length,
    open: openIds.has(item.id),
    onToggle: () => toggleOpen(item.id),
    onMove: (dir) => moveItem(key, item.id, dir),
    onRemove: () => removeItem(key, item.id),
  });

  const setTemplate = (id) => setSearchParams((prev) => {
    const next = new URLSearchParams(prev);
    next.set('template', id);
    return next;
  }, { replace: true });

  const runFixes = (kinds) => {
    if (!handoff || kinds.length === 0) return;
    let data = resume;
    let ctx = atsCtx;
    let tpl = template;
    kinds.forEach((kind) => {
      ({ data, ctx, template: tpl } = applyFix(kind, data, ctx, tpl));
    });
    setResume(data);
    if (tpl !== template) setTemplate(tpl);
    const next = { ...handoff, docMetrics: ctx.docMetrics };
    setHandoff(next);
    writeHandoff(next);
    setGlow({ kinds, at: Date.now() });
  };

  const showFix = (fix) => {
    const i = SECTIONS.findIndex((sec) => sec.key === fix.section);
    if (i < 0) return;
    goTo(i);
    setSectionGlow(fix.section);
  };

  // Hiding only folds the panel away; the score in the sidebar / top bar brings it back
  const panelHidden = Boolean(handoff?.hidden);
  const fixesRef = useRef(null);
  const [panelFlash, setPanelFlash] = useState(0);

  const setPanelHidden = (hidden) => {
    const next = { ...handoff, hidden };
    setHandoff(next);
    writeHandoff(next);
  };

  const hideAts = () => setPanelHidden(true);

  const showAts = () => {
    if (panelHidden) setPanelHidden(false);
    setFixesOpen(true);
    setPanelFlash(Date.now());
  };

  // Bring the panel into view when it is reopened from the score
  useEffect(() => {
    if (!panelFlash) return undefined;
    const raf = requestAnimationFrame(() => fixesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    const t = setTimeout(() => setPanelFlash(0), 1700);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [panelFlash]);

  const closeCheck = () => { setCheckOpen(false); setCheckError(''); };

  const runBuilderCheck = () => {
    const useJd = checkMode === 'jd';
    const jd = useJd ? jdText.trim() : '';
    if (useJd && jd.length < ATS_MIN_JD_CHARS) {
      setCheckError(`Paste the full job description (at least ${ATS_MIN_JD_CHARS} characters) so keywords can be matched.`);
      return;
    }
    const ctx = { docMetrics: builderDocMetrics(resume, template), jd, meta: useJd ? jobTitle.trim() : '' };
    const first = scoreBuilder(resume, ctx);
    if (first.error) {
      setCheckError(first.error.message);
      return;
    }
    const next = {
      createdAt: Date.now(),
      reportScore: first.overall.score,
      mode: first.overall.mode,
      jd,
      meta: ctx.meta,
      docMetrics: ctx.docMetrics,
      source: 'builder',
      initialFixes: deriveFixes(first),
      initialPillars: Object.fromEntries(PILLAR_LABELS.map((pl) => [pl.key, first.cards[pl.key].score])),
    };
    writeHandoff(next);
    setHandoff(next);
    setShowAllFixes(false);
    setFixesOpen(true);
    setPanelFlash(Date.now());
    closeCheck();
  };

  // Accordion: one section open at a time keeps the editor short
  const goTo = (i) => {
    if (i < 0 || i >= SECTIONS.length) return;
    scrollTarget.current = SECTIONS[i].key;
    setActive(i);
  };

  const toggleSection = (i) => setActive((cur) => (cur === i ? -1 : i));

  const handleDownload = () => {
    const prev = document.title;
    const name = fullName(resume.personal);
    document.title = name ? `${name} - Resume` : 'Resume';
    window.print();
    document.title = prev;
    // window.print() blocks until the print/save dialog closes, so this opens right after download
    setFeedbackOpen(true);
  };

  // "Download" from My Saved Resumes arrives as ?download=1: open the print/save dialog once
  useEffect(() => {
    if (searchParams.get('download') !== '1') return undefined;
    const t = setTimeout(() => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('download');
        return next;
      }, { replace: true });
      handleDownload();
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetDraft = () => {
    if (!window.confirm('Clear everything and start a new resume?')) return;
    const fresh = emptyResume();
    setResume(fresh);
    setOpenIds(new Set([fresh.education[0].id]));
    setActive(0);
  };

  const done = useMemo(() => ({
    personal: Boolean(resume.personal.firstName && resume.personal.email),
    education: resume.education.some((e) => e.institution),
    experience: resume.experience.some((e) => e.employer || e.title),
    skills: resume.skills.some((s) => s.skills.trim()),
    projects: resume.projects.some((p) => p.title),
    certifications: resume.certifications.some((c) => c.title),
    additional: resume.additional.some((a) => a.heading || a.description),
  }), [resume]);

  const doneCount = Object.values(done).filter(Boolean).length;
  const atsReady = doneCount >= ATS_MIN_SECTIONS;
  const atsRemaining = ATS_MIN_SECTIONS - doneCount;

  // Locked: take the user to the next empty section instead of a dead button
  const openAtsCheck = () => {
    if (atsReady) { setCheckOpen(true); return; }
    const next = SECTIONS.findIndex((sec) => !done[sec.key]);
    if (next >= 0) goTo(next);
  };

  // What a collapsed section shows under its title
  const summaries = useMemo(() => {
    const withMore = (names) => {
      const list = names.filter(Boolean);
      if (!list.length) return '';
      return list.length === 1 ? list[0] : `${list[0]} · +${list.length - 1} more`;
    };
    const p = resume.personal;
    return {
      personal: [fullName(p), p.email].filter(Boolean).join(' · '),
      education: withMore(resume.education.map((e) => e.institution)),
      experience: withMore(resume.experience.map((e) => e.title || e.employer)),
      skills: resume.skills.filter((sk) => sk.skills.trim()).map((sk) => sk.category || 'Skills').join(', '),
      projects: withMore(resume.projects.map((pr) => pr.title)),
      certifications: withMore(resume.certifications.map((c) => c.title)),
      additional: withMore(resume.additional.map((a) => a.heading)),
    };
  }, [resume]);

  /* ── section forms ── */
  const renderSection = (key) => {
    switch (key) {
      case 'personal': {
        const p = resume.personal;
        return (
          <div className="rb-grid">
            <Field label="First name"><TextInput value={p.firstName} onChange={(v) => setPersonal('firstName', v)} autoComplete="given-name" placeholder="Anurag" /></Field>
            <Field label="Last name"><TextInput value={p.lastName} onChange={(v) => setPersonal('lastName', v)} autoComplete="family-name" placeholder="Mishra" /></Field>
            <Field label="Email"><TextInput type="email" value={p.email} onChange={(v) => setPersonal('email', v)} autoComplete="email" inputMode="email" placeholder="you@email.com" /></Field>
            <Field label="Phone number"><TextInput type="tel" value={p.phone} onChange={(v) => setPersonal('phone', v)} autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" /></Field>
            <Field label="Location" full><TextInput value={p.location} onChange={(v) => setPersonal('location', v)} autoComplete="address-level2" placeholder="City, State" /></Field>
            <Field label="GitHub"><TextInput type="url" value={p.github} onChange={(v) => setPersonal('github', v)} inputMode="url" placeholder="github.com/username" /></Field>
            <Field label="LinkedIn"><TextInput type="url" value={p.linkedin} onChange={(v) => setPersonal('linkedin', v)} inputMode="url" placeholder="linkedin.com/in/username" /></Field>
            <Field label="Portfolio" full><TextInput type="url" value={p.portfolio} onChange={(v) => setPersonal('portfolio', v)} inputMode="url" placeholder="yourname.dev" /></Field>
          </div>
        );
      }

      case 'education':
        return (
          <>
            {resume.education.length === 0 && <EmptyNote>No education added yet.</EmptyNote>}
            {resume.education.map((e, i, list) => (
              <ItemCard key={e.id} title={e.institution || 'New education'}
                subtitle={[e.degree, yearRange(e.startYear, e.gradYear)].filter(Boolean).join(' · ')}
                {...cardProps('education', e, i, list)}>
                <div className="rb-grid">
                  <Field label="Institution name" full><TextInput value={e.institution} onChange={(v) => updateItem('education', e.id, { institution: v })} placeholder="Lovely Professional University" /></Field>
                  <Field label="Degree type"><TextInput value={e.degree} onChange={(v) => updateItem('education', e.id, { degree: v })} placeholder="B.Tech, Class XII" /></Field>
                  <Field label="Field of study / Board"><TextInput value={e.field} onChange={(v) => updateItem('education', e.id, { field: v })} placeholder="Computer Science, CBSE" /></Field>
                  <Field label="Location" full><TextInput value={e.location} onChange={(v) => updateItem('education', e.id, { location: v })} placeholder="City, State" /></Field>
                  <Field label="Start year"><YearSelect label="Start year" value={e.startYear} onChange={(v) => updateItem('education', e.id, { startYear: v })} /></Field>
                  <Field label="Graduation year"><YearSelect label="Graduation year" value={e.gradYear} onChange={(v) => updateItem('education', e.id, { gradYear: v })} /></Field>
                  <Field label="Score type">
                    <div className="rb-seg" role="radiogroup" aria-label="Score type">
                      {SCORE_TYPES.map((t) => (
                        <button key={t} type="button" role="radio" aria-checked={e.scoreType === t}
                          className={e.scoreType === t ? 'is-active' : ''}
                          onClick={() => updateItem('education', e.id, { scoreType: t })}>
                          {t}
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field label="Score">
                    <TextInput value={e.score} inputMode="decimal" onChange={(v) => updateItem('education', e.id, { score: v })}
                      placeholder={e.scoreType === 'Percentage' ? '91.4' : '8.6'} />
                  </Field>
                </div>
              </ItemCard>
            ))}
            <AddButton onClick={() => addItem('education', emptyEducation)}>Add education</AddButton>
          </>
        );

      case 'experience':
        return (
          <>
            {resume.experience.length === 0 && <EmptyNote>No experience yet? That's fine. Projects can carry your resume.</EmptyNote>}
            {resume.experience.map((e, i, list) => (
              <ItemCard key={e.id} title={e.title || e.employer || 'New experience'}
                subtitle={[e.employer && e.title ? e.employer : '', formatRange(e.startDate, e.endDate, e.current)].filter(Boolean).join(' · ')}
                {...cardProps('experience', e, i, list)}>
                <div className="rb-grid">
                  <Field label="Employer"><TextInput value={e.employer} onChange={(v) => updateItem('experience', e.id, { employer: v })} placeholder="Razorpay" /></Field>
                  <Field label="Job title"><TextInput value={e.title} onChange={(v) => updateItem('experience', e.id, { title: v })} placeholder="Software Engineer Intern" /></Field>
                  <Field label="Start date"><MonthYear label="Start date" value={e.startDate} onChange={(v) => updateItem('experience', e.id, { startDate: v })} /></Field>
                  <Field label="End date"><MonthYear label="End date" value={e.endDate} disabled={e.current} onChange={(v) => updateItem('experience', e.id, { endDate: v })} /></Field>
                  <div className="rb-field rb-field--full">
                    <Checkbox checked={e.current} onChange={(v) => updateItem('experience', e.id, { current: v, endDate: v ? '' : e.endDate })}>
                      I'm currently working here
                    </Checkbox>
                  </div>
                  <Field label="Location" full><TextInput value={e.location} onChange={(v) => updateItem('experience', e.id, { location: v })} placeholder="Bengaluru or Remote" /></Field>
                  <Field label="Key achievements" full hint='Start each point with "-" on a new line. Lead with a number where you can.'>
                    <BulletArea value={e.achievements} onChange={(v) => updateItem('experience', e.id, { achievements: v })}
                      placeholder={'- Cut API latency by 38% with Redis caching\n- Shipped a dashboard used by 12,000+ merchants'} />
                  </Field>
                </div>
              </ItemCard>
            ))}
            <AddButton onClick={() => addItem('experience', emptyExperience)}>Add experience</AddButton>
            <PlusTip section="experience" resume={resume} />
          </>
        );

      case 'skills':
        return (
          <>
            <div className="rb-skills">
              {resume.skills.map((s) => (
                <div key={s.id} className="rb-skill-row">
                  <Field label="Category">
                    <TextInput value={s.category} onChange={(v) => updateItem('skills', s.id, { category: v })} placeholder="e.g. Soft Skills" />
                  </Field>
                  <Field label="Skills">
                    <TextInput value={s.skills} onChange={(v) => updateItem('skills', s.id, { skills: v })} placeholder="React, Node.js, Express" />
                  </Field>
                  <button type="button" className="rb-icon-btn rb-icon-btn--danger rb-skill-remove" onClick={() => removeItem('skills', s.id)} aria-label={`Remove ${s.category || 'category'}`}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            <AddButton onClick={() => addItem('skills', () => emptySkill(''))}>Add skill category</AddButton>
          </>
        );

      case 'projects':
        return (
          <>
            {resume.projects.length === 0 && <EmptyNote>Add 2–3 projects that show what you can build.</EmptyNote>}
            {resume.projects.map((p, i, list) => (
              <ItemCard key={p.id} title={p.title || 'New project'} subtitle={formatRange(p.startDate, p.endDate, p.current)}
                {...cardProps('projects', p, i, list)}>
                <div className="rb-grid">
                  <Field label="Project title" full><TextInput value={p.title} onChange={(v) => updateItem('projects', p.id, { title: v })} placeholder="Campus Food Ordering App" /></Field>
                  <Field label="GitHub link"><TextInput type="url" inputMode="url" value={p.github} onChange={(v) => updateItem('projects', p.id, { github: v })} placeholder="github.com/you/project" /></Field>
                  <Field label="Project link"><TextInput type="url" inputMode="url" value={p.link} onChange={(v) => updateItem('projects', p.id, { link: v })} placeholder="project.vercel.app" /></Field>
                  <Field label="Start date"><MonthYear label="Start date" value={p.startDate} onChange={(v) => updateItem('projects', p.id, { startDate: v })} /></Field>
                  <Field label="End date"><MonthYear label="End date" value={p.endDate} disabled={p.current} onChange={(v) => updateItem('projects', p.id, { endDate: v })} /></Field>
                  <div className="rb-field rb-field--full">
                    <Checkbox checked={p.current} onChange={(v) => updateItem('projects', p.id, { current: v, endDate: v ? '' : p.endDate })}>
                      I'm working on this
                    </Checkbox>
                  </div>
                  <Field label="Project description" full hint='Start each point with "-" on a new line.'>
                    <BulletArea value={p.description} onChange={(v) => updateItem('projects', p.id, { description: v })}
                      placeholder={'- Built a React + Firebase app for 4 campus canteens\n- Reduced queue time from 14 to 5 minutes'} />
                  </Field>
                </div>
              </ItemCard>
            ))}
            <AddButton onClick={() => addItem('projects', emptyProject)}>Add project</AddButton>
            <PlusTip section="projects" resume={resume} />
          </>
        );

      case 'certifications':
        return (
          <>
            {resume.certifications.length === 0 && <EmptyNote>No certifications added yet.</EmptyNote>}
            {resume.certifications.map((c, i, list) => (
              <ItemCard key={c.id} title={c.title || 'New certification'} subtitle={c.issuer}
                {...cardProps('certifications', c, i, list)}>
                <div className="rb-grid">
                  <Field label="Title" full><TextInput value={c.title} onChange={(v) => updateItem('certifications', c.id, { title: v })} placeholder="Full Stack Web Development" /></Field>
                  <Field label="Issued by"><TextInput value={c.issuer} onChange={(v) => updateItem('certifications', c.id, { issuer: v })} placeholder="CipherSchools" /></Field>
                  <Field label="Link"><TextInput type="url" inputMode="url" value={c.link} onChange={(v) => updateItem('certifications', c.id, { link: v })} placeholder="Certificate URL" /></Field>
                </div>
              </ItemCard>
            ))}
            <AddButton onClick={() => addItem('certifications', emptyCertification)}>Add certification</AddButton>
          </>
        );

      case 'additional':
        return (
          <>
            {resume.additional.length === 0 && <EmptyNote>Add sections like Achievements, Volunteering or Hobbies.</EmptyNote>}
            {resume.additional.map((a, i, list) => (
              <ItemCard key={a.id} title={a.heading || 'New section'} {...cardProps('additional', a, i, list)}>
                <div className="rb-grid">
                  <Field label="Heading" full><TextInput value={a.heading} onChange={(v) => updateItem('additional', a.id, { heading: v })} placeholder="Achievements" /></Field>
                  <Field label="Description" full hint='Start each point with "-" on a new line.'>
                    <BulletArea value={a.description} onChange={(v) => updateItem('additional', a.id, { description: v })}
                      placeholder={'- Winner, Smart India Hackathon 2024\n- 5-star coder on CodeChef'} />
                  </Field>
                </div>
              </ItemCard>
            ))}
            <AddButton onClick={() => addItem('additional', emptyAdditional)}>Add section</AddButton>
          </>
        );

      default:
        return null;
    }
  };

  const templateSwitcher = (
    <div className="rb-seg rb-seg--templates" role="radiogroup" aria-label="Template">
      {TEMPLATE_IDS.map((id) => (
        <button key={id} type="button" role="radio" aria-checked={template === id}
          className={template === id ? 'is-active' : ''} onClick={() => setTemplate(id)}>
          {TEMPLATE_NAMES[id]}
        </button>
      ))}
    </div>
  );

  const startScore = handoff?.reportScore ?? liveScore;
  const delta = liveScore - startScore;
  const isGlowing = (kind) => Boolean(glow && glow.kinds.includes(kind));

  const pendingCount = fixList.filter((f) => pendingKinds.has(f.kind)).length;

  // Pending ATS fixes per section, shown as a badge on that section's header
  const fixesBySection = fixList.reduce((acc, f) => {
    if (pendingKinds.has(f.kind) && f.section) acc[f.section] = (acc[f.section] || 0) + 1;
    return acc;
  }, {});

  // When the last fix is resolved, fold the panel down to its summary bar
  const prevPending = useRef(pendingCount);
  useEffect(() => {
    if (prevPending.current > 0 && pendingCount === 0) setFixesOpen(false);
    prevPending.current = pendingCount;
  }, [pendingCount]);

  const scoreChip = handoff && (
    <button type="button" className={`rb-score-chip rb-tone-${scoreTone(liveScore)} ${glow ? 'is-glowing' : ''}`}
      onClick={showAts} aria-label={`ATS score ${liveScore}. ${panelHidden ? 'Show' : 'View'} ATS fixes`}>
      ATS <strong><AnimatedNumber value={liveScore} /></strong>
      {delta > 0 && <em>+{delta}</em>}
      {panelHidden && pendingCount > 0 && <span className="rb-chip-badge">{pendingCount}</span>}
    </button>
  );

  const fixesPanel = handoff && fixList.length > 0 && !panelHidden && (
    <section ref={fixesRef} className={`rb-fixes ${glow || panelFlash ? 'is-glowing' : ''}`} aria-label="Fixes from your ATS report">
      <div className="rb-fixes-head">
        <ScoreRing score={liveScore} size={68} glowing={Boolean(glow)} />
        <div className="rb-fixes-summary">
          <p className="rb-fixes-eyebrow">ATS score</p>
          <p className="rb-fixes-score">
            {delta > 0 ? <>Up from {startScore} <span className="rb-delta">+{delta}</span></> : <>Report score {startScore}</>}
          </p>
          <div className="rb-pillars">
            {PILLAR_LABELS.map((pl) => {
              const now = analysis.cards[pl.key].score;
              const was = handoff.initialPillars?.[pl.key] ?? now;
              return (
                <span key={pl.key}>
                  {pl.key === 'keywordMatch' && handoff.mode !== 'WITH_JD' ? 'Skills' : pl.label}{' '}
                  <strong><AnimatedNumber value={now} /></strong>
                  {now > was && <em>+{now - was}</em>}
                </span>
              );
            })}
          </div>
        </div>
        <div className="rb-fixes-actions">
          {pendingAuto.length > 0 ? (
            <button type="button" className="rb-btn rb-btn--primary" onClick={() => runFixes(pendingAuto.map((f) => f.kind))}>
              <Sparkles size={16} />
              <span>Apply {pendingAuto.length === 1 ? 'fix' : `${pendingAuto.length} fixes`} now</span>
            </button>
          ) : (
            <span className="rb-fixes-done">
              <Check size={15} strokeWidth={3} />
              {pendingCount === 0 ? 'All fixes applied' : `Automatic fixes applied · ${pendingCount} left`}
            </span>
          )}
          <button type="button" className="rb-icon-btn" onClick={() => setFixesOpen((o) => !o)}
            aria-expanded={fixesOpen} aria-label={fixesOpen ? 'Hide fixes' : 'Show fixes'}>
            <ChevronDown size={18} className={`rb-fixes-chevron ${fixesOpen ? 'is-open' : ''}`} />
          </button>
        </div>
      </div>

      {fixesOpen && (() => {
        // Keep the panel short: open fixes first (top 3 unless expanded), applied ones folded into one line
        const open = fixList.filter((f) => pendingKinds.has(f.kind));
        const applied = fixList.length - open.length;
        const visible = showAllFixes ? open : open.slice(0, 3);
        const hiddenCount = open.length - visible.length;
        return (
          <>
            <ul className="rb-fix-list">
              {visible.map((fix) => {
                const focused = handoff.focusKind === fix.kind;
                return (
                  <li key={fix.kind} className={`rb-fix ${focused ? 'is-focus' : ''} ${isGlowing(fix.kind) ? 'is-glowing' : ''}`}>
                    <span className="rb-fix-icon" aria-hidden="true">
                      {fix.auto ? <Sparkles size={14} /> : <Target size={14} />}
                    </span>
                    <div className="rb-fix-text">
                      <strong>{fix.title}</strong>
                      <span>{fix.detail}</span>
                    </div>
                    {fix.auto ? (
                      <button type="button" className="rb-btn rb-btn--dark rb-fix-btn" onClick={() => runFixes([fix.kind])}>Apply</button>
                    ) : (
                      <button type="button" className="rb-btn rb-btn--ghost rb-fix-btn" onClick={() => showFix(fix)}>Show me</button>
                    )}
                  </li>
                );
              })}
            </ul>
            {(hiddenCount > 0 || applied > 0 || showAllFixes) && (
              <div className="rb-fix-meta">
                {applied > 0 && (
                  <span className="rb-fix-applied"><Check size={13} strokeWidth={3} /> {applied} applied</span>
                )}
                {hiddenCount > 0 && (
                  <button type="button" className="rb-fix-more" onClick={() => setShowAllFixes(true)}>
                    Show {hiddenCount} more {hiddenCount === 1 ? 'fix' : 'fixes'}
                  </button>
                )}
                {showAllFixes && open.length > 3 && (
                  <button type="button" className="rb-fix-more" onClick={() => setShowAllFixes(false)}>Show fewer</button>
                )}
              </div>
            )}
          </>
        );
      })()}
      <div className="rb-fixes-foot">
        <button type="button" className="rb-fixes-close" onClick={hideAts}>
          Hide panel <span>· bring it back from your ATS score</span>
        </button>
        {handoff.source === 'builder' && (
          <button type="button" className="rb-fixes-close" onClick={() => { setCheckMode(handoff.mode === 'WITH_JD' ? 'jd' : 'resume'); setCheckOpen(true); }}>
            Re-check <span>· change job description</span>
          </button>
        )}
      </div>
    </section>
  );

  return (
    <div className="rb-root" ref={rootRef}>
      {/* ── Top bar ── */}
      <div className="rb-main">
        {/* ── Editor: ATS fixes (when arriving from a report) + section accordion ── */}
        <div className="rb-form-col">
          {fixesPanel}

          <div className="rb-editor-head">
            <div className="rb-editor-title-row">
              <EditableTitle
                value={resumeTitle}
                onChange={(v) => {
                  setResumeTitle(v);
                  try { localStorage.setItem(TITLE_KEY, v); } catch { /* keep in memory */ }
                }}
              />
              <label className="rb-template-pick">
                <span className="rb-template-pick-label">Template</span>
                <select className="rb-input" value={template} onChange={(e) => setTemplate(e.target.value)}>
                  {TEMPLATE_IDS.map((id) => (
                    <option key={id} value={id}>{TEMPLATE_NAMES[id]}</option>
                  ))}
                </select>
              </label>
              {scoreChip || (
                <button type="button" className={`rb-ats-cta ${atsReady ? 'is-ready' : ''}`} onClick={openAtsCheck}
                  aria-disabled={!atsReady}
                  title={atsReady ? 'Score this resume for ATS' : `Fill ${atsRemaining} more ${atsRemaining === 1 ? 'section' : 'sections'} to unlock`}>
                  <ScanSearch size={15} />
                  <span>Check ATS score</span>
                  {!atsReady && <em>{doneCount}/{ATS_MIN_SECTIONS}</em>}
                </button>
              )}
            </div>
            <p className="rb-editor-progress">
              <span className="rb-progress-track" aria-hidden="true">
                <span style={{ width: `${(doneCount / SECTIONS.length) * 100}%` }} />
              </span>
              {doneCount} of {SECTIONS.length} sections filled
            </p>
          </div>

          {atsReady && !handoff && !nudgeDismissed && (
            <div className="rb-nudge" role="region" aria-label="ATS check">
              <span className="rb-nudge-icon" aria-hidden="true"><ScanSearch size={18} /></span>
              <div className="rb-nudge-text">
                <strong>Your resume is ready for an ATS check</strong>
                <span>Get your score and fixes right here. No download or upload needed.</span>
              </div>
              <button type="button" className="rb-btn rb-btn--primary rb-btn--sm" onClick={() => setCheckOpen(true)}>Check now</button>
              <button type="button" className="rb-icon-btn" onClick={() => setNudgeDismissed(true)} aria-label="Dismiss">
                <X size={16} />
              </button>
            </div>
          )}

          <div className="rb-acc-list">
            {SECTIONS.map((sec, i) => {
              const Icon = sec.icon;
              const isOpen = i === active;
              const atsCount = fixesBySection[sec.key] || 0;
              const summary = summaries[sec.key];
              return (
                <section
                  key={sec.key}
                  ref={(el) => { sectionRefs.current[sec.key] = el; }}
                  className={`rb-acc ${isOpen ? 'is-open' : ''} ${done[sec.key] ? 'is-done' : ''} ${sectionGlow === sec.key ? 'is-glowing' : ''}`}
                >
                  <h2 className="rb-acc-h">
                    <button
                      type="button"
                      className="rb-acc-toggle"
                      id={`rb-acc-h-${sec.key}`}
                      aria-expanded={isOpen}
                      aria-controls={`rb-acc-p-${sec.key}`}
                      onClick={() => toggleSection(i)}
                    >
                      <span className="rb-acc-icon">
                        {done[sec.key] ? <Check size={14} strokeWidth={3} /> : <Icon size={15} />}
                      </span>
                      <span className="rb-acc-text">
                        <strong>{sec.label}</strong>
                        <span>{isOpen || !summary ? sec.hint : summary}</span>
                      </span>
                      {atsCount > 0 && (
                        <span className="rb-acc-ats" title="Fixes from your ATS report">
                          <Target size={12} />
                          {atsCount} {atsCount === 1 ? 'fix' : 'fixes'}
                        </span>
                      )}
                      <ChevronDown size={18} className="rb-acc-chevron" />
                    </button>
                  </h2>

                  {isOpen && (
                    <div className="rb-acc-body" id={`rb-acc-p-${sec.key}`} role="region" aria-labelledby={`rb-acc-h-${sec.key}`}>
                      <div className="rb-form-body">{renderSection(sec.key)}</div>
                      <div className="rb-acc-foot">
                        <button type="button" className="rb-btn rb-btn--ghost" onClick={() => setActive(-1)}>
                          <ChevronUp size={16} />
                          <span>Collapse</span>
                        </button>
                        {i < SECTIONS.length - 1 ? (
                          <button type="button" className="rb-btn rb-btn--dark" onClick={() => goTo(i + 1)}>
                            <span>Next: {SECTIONS[i + 1].label}</span>
                            <ChevronRight size={16} />
                          </button>
                        ) : (
                          <button type="button" className="rb-btn rb-btn--primary" onClick={handleDownload}>
                            <Download size={16} />
                            <span>Download PDF</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          <button type="button" className="rb-reset" onClick={resetDraft}>Start over</button>
        </div>

        {/* ── Live preview (desktop) ── */}
        <aside className="rb-preview" aria-label="Live preview">
          <div className="rb-preview-head">
            <span>Live preview · <span className="rb-preview-template">{TEMPLATE_NAMES[template]}</span></span>
            <button type="button" className="rb-btn rb-btn--primary rb-btn--sm" onClick={handleDownload}>
              <Download size={15} />
              <span>Download PDF</span>
            </button>
          </div>
          <div className={`rb-preview-paper ${glow ? 'is-glowing' : ''}`}>
            <ScaledPage fit={false}><Template data={resume} fit={false} /></ScaledPage>
          </div>
        </aside>
      </div>

      {/* ── Mobile bottom bar ── */}
      <div className="rb-mobile-bar">
        <button type="button" className="rb-btn rb-btn--ghost rb-btn--icon" onClick={() => goTo(active - 1)} disabled={active <= 0} aria-label="Previous section">
          <ChevronLeft size={18} />
        </button>
        <button type="button" className="rb-btn rb-btn--ghost rb-mobile-preview" onClick={() => setPreviewOpen(true)}>
          <Eye size={16} />
          <span>Preview</span>
        </button>
        {active < SECTIONS.length - 1 ? (
          <button type="button" className="rb-btn rb-btn--dark rb-mobile-next" onClick={() => goTo(Math.max(0, active + 1))}>
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        ) : (
          <button type="button" className="rb-btn rb-btn--primary rb-mobile-next" onClick={handleDownload}>
            <Download size={16} />
            <span>PDF</span>
          </button>
        )}
      </div>

      {/* ── Mobile full-screen preview ── */}
      {previewOpen && (
        <div className="rb-sheet" role="dialog" aria-modal="true" aria-label="Resume preview">
          <div className="rb-sheet-head">
            <button type="button" className="rb-icon-btn" onClick={() => setPreviewOpen(false)} aria-label="Close preview">
              <X size={20} />
            </button>
            {templateSwitcher}
            <button type="button" className="rb-icon-btn" onClick={handleDownload} aria-label="Download PDF">
              <Download size={18} />
            </button>
          </div>
          <div className="rb-sheet-body">
            <div className="rb-preview-paper">
              <ScaledPage fit={false}><Template data={resume} fit={false} /></ScaledPage>
            </div>
          </div>
        </div>
      )}

      {/* ── ATS check setup ── */}
      {checkOpen && (
        <div className="rb-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) closeCheck(); }}>
          <div className="rb-modal" role="dialog" aria-modal="true" aria-labelledby="rb-check-title">
            <div className="rb-modal-head">
              <h2 id="rb-check-title">Check your ATS score</h2>
              <button type="button" className="rb-icon-btn" onClick={closeCheck} aria-label="Close"><X size={18} /></button>
            </div>
            <p className="rb-modal-sub">We score the resume you just built. Pick what to check it against.</p>

            <div className="rb-mode-grid" role="radiogroup" aria-label="Check type">
              <button type="button" role="radio" aria-checked={checkMode === 'resume'}
                className={`rb-mode ${checkMode === 'resume' ? 'is-on' : ''}`} onClick={() => { setCheckMode('resume'); setCheckError(''); }}>
                <FileText size={18} />
                <strong>Resume only</strong>
                <span>Formatting, structure and impact.</span>
              </button>
              <button type="button" role="radio" aria-checked={checkMode === 'jd'}
                className={`rb-mode ${checkMode === 'jd' ? 'is-on' : ''}`} onClick={() => { setCheckMode('jd'); setCheckError(''); }}>
                <Target size={18} />
                <strong>Resume + Job description</strong>
                <span>Adds keyword match for one role.</span>
              </button>
            </div>

            {checkMode === 'jd' && (
              <div className="rb-modal-jd">
                <Field label="Job title (optional)">
                  <TextInput value={jobTitle} onChange={setJobTitle} placeholder="e.g. Frontend Developer" />
                </Field>
                <Field label="Job description" hint={`${jdText.trim().length} / ${ATS_MIN_JD_CHARS} characters minimum`}>
                  <textarea className="rb-textarea" rows={6} value={jdText}
                    onChange={(e) => { setJdText(e.target.value); setCheckError(''); }}
                    placeholder="Paste the job description here" />
                </Field>
              </div>
            )}

            {checkError && <p className="rb-modal-error" role="alert">{checkError}</p>}

            <div className="rb-modal-foot">
              <button type="button" className="rb-btn rb-btn--ghost" onClick={closeCheck}>Cancel</button>
              <button type="button" className="rb-btn rb-btn--primary" onClick={runBuilderCheck}>
                <ScanSearch size={16} />
                <span>Run ATS check</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ResumeFeedbackPanel
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        prefill={{
          name: fullName(resume.personal),
          email: resume.personal.email,
          phone: resume.personal.phone
        }}
      />

      {/* ── Print-only full-size copy ── */}
      <div className="rb-print" aria-hidden="true">
        <Template data={resume} fit={false} />
      </div>
    </div>
  );
};

export default ResumeBuilderPage;

import { useEffect, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';

/* Search box and filter button above a problem list: Practice sheets and the Pro pages */

export const SearchBox = ({ value, onChange, placeholder }) => (
  <label className="dx-fp-search">
    <Search size={15} />
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    {value && <button type="button" onClick={() => onChange('')} aria-label="Clear search"><X size={14} /></button>}
  </label>
);

/* One filter button: Difficulty, Topic and Status live in its pop-over */
export const FilterMenu = ({ active, onReset, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="dx-fp-filter" ref={ref}>
      <button type="button" className={`dx-fp-filter-btn ${open || active ? 'active' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`Filters${active ? `, ${active} on` : ''}`} title="Filters">
        <SlidersHorizontal size={16} />
        {active > 0 && <b>{active}</b>}
      </button>
      {open && (
        <div className="dx-fp-filter-pop" role="dialog" aria-label="Filters">
          {children}
          {active > 0 && <button type="button" className="dx-fp-clear dx-fp-filter-reset" onClick={onReset}>Reset filters</button>}
        </div>
      )}
    </div>
  );
};

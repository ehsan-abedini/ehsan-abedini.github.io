import { useId, useState, type ReactNode } from 'react';

export default function FieldHelp({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" aria-label={label} aria-expanded={open} aria-controls={id}
      className="group/help inline-grid size-8 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-emerald-700 dark:focus-visible:outline-emerald-300"
      onClick={() => setOpen(value => !value)} onBlur={() => setOpen(false)}
      onKeyDown={event => { if (event.key === 'Escape' && open) { event.stopPropagation(); setOpen(false); } }}>
      <span aria-hidden="true" className="inline-grid size-4 place-items-center rounded-full bg-emerald-100 text-[11px] font-bold leading-none text-emerald-800 ring-1 ring-inset ring-emerald-300 transition-colors group-hover/help:bg-emerald-200 group-aria-expanded/help:bg-emerald-700 group-aria-expanded/help:text-white group-aria-expanded/help:ring-emerald-700 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-700 dark:group-hover/help:bg-emerald-900">?</span>
    </button>
    <div id={id} hidden={!open} className="absolute inset-x-0 top-full z-20 mt-1 rounded-xl border border-emerald-200 border-s-[3px] border-s-emerald-600 bg-emerald-50 p-3 text-start text-sm leading-relaxed text-emerald-950 shadow-lg dark:border-emerald-800 dark:border-s-emerald-400 dark:bg-emerald-950 dark:text-emerald-50">
      {children}
    </div>
  </>;
}

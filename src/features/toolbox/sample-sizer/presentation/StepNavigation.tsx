import { useState } from 'react';
import { Check, ChevronDown, ListOrdered, LockKeyhole } from 'lucide-react';
import type { Issue } from '../application/plan';
import { translate } from './labels';

type Props = {
  fa: boolean; steps: string[]; step: number; issues: Issue[];
  visited: ReadonlySet<number>; hasRun: boolean; go: (step: number) => void;
};

export function StepNavigation({ fa, steps, step, issues, visited, hasRun, go }: Props) {
  const t = translate(fa);
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const groups = [
    { first: 1, last: 3, title: t('Study design', 'طراحی پژوهش') },
    { first: 4, last: 6, title: t('Measurement & model', 'اندازه‌گیری و مدل') },
    { first: 7, last: 10, title: t('Sampling & assumptions', 'نمونه‌گیری و مفروضات') },
    { first: 11, last: 13, title: t('Review & execution', 'بازبینی و اجرا') },
    { first: 14, last: steps.length, title: t('Results & reporting', 'نتایج و گزارش') },
  ];
  const [expanded, setExpanded] = useState(() => groups.findIndex(g => step <= g.last));
  const [open, setOpen] = useState(false);
  const title = t('Study steps', 'مراحل مطالعه');
  const needsReview = (n: number) => (visited.has(11) || (n !== step && visited.has(n))) && issues.some(item => item.step === n);
  const review = t('Review', 'بازبینی');
  return <nav className="sz-nav" aria-label={title}>
    <button className="sz-menu" aria-expanded={open} aria-controls="sz-groups" onClick={() => setOpen(!open)}>
      <ListOrdered aria-hidden="true" size={20} />{title}<ChevronDown aria-hidden="true" size={18} />
    </button>
    <div id="sz-groups" className={open ? 'sz-open' : ''}>
      {groups.map(({ first, last, title }, index) => {
        const active = first <= step && step <= last;
        const show = expanded === index;
        const pending = issues.some(item => item.step >= first && item.step <= last && needsReview(item.step));
        return <div key={first} className="sz-group" data-current={active}>
          <button aria-controls={`sz-group-${first}`} aria-expanded={show} onClick={() => setExpanded(show ? -1 : index)}>
            <bdi dir="ltr">{number(first)}–{number(last)}</bdi>
            <span>{title}{pending && !show && <span className="sz-review">{review}</span>}</span>
            <ChevronDown size={17} aria-hidden="true" />
          </button>
          <div id={`sz-group-${first}`} hidden={!show}>
            {steps.slice(first - 1, last).map((name, i) => {
              const n = first + i;
              const blocked = n === 12 && issues.length ? t('Resolve review items before running', 'ابتدا موارد بازبینی را برطرف کنید')
                : n >= 13 && !hasRun ? t('Run the plan to access results', 'برای دسترسی به نتایج ابتدا محاسبه کنید') : '';
              const done = visited.has(n) && n < 11 && !needsReview(n) && n !== step;
              const checked = t('Visited, no outstanding input checks', 'بازدید شده، بدون مورد باز برای ورودی‌ها');
              return <button key={n} data-step={n} aria-current={n === step ? 'step' : undefined}
                onClick={() => { setOpen(false); go(n); }}>
                <bdi>{number(n)}</bdi><span>{name}</span>
                {needsReview(n) ? <span className="sz-review">{review}</span>
                  : blocked ? <span title={blocked}><LockKeyhole size={15} aria-hidden="true" /><span className="sr-only">{blocked}</span></span>
                  : done && <span title={checked}><Check size={17} aria-hidden="true" /><span className="sr-only">{checked}</span></span>}
              </button>;
            })}
          </div>
        </div>;
      })}
    </div>
  </nav>;
}

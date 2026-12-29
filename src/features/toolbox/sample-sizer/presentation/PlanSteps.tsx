import { ArrowRight, ChartNoAxesColumn, Compass, Users } from 'lucide-react';
import { prepare, start, type Draft } from '../application/draft';
import { analysisGoals, factorMap, isMethod, MAX_OBJECTIVES, objective, options, routes, sampleFor, selectGoal,
  type Choice, type Goal, type Objective, type Plan } from '../application/plan';
import { keysFor, methods } from '../scientific-core/registry';
import { Assumptions } from './Assumptions';
import { CombinedReadiness } from './CombinedReadiness';
import { labels } from './labels';
import { planCopy } from './planCopy';

type Props = { fa: boolean; step: number; plan: Plan; change: (p: Plan) => void; go: (step: number) => void; openEffect: () => void; openPrecision: () => void; reviewed: boolean };
type Key = Exclude<keyof typeof options, 'role' | 'evidence'>;

export function PlanSteps({ fa, step, plan: p, change, go, openEffect, openPrecision, reviewed }: Props) {
  const { t, label, goal, example, issue } = planCopy(fa);
  const copy = labels(fa);
  const update = (patch: Partial<Plan>) => change({ ...p, ...patch });
  const edit = (index: number, patch: Partial<Objective>) => update({
    objectives: p.objectives.map((o, i) => i === index ? { ...o, ...patch } : o),
    compatible: false, independentEffect: false,
  });
  const select = (key: Key, name: string) => <label className="sz-field">{name}
    <select id={`plan-${key}`} value={p[key]} onChange={e => {
      const value = e.target.value;
      if (key === 'decision' && value === 'detectable') return openEffect();
      const patch: Partial<Plan> = { [key]: value };
      if (key === 'stage') { patch.seen = ''; patch.independentEffect = false; }
      if (key === 'sharing' || key === 'sampling') patch.compatible = false;
      if (key === 'responses') patch.categories = '';
      if (key === 'instrument' && value === 'none') Object.assign(patch, {
        instrumentId: '', scale: '', responses: '', measurement: '', categories: '', simpleStructure: false, itemMap: '',
      });
      update(patch);
    }}>{options[key].map(v => <option key={v} value={v}>{label[v]}</option>)}</select>
  </label>;
  const text = (id: string, name: string, value: string, setter: (s: string) => void) => <label className="sz-field">{name}
    <input id={`plan-${id}`} value={value} dir="auto" maxLength={160} onChange={e => setter(e.target.value)} />
  </label>;
  const check = (id: string, name: string, value: boolean, setter: (b: boolean) => void) => <label className="sz-check">
    <input type="checkbox" id={`plan-${id}`} checked={value} onChange={e => setter(e.target.checked)} />{name}
  </label>;
  const population = text('population', t('Who or what is the study about? Include the unit of analysis.', 'پژوهش دربارهٔ چه کسانی یا چه واحدهایی است؟ واحد تحلیل را بنویسید.'), p.population,
    population => update({ population, compatible: false, objectives: p.objectives.map(o => ({ ...o, confirmed: false })) }));
  const source = t('Evidence reference · citation, pilot or data source, no identifiers', 'منبع شواهد · ارجاع، پایلوت یا منبع داده، بدون مشخصات هویتی');
  const title = (o: Objective, i: number) => <h3>{i + 1} · {o.goal ? goal[o.goal] : issue.aim}</h3>;
  const held = p.objectives.some(o => o.choice === 'combined');
  const groups: Goal[][] = [[13], [1], [2, 3], [4, 5, 9], [6, 7, 8, 12], [10, 11], [14, 15]];
  const groupNames = [t('Discovery', 'کشف سؤال'), t('Population', 'جامعه'), t('Comparisons & change', 'مقایسه و تغییر'),
    t('Relationships & models', 'روابط و مدل‌ها'), t('Measurement', 'اندازه‌گیری'), t('Prediction & events', 'پیش‌بینی و رخداد'), t('Planning', 'برنامه‌ریزی')];
  function choiceName(c: Choice) {
    if (isMethod(c)) return p.mode === 'expert' ? copy.method[c].title : copy.method[c].goal;
    if (c === 'efa') return t('Explore or recover factors · guidance', 'کشف یا بازیابی عامل‌ها · راهنما');
    if (c === 'close-fit') return t('Close fit · guidance', 'برازش نزدیک · راهنما');
    if (c === 'combined') return t('CASE-028 · ordinal multigroup mediation in hospitals', 'CASE-028 · میانجی‌گری ترتیبی چندگروهی در بیمارستان‌ها');
    return t('Another question · needs review', 'پرسش دیگر · نیازمند بررسی');
  }
  function pick(i: number, g: Goal | null) {
    if (g !== 15 && p.objectives[i].draft && !window.confirm(t('Clear the method and inputs for this objective?', 'روش و ورودی‌های این هدف پاک شوند؟'))) return;
    change(selectGoal(p, i, g));
  }
  const resetDraft = (i: number, draft: Draft, useExample: boolean) => {
    if ((draft.available || Object.values(draft.entries).some(e => e.text)) && !window.confirm(t('Replace these inputs?', 'این ورودی‌ها جایگزین شوند؟'))) return;
    edit(i, { draft: start(draft.method, useExample), reference: '' });
  };
  if (step === 1) {
    const modes = {
      guided: [Compass, t('Use examples to match your question to a statistical method.', 'با کمک مثال‌ها، روش متناسب با پرسش خود را پیدا کنید.'), t('Guide me', 'شروع با راهنما')],
      expert: [ChartNoAxesColumn, t('Choose your analysis and document its assumptions and sources.', 'روش تحلیل را انتخاب و مفروضات و منابع آن را ثبت کنید.'), t('Set up analysis', 'تنظیم تحلیل')],
      review: [Users, t('I already have a sample. Document the study and assess its power or precision.', 'تعداد نمونه‌ام مشخص است. می‌خواهم طرح را ثبت کنم و توان یا دقت آن را بسنجم.'), t('Assess sample', 'ارزیابی نمونه')],
    } as const;
    return <div className="sz-modes">{options.mode.map(mode => {
      const [Icon, detail, action] = modes[mode];
      return <button key={mode} data-mode={mode} onClick={() => {
        if (p.mode !== mode) update({ mode, decision: mode === 'review' ? 'available' : p.decision });
        go(2);
      }}>
        <span className="sz-symbol"><Icon size={25} aria-hidden="true" /></span>
        <strong>{label[mode]}</strong><span>{detail}</span>
        <span className="sz-link">{action}<ArrowRight size={17} aria-hidden="true" /></span>
      </button>;
    })}</div>;
  }
  if (step === 2) return <>
    {select('stage', t('Where is the main study now?', 'مطالعهٔ اصلی در چه مرحله‌ای است؟'))}
    {p.stage === 'ongoing' && select('seen', t('Have interim outcomes been examined?', 'نتایج بین‌مرحله‌ای بررسی شده‌اند؟'))}
    {select('decision', t('What decision will the calculation inform?', 'محاسبه برای چه تصمیمی انجام می‌شود؟'))}
    {p.decision === 'detectable' && <div className="sz-note">
      <p>{t('Select another decision for the plan. Detectable effects are calculated separately.', 'برای طرح یک تصمیم دیگر انتخاب کنید. حداقل اثر در ابزار مستقل محاسبه می‌شود.')}</p>
      <button onClick={openEffect}>{label.detectable}</button>
    </div>}
    <fieldset><legend>{t('Evidence available', 'شواهد در دسترس')}</legend><div className="sz-tiles">{options.evidence.map(e => <div key={e}>
      {check(`evidence-${e}`, e === 'expert' ? t('Expert judgment', 'نظر متخصص') : label[e], p.evidence.includes(e), on => update({
        evidence: !on ? p.evidence.filter(x => x !== e) : e === 'none' ? ['none'] : [...p.evidence.filter(x => x !== 'none'), e], independentEffect: false,
      }))}</div>)}</div></fieldset>
    {['ongoing', 'completed', 'existing'].includes(p.stage) && <p className="sz-note">{issue.power}</p>}
  </>;
  if (step === 3) return <>
    <p>{t('What questions do you want your study to answer?', 'در پایان پژوهش خود می‌خواهید به چه سؤال‌هایی پاسخ دهید؟')}</p>
    <div className="sz-actions"><button onClick={() => pick(0, 13)}>{goal[13]}</button>
      <button disabled={p.objectives.length >= MAX_OBJECTIVES} onClick={() => p.multi ? update({ objectives: [...p.objectives, { ...objective(), role: 'secondary' }], compatible: false }) : pick(0, 15)}>
        {p.multi ? t('Add objective', 'افزودن هدف') : goal[15]}</button></div>
    {population}
    {p.objectives.map((o, i) => <section className="sz-block" key={i}>
      <div className="sz-actions justify-between">{title(o, i)}{p.multi && <button onClick={() => {
        if (!window.confirm(t('Remove this objective?', 'این هدف حذف شود؟'))) return;
        const objectives = p.objectives.filter((_, k) => k !== i);
        update({ objectives, multi: objectives.length > 1, compatible: false, rule: '', sharing: '', independentEffect: false });
      }}>{t('Remove', 'حذف')}</button>}</div>
      <label className="sz-field">{t('Research goal', 'هدف پژوهش')}
        <select id={`plan-goal-${i}`} value={o.goal ?? ''} onChange={e => pick(i, Number(e.target.value) as Goal || null)}>
          <option value="">{label['']}</option>{groups.map((set, j) => <optgroup key={j} label={groupNames[j]}>
            {set.map(g => <option key={g} value={g} disabled={g === 15 && p.multi}>{goal[g]}</option>)}
          </optgroup>)}</select></label>
      {text(`topic-${i}`, t('What outcome or subject matters most?', 'مهم‌ترین پیامد یا موضوع موردنظر چیست؟'), o.topic, topic => edit(i, { topic, confirmed: false }))}
      {o.goal === 13 ? <div className="sz-block"><p>{t('Which question is closest? Select one to explore it, then confirm or revise.', 'کدام پرسش نزدیک‌تر است؟ یکی را برای بررسی انتخاب کنید، سپس تأیید یا اصلاح کنید.')}</p>
        <div className="sz-tiles">{analysisGoals.map(g => <button key={g} data-discover={g} onClick={() => pick(i, g)}>{example[g]}</button>)}</div>
      </div> : o.goal && <>
        <p className="sz-hint">{example[o.goal]}</p>
        {o.goal === 4 && <button type="button" onClick={openPrecision}>{t('Estimating Pearson r rather than testing it? Open the separate precision tool', 'به‌جای آزمون، قصد برآورد همبستگی پیرسون را دارید؟ ابزار مستقل دقت را باز کنید')}</button>}
        <label className="sz-field">{t('Specific question or method', 'پرسش مشخص یا روش')}
          <select id={`plan-choice-${i}`} value={o.choice} onChange={e => {
            const choice = e.target.value as Choice;
            if (o.draft && !window.confirm(t('Replace the current method and inputs?', 'روش فعلی و ورودی‌های آن جایگزین شوند؟'))) return;
            edit(i, { ...objective(o.goal, choice), role: o.role, topic: o.topic });
          }}><option value="">{label['']}</option>{[...routes[o.goal], 'other' as const].map(c => <option key={c} value={c}>{choiceName(c)}</option>)}</select></label>
        {o.draft ? <>
          <p>{[p.population, o.topic, copy.method[o.draft.method].goal].filter(Boolean).join(' · ')}</p>
          <p className="sz-hint">{copy.method[o.draft.method].scope}</p>
          {check(`confirm-${i}`, t('This interpretation and its assumptions match my question.', 'این برداشت و مفروضات آن با سؤال من منطبق‌اند.'), o.confirmed, confirmed => edit(i, { confirmed }))}
        </> : o.choice && <p className="sz-note">{issue[o.choice === 'combined' ? 'case' : o.choice === 'efa' ? 'efa' : o.choice === 'close-fit' ? 'closeFit' : 'unsupported']}</p>}
      </>}
    </section>)}
  </>;
  if (step === 4) return <>
    {select('instrument', t('Questionnaire status', 'وضعیت پرسشنامه'))}
    {!!p.instrument && p.instrument !== 'none' && <>
      {text('instrumentId', t('Instrument and version', 'نام و نسخهٔ ابزار'), p.instrumentId, instrumentId => update({ instrumentId }))}
      {select('responses', t('Original item responses', 'مقیاس پاسخ اصلی گویه‌ها'))}
      {p.responses === 'ordinal' && <label className="sz-field">{t('Categories per item (3–99)', 'تعداد طبقات در هر گویه (۳ تا ۹۹)')}
        <input value={p.categories} maxLength={2} inputMode="numeric" onChange={e => update({ categories: e.target.value.replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) & 15)) })} /></label>}
      {select('measurement', t('Measurement model', 'مدل اندازه‌گیری'))}
      {select('scale', t('Scale of the analyzed outcome', 'مقیاس پیامد در تحلیل'))}
      <p className="sz-hint">{t('A total score and its individual items are distinct outcomes. Continuous CFA is not an ordinal estimator.', 'نمرهٔ کل و تک‌گویه‌ها پیامدهای متفاوتی‌اند. تحلیل عاملی پیوسته برآوردگر ترتیبی نیست.')}</p>
    </>}
  </>;
  if (step === 5) return <>
    {select('sharing', t('Which participants contribute to which phases?', 'شرکت‌کنندگان در کدام مراحل حضور دارند؟'))}
    {p.objectives.map((o, i) => <div key={i}>{title(o, i)}{o.topic} · {p.sharing === 'shared' || p.sharing === 'single' ? 'A' : p.sharing === 'separate' ? String.fromCharCode(65 + i) : '—'}</div>)}
    <p className="sz-hint">{t('A common letter means the same complete cohort. Partial overlap, sequential selection and adaptive designs cannot be reduced to a sum or maximum.', 'حرف یکسان به معنای افراد مشترک با دادهٔ کامل است. هم‌پوشانی جزئی، انتخاب متوالی و طرح تطبیقی با جمع یا بیشینه محاسبه نمی‌شوند.')}</p>
  </>;
  if (step === 6) {
    const model = factorMap(p.itemMap);
    const setMap = (itemMap: string) => update({ itemMap, simpleStructure: false });
    return <>
      {held && <CombinedReadiness fa={fa} />}
      {p.measurement === 'reflective' && <>
        <label className="sz-field">{t('Items per factor · separate factors with a semicolon', 'گویه‌های هر عامل · عامل‌ها را با نقطه‌ویرگول جدا کنید')}
          <input id="plan-itemMap" value={p.itemMap} dir="ltr" maxLength={500} placeholder="1,2,3;4,5,6" onChange={e => setMap(e.target.value)} /></label>
        <div className="sz-actions"><button disabled={!!p.itemMap && !model || (model?.p ?? 0) > 97} onClick={() => {
          const n = model?.p ?? 0;
          setMap(`${p.itemMap}${n ? ';' : ''}${n + 1},${n + 2},${n + 3}`);
        }}>{t('Add a three-item factor', 'افزودن عامل سه‌گویه‌ای')}</button></div>
        {model ? <><div className="sz-tiles" dir="ltr">{model.groups.map((group, i) => <div key={i} className="sz-score">F{i + 1} → {group.map(item => `Q${item}`).join(' · ')}</div>)}</div>
          {p.responses === 'continuous' && <p dir="ltr">p = {model.p} · free = {model.free} · df = {model.df}</p>}</> : <p>{issue.structure}</p>}
        {check('simpleStructure', t('One loading per item; unit factor variances, free factor correlations, independent errors. Parameter counts do not prove identification.', 'هر گویه یک بار عاملی؛ واریانس عوامل واحد، همبستگی‌ها آزاد و خطاها مستقل‌اند. شمارش پارامترها شناسایی مدل را ثابت نمی‌کند.'), p.simpleStructure, simpleStructure => update({ simpleStructure }))}
      </>}
      {p.objectives.map((o, i) => o.draft ? <section className="sz-block" key={i}>{title(o, i)}<p>{copy.method[o.draft.method].scope}</p><p dir="ltr" className="sz-formula">{copy.method[o.draft.method].formula}</p></section> : o.choice !== 'combined' && <p key={i}>{issue[o.choice === 'efa' ? 'efa' : o.choice === 'close-fit' ? 'closeFit' : 'unsupported']}</p>)}
    </>;
  }
  if (step === 7) return <>{population}{select('sampling', t('How will units be selected?', 'واحدها چگونه انتخاب می‌شوند؟'))}
    {p.objectives.map((o, i) => o.draft && <div key={i}>{title(o, i)}{t('Required by method', 'شرط روش')}: {label[sampleFor(o.draft.method)]} · {copy.unit[methods[o.draft.method].unit]}</div>)}
    <p className="sz-hint">{t('Do not apply a second design effect, finite population correction or response-rate adjustment.', 'اثر طرح، تصحیح جامعهٔ محدود یا تعدیل پاسخ را دوباره اعمال نکنید.')}</p>
  </>;
  if (step === 8) return <>
    {p.sharing === 'shared' && p.multi && <p className="sz-hint">{issue.sharedCount}</p>}
    {p.objectives.map((o, i) => {
      const draft = o.draft;
      if (!draft) return <button key={i} onClick={() => go(3)}>{issue.aim}</button>;
      const spec = prepare(draft);
      return <section key={i} className="sz-block">{title(o, i)}<p>{copy.method[draft.method].title}</p>
        <div className="sz-actions"><button data-example={i} onClick={() => resetDraft(i, draft, true)}>{t('Load example', 'بارگذاری مثال')}</button>
          <button onClick={() => resetDraft(i, draft, false)}>{t('Clear inputs', 'پاک کردن ورودی‌ها')}</button></div>
        {Object.values(draft.entries).some(e => e.origin === 'example') && <p className="sz-note">{copy.example}</p>}
        <Assumptions fa={fa} prefix={`obj-${i}`} draft={draft}
          missing={reviewed ? keysFor(draft.method).filter(k => !draft.entries[k]!.text.trim()) : []}
          requireCount={['available', 'precision', 'review'].includes(p.decision) || (o.goal === 14 && draft.method !== 'recruitment')}
          reviewed={reviewed} onChange={draft => edit(i, { draft })} />
        {typeof spec === 'string' && <p className="sz-error">{copy.state[spec]}</p>}
        {text(`ref-${i}`, source, o.reference, reference => edit(i, { reference }))}
      </section>;
    })}
    {['ongoing', 'completed', 'existing'].includes(p.stage) && p.objectives.some(o => o.draft && methods[o.draft.method].criterion === 'test-power') &&
      check('independentEffect', t('All planning effects were specified independently of the study outcomes and cited above.', 'تمام اثرهای برنامه‌ریزی مستقل از نتایج مطالعه تعیین شده‌اند و منبع آن‌ها در بالا ثبت شده است.'), p.independentEffect, independentEffect => update({ independentEffect }))}
  </>;
  if (step === 9) return <>
    {p.objectives.map((o, i) => <section key={i} className="sz-block">{title(o, i)}
      <label className="sz-field">{t('Role', 'نقش هدف')}<select id={`plan-role-${i}`} value={o.role} onChange={e => edit(i, { role: e.target.value as Objective['role'] })}>
        {options.role.map(r => <option key={r} value={r}>{r === 'secondary' ? t('Secondary', 'فرعی') : label[r]}</option>)}</select></label>
      {o.draft && <p>{copy.method[o.draft.method].criterion} <bdi dir="ltr">{methods[o.draft.method].direction} {o.draft.entries[methods[o.draft.method].target]?.text || '—'}</bdi></p>}
    </section>)}
    {p.multi && <>{select('rule', t('Success rule', 'قاعدهٔ موفقیت'))}
      <p>{t('Every listed target contributes to the resource count regardless of role. No joint probability or multiplicity adjustment is computed.', 'تمام معیارهای فهرست‌شده فارغ از نقش در شمارش منابع لحاظ می‌شوند. احتمال مشترک یا تصحیح تعدد آزمون محاسبه نمی‌شود.')}</p>
      {check('compatible', t('I verified the populations, units, overlap and separate marginal criteria.', 'جامعه، واحد، هم‌پوشانی و معیارهای حاشیه‌ای جداگانه را بررسی کرده‌ام.'), p.compatible, compatible => update({ compatible }))}</>}
  </>;
  return <>{select('fieldwork', t('Additional recruitment model', 'مدل جداگانهٔ جذب'))}
    {(p.fieldwork === 'plan' || p.objectives.some(o => o.choice === 'recruitment')) && select('stopping', t('Stopping rule', 'قاعدهٔ توقف'))}
    {p.fieldwork === 'plan' && <><p>{copy.method.recruitment.scope}</p>
      <p className="sz-hint">{t('The target is derived only after all respondent boundaries have been checked.', 'تعداد هدف فقط پس از بررسی مرز همهٔ اهداف بر حسب پاسخ‌دهنده تعیین می‌شود.')}</p>
      <Assumptions fa={fa} prefix="inv" derived draft={p.recruitment}
        missing={reviewed ? keysFor('recruitment').filter(k => !p.recruitment.entries[k]!.text.trim()) : []} onChange={recruitment => update({ recruitment })} />
      {text('recruitmentSource', source, p.recruitmentSource, recruitmentSource => update({ recruitmentSource }))}</>}
  </>;
}

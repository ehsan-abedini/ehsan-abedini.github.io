import { useState } from 'react';
import { assessCombinedStudy, combinedRequirements } from '../scientific-core/contracts';
import { translate } from './labels';

type Requirement = typeof combinedRequirements[number];

export function CombinedReadiness({ fa }: { fa: boolean }) {
  const t = translate(fa);
  const [defined, setDefined] = useState(new Set<Requirement>());
  const { state, unchecked, recommendationAllowed } = assessCombinedStudy(defined);
  const descriptions: Record<Requirement, string> = {
    'effect-contrast': t('Within-hospital paths for each group and the target difference in indirect effects', 'ضرایب مسیر درون‌بیمارستانی هر گروه و تفاوت هدف در اثرهای غیرمستقیم'),
    'ordinal-measurement': t('Item loadings, response thresholds and rare categories', 'بارهای عاملی، آستانه‌های پاسخ و طبقات نادر'),
    'invariance-constraints': t('Measurement invariance assumptions across groups', 'مفروضات ناوردایی اندازه‌گیری بین گروه‌ها'),
    'hospital-dependence': t('Hospital sizes, intraclass correlations and levels of the model', 'اندازهٔ بیمارستان‌ها، همبستگی‌های درون‌خوشه‌ای و سطوح مدل'),
    'group-allocation': t('Allocation of clinical and administrative staff by hospital', 'تخصیص کارکنان بالینی و اداری به تفکیک بیمارستان'),
    missingness: t('Missing data and participation patterns by hospital', 'الگوی داده‌های گمشده و مشارکت به تفکیک بیمارستان'),
    inference: t('Estimator, test of the contrast, error rate and target power', 'برآوردگر، آزمون تفاوت، خطای نوع اول و توان هدف'),
    resources: t('Available hospitals, recruitment limits and budget', 'تعداد بیمارستان‌های در دسترس، محدودیت‌های جذب و بودجه'),
  };
  return <section className="sz-panel">
    <h2>{t('Readiness review', 'بررسی آمادگی طرح')} · <bdi>CASE-028</bdi></h2>
    <p>{t('Compare within-hospital indirect effects in two groups with ordinal indicators. Mark only assumptions you have documented. This review does not validate their values.', 'مقایسهٔ اثرهای غیرمستقیم درون‌بیمارستانی دو گروه با نشانگرهای ترتیبی. فقط مواردی را علامت بزنید که مستند کرده‌اید. این بررسی مقادیر را اعتبارسنجی نمی‌کند.')}</p>
    <p dir="ltr" className="sz-formula">Δ = a₁b₁ − a₂b₂</p>
    <fieldset className="grid gap-2">
      <legend className="mb-2 font-semibold">{t('Documented assumptions', 'مفروضات مستندشده')}</legend>
      {combinedRequirements.map(key => <label key={key} className="sz-check">
        <input type="checkbox" checked={defined.has(key)} onChange={event => {
          const next = new Set(defined);
          if (event.target.checked) next.add(key); else next.delete(key);
          setDefined(next);
        }} />{descriptions[key]}
      </label>)}
    </fieldset>
    <div className="sz-note" role="status" data-state={state} data-validation="PENDING_VALIDATION" data-recommendation-allowed={recommendationAllowed}>
      <strong>{unchecked.length ? t(`Areas still to document: ${unchecked.length}`, `موارد باقی‌مانده برای مستندسازی: ${unchecked.length}`)
        : t('All areas marked. The study values have not been supplied. Calculation is not supported for this combined model.', 'همهٔ موارد علامت خورده‌اند، اما مقادیر پژوهش وارد نشده‌اند. محاسبه برای این مدل ترکیبی پشتیبانی نمی‌شود.')}</strong>
      {unchecked.length > 0 && <p>{t('Next, document: ', 'گام بعد، مستندسازی این مورد: ')}{descriptions[unchecked[0]]}</p>}
      <p>{t('Scientific validation is pending even if all areas are marked. No number will be issued, and a simpler test will not be substituted.', 'حتی با تکمیل همهٔ موارد، اعتبارسنجی علمی هنوز پایان نیافته است. عددی صادر نمی‌شود و آزمون ساده‌تری جایگزین این مدل نخواهد شد.')}</p>
      <code dir="ltr">{state}</code>
    </div>
  </section>;
}

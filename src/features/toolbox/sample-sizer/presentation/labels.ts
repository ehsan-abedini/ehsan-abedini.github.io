import type { Origin } from '../scientific-core/contracts.ts';
import type { Outcome } from '../scientific-core/execute.ts';
import type { Field, Method, Unit } from '../scientific-core/registry.ts';

export const translate = (fa: boolean) => (en: string, persian: string) => fa ? persian : en;

// Both views and the exported narrative use the same descriptions and units.
export function labels(fa: boolean) {
  const t = translate(fa);
  const fields: Record<Field, string> = {
    population: t('Population size', 'تعداد افراد جامعه'),
    proportion: t('Anticipated proportion', 'نسبت مورد انتظار در جامعه'),
    confidence: t('Two-sided confidence level', 'سطح اطمینان دوطرفه'),
    margin: t('Maximum margin of error (half-width)', 'حداکثر حاشیهٔ خطا (نصف عرض فاصله)'),
    width: t('Maximum full interval width', 'حداکثر عرض کامل فاصلهٔ اطمینان'),
    required: t('Usable responses needed', 'تعداد پاسخ قابل تحلیل مورد نیاز'),
    response: t('Usable response probability per invitation', 'احتمال دریافت پاسخ قابل تحلیل به ازای هر دعوت'),
    assurance: t('Target probability of success', 'احتمال موفقیت هدف'),
    capacity: t('Maximum invitations possible', 'سقف تعداد دعوت‌ها'),
    items: t('Number of items', 'تعداد گویه‌ها'),
    groups: t('Number of equal-sized groups', 'تعداد گروه‌های هم‌اندازه'),
    probability: t('Lower bound on rare-category probability per item and group', 'حد پایین احتمال طبقهٔ نادر در هر گویه و گروه'),
    indicators: t('Indicators per factor', 'تعداد نشانگرهای هر عامل'),
    loading: t('Common standardized loading', 'بار عاملی استاندارد مشترک'),
    correlation: t('Latent correlation under the alternative', 'همبستگی عوامل در فرض مقابل'),
    alpha: t('Type I error rate (α)', 'احتمال خطای نوع اول (α)'),
    power: t('Target power', 'توان هدف'),
    sd: t('Planning standard deviation (σ)', 'انحراف معیار مفروض (σ)'),
    precision: t('Maximum half-width in outcome units', 'حداکثر نیم‌عرض در واحد کمیت هدف'),
    effect: t('Absolute standardized mean difference', 'قدر مطلق تفاوت میانگین استانداردشده'),
    observedR: t('Population Pearson correlation under H₁', 'همبستگی پیرسون جامعه در فرض مقابل'),
    pathA: t('Path a · exposure to mediator', 'مسیر a از مواجهه به میانجی'),
    pathB: t('Path b · adjusted mediator to outcome', 'مسیر b از میانجی به پیامد با تعدیل مواجهه'),
    varianceA: t('Variance coefficient n × Var(â)', 'ضریب واریانس n × Var(â)'),
    varianceB: t('Variance coefficient n × Var(b̂)', 'ضریب واریانس n × Var(b̂)'),
    variables: t('Observed continuous variables (p)', 'تعداد متغیرهای پیوستهٔ مشاهده‌شده (p)'),
    df: t('Model degrees of freedom · at most p(p−1)/2', 'درجهٔ آزادی مدل، حداکثر p(p−1)/2'),
    rmsea: t('Population RMSEA under H₁', 'ریشهٔ میانگین مربعات خطای تقریب (RMSEA) در فرض مقابل'),
    ratio: t('Observed / expected risk (O/E), at least the event proportion', 'نسبت خطر مشاهده‌شده به مورد انتظار (O/E)، دست‌کم برابر نسبت رخداد'),
    oeWidth: t('Maximum full width for O/E', 'حداکثر عرض کامل فاصلهٔ O/E'),
    hazard: t('Hazard ratio under H₁ (not 1)', 'نسبت مخاطره در فرض مقابل (غیر از ۱)'),
    allocation: t('Allocation fraction in first arm', 'سهم تخصیص به بازوی اول'),
    clusterSize: t('Usable observations per cluster', 'تعداد مشاهدهٔ قابل تحلیل در هر خوشه'),
    icc: t('Intraclass correlation', 'همبستگی درون‌خوشه‌ای'),
  };
  const origin: Record<Origin | 'unknown', string> = {
    specified: t('Specified', 'تعیین‌شده'), estimate: t('Estimate', 'برآورد'),
    sensitivity: t('Sensitivity scenario', 'سناریوی حساسیت'), example: t('Example', 'مثال'),
    unknown: t('Unknown', 'نامعلوم'),
  };
  const unit: Record<Unit, string> = {
    respondents: t('respondents', 'پاسخ‌دهنده'), invitations: t('invitations', 'دعوت'),
    'per-group': t('respondents per group', 'پاسخ‌دهنده در هر گروه'),
    events: t('events', 'رخداد'), clusters: t('clusters', 'خوشه'), pairs: t('complete pairs', 'جفت کامل'),
  };
  const testPower = t('Two-sided test power', 'توان آزمون دوطرفه');
  const half = t('Confidence interval half-width', 'نیم‌عرض فاصلهٔ اطمینان');
  const method = {
    'mean-z': {
      goal: t('Estimate a population mean', 'برآورد میانگین جامعه'),
      title: t('Mean · known SD', 'میانگین با انحراف معیار معلوم'), criterion: half,
      scope: t('Independent normal scores with known SD. With an estimated SD this is a planning approximation, not a t interval.', 'نمرات نرمال مستقل با انحراف معیار معلوم. با انحراف معیار برآوردی، فقط تقریب برنامه‌ریزی است، نه فاصلهٔ t.'),
      formula: 'z σ / √n',
    },
    'cluster-mean': {
      goal: t('Estimate a mean across equal clusters', 'برآورد میانگین با خوشه‌های هم‌اندازه'),
      title: t('Cluster mean · design effect', 'میانگین خوشه‌ای با اثر طرح'), criterion: half,
      scope: t('Independent equal clusters of size m, exchangeable ICC and known marginal SD. Normal approximation; few clusters, variable sizes, weights and cluster trials need other models.', 'خوشه‌های مستقل هم‌اندازه با m عضو، همبستگی یکسان و انحراف معیار حاشیه‌ای معلوم. تقریب نرمال؛ برای خوشه‌های اندک، اندازه‌های نابرابر، وزن‌دهی و کارآزمایی خوشه‌ای کافی نیست.'),
      formula: 'z σ √{[1 + (m−1) ICC] / (m n_clusters)}',
    },
    'two-means': {
      goal: t('Compare means in two independent groups', 'مقایسهٔ میانگین دو گروه مستقل'),
      title: t('Equal allocation · two-sample z', 'آزمون z دو نمونه با تخصیص برابر'), criterion: testPower,
      scope: t('Equal group sizes and known common SD; independent normal outcomes. Divide the planned difference by the common SD. The result is per arm, not the total.', 'دو گروه هم‌اندازه، پیامدهای نرمال مستقل و انحراف معیار مشترک معلوم. تفاوت موردنظر را بر انحراف معیار مشترک تقسیم کنید. خروجی برای هر بازو است، نه کل مطالعه.'),
      formula: 'δ = |d| √(n/2); Φ(δ−z) + Φ(−δ−z), z = z(1−α/2)',
    },
    'paired-z': {
      goal: t('Detect change between two visits', 'تشخیص تغییر بین دو نوبت اندازه‌گیری'),
      title: t('Paired differences · z', 'آزمون z تفاوت‌های زوجی'), criterion: testPower,
      scope: t('Independent pairs. Use mean change divided by the known SD of within-pair differences, not baseline SD. Normal differences, two visits only.', 'جفت‌های مستقل. تغییر میانگین را بر انحراف معیار معلوم تفاوت‌های درون جفت تقسیم کنید، نه انحراف معیار پایه. فقط دو نوبت با تفاوت‌های نرمال.'),
      formula: 'δ = |d| √n; Φ(δ−z) + Φ(−δ−z), z = z(1−α/2)',
    },
    'pearson-r': {
      goal: t('Test correlation between two observed scores', 'آزمون همبستگی دو نمرهٔ مشاهده‌شده'),
      title: t('Pearson r · Fisher transformation', 'همبستگی پیرسون با تبدیل فیشر'), criterion: testPower,
      scope: t('Independent bivariate normal observations. Approximate test against zero, not adjusted regression or a latent association.', 'مشاهدات مستقل نرمال دومتغیره. آزمون تقریبی در برابر صفر است، نه رگرسیون تعدیل‌شده یا رابطهٔ نهفته.'),
      formula: 'δ = |atanh(ρ)| √(n−3); Φ(δ−z) + Φ(−δ−z), z = z(1−α/2)',
    },
    'indirect-delta': {
      goal: t('Estimate a single indirect effect ab', 'برآورد یک اثر غیرمستقیم ab'),
      title: t('Mediation · first-order delta interval', 'میانجی‌گری با فاصلهٔ دلتا مرتبهٔ اول'), criterion: half,
      scope: t('Linear observed paths, independent cases and zero asymptotic covariance of path estimates. Supply variance coefficients, not standard errors. Approximate precision only; unreliable near zero. Not bootstrap power, moderation or a group contrast.', 'مسیرهای خطی مشاهده‌شده، افراد مستقل و کوواریانس مجانبی صفر بین برآوردها. ضریب واریانس وارد کنید نه خطای معیار. فقط تقریب دقت؛ نزدیک صفر نامطمئن است. توان بوت‌استرپ، تعدیل‌گری یا مقایسهٔ گروهی نیست.'),
      formula: 'z √[(b² Vₐ + a² Vᵦ) / n], Vⱼ = n Var(ĵ)',
    },
    'sem-exact': {
      goal: t('Detect departure from exact model fit', 'تشخیص انحراف از برازش دقیق مدل'),
      title: t('CFA / SEM · exact-fit ML test', 'آزمون برازش دقیق CFA / SEM با حداکثر درست‌نمایی'),
      criterion: t('Power to reject exact fit', 'توان رد برازش دقیق'),
      scope: t('Identified covariance model, free variances, continuous multivariate normal independent cases. H₀: RMSEA = 0. Large-sample approximation starting at p+1. Does not establish good fit, close fit, convergence or power for a path.', 'مدل کوواریانس شناسایی‌شده با واریانس‌های آزاد و داده‌های پیوستهٔ نرمال چندمتغیره و مستقل. فرض صفر: RMSEA = 0. تقریب مجانبی از p+1؛ مؤید برازش خوب، برازش نزدیک، همگرایی یا توان یک مسیر نیست.'),
      formula: 'F₀ = df × RMSEA₁²; P[χ²_df((n−1)F₀) > χ²_df,1−α]',
    },
    'calibration-oe': {
      goal: t('Evaluate calibration of an existing binary prediction model', 'ارزیابی کالیبراسیون یک مدل پیش‌بینی دودویی موجود'),
      title: t('External validation · O/E only', 'اعتبارسنجی بیرونی، فقط O/E'),
      criterion: t('Approximate full width · 95% O/E interval', 'عرض کامل تقریبی فاصلهٔ ۹۵٪ نسبت O/E'),
      scope: t('Independent cases; p is event risk. Expected risk is fixed. Uses 1.96 and inverts the log-scale interval directly, not the pmvalsampsize grid. This can give a different boundary. Not model development, discrimination, slope or a final validation size.', 'افراد مستقل؛ p احتمال رخداد و خطر مورد انتظار ثابت است. عرض فاصله بر مقیاس اصلی با ضریب ۱٫۹۶ مستقیماً محاسبه می‌شود، نه با شبکهٔ pmvalsampsize؛ مرزها ممکن است متفاوت باشند. توسعهٔ مدل، قدرت تفکیک، شیب یا اندازهٔ نهایی اعتبارسنجی نیست.'),
      formula: '2 (O/E) sinh[1.96 √((1−p)/(pn))]',
    },
    logrank: {
      goal: t('Compare time to an event', 'مقایسهٔ زمان تا رخداد'),
      title: t('Log-rank · Schoenfeld information approximation', 'لگ‌رنک با تقریب اطلاعات شونفلد'), criterion: testPower,
      scope: t('Independent arms, proportional hazards and non-informative censoring; stable risk-set allocation. Counts events only. Converting to people requires accrual and follow-up assumptions.', 'دو بازوی مستقل، مخاطرات متناسب، سانسور غیرآگاهی‌بخش و سهم پایدار در مجموعهٔ در معرض خطر. فقط تعداد رخداد؛ تبدیل به افراد نیاز به مفروضات ورود و پیگیری دارد.'),
      formula: 'δ = |ln HR| √[events × q(1−q)]; Φ(δ−z) + Φ(−δ−z), z = z(1−α/2)',
    },
    agreement: {
      goal: t('Estimate agreement between two measurements', 'برآورد توافق دو اندازه‌گیری'),
      title: t('Bland–Altman · individual 95% limits', 'حدود توافق ۹۵٪ بلاند–آلتمن'), criterion: half,
      scope: t('One pair per independent subject, normally distributed differences with constant variance. Enter SD of differences. Approximate CI precision for each limit separately, not simultaneous coverage, ICC or equivalence.', 'برای هر فرد مستقل یک جفت؛ تفاوت‌ها نرمال با واریانس ثابت. انحراف معیار تفاوت را وارد کنید. دقت تقریبی فاصلهٔ هر حد به‌تنهایی، نه پوشش هم‌زمان، ICC یا هم‌ارزی.'),
      formula: 'z_conf σ_diff √[1/n + z₀.₉₇₅²/(2(n−1))]',
    },
    'srs-fpc': {
      goal: t('Estimate a proportion in a finite population', 'برآورد نسبت در یک جامعهٔ محدود'),
      title: t('Simple random sampling · FPC', 'نمونه‌گیری تصادفی ساده با تصحیح جامعهٔ محدود'),
      criterion: t('Approximate half-width', 'نصف عرض تقریبی فاصله'),
      scope: t('Simple random sample without replacement. This normal approximation can be unreliable for rare outcomes or small samples. It does not account for clustering or nonresponse.', 'نمونه‌گیری تصادفی ساده بدون جایگذاری. تقریب نرمال برای رخدادهای نادر یا نمونه‌های کوچک ممکن است نامعتبر باشد. خوشه‌بندی و عدم پاسخ لحاظ نمی‌شوند.'),
      formula: 'z × √[p(1−p)(N−n) / (n(N−1))]',
    },
    recruitment: {
      goal: t('Reach a target number of usable responses', 'دستیابی به تعداد مشخصی پاسخ قابل تحلیل'),
      title: t('Recruitment · binomial tail', 'جذب پاسخ‌دهنده با توزیع دوجمله‌ای'),
      criterion: t('Probability of reaching the target', 'احتمال رسیدن به تعداد هدف'),
      scope: t('Independent invitations, each with the same fixed probability of a usable response. This checks counts, not nonresponse bias.', 'دعوت‌ها مستقل‌اند و احتمال دریافت پاسخ قابل تحلیل برای همه یکسان و ثابت است. فقط تعداد پاسخ بررسی می‌شود، نه سوگیری عدم پاسخ.'),
      formula: 'P[Binomial(n, p) ≥ r]',
    },
    wilson: {
      goal: t('Limit the width of a proportion interval', 'محدود کردن عرض فاصلهٔ اطمینان یک نسبت'),
      title: t('Wilson score interval', 'فاصلهٔ اطمینان ویلسون'),
      criterion: t('Worst-case full width', 'بیشترین عرض کامل'),
      scope: t('One binary outcome with independent trials at a common rate. The full Wilson width is maximized over all possible counts. This is not a simultaneous coverage guarantee.', 'یک پیامد دودویی با آزمون‌های مستقل و احتمال یکسان. عرض کامل ویلسون برای بدترین تعداد موفقیت ممکن محاسبه می‌شود؛ پوشش هم‌زمان چند فاصله تضمین نمی‌شود.'),
      formula: 'p = ⌊n/2⌋ / n; 2z √[p(1−p)/n + z²/(4n²)] / (1+z²/n)',
    },
    'rare-union': {
      goal: t('Observe a rare category in every item and group', 'مشاهدهٔ طبقهٔ نادر در همهٔ گویه‌ها و گروه‌ها'),
      title: t('Rare categories · union bound', 'طبقات نادر با کران اجتماع رخدادها'),
      criterion: t('Lower bound on joint success', 'کران پایین احتمال موفقیت هم‌زمان'),
      scope: t('One specified category per item, at least once in every group. Respondents are independent within groups. Dependence between items is allowed. This conservative bound does not establish adequacy for ordinal CFA.', 'برای هر گویه یک طبقهٔ مشخص باید در هر گروه دست‌کم یک بار دیده شود. افراد درون هر گروه مستقل‌اند؛ وابستگی گویه‌ها مجاز است. این کران محافظه‌کارانه کفایت نمونه برای تحلیل عاملی ترتیبی را اثبات نمی‌کند.'),
      formula: 'max(0, 1 − items × groups × (1−p)ⁿ)',
    },
    'latent-correlation': {
      goal: t('Test whether two latent factors correlate', 'آزمون همبستگی بین دو عامل نهفته'),
      title: t('Two-factor CFA · nested ML test', 'تحلیل عاملی تأییدی دوعاملی با آزمون مدل‌های تودرتو'),
      criterion: t('Asymptotic power', 'توان مجانبی'),
      scope: t('Two factors with equal numbers of continuous normal indicators, equal standardized loadings and independent errors. Independent cases; ML test of zero correlation, Δdf = 1. Search starts at 2k + 1. No guarantee of convergence, overall fit or power for mediation.', 'دو عامل با تعداد برابر نشانگرهای پیوستهٔ نرمال، بارهای استاندارد برابر و خطاهای مستقل. مشاهدات مستقل؛ آزمون همبستگی صفر با حداکثر درست‌نمایی و یک درجه آزادی. جست‌وجو از 2k + 1 آغاز می‌شود. همگرایی، برازش کلی و توان میانجی‌گری تضمین نمی‌شود.'),
      formula: 'r = ρkλ² / [1 + (k−1)λ²]; F₀ = −ln(1−r²); NCP = (n−1)F₀; P[χ²₁(NCP) > χ²₁,₁₋α]',
    },
  } satisfies Record<Method, { goal: string; title: string; criterion: string; scope: string; formula: string }>;
  const state: Record<Outcome['state'], string> = {
    BOUNDARY_CHECKED: t('Boundary checked for this criterion only', 'مرز فقط برای همین معیار بررسی شد'),
    INSUFFICIENT_INFORMATION: t('More information is needed.', 'اطلاعات کافی نیست.'),
    ENGINE_UNSUPPORTED: t('This design or engine is not supported. No substitute was used.', 'این طرح یا موتور پشتیبانی نمی‌شود. روش دیگری جایگزین نشد.'),
    COMPUTATION_INCONCLUSIVE: t('The search limit or numerical tolerance prevents a decision. No conclusion about adequacy.', 'به دلیل سقف جست‌وجو یا تلرانس عددی، نمی‌توان دربارهٔ کفایت نتیجه گرفت.'),
    NO_FEASIBLE_DESIGN_FOUND: t('The target cannot be met within the specified capacity under these assumptions.', 'با این مفروضات و سقف تعیین‌شده، هدف دست‌یافتنی نیست.'),
    EXECUTION_FAILED: t('The run failed. No result was verified. Use a secure local context.', 'اجرا ناموفق بود؛ نتیجه‌ای تأیید نشد. از محیط محلی امن استفاده کنید.'),
    INVALID_PACKAGE: t('Invalid request file. Only a Sample Sizer request is accepted, not a result record.', 'فایل درخواست معتبر نیست. فقط درخواست این ابزار پذیرفته می‌شود، نه پروندهٔ نتیجه.'),
    UNSUPPORTED_VERSION: t('Unsupported file version.', 'نسخهٔ فایل پشتیبانی نمی‌شود.'),
    OUTSIDE_DOMAIN: t('Check the number format, ranges and permitted sample sizes.', 'قالب اعداد، بازه‌ها و تعداد مجاز را بررسی کنید.'),
    CONFLICTING_SPECIFICATION: t('Conflicting inputs. Check model df, O/E, hazard ratio, counts and provenance.', 'ورودی‌ها ناسازگارند. درجهٔ آزادی، نسبت O/E، نسبت مخاطره، تعداد و منشأ را بررسی کنید.'),
  };
  return { t, fields, method, unit, state, origin,
    caution: t('Scientific validation is pending. Use this estimate to explore assumptions, not as a final sample size recommendation.', 'اعتبارسنجی علمی ادامه دارد. از این برآورد برای بررسی مفروضات استفاده کنید، نه برای تعیین نهایی حجم نمونه.'),
    notice: t('Scientific validation is pending. Not a sample size recommendation.', 'اعتبارسنجی علمی هنوز کامل نشده است. نتیجه توصیهٔ حجم نمونه نیست.'),
    example: t('Includes synthetic example inputs.', 'شامل ورودی‌های مثال ساختگی است.'),
    available: t('Available count', 'تعداد موجود'),
    passes: t('Meets this criterion only', 'فقط این معیار را برآورده می‌کند'),
    fails: t('Does not meet this criterion', 'این معیار را برآورده نمی‌کند'),
    division: t('Simple division, rounded up (not a probability guarantee)', 'تقسیم ساده با گرد کردن به بالا (بدون تضمین احتمال موفقیت)'),
  };
}

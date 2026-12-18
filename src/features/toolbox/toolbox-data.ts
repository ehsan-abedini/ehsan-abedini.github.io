import type React from 'react';
import {
  BarChart2,
  Activity,
  Layers,
  Cpu,
  CheckSquare,
  Database,
} from 'lucide-react';

export interface Gadget {
  id: string;
  titleEn: string;
  titleFa: string;
  categoryEn: string;
  categoryFa: string;
  purposeEn: string;
  purposeFa: string;
  theoryEn: string;
  theoryFa: string;
  deliverableEn: string;
  deliverableFa: string;
  icon: React.ElementType;
}

export const GADGETS = [

  {
    id: 'pabon-lasso',
    titleEn: 'Pabon Lasso & Benchmarking Sandbox',
    titleFa: 'جعبه‌ابزار پابن لاسو و بنچمارکینگ بیمارستانی',
    categoryEn: 'Hospital Performance',
    categoryFa: 'عملکرد بیمارستانی',
    purposeEn:
      'Evaluate hospital bed occupancy, turnover rate, and average length of stay simultaneously.',
    purposeFa:
      'ارزیابی همزمان ضریب اشغال تخت، گردش تخت و متوسط اقامت بیمارستانی.',
    theoryEn:
      'Pabon Lasso graphical model dividing hospital performance into 4 distinct quadrants based on bed efficiency.',
    theoryFa:
      'مدل گرافیکی پابون لاسو جهت تفکیک عملکرد بیمارستان به ۴ ناحیه مجزا بر اساس بهره‌وری تخت.',
    deliverableEn:
      'Interactive quadrant plots with institutional positioning and efficiency recommendations.',
    deliverableFa:
      'نمودار چهار ناحیه‌ای تعاملی همراه با موقعیت‌یابی سازمانی و توصیه‌های بهره‌وری.',
    icon: Activity,
  },
  {
    id: 'sample-sizer',
    titleEn: 'Questionnaire & SEM Sample Sizer',
    titleFa: 'محاسبه‌گر حجم نمونه پرسشنامه و مدل‌یابی معادلات ساختاری',
    categoryEn: 'Psychometrics & SEM',
    categoryFa: 'سنجش و معادلات ساختاری',
    purposeEn: 'Plan sample size or assess an available sample for surveys, questionnaire studies, CFA and SEM.',
    purposeFa: 'برنامه‌ریزی حجم نمونه یا بررسی نمونهٔ موجود برای پیمایش، مطالعات پرسشنامه‌ای، تحلیل عاملی تأییدی و مدل‌یابی معادلات ساختاری.',
    theoryEn:
      'Match precision, power or estimation criteria to the research question, measurement model and sampling design.',
    theoryFa:
      'انتخاب معیار دقت، توان یا کیفیت برآورد متناسب با پرسش پژوهش، مدل اندازه‌گیری و طرح نمونه‌گیری.',
    deliverableEn:
      'Planned outputs: design comparisons, recruitment scenarios and reproducible reports with assumptions and limitations.',
    deliverableFa:
      'خروجی‌های پیش‌بینی‌شده: مقایسهٔ طرح‌ها، سناریوهای جذب و گزارش‌های بازتولیدپذیر همراه با مفروضات و محدودیت‌ها.',
    icon: Layers,
  },
  {
    id: 'cea-visualizer',
    titleEn: 'Health CEA & ICER Visualizer',
    titleFa: ' تحلیل هزینه‌اثربخشی و نسبت افزایشی (ICER)',
    categoryEn: 'HEOR & Health Economics',
    categoryFa: 'اقتصاد سلامت و HEOR',
    purposeEn: 'Analyze cost-utility trade-offs and incremental cost-effectiveness ratios.',
    purposeFa: 'تحلیل توازن هزینه-بموقعیت و نسبت‌های افزایشی هزینه‌اثربخشی.',
    theoryEn:
      'Cost-Effectiveness Plane quadrants, WTP threshold lines, and probabilistic sensitivity analysis.',
    theoryFa:
      'صفحه هزینه‌اثربخشی، خطوط آستانه تمایل به پرداخت (WTP) و تحلیل حساسیت احتمالی.',
    deliverableEn: 'ICER scatter plots, acceptability curves, and decision-making policy briefs.',
    deliverableFa: 'نمودارهای پراکندگی ICER، منحنی‌های پذیرش و بریفیگ‌های سیاست‌گذاری.',
    icon: BarChart2,
  },
  {
    id: 'smd-evaluator',
    titleEn: 'Cohort SMD & Love Plot Engine',
    titleFa: 'موتور استاندارد اختلاف میانگین (SMD) و نمودار لاو (Love Plot)',
    categoryEn: 'Causal Inference & Meta-Analysis',
    categoryFa: 'استنتاج علّی و متاآنالیز',
    purposeEn:
      'Assess covariate balance between treated and control cohorts before/after matching.',
    purposeFa:
      'ارزیابی تعادل هم‌ورایی بین گروه‌های مداخله و کنترل قبل و بعد از تطبیق.',
    theoryEn:
      'Standardized Mean Differences (SMD) and Variance Ratios across multiple confounding variables.',
    theoryFa:
      'اختلاف میانگین‌های استاندارد شده (SMD) و نسبت واریانس‌ها در متغیر مخدوش‌گر.',
    deliverableEn:
      'Love plots, before/after covariate balance tables, and propensity score diagnostics.',
    deliverableFa: 'نمودارهای لاو، جداول تعادل هم‌ورایی قبل/بعد و تشخیصی‌های نمره گرایش.',
    icon: CheckSquare,
  },
  {
    id: 'reliability-engine',
    titleEn: 'Composite Reliability & AVE Engine',
    titleFa: 'موتور پایایی ترکیبی و میانگین واریانس استخراج‌شده (AVE)',
    categoryEn: 'Construct Validity',
    categoryFa: 'روایی سازه',
    purposeEn: 'Calculate internal consistency and convergent validity for measurement models.',
    purposeFa: 'محاسبه همسانی درونی و روایی همگرا برای مدل‌های اندازه‌گیری.',
    theoryEn:
      'Fellner-Wold reliability coefficients and Fornell-Larcker discriminant validity criteria.',
    theoryFa:
      'ضرایب پایایی فلسنر-وولد و معیارهای روایی تمایزی فورنل-لارکر.',
    deliverableEn: 'Construct reliability matrices, AVE tables, and discriminant validity warnings.',
    deliverableFa: 'ماتریس‌های پایایی سازه، جداول AVE و هشدارهای روایی تمایزی.',
    icon: Cpu,
  },
  {
    id: 'meta-sandbox',
    titleEn: 'Micro Meta-Analysis Forest Sandbox',
    titleFa: 'جعبه‌ابزار ریز متاآنالیز و ترکیب شواهد',
    categoryEn: 'Evidence Synthesis',
    categoryFa: 'ترکیب شواهد',
    purposeEn: 'Synthesize effect sizes across multiple studies with heterogeneity diagnostics.',
    purposeFa: 'ترکیب اندازه‌های اثر در مطالعات مختلف همراه با تشخیصی‌های ناهمگونی.',
    theoryEn:
      "DerSimonian-Laird random effects models, Cochran's Q, and I-squared statistics.",
    theoryFa:
      'مدل‌های اثرات تصادفی دِرسیمونیان-لِیر، آماره Qکوکران و I-squared.',
    deliverableEn:
      'Forest plots, funnel plots for publication bias, and subgroup meta-regression.',
    deliverableFa:
      'نمودار جنگلی (Forest Plot)، نمودار قیفی برای اریب انتشار و رگرسیون زیرگروه.',
    icon: Database,
  },
] as const satisfies readonly Gadget[];

export type ToolId = (typeof GADGETS)[number]['id'];

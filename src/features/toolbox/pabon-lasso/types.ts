/**
 * Domain types for the Pabon Lasso & Benchmarking Sandbox.
 * Deliberately decoupled from any UI or routing concerns.
 */

/** Original activity data retained for editing and recalculation. */
export interface WardRawActivity {
  /** Average active beds during the reporting period. */
  beds: number;

  /** Total occupied bed-days during the reporting period. */
  patientDays: number;

  /** Discharges including deaths, under the chosen reporting convention. */
  discharges: number;
}

/** A single ward / hospital record. */
export interface WardRecord {
  /** Stable client-side identifier. */
  id: string;

  /** Ward or hospital label. */
  label: string;

  /** Bed Occupancy Rate, percent (0–100+). */
  bor: number;

  /** Bed Turnover, discharges per bed in the period. */
  bto: number;

  /** Average Length of Stay, days. */
  alos: number;

  /** Original raw inputs; absent for directly entered records. */
  rawActivity?: WardRawActivity;
}


/** Classical Pabon Lasso quadrant codes. */
export type QuadrantCode = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export interface QuadrantMeta {
  code: QuadrantCode;
  titleEn: string;
  titleFa: string;
  interpretationEn: string;
  interpretationFa: string;
  /** Tailwind-friendly token used by the plot + legend. */
  tone: 'slate' | 'amber' | 'sky' | 'emerald';
}

/** Reference lines that split the plane into four quadrants. */
export interface QuadrantCutoffs {
  borMean: number;
  btoMean: number;
}

/** A ward record annotated with its quadrant assignment. */
export interface ClassifiedWard extends WardRecord {
  quadrant: QuadrantCode;
}

export interface PabonSummary {
  count: number;
  borMean: number;
  borSd: number;
  borMin: number;
  borMax: number;
  btoMean: number;
  btoSd: number;
  btoMin: number;
  btoMax: number;
  alosMean: number;
  alosMin: number;
  alosMax: number;
  /** Distribution of wards across the four quadrants. */
  quadrantCounts: Record<QuadrantCode, number>;
}

/** Metadata for the classical four quadrants (single source of truth). */
export const QUADRANT_META: Record<QuadrantCode, QuadrantMeta> = {
  Q1: {
    code: 'Q1',
    titleEn: 'Low Occupancy · Low Turnover',
    titleFa: 'اشغال پایین · گردش پایین',
    interpretationEn:
      'Under-performing: beds are idle and patient flow is slow. Investigate demand leakage, staffing gaps, and referral pathways.',
    interpretationFa:
      'کم‌بهره: تخت‌ها خالی می‌مانند و جریان بیمار کند است. نشتی تقاضا، کمبود نیرو و مسیر ارجاع را بررسی کنید.',
    tone: 'slate',
  },
  Q2: {
    code: 'Q2',
    titleEn: 'High Occupancy · Low Turnover',
    titleFa: 'اشغال بالا · گردش پایین',
    interpretationEn:
      'Beds are full but patients stay long (high ALOS). Bottleneck likely in discharge planning, diagnostics, or step-down capacity.',
    interpretationFa:
      'تخت‌ها پر است اما اقامت طولانی است (ALOS بالا). گلوگاه احتمالی: برنامهٔ ترخیص، تشخیصی‌ها یا ظرفیت مراقبت‌های بعدی.',
    tone: 'amber',
  },
  Q3: {
    code: 'Q3',
    titleEn: 'Low Occupancy · High Turnover',
    titleFa: 'اشغال پایین · گردش بالا',
    interpretationEn:
      'Fast throughput with unused capacity. A prime candidate for admitting more referrals or expanding case-mix.',
    interpretationFa:
      'گردش سریع با ظرفیت بلااستفاده. گزینهٔ نخست برای پذیرش ارجاع بیشتر یا گسترش ترکیب موارد.',
    tone: 'sky',
  },
  Q4: {
    code: 'Q4',
    titleEn: 'High Occupancy · High Turnover',
    titleFa: 'اشغال بالا · گردش بالا',
    interpretationEn:
      'Efficient zone: short stays and full beds. Monitor quality and burnout risk; sustain current throughput.',
    interpretationFa:
      'ناحیهٔ کارآمد: اقامت کوتاه و تخت پر. کیفیت و خطر فرسودگی را پایش و گردش فعلی را حفظ کنید.',
    tone: 'emerald',
  },
};

/** Ordered list for stable rendering in legends and summaries. */
export const QUADRANT_ORDER: QuadrantCode[] = ['Q1', 'Q2', 'Q3', 'Q4'];

import type { QuadrantCode } from '../types';
export const quadrantCopy: Record<QuadrantCode, { fa: string; en: string; faDetail: string; enDetail: string; color: string }> = {
 Q1: { fa: 'اشغال پایین، گردش پایین', en: 'Low occupancy, low turnover', faDetail: 'ممکن است نشان‌دهندهٔ استفادهٔ کمتر از ظرفیت باشد؛ تقاضا، نقش ارجاعی و آماده‌باش را بررسی کنید.', enDetail: 'May indicate lower capacity utilization; review demand, referral role and standby capacity.', color: '#ef4444' },
 Q2: { fa: 'اشغال بالا، گردش پایین', en: 'High occupancy, low turnover', faDetail: 'با اقامت طولانی‌تر سازگار است؛ پیچیدگی بیماران و تأخیرهای ترخیص باید بررسی شوند.', enDetail: 'Consistent with longer stays; review case complexity and discharge delays.', color: '#f59e0b' },
 Q3: { fa: 'اشغال پایین، گردش بالا', en: 'Low occupancy, high turnover', faDetail: 'با اقامت کوتاه‌تر سازگار است؛ نوع خدمت و الگوی پذیرش و ترخیص را بررسی کنید.', enDetail: 'Consistent with shorter stays; review service type and admission/discharge patterns.', color: '#0ea5e9' },
 Q4: { fa: 'اشغال بالا، گردش بالا', en: 'High occupancy, high turnover', faDetail: 'استفادهٔ نسبتاً بالاتر از تخت؛ به‌تنهایی اثبات‌کنندهٔ کیفیت یا کارایی نیست. فشار کاری و پیامدها را بررسی کنید.', enDetail: 'Relatively higher bed utilization; not proof of quality or efficiency. Review workload and patient outcomes.', color: '#10b981' },
};

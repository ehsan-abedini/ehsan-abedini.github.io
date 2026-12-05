import { useId, useRef, type ReactNode } from 'react';

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return <section aria-labelledby={id} className="space-y-4"><h3 id={id} className="text-lg font-bold leading-8 text-slate-900 dark:text-slate-100">{title}</h3>{children}</section>;
}

function Subheading({ children }: { children: ReactNode }) {
  return <h4 className="font-bold text-slate-900 dark:text-slate-100">{children}</h4>;
}

function Formula({ children }: { children: ReactNode }) {
  return <div dir="ltr" className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center font-mono text-sm leading-7 text-slate-900 sm:text-base dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100">{children}</div>;
}

const quadrants = [
  { id: 'I', position: 'Lower left', indicators: 'Low occupancy, low turnover', interpretation: 'Limited use of inpatient capacity', question: 'Does this reflect low demand, weak referral pathways, insufficient support services, or the need to maintain access?' },
  { id: 'II', position: 'Upper left', indicators: 'Low occupancy, high turnover', interpretation: 'High patient outflow with relatively short stays', question: 'Is this pattern consistent with a short-stay service mission, or are unnecessary admissions occurring?' },
  { id: 'III', position: 'Upper right', indicators: 'High occupancy, high turnover', interpretation: 'Intensive bed use with high patient outflow', question: 'Is this accompanied by safe care, adequate staffing capacity, and favorable outcomes?' },
  { id: 'IV', position: 'Lower right', indicators: 'High occupancy, low turnover', interpretation: 'Relatively long stays', question: 'How much of the length of stay reflects clinical complexity, and how much reflects preventable delays?' },
] as const;

const referenceLinkClassName = 'rounded-sm text-emerald-800 underline underline-offset-4 hover:text-emerald-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300';

export default function PabonGuideEnglish() {
  const articleTitleId = useId();
  const continuationId = useId();
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const summaryRef = useRef<HTMLElement>(null);

  function closeArticle() {
    if (!detailsRef.current) return;
    detailsRef.current.open = false;
    requestAnimationFrame(() => {
      const summary = summaryRef.current;
      if (!summary) return;
      summary.focus({ preventScroll: true });
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      summary.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
  }

  return (
    <article lang="en" dir="ltr" aria-labelledby={articleTitleId} className="overflow-hidden rounded-2xl border border-slate-200 border-t-4 border-t-rose-400 bg-white text-left text-slate-700 shadow-sm dark:border-slate-700 dark:border-t-rose-400 dark:bg-slate-900 dark:text-slate-300">
      <header className="space-y-5 border-b border-slate-200/80 bg-gradient-to-br from-rose-50/70 via-white to-emerald-50/40 p-5 sm:p-8 dark:border-slate-700/80 dark:from-rose-950/20 dark:via-slate-900 dark:to-emerald-950/20">
        <span className="inline-block rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold leading-6 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">Analytical and methodological note</span>
        <h2 id={articleTitleId} className="text-xl font-bold leading-relaxed text-slate-900 sm:text-2xl sm:leading-relaxed dark:text-slate-100">The Pabon–Lasso model in hospital efficiency assessment: from bed utilization analysis to the limitations of managerial judgment</h2>
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-400">Model foundations, relationships among indicators, interpretation of the four regions, and requirements for responsible use in hospital decision-making</p>
      </header>

      <div className="space-y-8 p-5 text-justify text-sm leading-8 sm:p-8 sm:text-base sm:leading-8">
        <Section title="Abstract">
          <p>The Pabon–Lasso model is a well-established tool for analyzing hospital performance. By combining bed occupancy rate, bed turnover, and average length of stay, it provides a concise picture of inpatient capacity utilization. Simple calculations, modest data requirements, and visual presentation have made the model attractive to managers and researchers. However, treating a hospital’s position on the chart as conclusive evidence of efficiency can be misleading. The model does not directly account for costs, quality of care, clinical outcomes, illness severity, or a hospital’s teaching and referral mission. Its principal value therefore lies in identifying patterns that warrant investigation, comparing peer hospitals, and initiating managerial discussion—not in delivering a definitive verdict on organizational performance.</p>
          <p><strong className="text-slate-900 dark:text-slate-100">Keywords:</strong> Pabon–Lasso; hospital efficiency; bed occupancy; bed turnover; average length of stay; performance assessment.</p>
        </Section>
        <Section title="1. Why does hospital efficiency assessment require more than one indicator?">
          <p>A hospital is a multiproduct organization that simultaneously provides diagnostic, therapeutic, and nursing services and, in some cases, education and research. Assessing such an organization with a single indicator inevitably obscures part of the picture. High bed occupancy, for example, may reflect strong demand and well-organized services, but it may also result from prolonged stays, discharge delays, or insufficient capacity. Similarly, a short stay does not necessarily indicate better performance: it may accompany the selection of low-risk patients or premature discharge.</p>
          <p>The Pabon–Lasso model, introduced by Pabón Lasso in 1986, was developed to interpret several hospital indicators simultaneously.[1] Its application in Iranian hospital studies has also been documented.[2,3] Its main advantage is that, rather than examining indicators separately, it reveals the relationship between inpatient capacity use and patient outflow.</p>
          <p>Nevertheless, three concepts should be distinguished: capacity utilization, efficiency, and overall performance. The first describes how much existing capacity is used; the second concerns the relationship between resources consumed and services or outcomes produced; and the third also encompasses quality, safety, access, and equity. Pabon–Lasso primarily addresses the first concept and provides only limited, indirect evidence for assessing the second.</p>
        </Section>
      </div>

      <details ref={detailsRef} className="group border-t border-slate-200 dark:border-slate-700 [&_summary::-webkit-details-marker]:hidden">
        <summary ref={summaryRef} aria-controls={continuationId} className="flex min-h-20 cursor-pointer list-none flex-wrap items-center justify-between gap-4 bg-slate-50/80 px-5 py-5 transition-colors hover:bg-emerald-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 sm:px-8 motion-reduce:transition-none dark:bg-slate-800/40 dark:hover:bg-emerald-950/30">
          <span className="block min-w-0 flex-1 space-y-1">
            <span className="block text-base font-bold text-slate-900 dark:text-slate-100"><span className="group-open:hidden">Read the full article</span><span className="hidden group-open:inline">Close the full article</span></span>
            <span className="block text-xs leading-6 text-slate-600 sm:text-sm dark:text-slate-400">Formulas, the four-region table, a worked example, methodological critique, and references</span>
          </span>
          <span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-white text-emerald-700 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-400">⌄</span>
        </summary>
        <div id={continuationId} className="space-y-8 border-t border-slate-200 p-5 text-sm leading-8 sm:p-8 sm:text-base sm:leading-8 dark:border-slate-700">
          <Section title="2. Model indicators and calculation requirements">
            <p>The model’s three principal indicators are bed occupancy rate, bed turnover, and average length of stay. Before calculating them, the reporting period, bed definition, and patient-counting rules must be specified.</p>
            <p>Let:</p>
            <ul className="list-disc space-y-2 ps-6">
              <li><bdi dir="ltr">T</bdi>: number of days in the study period;</li>
              <li><bdi dir="ltr">A</bdi>: total available bed-days;</li>
              <li><bdi dir="ltr">P</bdi>: total occupied bed-days;</li>
              <li><bdi dir="ltr">D</bdi>: number of inpatient separations, including discharges and deaths, using a consistent statistical definition;</li>
              <li><bdi dir="ltr">B̄ = A / T</bdi>: average number of available beds during the period.</li>
            </ul>
            <p>If bed numbers remain constant, <bdi dir="ltr">A = B × T</bdi>. Otherwise, the number of beds available each day must be summed over the period.</p>
            <Subheading>Bed occupancy rate</Subheading>
            <Formula>BOR = (P / A) × 100</Formula>
            <p>This indicator expresses the proportion of available bed-time capacity that has been used. Substituting officially authorized beds for beds that are actually operational and available for care can inflate the denominator and create a misleading impression of unused capacity. “Available bed” must therefore be defined explicitly in terms of staffing, equipment, and readiness to admit patients.</p>
            <Subheading>Bed turnover</Subheading>
            <Formula>BTO = D / B̄</Formula>
            <p>Bed turnover is the number of inpatient separations per bed during the study period. The time unit must be reported explicitly: annual turnover cannot be compared directly with monthly turnover. Using admissions instead of separations may also alter results, particularly over short periods or when inpatient activity is changing.</p>
            <Subheading>Average length of stay</Subheading>
            <p>When calculated from patients who left the hospital:</p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-slate-900 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100">ALOS = total length-of-stay days for patients separated during the period ÷ D</div>
            <p>This numerator is not necessarily equal to occupied bed-days within the same period: some patients were admitted before the period began, while others remain hospitalized after it ends.</p>
            <p>If a stay indicator is calculated as <bdi dir="ltr">P / D</bdi> for accounting consistency, the following relationship holds exactly:</p>
            <Formula>ALOS* = P / D = (T × BOR) / (100 × BTO)</Formula>
            <p>The asterisk indicates that this ratio may differ from average length of stay calculated from the records of separated patients. Over long periods with relatively stable patient flows, the difference may be small. Nevertheless, the two definitions should not be assumed equivalent without investigation.</p>
            <aside className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"><strong>Important methodological point:</strong> Under consistent definitions, the model’s three indicators are not three independent dimensions: one can be derived from the other two and the period length. Combining them therefore does not amount to measuring three independent aspects of efficiency.</aside>
            <p className="text-sm text-slate-600 dark:text-slate-400">Denominators must be valid: available bed-days and period length must be positive. If there are no patient separations, the separation-based stay ratio cannot be calculated and should be reported as undefined.</p>
          </Section>

          <Section title="3. The Pabon–Lasso chart and interpretation of the four regions">
            <p>In the conventional chart, bed occupancy rate is plotted on the horizontal axis and bed turnover on the vertical axis. Reference lines, usually the mean values of these indicators among the hospitals studied, divide the chart into four regions.[1,3]</p>
            <p>With these axes, the commonly used numbering is as follows:</p>
            <div role="region" aria-label="Interpretation of the four Pabon–Lasso regions; scroll horizontally" tabIndex={0} className="overflow-x-auto rounded-xl border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-700">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm leading-7">
                <caption className="sr-only">Preliminary interpretation and essential managerial questions for the four Pabon–Lasso regions</caption>
                <thead className="bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100"><tr>{['Region', 'Position', 'Indicator pattern', 'Preliminary interpretation', 'Essential managerial question'].map((heading) => <th key={heading} scope="col" className="border-b border-slate-200 p-3 dark:border-slate-700">{heading}</th>)}</tr></thead>
                <tbody>{quadrants.map((q) => <tr key={q.id} className="border-b border-slate-200 last:border-b-0 dark:border-slate-700"><th scope="row" className="p-3 align-top text-slate-900 dark:text-slate-100">{q.id}</th><td className="p-3 align-top">{q.position}</td><td className="p-3 align-top">{q.indicators}</td><td className="p-3 align-top">{q.interpretation}</td><td className="p-3 align-top">{q.question}</td></tr>)}</tbody>
              </table>
            </div>
            <p>“High” and “low” mean above or below the reference line, not above or below a universal standard. Likewise, short stays in Region II and long stays in Region IV are interpreted relative to the implicit value at the intersection of the reference lines. In Regions I and III, length of stay cannot be inferred from the region label alone.</p>
            <p>Points lying exactly on a reference line are boundary cases. The rule for assigning these points to regions must be stated explicitly in the analysis methods or tool settings.</p>
            <p>Region III is often considered desirable. Yet a hospital with high occupancy and turnover may also experience crowding, excessive workload, and inappropriate discharge. Conversely, a hospital in Region I may maintain essential reserve capacity for geographic coverage or emergency preparedness. The chart describes a situation; it does not establish its causes.</p>
          </Section>

          <Section title="4. Worked example: one position, several interpretations">
            <p>Consider hypothetical Hospital A, with 100 continuously available beds over a 365-day period:</p>
            <ul className="list-disc space-y-2 ps-6"><li>Available bed-days: 36,500;</li><li>Occupied bed-days: 27,375;</li><li>Patient separations: 6,083.</li></ul>
            <p>Therefore:</p>
            <Formula>BOR = (27,375 / 36,500) × 100 = 75%</Formula>
            <Formula>BTO = 6,083 / 100 = 60.83</Formula>
            <Formula>ALOS* = 27,375 / 6,083 ≈ 4.50 days</Formula>
            <p>If the peer-group reference lines are 70% occupancy and annual turnover of 55 patients per bed, the hospital falls in Region III.</p>
            <p>However, this only shows that the hospital has higher occupancy and turnover than the chosen reference. Assessing whether this is desirable requires further questions: What is the readmission rate? How complex are the patients’ conditions? Do patients who are ready for discharge face delays? Is the nursing workforce adequate for the care workload?</p>
            <p>If the same hospital is instead compared with a group whose reference lines are 80% occupancy and turnover of 65, it falls in Region I without any actual change in its performance. Pabon–Lasso classification therefore depends on reference selection and should not be treated as a fixed hospital characteristic.</p>
          </Section>

          <Section title="5. Choosing appropriate peers: a prerequisite for valid comparison">
            <p>Comparing hospitals with different missions is a major threat to interpretation. General hospitals, tertiary referral centers, psychiatric hospitals, and short-stay surgical centers do not operate under the same inpatient-care logic. Methodological studies of the model have also emphasized the need to compare similar units.[3]</p>
            <Subheading>Mission and referral level</Subheading>
            <p>Referral centers may admit more complex patients, transferred patients, and patients requiring multidisciplinary care. Longer stays in these centers do not necessarily indicate inefficiency. Conversely, a hospital treating low-risk patients may have higher turnover without providing better care for comparable patients.</p>
            <Subheading>Teaching status</Subheading>
            <p>Clinical education can influence care processes and resource use; moreover, a teaching hospital’s output is not limited to patient discharges. Teaching status should not, however, serve as a blanket justification for avoidable delays. Distinguishing mission-related demands from organizational waste requires additional investigation.</p>
            <Subheading>Patient and service mix</Subheading>
            <p>Age, comorbidities, illness severity, emergency admission, and service type affect the indicators. An increasing share of short-stay surgery can also improve a hospital’s chart position even if performance within each individual department remains unchanged.</p>
            <p>In Iranian applications, peer matching should at least consider hospital type, teaching status, referral level, size, and service mix. Analysis of relatively homogeneous departments may also be more informative than comparing hospital-wide indicators alone.</p>
          </Section>

          <Section title="6. Reference lines: a mean is not a standard">
            <p>A group mean describes observed performance; it does not necessarily represent desirable performance. If all hospitals in a group face similar problems, performing above the mean does not guarantee adequate quality or efficiency.</p>
            <p>The type of mean also matters. An unweighted mean of occupancy rates gives small and large hospitals equal weight. In contrast, aggregate network occupancy divides total occupied bed-days by total available bed-days. The first represents the “average hospital”; the second represents utilization of the network’s total capacity. Neither is inherently preferable without considering the analytical objective.</p>
            <p>In longitudinal analysis, recalculating reference lines each year may also obscure real change. A practical approach is to report raw indicators, a chart with a fixed reference, and sensitivity analysis using a changing reference. Median-based references may also be examined, but should be reported as a distinct analytical choice.</p>
          </Section>

          <Section title="7. Limitations of the model for judging efficiency">
            <Subheading>No direct measurement of resources and costs</Subheading>
            <p>Two hospitals with similar occupancy and turnover may have very different costs, staffing levels, and equipment use. Pabon–Lasso alone cannot establish which hospital provides comparable care with fewer resources, nor can it directly estimate potential savings or the number of beds that could be removed.</p>
            <Subheading>Absence of quality and outcome measures</Subheading>
            <p>Risk-adjusted mortality, hospital-acquired infections, complications, readmissions, and patient experience are not included in the model. An improved chart position accompanied by poorer clinical outcomes should therefore not be regarded as success.</p>
            <Subheading>No automatic adjustment for illness severity</Subheading>
            <p>Peer matching reduces differences but does not replace risk adjustment. Without clinical information, attributing prolonged stays to poor management goes beyond what the data can support.</p>
            <Subheading>Hidden variation and uncertainty</Subheading>
            <p>The same annual occupancy rate may arise from very different patterns: stable utilization or alternating periods of severe crowding and low demand. Small movements near reference lines may also reflect ordinary variation or recording errors. The conventional chart does not display this uncertainty.</p>
            <Subheading>Limited causal inference</Subheading>
            <p>A hospital’s movement into Region III after an intervention does not, by itself, establish the intervention’s effectiveness. Changes in demand, capacity, referral policy, or patient mix may also explain the movement. Causal claims require an appropriate evaluation design.</p>
          </Section>

          <Section title="8. How can Pabon–Lasso be used responsibly?">
            <p>A sound managerial application can be organized into five steps:</p>
            <ol className="list-decimal space-y-3 ps-6">
              <li><strong>Audit the data:</strong> Standardize definitions of operational beds, patient separations, deaths, transfers, day cases, and the reporting period; record changes in capacity.</li>
              <li><strong>Construct peer groups:</strong> Group hospitals by mission, services, and characteristics of the populations they serve.</li>
              <li><strong>Perform sensitivity analysis:</strong> Examine whether positions remain stable when references change, heterogeneous units are excluded, or different time periods are selected.</li>
              <li><strong>Extend the dashboard:</strong> Present quality, safety, cost, workforce, discharge-delay, and access indicators alongside the chart.</li>
              <li><strong>Investigate causes and evaluate action:</strong> Review records, processes, and staff perspectives before designing an appropriate intervention.</li>
            </ol>
            <p>Methods such as data envelopment analysis and stochastic frontier analysis can examine other dimensions of efficiency. Complementary use of Pabon–Lasso and data envelopment analysis has also been discussed in Iranian research.[3] However, these methods likewise depend on variable selection, unit homogeneity, and model assumptions; they do not necessarily resolve limitations concerning quality or patient mix automatically.</p>
          </Section>

          <Section title="Conclusion">
            <p>Pabon–Lasso is a useful tool for examining bed utilization patterns. The distinction between helpful and misleading use lies in interpretation. Placement in Region III is not sufficient evidence of overall efficiency, just as placement in another region does not, by itself, establish inefficiency.</p>
            <p>For hospital managers, the chart should generate questions: Where is capacity used more or less intensively, and why? For researchers, it should initiate examination of homogeneity, data quality, and contextual factors. Decisions such as reducing beds, reallocating budgets, or publicly ranking hospitals require evidence beyond the location of a point.</p>
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-medium text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200">Pabon–Lasso provides a signal for further investigation. Turning that signal into evidence for decision-making requires additional clinical, economic, and organizational information.</p>
          </Section>

          <Section title="References">
            <ol dir="ltr" lang="en" className="list-decimal space-y-4 break-words ps-6 text-left text-sm leading-7">
              <li>Pabón Lasso H. Evaluating hospital performance through simultaneous application of several indicators. Bull Pan Am Health Organ. 1986;20(4):341–357. Available from: <a href="https://pubmed.ncbi.nlm.nih.gov/3828621/" target="_blank" rel="noopener noreferrer" className={referenceLinkClassName}>https://pubmed.ncbi.nlm.nih.gov/3828621/</a></li>
              <li>Mohammadkarim B, Jamil S, Pejman H, Seyyed MH, Mostafa N. Combining multiple indicators to assess hospital performance in Iran using the Pabon Lasso Model. Australas Med J. 2011;4(4):175–179. doi: <a href="https://doi.org/10.4066/AMJ.2011.620" target="_blank" rel="noopener noreferrer" className={referenceLinkClassName}>10.4066/AMJ.2011.620</a>.</li>
              <li>Mehrtak M, Yusefzadeh H, Jaafaripooyan E. Pabon Lasso and data envelopment analysis: a complementary approach to hospital performance measurement. Glob J Health Sci. 2014;6(4):107–116. doi: <a href="https://doi.org/10.5539/gjhs.v6n4p107" target="_blank" rel="noopener noreferrer" className={referenceLinkClassName}>10.5539/gjhs.v6n4p107</a>.</li>
            </ol>
          </Section>

          <aside aria-label="Cite this note" className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/60 dark:border-emerald-800/60 dark:bg-emerald-950/20">
            <div className="border-b border-emerald-200/80 px-5 py-4 dark:border-emerald-800/60"><h3 className="text-base font-bold text-emerald-950 sm:text-lg dark:text-emerald-200">Cite this note</h3><p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">To cite the analyses, educational example, or proposed framework in this scientific note, use the following Vancouver-style template.</p></div>
            <div className="space-y-4 p-5">
              <div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300">Vancouver style</span><span className="text-xs text-slate-500 dark:text-slate-400">Web-based scientific note · Published: November 13, 2026</span></div>
              <div dir="ltr" lang="en" className="select-text rounded-xl border border-slate-200 bg-white p-4 text-left text-sm leading-8 text-slate-800 [overflow-wrap:anywhere] sm:p-5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">Abedini E. The Pabon–Lasso model in hospital efficiency assessment: from bed utilization analysis to the limitations of managerial judgment [scientific note on the Internet]. Ehsan Abedini’s personal website; 2026 Nov 13 [cited YYYY Mon DD]. Available from: <a href="https://ehsan-abedini.github.io/" target="_blank" rel="noopener noreferrer" className={referenceLinkClassName}>https://ehsan-abedini.github.io/</a></div>
              <p className="text-xs leading-7 text-slate-600 dark:text-slate-400">Replace “YYYY Mon DD” with your actual access date. This work is published as a scientific note on the author’s personal website. For the model’s original introduction, established formulas, or findings from previous research, cite the original sources listed in the text.</p>
            </div>
          </aside>
          <footer className="flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700">
            <p className="text-xs leading-7 text-slate-500 dark:text-slate-400">The numerical example and reference lines in this article are hypothetical and intended solely for educational purposes.</p>
            <button type="button" onClick={closeArticle} aria-controls={continuationId} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 transition-colors hover:border-emerald-600/50 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 motion-reduce:transition-none dark:border-emerald-400/30 dark:bg-emerald-950/30 dark:text-emerald-300 dark:hover:bg-emerald-950/60 dark:focus-visible:ring-offset-slate-900"><span aria-hidden="true">↑</span>Close article and return to preview</button>
          </footer>
        </div>
      </details>
    </article>
  );
}

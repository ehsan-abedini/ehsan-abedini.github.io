// Decorative population and sample, not a plot of study data.
export function SampleGraphic() {
  return <svg className="sz-graphic" viewBox="0 0 360 180" fill="none" aria-hidden="true">
    <defs>
      <pattern id="population-dots" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="9" cy="9" r="3.2" fill="#99ead8" opacity=".42" />
      </pattern>
      <pattern id="sample-dots" width="36" height="36" patternUnits="userSpaceOnUse">
        <path fill="#e6fff4" d="M9 4a5 5 0 1 0 .01 0M27 22a5 5 0 1 0 .01 0Z" />
        <path fill="#67e2bd" d="M27 4a5 5 0 1 0 .01 0M9 22a5 5 0 1 0 .01 0Z" />
      </pattern>
    </defs>
    <rect x="18" y="0" width="324" height="180" rx="84" fill="url(#population-dots)" />
    <circle cx="180" cy="90" r="84" stroke="#adf6de" opacity=".48" strokeDasharray="3 6" />
    <circle cx="180" cy="90" r="66" fill="#076251" stroke="#9bedd8" strokeWidth="1.5" />
    <circle cx="180" cy="90" r="58" fill="url(#sample-dots)" />
    <path d="M26 146C76 173 61 58 136 34S254 77 333 22" stroke="#b8ffda" opacity=".4" />
    <g fill="#ffce80">{[[81,81],[135,81],[189,63],[207,117],[279,99],[315,45]].map(([x,y]) =>
      <circle key={x} cx={x} cy={y} r="5.5" />)}</g>
  </svg>;
}

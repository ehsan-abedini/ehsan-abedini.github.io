from pathlib import Path
import shutil
from datetime import datetime

TARGET = Path('src/features/toolbox/pages/ToolPage.tsx')

EDITS = [
('''      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">''', '''      <div className="px-4 py-8 sm:px-8">
        <div className="relative isolate mx-auto w-full max-w-7xl overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-sky-50 shadow-sm dark:border-slate-800 dark:from-emerald-950 dark:via-slate-900 dark:to-slate-950">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-[0.045] dark:opacity-[0.07]"
            style={{
              backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className="space-y-6 p-5 sm:p-8 lg:p-10">'''),
('''className="inline-block rounded-full border border-slate-300 px-3 py-1 text-xs font-medium dark:border-slate-700"''', '''className={`inline-block rounded-full border px-3 py-1 text-xs font-medium ${stage === 'implemented' ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}'''),
('''{sections.map((section) => (''', '''{sections.map((section, index) => ('''),
('''className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"''', '''className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900/95 sm:p-6"'''),
('''              <h2 className="text-base font-bold">''', '''              <span aria-hidden="true" className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                  {index === 0 ? <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="1" /></> : index === 1 ? <><path d="M5 3v18h16M9 16l4-5 4 2 4-7" /></> : <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>}
                </svg>
              </span>
              <h2 className="text-base font-bold">'''),
('''className={`text-sm leading-7 text-slate-600 dark:text-slate-400 ${''', '''className={`rounded-xl border border-slate-200 bg-slate-50/95 px-4 py-3 text-sm leading-7 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 ${'''),
('''      </div>

      {hasWorkspace && <PabonLassoWorkspace />}''', '''          </div>
        </div>
      </div>

      {hasWorkspace && <PabonLassoWorkspace />}'''),
]

def patch(source):
    for old, new in EDITS:
        count = source.count(old)
        if count != 1:
            raise ValueError(f'Expected exactly one match, found {count}: {old[:100]}')
    for old, new in EDITS:
        source = source.replace(old, new, 1)
    return source

if __name__ == '__main__':
    if not TARGET.is_file():
        raise SystemExit('Run this script from the project root. ToolPage.tsx was not found.')
    original = TARGET.read_bytes()
    text = original.decode('utf-8-sig')
    try:
        result = patch(text.replace('\r\n', '\n'))
    except ValueError as error:
        raise SystemExit(f'No changes made. {error}')
    backup = TARGET.with_name(TARGET.name + '.intro-backup-' + datetime.now().strftime('%Y%m%d-%H%M%S'))
    shutil.copy2(TARGET, backup)
    newline = '\r\n' if b'\r\n' in original else '\n'
    TARGET.write_bytes(result.replace('\n', newline).encode('utf-8-sig' if original.startswith(b'\xef\xbb\xbf') else 'utf-8'))
    print(f'Updated: {TARGET}\nBackup: {backup}\nNext: git diff --check && npm run build')

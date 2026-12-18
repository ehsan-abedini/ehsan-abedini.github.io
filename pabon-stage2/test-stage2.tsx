import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { AnalysisLevelContext, isAnalysisLevel, unitText } from './src/features/toolbox/pabon-lasso/lib/analysisLevel';
import type { AnalysisLevel } from './src/features/toolbox/pabon-lasso/lib/analysisLevel';
import AnalysisLevelPanel from './src/features/toolbox/pabon-lasso/components/AnalysisLevelPanel';
import DataEntryPanel from './src/features/toolbox/pabon-lasso/components/DataEntryPanel';
import { LanguageContext } from './src/i18n/language-context';
import { translations } from './src/i18n/translations';

let checks = 0;
function check(value: boolean) { assert.ok(value); checks++; }
check(isAnalysisLevel('ward'));
check(isAnalysisLevel('hospital'));
check(!isAnalysisLevel('mixed'));
check(!isAnalysisLevel(undefined));
check(unitText('نام {unit} / {units}', 'hospital', 'fa') === 'نام بیمارستان / بیمارستان‌ها');
check(unitText('{unit} / {units}', 'ward', 'en') === 'ward / wards');
check(unitText('{unit} / {units}', 'hospital', 'en') === 'hospital / hospitals');
check(unitText('ICU', 'hospital', 'en') === 'ICU');
const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true });
dom.window.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
dom.window.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
const node = document.getElementById('root')!;
const root = createRoot(node);
const language = { language: 'en' as const, direction: 'ltr' as const, isPersian: false, t: translations.en, getLocalizedPath: () => '/en' };
let selected: AnalysisLevel | null = null;
function renderPanel(rows: number, origin: 'user' | 'sample' | 'sample-derived') {
  act(() => root.render(<LanguageContext.Provider value={language}><AnalysisLevelContext.Provider value="ward"><AnalysisLevelPanel value="ward" onChange={value => { selected = value; }} rowCount={rows} dataOrigin={origin} legacySession={false} /></AnalysisLevelContext.Provider></LanguageContext.Provider>));
}
function button(text: string): HTMLButtonElement {
  const result = [...node.querySelectorAll('button')].find(el => el.textContent === text);
  assert.ok(result, text); return result;
}
renderPanel(8, 'sample');
check(button('Hospital').disabled);
renderPanel(8, 'sample-derived');
check(button('Hospital').disabled);
renderPanel(0, 'user');
check(!button('Hospital').disabled);
act(() => button('Hospital').click());
check(selected === 'hospital');
selected = null;
renderPanel(2, 'user');
act(() => button('Hospital').click());
check(selected === null);
check(node.querySelector('dialog')!.hasAttribute('open'));
act(() => button('Confirm new level').click());
check(selected === 'hospital');
check(!node.querySelector('dialog')!.hasAttribute('open'));
act(() => root.render(<LanguageContext.Provider value={language}><AnalysisLevelContext.Provider value="hospital"><DataEntryPanel wards={[]} onChange={() => {}} dataOrigin="user" periodDays={365} onPeriodDaysChange={() => {}} /></AnalysisLevelContext.Provider></LanguageContext.Provider>));
check(node.textContent!.includes('Add hospital'));
check(node.textContent!.includes('hospital name'));
check(node.querySelector('input[placeholder="e.g. Hospital A"]') !== null);
check(!node.textContent!.includes('{unit}'));
act(() => root.unmount());
console.log(`PASS: ${checks} analysis-level, terminology and simulated DOM checks`);

// K6: Alles, was die deutsche Ansicht anzeigt, hat eine englische Fassung. Erfundene Monate, die möglichst viele Texte auslösen.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

const S = { _saved: 1, _hellV23: true }
// In beiden Sprachen gleich
const GLEICH = new Set(['Pay-Check', 'Privacy', 'April', 'August', 'September', 'November', 'CSV', 'PDF', 'Name', 'Sprache / Language', 'Navigation', 'Info', 'NAZ', 'Paul-Rafael Hasan-Man',
  'Burgenland', 'Salzburg', 'Vorarlberg', 'Andorra', 'Kosovo', 'Liechtenstein', 'Malta', 'Monaco', 'Montenegro', 'Portugal', 'San Marino', 'Ukraine',
  'Baden-Württemberg', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Saarland', 'Schleswig-Holstein'])

test('Englisch: kein angezeigter Text bleibt deutsch', () => {
  const de = ladeApp({ storage: { lzr_migriert_v2: true, lzr_settings: { ...S, eintritt: '2027-04' } } }), en = ladeApp({ storage: { lzr_settings: { ...S, lang: 'en' } } })
  const w = de.dom.window, D = w.document, texte = new Set()
  const sammle = () => {
    const it = D.createTreeWalker(D.body, 4)
    while (it.nextNode()) if (!it.currentNode.parentElement.closest('script,style,textarea,[translate="no"]')) texte.add(it.currentNode.data.trim())
    for (const e of D.querySelectorAll('*')) if (!e.closest('script,style,[translate="no"]'))
      for (const n of ['title', 'aria-label', 'placeholder', 'data-help', 'data-info', 'alt', 'label']) if (e.hasAttribute(n)) texte.add(e.getAttribute(n).trim())
  }
  const monat = (m, j, g, x = {}) => {
    w.__x = x
    de.run(`ladeMonat(${m},${j});state.grundgehalt=${g};Object.assign(state,window.__x);render();flushAutosave();speichereMonat()`)
    sammle()
  }
  const tag = (k, x) => ({ [k]: { fahrzeit: 0, stunden: 8.25, ...x } })
  const sz = (b) => ({ urlaubsgeldAktiv: true, urlaubsgeldBetrag: b })
  monat(6, 2023, 3000)
  monat(6, 2024, 3000, { ...sz(3000), taggeld: 40, dayMap: { ...tag('2024-06-04', { mode: 'montage', land: 'DE' }), ...tag('2024-06-05', { mode: 'montage', land: 'XK' }), ...tag('2024-06-06', { mode: 'urlaub', stunden: 0 }),
    ...tag('2024-06-07', { mode: 'za', stunden: 0 }), ...tag('2024-06-09', { mode: 'montage', stunden: 12 }), ...tag('2024-06-10', { mode: 'montage', stunden: 26 }), ...tag('2024-06-11', { mode: 'homeoffice' }) } })
  monat(1, 2027, 2500, { dayMap: tag('2027-01-05', { mode: 'montage', stunden: 12 }) })
  monat(2, 2027, 2000, { dayMap: tag('2027-02-04', { mode: 'homeoffice' }) })
  monat(3, 2027, 3000, { dayMap: { ...tag('2027-03-26', { mode: 'za', stunden: 0 }), ...tag('2027-03-24', { mode: 'ruhe' }) } })
  monat(6, 2027, 1500, { ...sz(1500), lehrling: true })
  monat(11, 2027, 3000, { ...sz(9000), dayMap: tag('2027-11-04', { mode: 'urlaub' }) })
  monat(12, 2027, 1200)
  for (const v of ['erfassen', 'ergebnis', 'monate', 'einstellungen', 'hilfe']) { de.run(`geheZu('${v}');render()`); sammle() }
  de.run('ladeMonat(11,2027)'); sammle()
  assert.ok(texte.size > 900, 'zu wenige Texte: ' + texte.size)
  const offen = [...texte].filter((t) => /[A-Za-zäöü]{3}/.test(t) && !GLEICH.has(t) && !/^(Pay-Check · )?(April|August|September|November) \d{4}$/.test(t) && en.run(`pcT(${JSON.stringify(t)})`) === t)
  assert.deepEqual(offen, [])
})

test('Englisch: zusammengesetzte Texte – Feiertag, Land und Teile mit „·“', () => {
  const a = ladeApp({ storage: { lzr_settings: { ...S, lang: 'en' } } }), t = (s) => a.run(`pcT(${JSON.stringify(s)})`)
  assert.equal(t('Do 8.: Frei, Fronleichnam'), 'Thu 8: Off, Corpus Christi')
  assert.equal(t('Mi 5.: Montage 8,25 h, Kosovo'), 'Wed 5: Assignment 8.25 h, Kosovo')
  assert.equal(t('Taggeld 88,10 € · Pauschalen & Prämien 1,00 €'), 'Daily allowance 88.10 € · Flat rates & bonuses 1.00 €')
  assert.equal(t('Eigener Name, Kosovo'), 'Eigener Name, Kosovo') // Unbekanntes bleibt, wie es ist
})

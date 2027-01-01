// Karfreitag „Frei“ bei Montage in einem Land, in dem er Feiertag ist: kein Angebot „wird Zeitausgleich“. Erfundene Monate.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

// Karfreitag 2026: 3. April, Gründonnerstag 2. April, Dienstag danach 7. April
const frei = { mode: 'frei', stunden: 0, fahrzeit: 0 }
const za = { mode: 'za', stunden: 8.25, fahrzeit: 0 }
const mo = (land, region = '') => ({ mode: 'montage', stunden: 10, fahrzeit: 0, land, region })
const monat = (dayMap, m = 4, jahr = 2026, mehr = {}) => ({ status: 'offen', created: 1, history: [], draft: { at: 1, data: { monat: m, jahr, grundgehalt: 3000, zaTopfStart: 50, extras: [], dayMap } }, ...mehr })
const app = (monate, s = {}) => ladeApp({ hash: 'monate', storage: { lzr_migriert_v2: true, lzr_settings: { _saved: 1, _hellV23: true, ...s }, lzr_monate: monate } })
const fall = (vor, nach, mehr = {}) => ({ '2026-04-01': za, '2026-04-02': vor ? mo(...vor) : za, '2026-04-03': frei, ...(nach && { '2026-04-07': mo(...nach) }), ...mehr })
const liste = (dayMap) => JSON.parse(app({ '2026-04': monat(dayMap) }).run('JSON.stringify(karfreitageOhneStunden().map(x=>x.unklar?"unklar":"angebot"))'))
const DE = ['DE', 'BY'], AT = ['AT']

test('Montage in Deutschland: kein Angebot, keine Startmeldung, nichts zu bestätigen', () => {
  for (const [vor, nach] of [[DE, DE], [DE, null], [null, DE], [['DE'], ['DE', 'SN']]]) assert.deepEqual(liste(fall(vor, nach)), [], JSON.stringify([vor, nach]))
  const a = app({ '2026-04': monat(fall(DE, DE)) })
  const vorher = a.run('JSON.stringify(readMonate())')
  assert.equal(a.run(`document.getElementById('karfreitag-card').hidden`), true)
  a.run(`geheZu('erfassen');zeigeView()`)
  assert.equal(a.run(`document.getElementById('karfreitag-box').hidden`), true)
  assert.equal(a.run(`karfreitageKorrigieren(['2026-04-03'])`), 0)
  assert.equal(a.run('JSON.stringify(readMonate())'), vorher)
})

test('Österreich oder kein Land: Angebot wie bisher', () => {
  for (const [vor, nach] of [[AT, AT], [AT, null], [null, AT], [[''], ['']]]) assert.deepEqual(liste(fall(vor, nach)), ['angebot'], JSON.stringify([vor, nach]))
  // Frankreich führt den Karfreitag nicht als Feiertag
  assert.deepEqual(liste(fall(['FR'], ['FR'])), ['angebot'])
})

test('Andere Länder mit Karfreitag laut Feiertagsliste wie Deutschland, orthodoxer Termin nur am eigenen Tag', () => {
  for (const land of ['ES', 'CZ', 'SK', 'HU', 'DK', 'SE', 'NO', 'FI', 'IS', 'EE', 'LV', 'GB', 'PT', 'MT', 'AD']) assert.deepEqual(liste(fall([land], [land])), [], land)
  assert.deepEqual(liste(fall(['RO'], ['RO'])), ['angebot'], '2026 orthodox erst am 10. April')
})

test('Nachbartage uneinig oder Schweiz: nur Hinweis, nichts wird Zeitausgleich', () => {
  for (const [vor, nach] of [[DE, AT], [AT, DE], [['CH'], ['CH']], [['CH'], DE]]) assert.deepEqual(liste(fall(vor, nach)), ['unklar'], JSON.stringify([vor, nach]))
  const a = app({ '2026-04': monat(fall(DE, AT)) })
  const l = a.dom.window.document.getElementById('karfreitag-list')
  assert.match(l.textContent, /April 2026Fr 3\.4\.FreiEinsatzland unklar – Feiertag oder Zeitausgleich bitte selbst prüfen/)
  assert.deepEqual([...l.querySelectorAll('button')].map((b) => b.textContent), ['So lassen'])
  assert.equal(a.run(`document.getElementById('karfreitag-alle').hidden`), true)
  const vorher = a.run('JSON.stringify(readMonate())')
  a.run(`karfreitageBestaetigen();karfreitageKorrigieren(['2026-04-03'])`)
  assert.equal(a.run('JSON.stringify(readMonate())'), vorher)
  a.run(`geheZu('erfassen');zeigeView()`)
  assert.equal(a.run(`document.getElementById('karfreitag-box').hidden`), true, 'Startmeldung spricht von „normaler Arbeitstag“')
  a.run(`geheZu('monate');zeigeView();karfreitageBelassen()`)
  assert.equal(a.run(`document.getElementById('karfreitag-card').hidden`), true)
  assert.match(app({}, { lang: 'en' }).run(`pcT('Einsatzland unklar – Feiertag oder Zeitausgleich bitte selbst prüfen')`), /^Country of deployment unclear/)
})

test('Kein Montage-Tag in der Nähe: ohne deutsche Montage wie bisher, mit ihr nur Hinweis', () => {
  const weit = (land) => ({ '2026-04-02': za, '2026-04-03': frei, '2026-04-20': mo(land) })
  assert.deepEqual(liste(weit('AT')), ['angebot'])
  assert.deepEqual(liste(weit('DE')), ['unklar'])
})

test('Grenze der Nähe: 7 Tage zählen, 8 nicht, davor und danach', () => {
  // Auf der einen Seite ein Montage-Tag in Österreich direkt daneben, auf der anderen einer in Deutschland: zählt er, widersprechen sie sich
  const ergebnis = (april, maerz = {}) => JSON.parse(app({ '2026-03': monat(maerz, 3), '2026-04': monat({ '2026-04-01': za, '2026-04-03': frei, ...april }) })
    .run('JSON.stringify(karfreitageOhneStunden().map(x=>x.unklar?"unklar":"angebot"))'))
  const davor = (tag) => ergebnis({ '2026-04-04': mo('AT') }, { [tag]: mo('DE') })
  const danach = (tag) => ergebnis({ '2026-04-02': mo('AT'), [tag]: mo('DE') })
  assert.deepEqual(davor('2026-03-27'), ['unklar'], '7 Tage davor')
  assert.deepEqual(davor('2026-03-26'), ['angebot'], '8 Tage davor')
  assert.deepEqual(danach('2026-04-10'), ['unklar'], '7 Tage danach')
  assert.deepEqual(danach('2026-04-11'), ['angebot'], '8 Tage danach')
})

test('Orthodoxer Karfreitag 2025 bis 2027: Rumänien, Bulgarien, Griechenland, Zypern, Serbien', () => {
  const a = app({})
  for (const land of ['RO', 'BG', 'GR', 'CY', 'RS']) {
    for (const [jahr, tag] of [[2025, '4-18'], [2026, '4-10'], [2027, '4-30']])
      assert.deepEqual(JSON.parse(a.run(`JSON.stringify(Object.entries(landFeiertage(${jahr},'${land}','')).filter(([,n])=>n.startsWith('Karfreitag')))`)), [[tag, 'Karfreitag (orthodox)']], land + ' ' + jahr)
  }
})

test('Fehlende Montage oder abgeschaltete Zeitausgleich-Option: weder Angebot noch Hinweis', () => {
  assert.deepEqual(liste(fall(DE, AT)), ['unklar'], 'Gegenprobe: mit Montage und Option')
  assert.deepEqual(liste({ '2026-04-02': za, '2026-04-03': frei }), [], 'ohne Montage')
  for (const nach of [DE, AT]) assert.deepEqual(liste({ '2026-04-01': frei, '2026-04-02': mo(...DE), '2026-04-03': frei, '2026-04-07': mo(...nach) }), [], 'ohne ZA-Option')
})

test('Der Montage-Tag danach zählt auch aus dem Folgemonat', () => {
  // Karfreitag 29.3.2024, Dienstag danach ist der 2. April
  const maerz = monat({ '2024-03-27': za, '2024-03-28': mo('AT'), '2024-03-29': frei }, 3, 2024)
  const a = app({ '2024-03': maerz, '2024-04': monat({ '2024-04-02': mo('DE') }, 4, 2024) })
  assert.equal(a.run('karfreitageOhneStunden()[0].unklar'), true)
})

test('Bestätigte und gespeicherte Monate bleiben', () => {
  const dayMap = { ...fall(DE, DE), '2026-04-03': { mode: 'za', stunden: 5.5, fahrzeit: 0 } }
  const data = monat(dayMap).draft.data
  const a = app({ '2026-04': monat(dayMap, 4, 2026, { status: 'gespeichert', saved: { data, erg: {}, at: 1 } }) })
  const vorher = a.run('JSON.stringify(readMonate())')
  a.run('karfreitageOhneStunden();karfreitageKorrigieren(["2026-04-03"]);renderAktiveView();ladeMonat(4,2026)')
  assert.equal(a.run(`JSON.stringify(readMonate()['2026-04'].saved)`), JSON.stringify(JSON.parse(vorher)['2026-04'].saved))
  assert.equal(a.run(`state.dayMap['2026-04-03'].mode`), 'za')
  // gespeichert, aber noch „Frei“: kein Angebot mehr, die Fassung bleibt
  const offen = monat(fall(DE, DE)).draft.data
  const b = app({ '2026-04': monat(fall(DE, DE), 4, 2026, { status: 'gespeichert', saved: { data: offen, erg: {}, at: 1 } }) })
  const stand = b.run('JSON.stringify(readMonate())')
  assert.equal(b.run('karfreitageOhneStunden().length'), 0)
  b.run('karfreitageBestaetigen();ladeMonat(4,2026)')
  assert.equal(b.run(`JSON.stringify(readMonate())`), stand)
})

test('Zeitausgleich, Ruhezeit und Urlaub mit 0 h werden unverändert gelistet, auch bei Montage in Deutschland', () => {
  for (const mode of ['za', 'ruhe', 'urlaub']) assert.deepEqual(liste({ ...fall(DE, DE), '2026-04-03': { mode, stunden: 0, fahrzeit: 0 } }), ['angebot'], mode)
})

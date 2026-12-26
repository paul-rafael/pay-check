// N3 und F6: Startmeldung zu alten Karfreitagen, Antworten je Tag, Hinweise unter „Ergebnis“. Erfundene Monate.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

const monat = (m, j, tag, mode) => ({ status: 'offen', created: 1, history: [], draft: { at: 1, data: { monat: m, jahr: j, grundgehalt: 3000, extras: [], dayMap: { [tag]: { mode, stunden: 0, fahrzeit: 0 } } } } })
const MONATE = { '2025-04': monat(4, 2025, '2025-04-18', 'za'), '2026-04': monat(4, 2026, '2026-04-03', 'urlaub') }
const app = (monate = MONATE, s = {}, hash = '') => ladeApp({ hash, storage: { lzr_migriert_v2: true, lzr_settings: { _saved: 1, _hellV23: true, ...s }, lzr_monate: monate } })
const el = (a, id) => a.dom.window.document.getElementById(id)
const knopf = (e, text) => [...e.querySelectorAll('button')].filter((b) => b.textContent === text)
const stunden = (a, k, t) => a.run(`recDaten(readMonate()['${k}']).dayMap['${t}'].stunden`)

test('N3: Start weist auf offene alte Karfreitage hin, ändert aber nichts', () => {
  for (const v of ['erfassen', 'ergebnis', 'einstellungen']) {
    const a = app(MONATE, {}, v)
    assert.equal(el(a, 'karfreitag-box').hidden, false, v)
    assert.match(el(a, 'karfreitag-box').textContent, /^2 alte Karfreitage sind noch nicht geprüft/)
    assert.deepEqual([stunden(a, '2025-04', '2025-04-18'), stunden(a, '2026-04', '2026-04-03')], [0, 0])
  }
  assert.equal(el(app({}), 'karfreitag-box').hidden, true)
})

test('N3: „Ansehen“ öffnet die Karte, „Später“ gilt nur bis zum nächsten Start', () => {
  const a = app()
  a.dom.window.Element.prototype.scrollIntoView = () => {}
  knopf(el(a, 'karfreitag-box'), 'Ansehen')[0].click()
  assert.equal(a.run('location.hash'), '#monate')
  a.run('zeigeView()')
  assert.equal(el(a, 'karfreitag-card').hidden, false)
  assert.equal(el(a, 'karfreitag-box').hidden, true)      // dort steht schon die Liste
  const b = app()
  knopf(el(b, 'karfreitag-box'), 'Später')[0].click()
  b.run('zeigeView()')
  assert.equal(el(b, 'karfreitag-box').hidden, true)
  const neu = b.storage()
  assert.equal(el(ladeApp({ storage: neu }), 'karfreitag-box').hidden, false)
})

test('N3: Tage einzeln beantworten – der andere bleibt offen', () => {
  const a = app(MONATE, {}, 'monate'), liste = el(a, 'karfreitag-list')
  assert.equal(knopf(liste, 'Auf 5,5 h setzen').length, 2)
  knopf(liste, 'Auf 5,5 h setzen')[0].click()
  assert.deepEqual([stunden(a, '2025-04', '2025-04-18'), stunden(a, '2026-04', '2026-04-03')], [5.5, 0])
  assert.equal(knopf(liste, 'So lassen').length, 1)
  a.run(`location.hash='erfassen';zeigeView()`)
  assert.match(el(a, 'karfreitag-box').textContent, /^1 alter Karfreitag ist/)
  a.run(`location.hash='monate';zeigeView()`)
  knopf(liste, 'So lassen')[0].click()
  assert.equal(stunden(a, '2026-04', '2026-04-03'), 0)
  assert.equal(el(a, 'karfreitag-card').hidden, true)
  a.run(`location.hash='erfassen';zeigeView()`)
  assert.equal(el(a, 'karfreitag-box').hidden, true)
  assert.equal(el(ladeApp({ storage: a.storage() }), 'karfreitag-box').hidden, true)  // auch nach Neustart
})

test('N3: Startmeldung und Knöpfe sind übersetzt', () => {
  const t = app(MONATE, { lang: 'en' })
  for (const [d, e] of [['Ansehen', 'View'], ['Später', 'Later'], ['Alle auf 5,5 h setzen', 'Set all to 5.5 h'], ['Alle so lassen', 'Leave all as is']]) assert.equal(t.run(`pcT('${d}')`), e)
  for (const s of ['1 alter Karfreitag ist', '2 alte Karfreitage sind']) assert.match(t.run(`pcT('${s} noch nicht geprüft. Der Tag zählt als normaler Arbeitstag mit 5,5 h.')`), /^\d old Good Friday/)
})

test('F6: „Hinweise & Annahmen“ unter Ergebnis zeigen dasselbe wie unter Erfassen', () => {
  const a = app({}, {}, 'ergebnis')
  assert.ok(el(a, 'view-ergebnis').contains(el(a, 'hinweise-erg')))
  for (const g of [3000, 0]) {
    a.run(`state.grundgehalt=${g};render()`)
    assert.equal(el(a, 'hinweise-erg').innerHTML, el(a, 'hinweise').innerHTML)
    assert.equal(el(a, 'hinweise-erg-meta').innerHTML, el(a, 'hinweise-meta').innerHTML)
    assert.ok(el(a, 'hinweise-erg').querySelectorAll('.note.annahme').length > 0)
  }
  assert.match(el(a, 'hinweise-erg').textContent, /Kein Grundgehalt/)
})

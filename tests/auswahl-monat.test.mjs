// Monat mit nur Bundesland oder Häkchen: Vorbelegtes folgt dem heutigen Stand, der Import fragt nicht. Erfundene Monate.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

const S = { _saved: 1, _hellV23: true, grundgehalt: 3000, taggeld: 20, zaTopfMax: 100 }
const app = (s = {}) => ladeApp({ storage: { lzr_migriert_v2: true, lzr_settings: { ...S, ...s } } })
const oeffne = (a, m, x = '', jahr = 2026) => a.run(`ladeMonat(${m},${jahr});${x};render();flushAutosave()`)
const tippe = (a, id, v) => {
  const e = a.dom.window.document.getElementById(id)
  e.value = v
  e.dispatchEvent(new a.dom.window.Event('input', { bubbles: true }))
  a.run('flushAutosave()')
}
const werte = (a) => JSON.parse(a.run('JSON.stringify([state.grundgehalt,state.taggeld,state.zaTopfStart,state.ruheStart,state.bundesland,state.vollVersichert])'))
const einstellen = (a, x) => a.run(`Object.assign(settings,${JSON.stringify(x)});persistSettings()`)
const mai = `state.dayMap={'2026-05-03':{mode:'buero',stunden:8,fahrzeit:0}}`

test('A2: Grundgehalt, Taggeld und Startsalden kommen neu, die Auswahl bleibt', () => {
  for (const [auswahl, soll] of [["state.bundesland='W'", ['W', false]], ['state.vollVersichert=true', ['', true]]]) {
    const a = app()
    oeffne(a, 6, auswahl)
    assert.deepEqual(werte(a), [3000, 20, 0, 0, ...soll])
    einstellen(a, { grundgehalt: 3200, taggeld: 25 })
    oeffne(a, 5, mai) // Sonntagsarbeit: 8 h Ruhezeit
    oeffne(a, 6)
    assert.deepEqual(werte(a), [3200, 25, 0, 8, ...soll])
    tippe(a, 'grundgehalt', 3200)
    oeffne(a, 5, `state.dayMap={'2026-05-03':{mode:'buero',stunden:6,fahrzeit:0}}`)
    oeffne(a, 6)
    assert.equal(werte(a)[3], 6, 'Vormonat geändert')
  }
})

test('A2: von Hand Eingetragenes bleibt, der andere Startsaldo kommt neu', () => {
  const a = app()
  oeffne(a, 6, "state.bundesland='W'")
  tippe(a, 'grundgehalt', 2500)
  tippe(a, 'taggeld', 40)
  tippe(a, 'zaTopfStart', 6)
  einstellen(a, { grundgehalt: 3200, taggeld: 25 })
  oeffne(a, 5, mai)
  oeffne(a, 6)
  assert.deepEqual(werte(a), [2500, 40, 6, 8, 'W', false])
  assert.equal(a.run('uebertragVon(7,2026).za'), 6)
  oeffne(a, 5)
  oeffne(a, 6)
  assert.deepEqual(werte(a).slice(0, 4), [2500, 40, 6, 8], 'auch nach dem zweiten Öffnen')
})

const leer = () => { const a = app(); oeffne(a, 6, "state.bundesland='W'"); return a }
const importiere = (a, art) => {
  const fragen = []
  a.dom.window.confirm = (t) => { fragen.push(t); return false }
  const data = { monat: 6, jahr: 2026, grundgehalt: 1000, extras: [], dayMap: {} }, rec = { status: 'offen', created: 1, history: [], draft: { data, at: 1 } }
  a.dom.window.__s = art === 'monat' ? { typ: 'monat', key: '2026-06', rec } : { typ: 'sicherung', monate: { '2026-06': rec } }
  a.run('importDaten(window.__s)')
  return fragen.join(' | ')
}

test('A3: reine Auswahl gilt nicht als „schon vorhanden“', () => {
  const a = leer()
  assert.doesNotMatch(importiere(a, 'sicherung'), /schon vorhanden/)
  assert.doesNotMatch(importiere(leer(), 'monat'), /schon vorhanden/)
  // Vorbelegtes aus dem Vormonat ist keine Eingabe von Hand
  const b = app()
  oeffne(b, 5, mai)
  oeffne(b, 6, "state.bundesland='W'")
  assert.doesNotMatch(importiere(b, 'monat'), /schon vorhanden/)
})

test('A3: von Hand Eingetragenes wird nie still überschrieben', () => {
  for (const [id, v] of [['zaTopfStart', 6], ['ruheStart', 2], ['grundgehalt', 2500], ['taggeld', 40], ['urlaubSatz', 3]]) {
    for (const art of ['monat', 'sicherung']) {
      const a = leer()
      tippe(a, id, v)
      assert.match(importiere(a, art), /schon vorhanden/, id + ' ' + art)
    }
  }
})

const knopf = (a) => { a.dom.window.document.getElementById('lehrling-btn').click(); a.run('flushAutosave()') }
const lehrling = (a) => a.run('state.lehrling')

test('Lehrling von Hand ein- und ausgeschaltet bleibt beim Blättern, der Import fragt', () => {
  for (const standard of [false, true]) {
    for (const auswahl of ["state.bundesland='W'", 'state.vollVersichert=true']) {
      const a = app({ lehrling: standard })
      oeffne(a, 6, auswahl)
      knopf(a)
      oeffne(a, 5, mai)
      oeffne(a, 6)
      assert.equal(lehrling(a), !standard, auswahl + ' Standard ' + standard)
      const b = ladeApp({ storage: a.storage() })
      oeffne(b, 6)
      assert.equal(lehrling(b), !standard, 'nach Neuladen')
      for (const art of ['monat', 'sicherung']) assert.match(importiere(b, art), /schon vorhanden/, art)
    }
  }
})

test('Lehrling aus den Einstellungen folgt dem heutigen Stand, solange nichts von Hand gesetzt ist', () => {
  const a = leer()
  einstellen(a, { lehrling: true })
  oeffne(a, 5, mai)
  oeffne(a, 6)
  assert.equal(lehrling(a), true)
})

test('Vorlage ohne übernommene Tage: Grundgehalt, Taggeld und Lehrling bleiben', () => {
  const a = app()
  oeffne(a, 5, "state.dayMap={'2026-05-04':{mode:'urlaub',stunden:8.25,fahrzeit:0}};state.grundgehalt=2000;state.taggeld=11;state.lehrling=true")
  oeffne(a, 6, "state.bundesland='W'")
  a.run(`vorlageAnwenden('2026-05');flushAutosave()`)
  oeffne(a, 5)
  oeffne(a, 6)
  assert.deepEqual(JSON.parse(a.run('JSON.stringify([state.grundgehalt,state.taggeld,state.lehrling])')), [2000, 11, true])
  assert.match(importiere(a, 'monat'), /schon vorhanden/)
})

test('Urlaubsgeld-Betrag getippt und wieder ausgeschaltet: bleibt, der Import fragt', () => {
  for (const art of ['monat', 'sicherung']) {
    const a = leer(), haken = () => a.dom.window.document.getElementById('urlaubsgeldAktiv').click()
    haken()
    tippe(a, 'urlaubsgeldBetrag', 1234)
    haken()
    a.run('flushAutosave()')
    oeffne(a, 5, mai)
    oeffne(a, 6)
    assert.equal(a.run('state.urlaubsgeldBetrag'), 1234)
    assert.match(importiere(a, art), /schon vorhanden/, art)
  }
})

// H2: Nur-Auswahl-Monate zählen beim Jahressechstel wie fehlende Monate (Grundgehalt des nächsten erfassten Monats), nicht mit ihren 0 €
test('H2: Auswahl in Jänner bis Mai, Urlaubsgeld 9.000 € im Juni → 1.481,20 € Lohnsteuer', () => {
  const a = app({ grundgehalt: 0, taggeld: 0 })
  for (let m = 1; m <= 5; m++) oeffne(a, m, "state.bundesland='W'")
  oeffne(a, 6, 'state.grundgehalt=3000;state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=9000')
  assert.equal(a.run('r(state._res.lz.ls+state._res.lz.szLS6+state._res.lz.szLSUeber)'), 1481.2)
})

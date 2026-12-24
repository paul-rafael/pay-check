// Import direkt nach einer Eingabe: Die verzögerte automatische Sicherung (300 ms) darf importierte Daten nicht überschreiben
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

const daten = (m, g) => ({ monat: m, jahr: 2027, grundgehalt: g, taggeld: 0, zaTopfMax: 0, zaTopfStart: 0, ruheStart: 0, lehrling: false, urlaubsgeldAktiv: false,
  urlaubsgeldBetrag: 0, extras: [], urlaubSatz: null, urlaubDurchschnitt: null, dayMap: { [`2027-0${m}-10`]: { mode: 'buero', stunden: 8.25, fahrzeit: 0 } } })
const offen = (m, g) => ({ status: 'offen', created: 1, history: [], draft: { data: daten(m, g), at: 1 } })
const warte = () => new Promise((r) => setTimeout(r, 400))
const gehalt = (a, k) => a.storage().lzr_monate[k]?.draft.data.grundgehalt
// Feld ändern wie beim Tippen: löst nur die verzögerte Sicherung aus
const tippe = (a, v) => a.run(`(()=>{const i=document.getElementById('grundgehalt');i.value='${v}';i.dispatchEvent(new Event('input'))})()`)
const start = () => { const a = ladeApp({ storage: { lzr_migriert_v2: true, lzr_aktiv: '2027-02', lzr_monate: { '2027-02': offen(2, 1000) } } }); a.run('flushAutosave()'); return a }

test('N5: Sicherung kurz nach einer Eingabe importiert → die importierten Daten gelten, auch nach der verzögerten Sicherung', async () => {
  const a = start(); tippe(a, 1111)
  a.dom.window.__s = { typ: 'sicherung', monate: { '2027-02': offen(2, 2222), '2027-03': offen(3, 3333) } }
  a.run('importDaten(window.__s)')
  assert.equal(gehalt(a, '2027-02'), 2222)
  await warte()
  assert.deepEqual([gehalt(a, '2027-02'), gehalt(a, '2027-03'), a.run('state.grundgehalt')], [2222, 3333, 2222])
})

test('N5: einzelner Monat – der geöffnete Monat wird ersetzt, ein anderer lässt die Eingabe bestehen', async () => {
  const a = start(); tippe(a, 1111)
  a.dom.window.__s = { typ: 'monat', key: '2027-02', rec: offen(2, 2222) }
  a.run('importDaten(window.__s)'); await warte()
  assert.equal(gehalt(a, '2027-02'), 2222)
  tippe(a, 1111)
  a.dom.window.__s = { typ: 'monat', key: '2027-03', rec: offen(3, 3333) }
  a.run('importDaten(window.__s)'); await warte()
  assert.deepEqual([gehalt(a, '2027-02'), gehalt(a, '2027-03')], [1111, 3333])
})

test('N5: abgelehnter Import behält die Eingabe', async () => {
  const a = start(); tippe(a, 1111)
  a.dom.window.confirm = () => false
  a.dom.window.__s = { typ: 'sicherung', monate: { '2027-02': offen(2, 2222) } }
  a.run('importDaten(window.__s)'); await warte()
  assert.equal(gehalt(a, '2027-02'), 1111)
})

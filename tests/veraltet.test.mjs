// „veraltet“: ein gespeicherter Monat erkennt geänderte Vormonate (Durchschnitt, Jahresverlauf), Einstellungen und nennt die Ursache
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

const V = 'Grund: Der Durchschnitt der Vormonate hat sich geändert.', F = 'Grund: Ein früherer Monat dieses Jahres hat sich geändert.',
  S = 'Grund: Einstellungen haben sich geändert.', R = 'Grund: Rechenregeln, Einstellungen oder ein früherer Monat haben sich seit dem Speichern geändert.'
// Jänner 2027 mit Überstunden; März 2027 mit einem Urlaubstag
const tage = (m, n, h) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`2027-0${m}-${String(4 + i).padStart(2, '0')}`, { mode: 'montage', stunden: h, fahrzeit: 0 }]))
const speichere = (a, m, dayMap, x = {}) => {
  a.dom.window.__t = dayMap; a.dom.window.__x = x
  a.run(`ladeMonat(${m},2027);state.grundgehalt=3000;state.dayMap=window.__t;Object.assign(state,window.__x);render();flushAutosave();speichereMonat()`)
}
const urlaub = { '2027-03-10': { mode: 'urlaub', stunden: 8.25, fahrzeit: 0 } }
const rec = (a, k = '2027-03') => `readMonate()['${k}']`
const status = (a, k) => JSON.parse(a.run(`JSON.stringify([recVeraltet(${rec(a, k)}),recGeaendert(${rec(a, k)}),veraltetGruende(${rec(a, k)})])`))
const mitUrlaub = (x) => { const a = ladeApp(); speichere(a, 1, tage(1, 4, 11)); speichere(a, 3, urlaub, x); return a }

test('F4: Durchschnitt der Vormonate ändert sich → gespeicherter Folgemonat zeigt „veraltet“, nicht „geändert“, und bleibt stehen', () => {
  const a = mitUrlaub()
  assert.deepEqual(status(a), [false, false, []])
  const alt = a.run(`JSON.stringify(${rec(a)}.saved)`)
  assert.ok(JSON.parse(alt).erg.urlaubsentgelt > 0)
  speichere(a, 1, tage(1, 4, 12))
  assert.deepEqual(status(a), [true, false, [V]])
  a.run('ladeMonat(3,2027);flushAutosave()')   // Öffnen allein ändert die Eingaben nicht
  assert.deepEqual(status(a), [true, false, [V]])
  assert.equal(a.run(`JSON.stringify(${rec(a)}.saved)`), alt)
  assert.match(a.run(`document.getElementById('monat-status').textContent`), /veraltet/)
  assert.doesNotMatch(a.run(`document.getElementById('monat-status').textContent`), /geändert/)
  // zurück auf den alten Stand: nicht mehr veraltet
  speichere(a, 1, tage(1, 4, 11))
  assert.deepEqual(status(a), [false, false, []])
})

test('F4: „Neu berechnen“ übernimmt den neuen Durchschnitt, danach ist der Monat aktuell', () => {
  const a = mitUrlaub(), vor = a.run(`${rec(a)}.saved.erg.urlaubsentgelt`)
  speichere(a, 1, tage(1, 4, 12))
  a.run(`neuBerechnen('2027-03')`)
  assert.deepEqual(status(a), [false, false, []])
  assert.ok(a.run(`${rec(a)}.saved.erg.urlaubsentgelt`) > vor)
  assert.equal(a.run(`${rec(a)}.history.length`), 1)
  // Der neue Durchschnitt steht in der Fassung selbst und gilt auch beim Öffnen des Monats
  const neu = a.run(`JSON.stringify(urlaubDurchschnittFuer(${rec(a)}.saved.data))`)
  assert.match(neu, /[1-9]/)
  assert.equal(a.run(`JSON.stringify(${rec(a)}.saved.data.urlaubDurchschnitt)`), neu)
  assert.equal(a.run(`ladeMonat(3,2027);zusammenfassung(state._res).urlaubsentgelt`), a.run(`${rec(a)}.saved.erg.urlaubsentgelt`))
  // Speichern im geöffneten Monat geht ebenso
  speichere(a, 1, tage(1, 4, 11)); a.run('ladeMonat(3,2027);speichereMonat()')
  assert.deepEqual(status(a), [false, false, []])
  assert.equal(a.run(`${rec(a)}.saved.erg.urlaubsentgelt`), vor)
})

test('F4: selbst eingetragener Satz und Monate ohne Urlaub und Feiertag bleiben aktuell', () => {
  const a = mitUrlaub({ urlaubSatz: 5 })
  speichere(a, 2, tage(2, 2, 9))               // Februar 2027 hat keinen Feiertag
  speichere(a, 1, tage(1, 4, 12))
  assert.deepEqual(status(a), [false, false, []])
  assert.deepEqual(status(a, '2027-02'), [false, false, []])
})

test('K2: „veraltet“ nennt die Ursache – früherer Monat, Einstellungen, Fassung aus einer anderen Version', () => {
  const sz = { urlaubsgeldAktiv: true, urlaubsgeldBetrag: 3000 }, a = ladeApp()
  speichere(a, 2, {}, sz); speichere(a, 4, {}, sz)
  speichere(a, 2, {}, { urlaubsgeldAktiv: true, urlaubsgeldBetrag: 300 })
  assert.deepEqual(status(a, '2027-04')[2], [F])
  const html = a.run(`location.hash='monate';zeigeView();document.getElementById('rec-list').innerHTML`)
  assert.ok(html.includes(`<div class="rec-meta">${F}</div>`))
  assert.match(html, /title="Neuberechnung ergibt andere Werte[^"]*früherer Monat/)
  a.run('settings.teiler=150')
  speichere(a, 1, tage(1, 4, 11)); a.run('settings.teiler=143')
  assert.deepEqual(status(a, '2027-01')[2], [S])
  // Einstellung „Eintritt“ wirkt nur über den Jahresverlauf und zählt trotzdem als Einstellung
  const c = ladeApp(); speichere(c, 6, {}, sz); c.run(`settings.eintritt='2027-05'`)
  assert.deepEqual(status(c, '2027-06')[2], [S])
  // Fassung ohne Versionsangabe (bis 3.11.0)
  const b = ladeApp(); speichere(b, 4, {}, sz)
  b.run(`(()=>{const m=readMonate(),s=m['2027-04'].saved;delete s.version;delete s.szVor;s.erg.lst+=10;writeMonate(m)})()`)
  assert.deepEqual(status(b, '2027-04')[2], [R])
})

test('K2: Ursachen sind ins Englische übersetzt', () => {
  const a = ladeApp({ storage: { lzr_settings: { lang: 'en' } } })
  for (const t of [V, F, S, R]) assert.match(a.run(`pcT(${JSON.stringify(t)})`), /^Reason: /)
  assert.match(a.run(`pcT('Neuberechnung ergibt andere Werte – bewusst aktualisieren')`), /^Recalculating/)
})

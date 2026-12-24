// Arbeitslosenversicherung bei geringem Entgelt (AMPFG §2a bis 2026, §11 Abs 6 idF BGBl. I 62/2026 ab 2027) und Freigrenze §67 EStG
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

const a = ladeApp()
const av = (b, jahr, lehrling = false, neu = false) => a.run(`avSatz(${b},${lehrling},werteFuer(${jahr}).w,${neu})`)
// je Grenze: genau darauf und 1 Cent darüber
const anGrenzen = (jahr, lehrling, neu) => JSON.parse(a.run(`JSON.stringify(werteFuer(${jahr}).w.avStufen)`)).map((g) => [av(g, jahr, lehrling, neu), av(g + 0.01, jahr, lehrling, neu)])

test('AV-Staffel 2025 und 2026 unverändert: 0 / 1 / 2 / 2,95 %, Lehrlinge 0 / 1 / 1,15 %', () => {
  for (const jahr of [2025, 2026]) {
    assert.deepEqual(anGrenzen(jahr, false), [[0, 0.01], [0.01, 0.02], [0.02, 0.0295]])
    assert.deepEqual(anGrenzen(jahr, true), [[0, 0.01], [0.01, 0.0115], [0.0115, 0.0115]])
    assert.deepEqual(anGrenzen(jahr, false, true), anGrenzen(jahr, false), 'Beginn spielt bis 2026 keine Rolle')
  }
})

test('AV-Staffel 2027: bestehende Dienstverhältnisse 0,5 / 1,5 / 2,5 / 2,95 %, Lehrlinge 0,5 / 1,15 %', () => {
  assert.deepEqual(anGrenzen(2027, false), [[0.005, 0.015], [0.015, 0.025], [0.025, 0.0295]])
  assert.deepEqual(anGrenzen(2027, true), [[0.005, 0.0115], [0.0115, 0.0115], [0.0115, 0.0115]])
})

test('AV-Staffel 2027: Beginn nach dem 31.12.2026 1 / 2 / 2,95 %, Lehrlinge 1 / 1,15 %', () => {
  assert.deepEqual(anGrenzen(2027, false, true), [[0.01, 0.02], [0.02, 0.0295], [0.0295, 0.0295]])
  assert.deepEqual(anGrenzen(2027, true, true), [[0.01, 0.0115], [0.0115, 0.0115], [0.0115, 0.0115]])
})

test('AV 2027 im Lohnzettel: laufender Bezug und Sonderzahlung getrennt eingestuft', () => {
  // laufend 2.500 € → 1,5 %, Sonderzahlung 2.300 € → 0,5 % (ohne AK-Umlage und WBF)
  const l = a.rechne({ jahr: 2027, monat: 2, grundgehalt: 2500, urlaubsgeld: 2300 }).lz
  assert.equal(l.svB, 415.5) // 2.500 × 16,62 %
  assert.equal(l.szSV, 336.26) // 2.300 × 14,62 %
  const lehr = a.rechne({ jahr: 2027, monat: 2, grundgehalt: 1500, urlaubsgeld: 1500, lehrling: true }).lz
  assert.equal(lehr.svB, 186.3) // 1.500 × 12,42 %
  assert.equal(lehr.szSV, 186.3)
})

test('AV 2027: Annahme zum Beginn des Dienstverhältnisses nur, wenn sie das Ergebnis ändert', () => {
  const hat = (d) => a.run(`(()=>{const d=${JSON.stringify({ monat: 2, jahr: 2027, dayMap: {}, ...d })};return pruefeMonat(d,rechneMonat(d,cfg())).some(x=>x.typ==='annahme'&&/Beginn des Dienstverhältnisses/.test(x.text))})()`)
  assert.equal(hat({ grundgehalt: 2751 }), true)
  assert.equal(hat({ grundgehalt: 2751.01 }), false)
  assert.equal(hat({ grundgehalt: 3600, urlaubsgeldAktiv: true, urlaubsgeldBetrag: 2000 }), true, 'niedrige Sonderzahlung')
  assert.equal(hat({ grundgehalt: 2327, lehrling: true }), true)
  assert.equal(hat({ grundgehalt: 2327.01, lehrling: true }), false, 'Lehrlinge darüber in beiden Fällen 1,15 %')
  assert.equal(hat({ grundgehalt: 2000, jahr: 2026 }), false)
})

test('AV 2027: Annahme ist ins Englische übersetzt, ohne Vermerk zur amtlichen Bestätigung', () => {
  const en = ladeApp({ storage: { lzr_settings: { lang: 'en' } } })
  const t = en.run(`(()=>{const d={monat:2,jahr:2027,grundgehalt:2000,dayMap:{}};return pruefeMonat(d,rechneMonat(d,cfg())).map(x=>pcT(x.text)).join('|')})()`)
  assert.match(t, /For 2027 the unemployment insurance rate for low pay depends on when the employment began\. The calculation assumes it already existed on 31[./]12[./]2026; if it began later, tick the box in Settings/)
  assert.doesNotMatch(t, /officially|provisional/i)
})

test('AV 2027: gespeicherter Monat behält seine Fassung und zeigt „veraltet“, höheres Entgelt nicht', () => {
  const b = ladeApp()
  b.run(`window.__s=WERTE[2027].avSaetze;delete WERTE[2027].avSaetze`) // Rechnung wie in 3.10.0
  for (const [m, g] of [[2, 2000], [3, 3600]]) b.run(`ladeMonat(${m},2027);state.grundgehalt=${g};render();flushAutosave();speichereMonat()`)
  const alt = b.run(`JSON.stringify(readMonate()['2027-02'].saved)`)
  b.run('WERTE[2027].avSaetze=window.__s')
  assert.equal(b.run(`recVeraltet(readMonate()['2027-02'])`), true)
  assert.equal(b.run(`recVeraltet(readMonate()['2027-03'])`), false)
  assert.equal(b.run(`JSON.stringify(readMonate()['2027-02'].saved)`), alt)
})

test('AV 2027 im Lohnzettel: Beginn nach dem 31.12.2026 (avNeu) rechnet 1 / 2 / 2,95 %, 2026 ohne Wirkung', () => {
  const sv = (jahr, g, u, avNeu) => JSON.parse(a.run(`(()=>{const d={monat:2,jahr:${jahr},grundgehalt:${g},urlaubsgeldAktiv:true,urlaubsgeldBetrag:${u},dayMap:{}},r=rechneMonat(d,{teiler:143,avNeu:${avNeu}});return JSON.stringify([r.lz.svB,r.lz.szSV,pruefeMonat(d,r).some(x=>/Gerechnet wird mit Beginn nach dem 31\\.12\\.2026\\.$/.test(x.text)),pruefeMonat(d,r).some(x=>/vorläufig|nicht amtlich/i.test(x.text))])})()`))
  assert.deepEqual(sv(2027, 2500, 2300, true), [428, 347.76, true, false]) // 17,12 % / 15,12 %
  assert.deepEqual(sv(2027, 2500, 2300, false), [415.5, 336.26, false, false])
  assert.deepEqual(sv(2026, 2500, 2300, true), sv(2026, 2500, 2300, false))
})

test('Freigrenze §67: maßgeblich ist das Jahressechstel – genau darauf steuerfrei, darüber 6 %', () => {
  for (const [jahr, grenze] of [[2025, 2570], [2026, 2615], [2027, 2675]]) {
    assert.equal(a.run(`werteFuer(${jahr}).w.szFreigrenze`), grenze)
    const l = (grundgehalt, urlaubsgeld) => a.rechne({ jahr, monat: 6, grundgehalt, urlaubsgeld }).lz
    assert.equal(l(grenze / 2, 1200).szLS6, 0)
    const u = l(grenze / 2 + 0.01, 1200)
    assert.equal(u.szLS6, Math.round((1200 - u.szSV - 620) * 6) / 100)
    assert.ok(l(2800, 2800).szLS6 > 0, 'übliches Gehalt: Urlaubsgeld bleibt steuerpflichtig')
  }
})

test('Freigrenze §67: gespeicherter Monat behält seine Fassung und zeigt „veraltet“, wenn sich die Steuer ändert', () => {
  // Je Fall eigene Daten: Im selben Jahr hinge die zweite Sonderzahlung von der ersten ab
  const fall = (m, g) => {
    const b = ladeApp()
    b.run('WERTE[2026].szFreigrenze=2100') // alter Wert
    b.run(`ladeMonat(${m},2026);state.grundgehalt=${g};state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=${g};render();flushAutosave();speichereMonat()`)
    const saved = () => b.run(`JSON.stringify(Object.values(readMonate())[0].saved)`), alt = saved()
    b.run('WERTE[2026].szFreigrenze=2615')
    assert.equal(saved(), alt)
    return b.run(`recVeraltet(Object.values(readMonate())[0])`)
  }
  assert.equal(fall(6, 1300), true)
  assert.equal(fall(7, 3600), false)
})

test('Einstellung „begann nach dem 31.12.2026“ wird gespeichert und wirkt auf die Rechnung', () => {
  const b = ladeApp()
  b.run(`location.hash='einstellungen';zeigeView();document.getElementById('s-avNeu').checked=true;saveSettings()`)
  assert.equal(b.run('cfg().avNeu'), true)
  assert.equal(b.run('rechneMonat({monat:2,jahr:2027,grundgehalt:2500,dayMap:{}},cfg()).lz.svB'), 428)
  assert.equal(b.storage().lzr_settings.avNeu, true)
  // Standard aus; Umschalten macht nur betroffene gespeicherte Monate „veraltet“
  const c = ladeApp()
  assert.equal(c.run('cfg().avNeu'), false)
  for (const [m, j, g] of [[2, 2027, 2000], [3, 2027, 3600], [6, 2026, 2000]]) c.run(`ladeMonat(${m},${j});state.grundgehalt=${g};render();flushAutosave();speichereMonat()`)
  c.run('settings.avNeu=true')
  assert.deepEqual(['2027-02', '2027-03', '2026-06'].map((k) => c.run(`recVeraltet(readMonate()['${k}'])`)), [true, false, false])
})

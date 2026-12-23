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

test('AV 2027: Annahme ist ins Englische übersetzt', () => {
  const en = ladeApp({ storage: { lzr_settings: { lang: 'en' } } })
  const t = en.run(`(()=>{const d={monat:2,jahr:2027,grundgehalt:2000,dayMap:{}};return pruefeMonat(d,rechneMonat(d,cfg())).map(x=>pcT(x.text)).join('|')})()`)
  assert.match(t, /For 2027 the unemployment insurance rate for low pay depends on when the employment began\. The calculation assumes it already existed on 31[./]12[./]2026;/)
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
  const sv = (jahr, g, u, avNeu) => JSON.parse(a.run(`(()=>{const d={monat:2,jahr:${jahr},grundgehalt:${g},urlaubsgeldAktiv:true,urlaubsgeldBetrag:${u},dayMap:{}},r=rechneMonat(d,{teiler:143,avNeu:${avNeu}});return JSON.stringify([r.lz.svB,r.lz.szSV,pruefeMonat(d,r).some(x=>/Gerechnet wird mit Beginn nach dem 31\\.12\\.2026/.test(x.text))])})()`))
  assert.deepEqual(sv(2027, 2500, 2300, true), [428, 347.76, true]) // 17,12 % / 15,12 %
  assert.deepEqual(sv(2027, 2500, 2300, false), [415.5, 336.26, false])
  assert.deepEqual(sv(2026, 2500, 2300, true), sv(2026, 2500, 2300, false))
})

test('Freigrenze §67: 2025 2.570 €, 2026 2.615 €, 2027 2.675 € – genau darauf steuerfrei, 1 Cent darüber 6 %', () => {
  for (const [jahr, grenze] of [[2025, 2570], [2026, 2615], [2027, 2675]]) {
    assert.equal(a.run(`werteFuer(${jahr}).w.szFreigrenze`), grenze)
    // Bemessungsgrundlage = Sonderzahlung − 17,07 % SV; passende Bruttobeträge cent-genau suchen
    const nach = (ziel) => { for (let c = Math.round(ziel * 120); c < ziel * 122; c++) { const b = c / 100; if (Math.round(b * 100 - Math.round(b * 17.07)) === Math.round(ziel * 100)) return b } }
    const auf = a.rechne({ jahr, monat: 6, grundgehalt: 3600, urlaubsgeld: nach(grenze) }).lz
    const ueber = a.rechne({ jahr, monat: 6, grundgehalt: 3600, urlaubsgeld: nach(grenze + 0.01) }).lz
    assert.equal(Math.round((auf.szBrutto - auf.szSV) * 100), grenze * 100)
    assert.equal(auf.szLS6, 0)
    assert.equal(Math.round((ueber.szBrutto - ueber.szSV) * 100), grenze * 100 + 1)
    assert.equal(ueber.szLS6, Math.round((grenze + 0.01 - 620) * 6) / 100)
  }
})

test('Freigrenze §67: gespeicherter Monat behält seine Fassung und zeigt „veraltet“, höhere Sonderzahlung nicht', () => {
  const b = ladeApp()
  b.run('WERTE[2026].szFreigrenze=2100') // Rechnung wie in 3.10.0
  for (const [m, u] of [[6, 2800], [7, 3600]]) b.run(`ladeMonat(${m},2026);state.grundgehalt=3600;state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=${u};render();flushAutosave();speichereMonat()`)
  const alt = b.run(`JSON.stringify(readMonate()['2026-06'].saved)`)
  b.run('WERTE[2026].szFreigrenze=2615')
  assert.equal(b.run(`recVeraltet(readMonate()['2026-06'])`), true)
  assert.equal(b.run(`recVeraltet(readMonate()['2026-07'])`), false)
  assert.equal(b.run(`JSON.stringify(readMonate()['2026-06'].saved)`), alt)
})

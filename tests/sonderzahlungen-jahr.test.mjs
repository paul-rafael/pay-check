// Lohnsteuer auf Sonderzahlungen im Jahresverlauf: Jahressechstel aus den laufenden Bezügen (§67 Abs 2 EStG), Freibetrag einmal im Jahr,
// Nachholen beim Überschreiten der Freigrenze, Tarif über dem Sechstel, Einschleifung (§77 Abs 4, §41 Abs 4 EStG). Erfundene Beträge.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

const a = ladeApp()
// jahr: { Monat: { g: Grundgehalt, z: laufende steuerpflichtige Zulage, sz: Sonderzahlung, sz2: §67-Prämie, lehrling } }
// Liefert das Ergebnis des letzten genannten Monats mit den davor liegenden als Vormonaten
export const daten = (m, x, jahr = 2027) => ({ monat: m, jahr, grundgehalt: x.g, lehrling: !!x.lehrling, dayMap: {},
  urlaubsgeldAktiv: x.sz > 0, urlaubsgeldBetrag: x.sz || 0,
  extras: [...(x.z ? [{ id: 1, name: 'Zulage', betrag: x.z, steuer: 'stpfl' }] : []), ...(x.sz2 ? [{ id: 2, name: 'Prämie', betrag: x.sz2, steuer: 'begunstigt' }] : [])] })
const rechne = (monate, { jahr = 2027, eintritt } = {}) => {
  const ks = Object.keys(monate).map(Number), m = Math.max(...ks)
  a.dom.window.__d = Object.fromEntries(ks.map((k) => [k, daten(k, monate[k], jahr)]))
  return JSON.parse(a.run(`(()=>{const c={teiler:143,eintritt:${JSON.stringify(eintritt)}},d=window.__d[${m}],x=rechneMonat(d,c,sonderzahlungsStand(d,window.__d,c));
    return JSON.stringify({...x.lz,lst:r(x.lz.szLS6+x.lz.szLSUeber),ersparnis:einschleifungErsparnis(x.lz,x.werte.w)})})()`))
}
const reihe = (von, bis, x) => Object.fromEntries(Array.from({ length: bis - von + 1 }, (_, i) => [von + i, { ...x }]))

test('a) Zulagen zählen zum Jahressechstel: 1.300 € Grundgehalt, laufend 1.500 €, Urlaubsgeld 1.300 € → 29,40 €', () => {
  const l = rechne({ ...reihe(1, 5, { g: 1300, z: 200 }), 6: { g: 1300, z: 200, sz: 1300 } })
  assert.equal(l.jahressechstel, 3000)   // 6 × 1.500 ÷ 6 × 2, über der Freigrenze 2.675
  assert.equal(l.szSV, 190.06)           // 14,62 %
  assert.equal(l.lst, 29.4)              // (1.300 − 190,06 − 620) × 6 %
})

test('b) Sinkendes Gehalt: Jan–Mai 3.000 €, ab Juni 1.300 € → 29,40 €', () => {
  const l = rechne({ ...reihe(1, 5, { g: 3000 }), 6: { g: 1300, sz: 1300 } })
  assert.equal(l.jahressechstel, 5433.33) // (15.000 + 1.300) ÷ 6 × 2
  assert.equal(l.lst, 29.4)
})

test('c) Steigendes Gehalt: Jan–Mai 1.200 €, Juni 1.400 € → 0 €', () => {
  const l = rechne({ ...reihe(1, 5, { g: 1200 }), 6: { g: 1400, sz: 1400 } })
  assert.equal(l.jahressechstel, 2466.67) // (6.000 + 1.400) ÷ 6 × 2, unter der Freigrenze 2.675
  assert.equal(l.lst, 0)
})

const mitUrlaubsgeld = { ...reihe(1, 10, { g: 3000 }), 6: { g: 3000, sz: 3000 } }
test('d) Zweite Sonderzahlung 3.000 €: Freibetrag 620 € ist verbraucht → 149,27 €', () => {
  assert.equal(rechne({ ...reihe(1, 5, { g: 3000 }), 6: { g: 3000, sz: 3000 } }).lst, 112.07) // (3.000 − 512,10 − 620) × 6 %
  assert.equal(rechne({ ...mitUrlaubsgeld, 11: { g: 3000, sz: 3000 } }).lst, 149.27)          // (3.000 − 512,10) × 6 %
})

test('e) Dritte Sonderzahlung 2.000 €: Jahressechstel verbraucht, Tarif → 617,02 €', () => {
  const l = rechne({ ...mitUrlaubsgeld, 11: { g: 3000, sz: 3000 }, 12: { g: 3000, sz: 2000 } })
  assert.equal(l.szIn, 0)
  assert.equal(l.szUeber, 2000)
  assert.equal(l.szLS6, 0)
  // Tarif auf 2.446,90 + (2.000 − 292,40) weniger Tarif auf 2.446,90
  assert.equal(l.lst, 617.02)
})

test('f) Einschleifung: 1.491 € Gehalt, Urlaubs- und Weihnachtsgeld → 115,56 € im Jahr, nach Neuberechnung 0', () => {
  const m = { ...reihe(1, 10, { g: 1491 }), 6: { g: 1491, sz: 1491 }, 11: { g: 1491, sz: 1491 } }
  const l = rechne(m)
  assert.equal(l.jahressechstel, 2982)
  assert.equal(l.szNach.basis, 2546.04)   // 2 × (1.491 − 217,98), knapp unter der Einschleifgrenze 2.547
  assert.equal(l.szNach.steuer6, 115.56)  // 39,18 + 76,38
  assert.equal(l.ersparnis, 115.56)       // → 0 € nach Neuberechnung
})

test('Einschleifung: teilweise Ersparnis über der Grenze, keine bei höherem Gehalt', () => {
  const m = (g) => rechne({ ...reihe(1, 10, { g }), 6: { g, sz: g }, 11: { g, sz: g } })
  const l = m(1600) // Basis 2.732,16; 30 % × 185,16 = 55,55 statt 126,73
  assert.equal(l.szNach.basis, 2732.16)
  assert.equal(l.ersparnis, Math.round((l.szNach.steuer6 - 55.55) * 100) / 100)
  assert.equal(m(3000).ersparnis, 0)
  assert.equal(m(1300).ersparnis, 0, 'unter der Freigrenze ist nichts zu holen')
})

test('Freigrenze nach oben überschritten: bisher steuerfreie Sonderzahlung wird nachgeholt', () => {
  const m = { ...reihe(1, 5, { g: 1200 }), 6: { g: 1200, sz: 1200 }, ...reihe(7, 10, { g: 2500 }) }
  assert.equal(rechne({ ...reihe(1, 5, { g: 1200 }), 6: { g: 1200, sz: 1200 } }).lst, 0)
  const l = rechne({ ...m, 11: { g: 2500, sz: 1000 } })
  assert.equal(l.szNachgeholt, 24.27)      // (1.200 − 175,44 − 620) × 6 %
  assert.equal(l.szLS6, 75.5)              // 24,27 + (1.000 − 146,20) × 6 %, in einem Schritt gerundet
  assert.equal(rechne({ ...m, 11: { g: 2500 } }).szLS6, 0, 'ohne weitere Sonderzahlung kein Nachholen')
})

test('Freigrenze nach unten unterschritten: keine Steuer auf die neue, aber auch keine Gutschrift für die alte Zahlung', () => {
  const l = rechne({ 1: { g: 1500 }, 2: { g: 1500, sz: 1500 }, ...reihe(3, 10, { g: 1200 }), 11: { g: 1200, sz: 1000 } })
  assert.ok(l.szVor.steuer6 > 0 && l.jahressechstel < 2675)
  assert.equal(l.szLS6, 0)
  assert.equal(l.szNach.steuer6, l.szVor.steuer6)
})

test('Teilweise über dem Sechstel: SV wird anteilig zugeordnet', () => {
  const l = rechne({ ...mitUrlaubsgeld, 11: { g: 3000, sz: 4000 } })
  assert.equal(l.szIn, 3000)
  assert.equal(l.szUeber, 1000)
  assert.equal(l.szLS6, 149.27)            // 3.000 − ¾ der SV 682,80 = 2.487,90 × 6 %
  assert.ok(l.szLSUeber > 0)
})

test('Zwei Sonderzahlungen im selben Monat rechnen wie eine gemeinsame', () => {
  const v = reihe(1, 5, { g: 3000 })
  const zwei = rechne({ ...v, 6: { g: 3000, sz: 2000, sz2: 1000 } }), eine = rechne({ ...v, 6: { g: 3000, sz: 3000 } })
  assert.equal(zwei.lst, 112.07)
  assert.deepEqual([zwei.lst, zwei.szSV, zwei.netto], [eine.lst, eine.szSV, eine.netto])
})

test('Lücke mitten im Jahr: Grundgehalt des nächstgelegenen erfassten Monats, bei Gleichstand des früheren', () => {
  const l = rechne({ 1: { g: 2000 }, 2: { g: 2000 }, 6: { g: 3000, sz: 3000 } })
  assert.deepEqual(l.szVor.luecken, [3, 4, 5])
  assert.equal(l.szVor.lfd, 11000)         // Jänner, Februar, März, April 2.000 (April: gleich weit, der frühere zählt), Mai 3.000
  assert.equal(l.jahressechstel, 4666.67)
})

test('Nur Dezember erfasst: Vormonate zählen mit dem Grundgehalt ohne Zulagen', () => {
  const l = rechne({ 12: { g: 3000, z: 600, sz: 3000 } })
  assert.equal(l.szVor.luecken.length, 11)
  assert.equal(l.jahressechstel, 6100)     // (11 × 3.000 + 3.600) ÷ 12 × 2
  assert.equal(l.lst, 112.07)
})

test('Eintritt im Jahr: Monate davor zählen mit 0, der Teiler läuft ab Jänner', () => {
  const l = rechne({ 4: { g: 3000 }, 5: { g: 3000 }, 6: { g: 3000, sz: 3000 } }, { eintritt: '2027-04' })
  assert.deepEqual(l.szVor.luecken, [])
  assert.equal(l.jahressechstel, 3000)     // 9.000 ÷ 6 × 2
  assert.equal(rechne({ 6: { g: 3000, sz: 3000 } }, { eintritt: '2026-04' }).jahressechstel, 6000, 'Eintritt in einem früheren Jahr ohne Wirkung')
})

test('Lehrling, ab September angestellt: jeder Monat mit eigenem SV-Satz, Sechstel über das ganze Jahr', () => {
  const m = { ...reihe(1, 8, { g: 1400, lehrling: true }), 6: { g: 1400, sz: 1400, lehrling: true }, 9: { g: 2400 }, 10: { g: 2400 } }
  assert.equal(rechne({ ...reihe(1, 5, { g: 1400, lehrling: true }), 6: { g: 1400, sz: 1400, lehrling: true } }).szSV, 173.88) // 12,42 %
  const l = rechne({ ...m, 11: { g: 2400, sz: 2400 } })
  assert.equal(l.jahressechstel, 3345.45)  // (8 × 1.400 + 3 × 2.400) ÷ 11 × 2
  assert.equal(l.szSV, 374.88)             // 15,62 % (AV 1,5 %)
  assert.equal(l.szIn, 1945.45)            // 3.345,45 − 1.400
  assert.equal(l.szVor.steuer6, 36.37)     // Juni: (1.400 − 173,88 − 620) × 6 %, Sechstel 2.800
  assert.equal(l.szLS6, 98.49)             // (1.945,45 − 303,88) × 6 %, Freibetrag schon verbraucht
})

test('2024: Freigrenze 2.447 € laut § 124b Z 449 EStG', () => {
  const m = (g) => rechne({ ...reihe(1, 5, { g }), 6: { g, sz: 1200 } }, { jahr: 2024 })
  assert.equal(m(1223.5).lst, 0)           // Sechstel genau 2.447
  assert.ok(m(1223.51).lst > 0)
})

// ── SV: Höchstbeitragsgrundlage für Sonderzahlungen je Kalenderjahr (§54 Abs 1 ASVG), 2027: 14.820 € ────────
const hoch = (sz, opt) => rechne(Object.fromEntries(Object.entries(sz).map(([m, x]) => [m, { g: 9000, ...x }])), opt)

test('SV-Jahresgrenze, zwei Sonderzahlungen: knapp darunter, genau darauf, darüber', () => {
  const zweite = (sz) => hoch({ 6: { sz: 7410 }, 11: { sz } })
  for (const [sz, basis, sv] of [[7409, 7409, 1264.72], [7410, 7410, 1264.89], [7411, 7410, 1264.89], [9000, 7410, 1264.89]]) {
    const l = zweite(sz)
    assert.deepEqual([l.szSVBasis, l.szSV], [basis, sv], 'Zahlung ' + sz) // 17,07 %
  }
  assert.equal(zweite(9000).szNach.svBasis, 14820)
})

test('SV-Jahresgrenze, drei Sonderzahlungen: knapp darunter, genau darauf, darüber, schon verbraucht', () => {
  const dritte = (sz, zwei = 6000) => hoch({ 3: { sz: 6000 }, 6: { sz: zwei }, 11: { sz } })
  assert.deepEqual([2819.99, 2820, 2820.01, 6000].map((x) => dritte(x).szSVBasis), [2819.99, 2820, 2820, 2820])
  assert.equal(dritte(6000).szSV, 481.37)  // 2.820 × 17,07 %
  assert.equal(dritte(6000, 8820).szSV, 0, 'Grenze schon mit der zweiten Zahlung erreicht')
})

test('SV-Jahresgrenze: die Lohnsteuer rechnet mit der tatsächlich abgezogenen SV', () => {
  const l = hoch({ 6: { sz: 9000 }, 11: { sz: 9000 } })
  assert.equal(l.szSV, 993.47)             // (14.820 − 9.000) × 17,07 %
  assert.equal(l.szLS6, 480.39)            // (9.000 − 993,47) × 6 %
  assert.equal(Math.round((l.szNach.basis) * 100) / 100, 15470.23) // 18.000 − 1.536,30 − 993,47
})

test('SV-Jahresgrenze: der AV-Satz hängt an der Zahlung in voller Höhe, nicht am Rest bis zur Grenze', () => {
  const l = hoch({ 6: { sz: 13820 }, 11: { sz: 5000 } })
  assert.equal(l.szSVBasis, 1000)
  assert.equal(l.szSVR.toFixed(4), '0.1707') // nicht 14,62 % wie bei einer Zahlung von 1.000 €
  assert.equal(l.szSV, 170.7)
  // umgekehrt: eine kleine Zahlung behält ihren niedrigen Satz trotz hoher erster Zahlung
  assert.equal(hoch({ 6: { sz: 9000 }, 11: { sz: 1000 } }).szSV, 146.2)
})

test('SV-Jahresgrenze: zwei Zahlungen im selben Monat zählen zusammen', () => {
  const l = hoch({ 6: { sz: 9000, sz2: 9000 } })
  assert.deepEqual([l.szSVBasis, l.szSV], [14820, 2529.77])
  assert.equal(hoch({ 6: { sz: 5000, sz2: 5000 }, 11: { sz: 9000 } }).szSVBasis, 4820)
})

test('SV-Jahresgrenze: je Jahr aus WERTE', () => {
  for (const [jahr, grenze] of [[2024, 12120], [2025, 12900], [2026, 13860], [2027, 14820]])
    assert.equal(hoch({ 6: { sz: 9000 }, 11: { sz: 9000 } }, { jahr }).szSVBasis, grenze - 9000)
})

// ── Gespeicherte Monate, Import und „veraltet“ ───────────────────────────────
const app = (monate = {}) => ladeApp({ storage: { lzr_monate: monate, lzr_migriert_v2: true } })
const speichere = (b, m, g, sz = 0, j = 2027) => b.run(`ladeMonat(${m},${j});state.grundgehalt=${g};state.urlaubsgeldAktiv=${sz > 0};state.urlaubsgeldBetrag=${sz};render();flushAutosave();speichereMonat()`)
const veraltet = (b, k) => b.run(`recVeraltet(readMonate()['${k}'])`)
const fassung = (b, k) => b.run(`JSON.stringify(readMonate()['${k}'].saved)`)

test('Gespeichert: Änderung im Jänner macht Juni „veraltet“, Rücknahme hebt es auf, die Fassung bleibt', () => {
  const b = app()
  for (const m of [1, 2, 3, 4, 5]) speichere(b, m, 1330)
  speichere(b, 6, 1330, 1330)              // Sechstel 2.660, unter der Freigrenze 2.675
  speichere(b, 7, 1330)
  const alt = fassung(b, '2027-06')
  assert.equal(JSON.parse(alt).erg.lst, 0)
  b.run(`ladeMonat(1,2027);state.grundgehalt=2000;render();flushAutosave()`)
  assert.equal(veraltet(b, '2027-06'), false, 'ein Entwurf neben der gespeicherten Fassung zählt nicht')
  b.run('speichereMonat()')
  assert.equal(veraltet(b, '2027-06'), true)
  assert.equal(veraltet(b, '2027-07'), false, 'Monate ohne Sonderzahlung sind nicht betroffen')
  assert.equal(fassung(b, '2027-06'), alt)
  speichere(b, 1, 1330)
  assert.equal(veraltet(b, '2027-06'), false)
  assert.equal(fassung(b, '2027-06'), alt)
  speichere(b, 1, 2000)
  b.run(`neuBerechnen('2027-06')`)
  assert.equal(veraltet(b, '2027-06'), false)
  assert.ok(JSON.parse(fassung(b, '2027-06')).erg.lst > 0)
  assert.equal(b.run(`readMonate()['2027-06'].history.length`), 1)
})

test('Offene Vormonate zählen mit ihrem Entwurf, andere Jahre gar nicht', () => {
  const b = app()
  speichere(b, 6, 3000, 3000, 2026)        // Vorjahr: verbraucht 2027 keinen Freibetrag
  b.run(`ladeMonat(6,2027);state.grundgehalt=3000;state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=3000;render();flushAutosave()`)
  assert.equal(b.run(`readMonate()['2027-06'].saved`), undefined)
  b.run(`ladeMonat(11,2027);state.grundgehalt=3000;state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=3000;render()`)
  assert.equal(b.run('state._res.lz.szLS6'), 149.27)
  b.run('ladeMonat(6,2027)')
  assert.equal(b.run('state._res.lz.szLS6'), 112.07)
})

test('Vormonate rechnen mit ihren Eingaben nach aktuellen Regeln, nicht mit alten Ergebnisbeträgen', () => {
  const b = app()
  speichere(b, 6, 3000, 3000)
  b.run(`(()=>{const m=readMonate();m['2027-06'].saved.erg.lst=999;m['2027-06'].saved.erg.brutto=1;writeMonate(m)})()`)
  b.run(`ladeMonat(11,2027);state.grundgehalt=3000;state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=3000;render()`)
  assert.equal(b.run('state._res.lz.szLS6'), 149.27)
})

test('Sicherung aus 3.10.1: Fassungen, Verlauf und Lohnzettel-Werte bleiben, betroffene Monate zeigen „veraltet“', () => {
  // Lohnsteuer in 3.10.1: Juni und November je laufende Lohnsteuer + 112,07 € auf die Sonderzahlung
  const b0 = app(); for (const m of [6, 11]) speichere(b0, m, 3000, 3000)
  const monate = JSON.parse(b0.run('JSON.stringify(readMonate())')), n = monate['2027-11'], u = monate['2027-06']
  n.saved.erg.netto = Math.round((n.saved.erg.netto + n.saved.erg.lst - u.saved.erg.lst) * 100) / 100; n.saved.erg.lst = u.saved.erg.lst
  n.history = [{ at: 1, erg: { ...n.saved.erg, netto: 1 }, grund: 'durch Speichern ersetzt' }]
  n.ist = { werte: { netto: 2222 } }; n.status = 'abgerechnet'
  const vorher = JSON.stringify(monate), b = app()
  b.dom.window.__s = { app: 'pay-check', typ: 'sicherung', version: '3.10.1', monate: JSON.parse(vorher) }
  b.run('importDaten(window.__s);geheZu("abrechnungen");geheZu("jahr");flushAutosave()')
  const nach = b.storage().lzr_monate
  for (const k of Object.keys(monate)) for (const f of ['saved', 'history', 'ist', 'status']) assert.deepEqual(nach[k][f], JSON.parse(vorher)[k][f], k + ' ' + f)
  assert.equal(veraltet(b, '2027-06'), false, 'erste Sonderzahlung rechnet wie bisher')
  assert.equal(veraltet(b, '2027-11'), true)
})

test('Übernahme alter Datensätze (bis v1.1): mit vollständigem Jahr gerechnet, danach nichts „veraltet“', () => {
  const alt = [11, 6].map((m) => ({ name: 'M' + m, saved: m, data: daten(m, { g: 3000, sz: 3000 }) }))
  for (const l of [alt, [...alt].reverse()]) {
    const b = ladeApp({ storage: { lzr_datasets: l } })
    assert.equal(veraltet(b, '2027-06') || veraltet(b, '2027-11'), false)
  }
})

test('SV-Jahresgrenze: der Jahreswechsel setzt zurück', () => {
  const b = app()
  for (const m of [6, 11]) speichere(b, m, 9000, 9000, 2026)
  const basis = (m, j) => b.run(`ladeMonat(${m},${j});state._res.lz.szSVBasis`)
  speichere(b, 1, 9000, 9000, 2027); speichere(b, 6, 9000, 9000, 2027)
  assert.deepEqual([basis(6, 2026), basis(11, 2026), basis(1, 2027), basis(6, 2027)], [9000, 4860, 9000, 5820])
})

// ── Hinweise, Ergebnis und Einstellung „Eintritt (Monat)“ ────────────────────
// Speichert die Monate bis auf den letzten, öffnet diesen und liefert seine Hinweise zu Sonderzahlungen
const SZ_TEXT = /Jahressechstel|Einschleifung|Kontrollsechstel|Sonderzahlungen über/
const ansicht = (monate, settings = {}) => {
  const b = ladeApp({ storage: { lzr_migriert_v2: true, lzr_settings: { _saved: 1, _hellV23: true, ...settings } } })
  for (const [m, x] of Object.entries(monate)) speichere(b, m, x.g, x.sz)
  return { b, texte: JSON.parse(b.run('JSON.stringify(state._hinweise.map(h=>h.text))')).filter((t) => SZ_TEXT.test(t)) }
}
const ANNAHME = /^Das Jahressechstel rechnet nach Arbeitsmonaten/
const erwarte = (monate, ...muster) => {
  const { texte } = ansicht(monate)
  assert.equal(texte.length, muster.length, texte.join(' | '))
  muster.forEach((m) => assert.ok(texte.some((t) => m.test(t)), m + ' fehlt in: ' + texte.join(' | ')))
}

test('Hinweise: ohne Sonderzahlung keiner, bei der ersten nur die Annahme', () => {
  erwarte(reihe(1, 6, { g: 3000 }))
  erwarte({ ...reihe(1, 5, { g: 3000 }), 6: { g: 3000, sz: 3000 } }, ANNAHME)
})

test('Hinweis Einschleifung: ab der zweiten Sonderzahlung oder im Dezember, mit Betrag und Weg', () => {
  const v = { ...reihe(1, 5, { g: 1491 }), 6: { g: 1491, sz: 1491 } }
  erwarte(v, ANNAHME)
  erwarte({ ...v, ...reihe(7, 10, { g: 1491 }), 11: { g: 1491, sz: 1491 } }, ANNAHME, /^Einschleifung: 115,56 € .*vom Arbeitgeber bei der letzten Sonderzahlung oder bei der Arbeitnehmerveranlagung/)
  erwarte({ ...reihe(1, 11, { g: 1491 }), 12: { g: 1491, sz: 1491 } }, ANNAHME, /^Einschleifung: 39,18 €/)
})

test('Hinweise: Freigrenze über- und unterschritten', () => {
  erwarte({ ...reihe(1, 5, { g: 1200 }), 6: { g: 1200, sz: 1200 }, ...reihe(7, 10, { g: 2500 }), 11: { g: 2500, sz: 1000 } },
    ANNAHME, /jetzt über der Freigrenze.*24,27 €/, /^Einschleifung: 75,50 €/)
  erwarte({ 1: { g: 1500 }, 2: { g: 1500, sz: 1500 }, ...reihe(3, 10, { g: 1200 }), 11: { g: 1200, sz: 1000 } },
    ANNAHME, /jetzt unter der Freigrenze.*39,64 €.*nicht eingerechnet/)
})

test('Hinweis Kontrollsechstel: nur im Dezember, auch ohne Sonderzahlung in diesem Monat', () => {
  const v = { ...reihe(1, 5, { g: 3000 }), 6: { g: 3000, sz: 6000 }, ...reihe(7, 11, { g: 1300 }) }
  erwarte(v)
  // begünstigt 6.000 €, ein Sechstel von 18.000 + 7.800 = 4.300 €
  const { texte } = ansicht({ ...v, 12: { g: 1300 } })
  assert.equal(texte.length, 1)
  assert.match(texte[0].replace(/\s/g, ' '), /^Kontrollsechstel: 1.700,00 €/)
})

test('Warnung: über 25.000 € begünstigte Sonderzahlungen im Jahr', () => {
  erwarte({ ...reihe(1, 5, { g: 16000 }), 6: { g: 16000, sz: 16000 }, ...reihe(7, 10, { g: 16000 }), 11: { g: 16000, sz: 16000 } }, ANNAHME, /27 % und 35,75 %/)
})

test('Hinweis fehlende Monate: Einzahl, Mehrzahl und Verweis auf den Eintritt', () => {
  erwarte({ ...reihe(2, 5, { g: 3000 }), 6: { g: 3000, sz: 3000 } }, /^1 Monat seit Jänner ist nicht erfasst\..*Erst heuer eingetreten\?/, ANNAHME)
  erwarte({ 1: { g: 3000 }, 6: { g: 3000, sz: 3000 } }, /^4 Monate seit Jänner sind nicht erfasst\./, ANNAHME)
  const mit = ansicht({ 5: { g: 3000 }, 6: { g: 3000, sz: 3000 } }, { eintritt: '2027-04' }).texte
  assert.ok(mit.some((t) => /^1 Monat seit/.test(t) && !/heuer eingetreten/.test(t)))
})

test('Ergebnis: Freibetrag, verbrauchtes Sechstel und SV-Jahresgrenze stehen in der Rechnung', () => {
  const bn = (m) => { const { b } = ansicht(m); b.run('geheZu("ergebnis");renderRechner()'); return b.dom.window.document.getElementById('bn-section').textContent }
  const eins = { ...reihe(1, 5, { g: 9000 }), 6: { g: 9000, sz: 9000 } }
  assert.match(bn(eins), /Lohnsteuer 6 % \(620,00 € frei\)/)
  assert.doesNotMatch(bn(eins), /Sonderzahlungen .* im Jahr|schon verbraucht/)
  const zwei = bn({ ...eins, ...reihe(7, 10, { g: 9000 }), 11: { g: 9000, sz: 9000 } })
  assert.match(zwei, /Freibetrag verbraucht/)
  assert.match(zwei, /gedeckelt bei der Höchstbeitragsgrundlage für Sonderzahlungen .* im Jahr/)
  assert.match(zwei, /davon schon verbraucht: /)
})

test('Einstellung „Eintritt (Monat)“: wird gespeichert, wirkt auf die Rechnung und lässt sich leeren', () => {
  const { b } = ansicht({ 5: { g: 3000 }, 6: { g: 3000, sz: 3000 } })
  const setze = (v) => b.run(`geheZu('einstellungen');fillSettingsForm(settings);document.getElementById('s-eintritt').value='${v}';saveSettings();rechneImJahr(readMonate()['2027-06'].saved.data).lz.jahressechstel`)
  assert.equal(setze('2027-05'), 2000)     // 6.000 ÷ 6 × 2
  assert.equal(b.storage().lzr_settings.eintritt, '2027-05')
  assert.equal(veraltet(b, '2027-06'), true)
  b.run('fillSettingsForm(settings)')
  assert.equal(b.run(`document.getElementById('s-eintritt').value`), '2027-05')
  assert.equal(setze(''), 6000)
  assert.equal(b.storage().lzr_settings.eintritt, '')
  assert.equal(veraltet(b, '2027-06'), false)
})

test('Englisch: alle neuen Hinweise sind übersetzt', () => {
  const faelle = [
    { ...reihe(1, 5, { g: 1491 }), 6: { g: 1491, sz: 1491 }, 11: { g: 1491, sz: 1491 } },
    { 1: { g: 3000 }, 3: { g: 3000, sz: 3000 } },
    { 1: { g: 1200, sz: 1200 }, 2: { g: 4000, sz: 1000 } },
    { 1: { g: 1500, sz: 1500 }, 2: { g: 1000, sz: 1000 } },
    { ...reihe(1, 5, { g: 3000 }), 6: { g: 3000, sz: 6000 }, ...reihe(7, 11, { g: 1300 }), 12: { g: 1300 } },
    { 1: { g: 16000, sz: 16000 }, 2: { g: 16000, sz: 16000 } },
    { 1: { g: 1000, sz: 4000 }, ...reihe(2, 12, { g: 3000 }) },
  ]
  for (const s of [{}, { eintritt: '2020-01' }]) for (const f of faelle) {
    const { b, texte } = ansicht(f, { lang: 'en', ...s })
    assert.ok(texte.length > 0)
    for (const t of texte) assert.doesNotMatch(b.run(`pcT(${JSON.stringify(t)})`), /[äöüß]|Jahr|Lohnsteuer|Sonderzahlung/, t)
  }
})

test('Hinweis Kontrollsechstel, Gegenrichtung: Überhang versteuert, im Dezember noch Platz im Sechstel (§ 77 Abs 4a Z 2)', () => {
  const RUECK = /^Kontrollsechstel: Ein Teil .* nach Tarif besteuert, obwohl im Jahressechstel noch Platz ist/
  const kontrolle = (monate, settings) => ansicht(monate, settings).texte.filter((t) => /^Kontrollsechstel/.test(t))
  const ab6 = { eintritt: '2027-06' }
  const g = 3000
  // Juni: Sechstel 3.000 ÷ 6 × 2 = 1.000 €, Überhang 750 €. Dezember: 21.000 ÷ 12 × 2 = 3.500 €, verbraucht 1.000 + 1.750 = 2.750 €
  const fall = (nov) => ({ 6: { g, sz: 1750 }, ...reihe(7, 10, { g }), 11: { g, sz: nov } })
  const { b, texte } = ansicht({ ...fall(1750), 12: { g } }, ab6)
  assert.equal(texte.length, 1, texte.join(' | '))
  assert.match(texte[0], RUECK)
  const st = JSON.parse(b.run(`JSON.stringify((({jahressechstel,szNach})=>[jahressechstel,szNach.verbraucht,szNach.ueberhang])(rechneImJahr(readMonate()['2027-12'].saved.data).lz))`))
  assert.deepEqual(st, [3500, 2750, 750])
  // auch mit Sonderzahlung im Dezember, solange danach Platz bleibt
  assert.match(kontrolle({ ...fall(1750), 12: { g, sz: 500 } }, ab6)[0], RUECK)
  // November statt Dezember
  assert.deepEqual(kontrolle(fall(1750), ab6), [])
  // kein Überhang: Platz im Sechstel allein genügt nicht
  assert.deepEqual(kontrolle({ ...reihe(1, 5, { g }), 6: { g, sz: 1750 }, ...reihe(7, 12, { g }) }), [])
  // genau ausgeschöpft: 1.000 + 1.750 im Jahr, im Dezember die restlichen 750 €
  assert.deepEqual(kontrolle({ ...fall(1750), 12: { g, sz: 750 } }, ab6), [])
  // andere Richtung trotz Überhang: Juni 6.000 € begünstigt und 1.000 € Überhang, danach sinkt das Sechstel auf 4.300 €
  const anders = kontrolle({ ...reihe(1, 5, { g }), 6: { g, sz: 7000 }, ...reihe(7, 12, { g: 1300 }) })
  assert.equal(anders.length, 1)
  assert.match(anders[0].replace(/\s/g, ' '), /^Kontrollsechstel: 1.700,00 € .* zu viel begünstigt/)
})

const flach = (t) => t.replace(/\s/g, ' ')
const rechnung = (b) => { b.run('geheZu("ergebnis");renderRechner()'); return flach(b.dom.window.document.getElementById('bn-section').textContent) }
const erstesHalbjahr = { ...reihe(1, 5, { g: 3000 }), 6: { g: 3000, sz: 6000 } }

test('K1: Anzahl geschätzter Monate in der Ergebniszeile und beim Kontrollsechstel im Dezember', () => {
  const luecke = ansicht({ 1: { g: 3000 }, 6: { g: 3000, sz: 3000 } })
  assert.match(rechnung(luecke.b), /Jahressechstel aus den laufenden Bezügen seit Jänner: 6 000,00 €, geschätzte Monate: 4/)
  assert.doesNotMatch(rechnung(ansicht(erstesHalbjahr).b), /geschätzte Monate/)
  // Dezember ohne Sonderzahlung: 1.300 € in fünf nicht erfassten Monaten geschätzt
  const dez = (x) => ansicht({ ...erstesHalbjahr, ...x, 12: { g: 1300 } }).texte.map(flach)
  assert.match(dez(reihe(11, 11, { g: 1300 }))[0], /^Kontrollsechstel: .*nicht eingerechnet\. Nicht erfasste, geschätzte Monate: 4\.$/)
  assert.match(dez(reihe(7, 11, { g: 1300 }))[0], /nicht eingerechnet\.$/)
  // Gegenrichtung
  const g = 3000
  const { texte } = ansicht({ 6: { g, sz: 1750 }, ...reihe(7, 9, { g }), 11: { g, sz: 1750 }, 12: { g } }, { eintritt: '2027-06' })
  assert.match(texte.find((t) => /^Kontrollsechstel: Ein Teil/.test(t)), /Nicht erfasste, geschätzte Monate: 1\.$/)
})

test('K3: Einschleifung nennt die Veranlagung nur, wenn die Sonderzahlungen selbst über der Freigrenze liegen (§ 41 Abs 4 EStG)', () => {
  const e = (juni, nov) => ansicht({ ...reihe(1, 5, { g: 1491 }), 6: { g: 1491, sz: juni }, ...reihe(7, 10, { g: 1491 }), 11: { g: 1491, sz: nov } }).texte.find((t) => /^Einschleifung/.test(t))
  assert.match(e(1337.5, 1337.5), /letzten Sonderzahlung\. Hier/)               // genau 2.675 €
  assert.match(e(1337.5, 1337.51), /letzten Sonderzahlung oder bei der Arbeitnehmerveranlagung\. Hier/)
})

test('K5/N4: Eintritt widerspricht erfassten Monaten → Hinweis, die Rechnung bleibt', () => {
  const EIN = /Eintritt laut Einstellungen/
  const s = { eintritt: '2027-04' }
  const { b } = ansicht(erstesHalbjahr, s), alle = (x) => JSON.parse(x.run('JSON.stringify(state._hinweise.map(h=>h.text))')).filter((t) => EIN.test(t))
  assert.equal(alle(b).length, 1)
  assert.match(alle(b)[0], /^Eintritt laut Einstellungen: April 2027\. Erfasste Monate davor: 3\. .*Arbeitgeberwechsel gelten die Einstellungen trotzdem für alle Monate/)
  assert.equal(b.run('state._res.lz.jahressechstel'), ansicht(erstesHalbjahr).b.run('state._res.lz.jahressechstel'))
  b.run('ladeMonat(2,2027)')
  assert.match(alle(b)[0], /^Dieser Monat liegt vor dem Eintritt laut Einstellungen \(April 2027\)/)
  assert.equal(alle(b).length, 1)
  // kein Widerspruch
  assert.deepEqual(alle(ansicht({ 4: { g: 3000 }, 6: { g: 3000, sz: 3000 } }, s).b), [])
  assert.deepEqual(alle(ansicht(erstesHalbjahr, { eintritt: '2020-01' }).b), [])
  assert.deepEqual(alle(ansicht(erstesHalbjahr).b), [])
  // N4: Text bei der Einstellung
  assert.match(b.dom.window.document.getElementById('view-einstellungen').textContent, /gilt für alle Monate: Nach einem Arbeitgeberwechsel/)
})

test('Englisch: Hinweise zu geschätzten Monaten, Veranlagung und Eintritt samt Rechnung', () => {
  const g = 3000, DEUTSCH = /[äöüß]|Monat[^h]|Einstellung|Jahr|Sonderzahlung/
  for (const [f, s] of [
    [{ 1: { g: 1491 }, 6: { g: 1491, sz: 1000 }, 11: { g: 1491, sz: 1500 } }, {}], [erstesHalbjahr, { eintritt: '2027-04' }], [{ 2: { g, sz: 500 } }, { eintritt: '2027-04' }],
    [{ ...erstesHalbjahr, 12: { g: 1300 } }, {}], [{ 6: { g, sz: 1750 }, 11: { g, sz: 1750 }, 12: { g } }, { eintritt: '2027-06' }]]) {
    const { b } = ansicht(f, { lang: 'en', ...s })
    for (const t of JSON.parse(b.run('JSON.stringify(state._hinweise.map(h=>pcT(h.text)))'))) assert.doesNotMatch(t, DEUTSCH)
    b.run('geheZu("ergebnis");renderRechner()')
    for (const n of b.dom.window.document.querySelectorAll('#bn-section .bn-note')) assert.doesNotMatch(b.run(`pcT(${JSON.stringify(n.textContent)})`), DEUTSCH)
  }
})

// ── K4: im Mutationslauf über den Diff 3.10.1 → 3.11.0 ohne Test geblieben ─────
test('K4: Überhang ohne Lohnsteuer (niedriger Bezug) löst kein Kontrollsechstel zur Rückrechnung aus', () => {
  const k = (g) => {
    const { b, texte } = ansicht({ 6: { g, sz: g * 0.6 }, ...reihe(7, 10, { g }), 11: { g, sz: g * 0.4 }, 12: { g } }, { eintritt: '2027-06' })
    const lz = JSON.parse(b.run(`JSON.stringify((l=>[l.szUeber,l.szLSUeber])(rechneImJahr(readMonate()['2027-06'].saved.data).lz))`))
    return { lz, ueberhang: b.run(`state._res.lz.szNach.ueberhang`), hinweis: texte.some((t) => /^Kontrollsechstel: Ein Teil/.test(t)) }
  }
  assert.deepEqual(k(900), { lz: [240, 0], ueberhang: 0, hinweis: false })  // über dem Sechstel, aber keine Lohnsteuer
  const hoch = k(3000)
  assert.ok(hoch.lz[1] > 0); assert.equal(hoch.ueberhang, 800); assert.equal(hoch.hinweis, true)
})

test('K4: Offene Monate rechnen überall mit dem Jahresverlauf – Monatsliste, Vergleich, Jahresübersicht und CSV wie unter Ergebnis', () => {
  // Zwei Sonderzahlungen, der November bleibt offen: Freibetrag und Teil des Sechstels sind schon verbraucht
  const { b } = ansicht({ ...reihe(1, 5, { g: 3000 }), 6: { g: 3000, sz: 4000 }, ...reihe(7, 10, { g: 3000 }) })
  b.run(`ladeMonat(11,2027);state.grundgehalt=3000;state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=4000;render();flushAutosave()`)
  const netto = b.run('state._res.lz.netto'), ohne = b.run(`rechneMonat(readMonate()['2027-11'].draft.data,cfg()).lz.netto`)
  assert.equal(b.run(`!!readMonate()['2027-11'].saved`), false)
  assert.ok(Math.abs(netto - ohne) > 50, 'der Jahresverlauf muss einen Unterschied machen')
  b.run('ladeMonat(1,2027)') // CSV des Monats nicht aus dem geöffneten Stand
  const text = flach(b.run('fmtE(' + netto + ')')), zeile = (sel) => flach(b.dom.window.document.querySelector(sel).textContent)
  assert.equal(b.run(`jahresDaten(2027).find(d=>d.key==='2027-11').erg.netto`), netto)
  b.run(`geheZu('monate');state.vergleich=['2027-06','2027-11'];renderAbrechnungen()`)
  assert.ok(zeile('#rec-list').includes('~ ' + text))
  assert.ok(zeile('#vergleich-table').includes(text))
  assert.match(b.run(`monatCSV('2027-11')`), new RegExp('Netto \\(geschätzt\\).*' + String(netto).replace('.', ',')))
})

test('K4: Eintritt nimmt nur JJJJ-MM an', () => {
  const { b } = ansicht({ 6: { g: 3000 } })
  for (const [v, soll] of [['2027-13', ''], ['04.2027', ''], ['2027-04', '2027-04']]) {
    b.run(`geheZu('einstellungen');fillSettingsForm(settings);$('s-eintritt').type='text';$('s-eintritt').value='${v}';saveSettings()`)
    assert.equal(b.run('settings.eintritt'), soll)
  }
})

test('Einschleifung bei Eintritt im laufenden Jahr: nur die Veranlagung, unter der Freigrenze kein Hinweis (§ 77 Abs 4, § 41 Abs 4 EStG)', () => {
  // Eintritt März, 1.791 € im Monat: Sechstel im November 9 × 1.791 ÷ 11 × 2 = 2.930,73 €
  const g = 1791, e = (nov, eintritt, lang = 'de') => {
    const { b, texte } = ansicht({ ...reihe(3, 5, { g }), 6: { g, sz: 1337.5 }, ...reihe(7, 10, { g }), 11: { g, sz: nov } }, { eintritt, lang })
    const t = texte.find((x) => /^Einschleifung/.test(x))
    return { b, t, erspart: b.run('einschleifungErsparnis(state._res.lz,WERTE[2027])') }
  }
  const drueber = e(1337.51, '2027-03'), genau = e(1337.5, '2027-03')
  assert.match(drueber.t, /zurückkommen – bei der Arbeitnehmerveranlagung\. Hier/)
  assert.ok(genau.erspart > 0); assert.equal(genau.t, undefined)
  // ganzes Jahr beschäftigt (Eintritt im Jänner oder früher): der Arbeitgeber bleibt
  for (const ein of ['2027-01', '2020-05']) assert.match(e(1337.5, ein).t, /vom Arbeitgeber bei der letzten Sonderzahlung\. Hier/)
  const en = e(1337.51, '2027-03', 'en')
  assert.match(en.b.run(`pcT(${JSON.stringify(en.t)})`), /refunded – through the employee tax assessment\. Not/)
})

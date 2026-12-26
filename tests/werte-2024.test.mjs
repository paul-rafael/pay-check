// Werte 2024 laut Gesetz (RIS, gelesen am 24.12.2026) und Kennzeichnung unbestätigter Werte 2027
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ladeApp } from './helpers.mjs'

const a = ladeApp()
const mo = { mode: 'montage', stunden: 8.25, fahrzeit: 0 }

test('N6: 2024 hat eigene Werte und braucht keinen Ersatz', () => {
  const w = JSON.parse(a.run(`JSON.stringify(werteFuer(2024))`))
  assert.deepEqual([w.jahr, w.exakt], [2024, true])
  const { hbglMonat, hbglSZJahr, avStufen, vab, szFreigrenze, szEinschleif, frei68_2, frei68_2Std } = w.w
  assert.deepEqual({ hbglMonat, hbglSZJahr, avStufen, vab, szFreigrenze, szEinschleif, frei68_2, frei68_2Std },
    { hbglMonat: 6060, hbglSZJahr: 12120, avStufen: [1951, 2128, 2306], vab: 463, szFreigrenze: 2447, szEinschleif: 2330, frei68_2: 200, frei68_2Std: 18 })
  assert.equal(a.run('werteFuer(2023).jahr'), 2024)
})

test('N6: 2024 von Hand gerechnet – 3.000 € Gehalt', () => {
  const { lz } = a.rechne({ monat: 2, jahr: 2024, grundgehalt: 3000 })
  assert.equal(lz.svB, 542.1)              // 18,07 %
  // (3.000 − 542,10 − 11) × 12 = 29.362,80 → 8.002 × 20 % + 8.544,80 × 30 % = 4.163,84 − 463 = 3.700,84 ÷ 12
  assert.equal(lz.ls, 308.4)
  assert.equal(a.rechne({ monat: 2, jahr: 2024, grundgehalt: 9000 }).lz.svBasis, 6060)
  // Arbeitslosenversicherung 0 / 1 / 2 / 2,95 % an den Grenzen
  assert.deepEqual([1951, 1951.01, 2128.01, 2306.01].map((g) => +(a.rechne({ monat: 2, jahr: 2024, grundgehalt: g }).lz.svR * 100).toFixed(2)), [15.12, 16.12, 17.12, 18.07])
})

test('N6: Inlands-Taggeld 2024 bis 26,40 € frei, ab 2025 30 €; Ausland unverändert', () => {
  const frei = (jahr, x) => a.rechne({ monat: 2, jahr, grundgehalt: 3000, taggeld: 40, tage: { [`${jahr}-02-05`]: { ...mo, ...x } } }).lz.tgFrei
  assert.deepEqual([frei(2024, { land: 'AT' }), frei(2024, {}), frei(2024, { land: 'RS' }), frei(2024, { land: 'DE' })], [26.4, 26.4, 26.4, 35.3])
  assert.deepEqual([2025, 2026, 2027].map((j) => frei(j, { land: 'AT' })), [30, 30, 30])
})

test('F5/F6: Wertetabelle beginnt mit 2027 und nennt die AK-Umlage als nicht bestätigt', () => {
  a.run(`location.hash='einstellungen';zeigeView()`)
  assert.deepEqual(JSON.parse(a.run(`JSON.stringify([...document.querySelectorAll('#werte-table th')].map(x=>x.textContent))`)), ['Wert', '2027', '2026', '2025', '2024'])
  const h = JSON.parse(a.run(`JSON.stringify([...document.querySelectorAll('#werte-table .hint')].map(x=>x.textContent).filter(x=>/nicht bestätigt/.test(x)))`))
  assert.equal(h.length, 1); assert.match(h[0], /^AK-Umlage 2027 nicht bestätigt/)
  const en = ladeApp({ storage: { lzr_settings: { lang: 'en' } } })
  assert.match(en.run(`pcT(${JSON.stringify(h[0])})`), /^Chamber of Labour levy 2027 not confirmed: calculated at 0\.5 %/)
})

test('K7: ueberblick.md nennt dieselben Werte wie WERTE', () => {
  const md = readFileSync(new URL('../ueberblick.md', import.meta.url), 'utf8').split('### Werte je Steuerjahr')[1].split('###')[0]
  const zeile = (t) => md.split('\n').find((z) => z.startsWith('| ' + t)).split('|').slice(2, 6).map((z) => (z.replace(/\./g, '').match(/\d+(,\d+)?/g) || []).map((x) => +x.replace(',', '.')))
  const wert = (f) => JSON.parse(a.run(`JSON.stringify([2027,2026,2025,2024].map(j=>[(${f})(WERTE[j])].flat()))`))
  for (const [t, f] of [['Höchstbeitragsgrundlage im Monat', 'w=>w.hbglMonat'], ['Höchstbeitragsgrundlage Sonder', 'w=>w.hbglSZJahr'], ['Grenzen der reduzierten', 'w=>w.avStufen'],
    ['Steuerfrei bis', 'w=>w.tarif[0][0]'], ['Verkehrsabsetzbetrag', 'w=>w.vab'], ['Überstundenzuschläge', 'w=>[w.frei68_2Std,w.frei68_2]'], ['Freigrenze', 'w=>w.szFreigrenze'],
    ['Einschleifung', 'w=>w.szEinschleif'], ['Taggeld Inland', "w=>taggeldFrei('AT',w)"]]) {
    const md1 = zeile(t).map((z) => t.startsWith('Überstunden') ? z.slice(-2) : z)
    assert.deepEqual(md1, wert(f), t)
  }
})

test('F6: „ASSUMPTION“ hat in der englischen Ansicht eine eigene, breitere Spalte und schrumpft nicht', () => {
  const css = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
  assert.match(css, /\.note \.note-tag\{flex:none;/)
  assert.match(css, /html\[lang=en\] \.note \.note-tag\{min-width:84px;\}/)
})

test('N6: Warnung zu Ländern ohne Auslandsreisesatz nennt den Inlandssatz des Jahres – 2024 26,40 €, danach 30 €', () => {
  const warnung = (jahr) => {
    const d = JSON.stringify({ monat: 2, jahr, grundgehalt: 3000, taggeld: 40, extras: [], dayMap: { [`${jahr}-02-05`]: { ...mo, land: 'XK' } } })
    return a.run(`pruefeMonat(${d},rechneMonat(${d})).filter(x=>/Auslandsreisesatz/.test(x.text)).map(x=>x.typ+' '+x.text).join('|')`).replace(/\s/g, ' ')
  }
  assert.equal(a.run(`TAGGELD_FREI.XK==null`), true)
  assert.match(warnung(2024), /^warnung .*Inlandssatz von 26,40 € angenommen/)
  for (const j of [2025, 2027]) assert.match(warnung(j), /^warnung .*Inlandssatz von 30,00 € angenommen/)
})

// Steuer- und SV-Werte 2027 (Inflationsanpassungsverordnung 2027, BGBl. II 260/2026; Aufwertungszahl BGBl. II 386/2026)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

test('Werte 2027: hinterlegt und exakt, amtlich belegte Werte', () => {
  const a = ladeApp()
  const w = JSON.parse(a.run(`JSON.stringify((()=>{const x=werteFuer(2027);return{jahr:x.jahr,exakt:x.exakt,w:{...x.w,tarif:x.w.tarif.map(([g,s])=>[g===Infinity?null:g,s])}}})())`))
  assert.equal(w.jahr, 2027)
  assert.equal(w.exakt, true)
  assert.deepEqual(w.w.tarif, [[13846, 0], [22491, 0.2], [37285, 0.3], [71960, 0.4], [107236, 0.48], [1000000, 0.5], [null, 0.55]])
  assert.equal(w.w.vab, 508)
  assert.equal(w.w.szFreigrenze, 2675)
  assert.equal(w.w.frei68_2, 120)
  assert.equal(w.w.frei68_2Std, 10)
  assert.equal(w.w.frei68_1, 400)
  assert.equal(w.w.wkPausch, 132)
  assert.equal(w.w.hoMaxTag, 0)
  // kundgemacht, nicht mehr als vorläufig gekennzeichnet
  assert.equal(w.w.hbglMonat, 7410)
  assert.equal(w.w.hbglSZJahr, 14820)
  assert.deepEqual(w.w.avStufen, [2327, 2539, 2751])
  assert.equal(w.w.vorlaeufig, undefined)
  // 2026 unverändert
  assert.equal(a.run('werteFuer(2026).w.hbglMonat'), 6930)
  assert.equal(a.run('werteFuer(2026).w.frei68_2'), 170)
  assert.equal(a.run('werteFuer(2026).w.vorlaeufig'), undefined)
})

test('Werte 2027: Jänner 2027 rechnet mit 2027 (weniger Lohnsteuer), ohne Ersatz-Warnung und ohne Vermerk „vorläufig“', () => {
  const a = ladeApp()
  const j26 = a.rechne({ grundgehalt: 3600, jahr: 2026, monat: 12 }), j27 = a.rechne({ grundgehalt: 3600, jahr: 2027, monat: 1 })
  assert.equal(j27.werte.jahr, 2027)
  assert.ok(j27.lz.ls < j26.lz.ls, 'höhere Tarifstufen und Verkehrsabsetzbetrag 2027 → weniger Lohnsteuer')
  const h = JSON.parse(a.run(`JSON.stringify(pruefeMonat({jahr:2027,monat:1,grundgehalt:3600},rechneMonat({monat:1,jahr:2027,grundgehalt:3600,dayMap:{}})))`))
  assert.equal(h.some((x) => /keine Steuer- und SV-Werte hinterlegt/.test(x.text)), false)
  assert.equal(h.some((x) => /vorläufig|nicht amtlich/i.test(x.text)), false)
  // Höchstbeitragsgrundlage 2027 deckelt die SV
  const hoch = a.rechne({ grundgehalt: 9000, jahr: 2027, monat: 2 })
  assert.equal(hoch.lz.svBasis, 7410)
})

test('Werte 2027: Homeoffice-Pauschale nicht mehr steuer- und SV-frei, §68/2 nur noch 10 h / 120 €', () => {
  const a = ladeApp()
  const ho = (jahr) => a.run(`(()=>{const d={monat:2,jahr:${jahr},grundgehalt:3600,dayMap:{'${jahr}-02-02':{mode:'homeoffice',stunden:8.25},'${jahr}-02-03':{mode:'homeoffice',stunden:8.25}}};const r=rechneMonat(d,cfg());return JSON.stringify({hoFrei:r.lz.hoFrei,ho:r.lz.hoPauschale,hin:pruefeMonat(d,r).map(h=>h.text).join('|')})})()`)
  const a26 = JSON.parse(ho(2026)), a27 = JSON.parse(ho(2027))
  assert.equal(a26.hoFrei, a26.ho)
  assert.equal(a27.hoFrei, 0)
  assert.match(a27.hin, /Ab 2027 ist die Homeoffice-Pauschale nicht mehr steuer- und SV-frei/)
  // Drei Samstage à 10 h (30 h mit 50 % Zuschlag): 2026 begünstigt bis 15 h / 170 €, 2027 bis 10 h / 120 €
  const sams = { 2026: [7, 14, 21], 2027: [6, 13, 20] }
  const frei = (jahr) => {
    a.dom.window.__t = Object.fromEntries(sams[jahr].map((d) => [`${jahr}-02-${String(d).padStart(2, '0')}`, { mode: 'montage', stunden: 10, fahrzeit: 0 }]))
    return JSON.parse(a.run(`JSON.stringify(rechneMonat({monat:2,jahr:${jahr},grundgehalt:3600,dayMap:window.__t},cfg()).lz)`))
  }
  const f26 = frei(2026), f27 = frei(2027)
  assert.equal(f26.ue50Std, 30); assert.equal(f27.ue50Std, 30)
  assert.equal(f26.frei68_2, 170)
  assert.equal(f27.frei68_2, 120)
})

test('Werte 2027: Tabelle in den Einstellungen zeigt 2027 ohne Stern und nennt die Quellen', () => {
  const a = ladeApp()
  a.run(`location.hash='einstellungen';zeigeView()`)
  const t = a.run("document.getElementById('werte-table').textContent").replace(/\s+/g, ' ')
  assert.match(t, /2027/)
  assert.match(t, /7 ?410,00 €/)
  assert.doesNotMatch(t, /\*/)
  assert.doesNotMatch(t, /vorläufig|nicht amtlich/i)
  assert.match(t, /Tarif, Verkehrsabsetzbetrag und Sonderzahlungs-Freigrenze 2027 stammen aus der Inflationsanpassungsverordnung 2027/)
  assert.match(t, /Überstunden-Grenze 120 € \/ 10 Stunden gilt, solange kein Gesetz sie wieder anhebt/)
  const en = a.run(`pcT(document.querySelector('#werte-table .hint').textContent)`)
  assert.doesNotMatch(en, /provisional|officially|\*/i)
  assert.match(t, /entfällt/)
})

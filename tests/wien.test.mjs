// Wohnbauförderungsbeitrag Wien: 0,75 % ab 2026 nach dem Bundesland des Arbeitsorts. Nur erfundene Daten.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { ladeApp } from './helpers.mjs'

const S = { _saved: 1, _hellV23: true, grundgehalt: 3000 }
const app = (storage = {}) => ladeApp({ storage: { lzr_migriert_v2: true, lzr_settings: S, ...storage } })
const rechne = (a, d, szVor = null) => {
  a.dom.window.__d = { monat: 10, jahr: 2026, grundgehalt: 3000, dayMap: {}, extras: [], ...d }
  a.dom.window.__sz = szVor
  return JSON.parse(a.run('JSON.stringify(rechneMonat(window.__d,{},window.__sz).lz)'))
}
const monat = (a, m, j, x = '') => a.run(`ladeMonat(${m},${j});${x}render();flushAutosave();speichereMonat()`)
const waehle = (a, v) => a.run(`(()=>{const s=document.getElementById('bundesland');s.value='${v}';s.onchange()})()`)
const liste = (a) => { a.run(`geheZu('monate');renderAktiveView()`); return a.dom.window.document.getElementById('rec-list').textContent }
const saved = (a, k) => JSON.stringify(a.storage().lzr_monate[k].saved)

test('Sollwerte netto ohne Auswahl und mit Wien, 2026 und 2027', () => {
  const a = app()
  for (const [jahr, g, ohne, wien] of [[2026, 2000, 1627.26, 1623.26], [2026, 3000, 2174.08, 2168.83], [2026, 5000, 3216.37, 3208.87], [2026, 8000, 4737.28, 4728.27], [2027, 3000, 2184.35, 2179.10], [2027, 8000, 4719.97, 4710.34]]) {
    assert.equal(rechne(a, { jahr, grundgehalt: g }).netto, ohne, `${jahr} ${g} ohne`)
    assert.equal(rechne(a, { jahr, grundgehalt: g, bundesland: 'W' }).netto, wien, `${jahr} ${g} Wien`)
  }
})

test('Regel: nur Wien ab 2026, nur laufend, nicht für Lehrlinge und geringfügig Beschäftigte', () => {
  const a = app(), gleich = (d) => assert.deepEqual(rechne(a, { ...d, bundesland: 'W' }), rechne(a, d))
  for (const bundesland of ['B', 'K', 'N', 'O', 'S', 'ST', 'T', 'V', '']) assert.deepEqual(rechne(a, { bundesland }), rechne(a, {}))
  gleich({ jahr: 2025 })
  gleich({ lehrling: true })
  gleich({ grundgehalt: 551.10 })
  assert.notEqual(rechne(a, { grundgehalt: 551.11, bundesland: 'W' }).svR, rechne(a, { grundgehalt: 551.11 }).svR)
  const d = { urlaubsgeldAktiv: true, urlaubsgeldBetrag: 3000 }, o = rechne(a, d), w = rechne(a, { ...d, bundesland: 'W' })
  assert.equal(w.szSV, o.szSV)
  assert.ok(w.ls < o.ls, 'Beitrag mindert die Steuerbasis')
  const h = rechne(a, { grundgehalt: 9000, bundesland: 'W' }), h0 = rechne(a, { grundgehalt: 9000 })
  assert.ok(Math.abs((h.svB - h0.svB) - h.svBasis * 0.0025) < 0.011, 'nur bis zur Höchstbeitragsgrundlage')
})

test('Gespeicherte Monate: Laden und Öffnen ändern nichts, neu gerechnet wird erst beim Speichern', () => {
  const a = app()
  monat(a, 10, 2026)
  const vorher = saved(a, '2026-10')
  const b = ladeApp({ storage: a.storage() })
  b.run(`ladeMonat(11,2026)`); waehle(b, 'W')
  b.run(`flushAutosave();oeffneMonat('2026-10');flushAutosave()`)
  assert.equal(b.dom.window.document.getElementById('bundesland').value, '')
  assert.equal(saved(b, '2026-10'), vorher)
  assert.equal(b.run(`recGeaendert(readMonate()['2026-10'])||recVeraltet(readMonate()['2026-10'])`), false)
  assert.match(liste(b), /In Wien ist der Wohnbauförderungsbeitrag/)
  b.run(`oeffneMonat('2026-10')`); waehle(b, 'W'); b.run('flushAutosave()')
  assert.equal(saved(b, '2026-10'), vorher)
  b.run('speichereMonat()')
  assert.equal(b.storage().lzr_monate['2026-10'].saved.erg.netto, 2168.83)
  assert.doesNotMatch(liste(b), /In Wien ist der Wohnbauförderungsbeitrag/)
})

test('Neuer Monat startet ohne Auswahl, kein Hinweis für 2025, Lehrlinge und geringfügige Monate', () => {
  const a = app()
  a.run('ladeMonat(10,2026)'); waehle(a, 'W'); a.run('flushAutosave();speichereMonat();ladeMonat(11,2026)')
  assert.equal(a.run('state.bundesland'), '')
  monat(a, 10, 2025)
  monat(a, 1, 2026, 'state.lehrling=true;')
  monat(a, 2, 2026, 'state.lehrling=false;state.grundgehalt=500;')
  assert.doesNotMatch(liste(a), /In Wien ist der Wohnbauförderungsbeitrag/)
})

test('Sicherung, Import und CSV kennen das Bundesland, alte Sicherungen ohne Feld laden weiter', () => {
  const a = app()
  a.run('ladeMonat(10,2026)'); waehle(a, 'W'); a.run('flushAutosave();speichereMonat()')
  monat(a, 9, 2026)
  const sicherung = { app: 'pay-check', typ: 'sicherung', monate: a.storage().lzr_monate }
  const b = app()
  b.dom.window.__j = sicherung
  b.run('importDaten(window.__j)')
  assert.equal(b.storage().lzr_monate['2026-10'].saved.data.bundesland, 'W')
  assert.ok(!('bundesland' in b.storage().lzr_monate['2026-09'].saved.data))
  b.run(`oeffneMonat('2026-09')`)
  assert.equal(b.run('state.bundesland'), '')
  assert.match(b.run(`monatCSV('2026-10')`), /Bundesland des Arbeitsorts;Wien/)
  assert.match(b.run(`monatCSV('2026-09')`), /Bundesland des Arbeitsorts;nicht gewählt/)
  const zeilen = b.run('jahrCSV(2026)').split('\r\n')
  assert.match(zeilen.find((z) => z.startsWith('Oktober')), /;Wien$/)
  assert.match(zeilen.find((z) => z.startsWith('September')), /;$/)
})

test('Sonderzahlungen im Jahresverlauf: jeder Vormonat rechnet mit seinem eigenen Bundesland', () => {
  const a = app()
  a.run('ladeMonat(5,2026)'); waehle(a, 'W'); a.run('flushAutosave();speichereMonat()')
  monat(a, 6, 2026, 'state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=3000;')
  // Mitschreiben, mit welchem Bundesland die Monate gerechnet werden
  const gerechnet = JSON.parse(a.run(`(()=>{const l=[],o=rechneMonat;rechneMonat=(d,...r)=>{l.push([d.monat,d.bundesland||'']);return o(d,...r)};rechneImJahr(readMonate()['2026-06'].saved.data);rechneMonat=o;return JSON.stringify(l)})()`))
  assert.deepEqual(gerechnet.sort(), [[5, 'W'], [6, '']])
})

test('Am Handy kein Umbruch vor dem Prozentzeichen, Englisch vollständig', () => {
  const a = app()
  a.run('ladeMonat(10,2026)')
  const D = a.dom.window.document, en = ladeApp({ storage: { lzr_settings: { ...S, lang: 'en' } } })
  const texte = [D.querySelector('#bundesland-field .help').dataset.help]
  for (const v of ['', 'W', 'B']) { waehle(a, v); texte.push(D.getElementById('wbf-hint').textContent) }
  a.run('flushAutosave()'); waehle(a, ''); a.run('flushAutosave();speichereMonat()')
  texte.push(D.getElementById('wbf-hint').textContent)
  a.run(`geheZu('monate');renderAktiveView()`)
  texte.push(D.querySelector('#rec-list .callout').textContent)
  for (const t of texte) {
    assert.doesNotMatch(t, /\d %/)
    const e = en.run(`pcT(${JSON.stringify(t)})`)
    assert.doesNotMatch(e, /Wien|Arbeit|Lohnzettel|Gespeichert|\{\}/i, e)
  }
})

// Gegen den Stand 3.12.0; ohne dessen Commit (flacher Klon) wird übersprungen
let alt
try { alt = execFileSync('git', ['show', 'a8fb1f58212087c6008c5cad8df73b0741148d1f:index.html'], { maxBuffer: 1 << 25, stdio: ['ignore', 'pipe', 'ignore'] }).toString() } catch {}

test('Ohne Auswahl wie 3.12.0: 2.000 Zufallsmonate (Startwert 2100022026)', { skip: !alt }, () => {
  const lauf = `(()=>{let s=2100022026;const z=()=>(s=(s*48271)%2147483647)/2147483647,n=k=>Math.floor(z()*k),out=[]
    const arten=['frei','buero','homeoffice','montage','reise','za','ruhe','urlaub']
    for(let i=0;i<2000;i++){
      const jahr=2024+n(5),monat=1+n(12),dayMap={}
      for(let t=1;t<=28;t++)if(z()<0.6)dayMap[jahr+'-'+String(monat).padStart(2,'0')+'-'+String(t).padStart(2,'0')]={mode:arten[n(8)],stunden:n(49)/4,fahrzeit:n(9)/2,land:['AT','DE','CH'][n(3)]}
      const d={monat,jahr,grundgehalt:n(1200001)/100,taggeld:n(80),lehrling:z()<0.15,zaTopfMax:n(100),zaTopfStart:n(60)-20,ruheStart:n(20),dayMap,urlaubSatz:n(10),
        urlaubsgeldAktiv:z()<0.3,urlaubsgeldBetrag:n(20000),extras:z()<0.3?[{id:1,name:'x',betrag:n(3000),steuer:['stpfl','steuerfrei','begunstigt'][n(3)]}]:[]}
      const res=rechneMonat(d,{avNeu:z()<0.5});out.push({d:i,lz:res.lz,ruhe:res.ruhe})
    }
    return JSON.stringify(out)})()`
  const neu = JSON.parse(app().run(lauf)), ref = JSON.parse(ladeApp({ quelle: alt, storage: { lzr_migriert_v2: true } }).run(lauf))
  assert.equal(neu.length, 2000)
  // Geringfügige Monate rechnen seit W21.00002-31 bewusst anders (tests/geringfuegig.test.mjs)
  neu.forEach((x, i) => {
    const { gf, ...lz } = x.lz
    if (!gf) assert.deepEqual({ ...x, lz }, ref[i], 'Monat ' + i)
  })
  assert.ok(neu.filter((x) => !x.lz.gf).length >= 1900)
})

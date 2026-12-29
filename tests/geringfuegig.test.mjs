// Geringfügigkeit (§ 5 Abs 2 ASVG): Angestellte bis zur Monatsgrenze ohne SV-Abzug. Nur erfundene Daten.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { ladeApp } from './helpers.mjs'

const S = { _saved: 1, _hellV23: true, grundgehalt: 400 }
const app = (storage = {}, quelle) => ladeApp({ quelle, storage: { lzr_migriert_v2: true, lzr_settings: S, ...storage } })
const rechne = (a, d) => {
  a.dom.window.__d = { monat: 11, jahr: 2026, grundgehalt: 400, dayMap: {}, extras: [], ...d }
  return JSON.parse(a.run('JSON.stringify(rechneMonat(window.__d,{}).lz)'))
}
const sz = (betrag) => ({ urlaubsgeldAktiv: true, urlaubsgeldBetrag: betrag })
const praemie = (betrag, steuer, name = 'Prämie') => ({ extras: [{ id: 1, name, betrag, steuer }] })
const text = (a, id) => { const e = a.dom.window.document.getElementById(id); return e.hidden ? '' : e.textContent }
const oeffne = (a, m, j, x = '') => a.run(`ladeMonat(${m},${j});${x};render()`)

test('Sollwerte auf den Cent: Grenze je Jahr, genau an der Grenze noch geringfügig', () => {
  const a = app()
  for (const [jahr, grenze] of [[2024, 518.44], [2025, 551.10], [2026, 551.10], [2027, 551.10]]) {
    const an = rechne(a, { jahr, grundgehalt: grenze }), ab = rechne(a, { jahr, grundgehalt: Math.round(grenze * 100 + 1) / 100 })
    assert.deepEqual([an.svB, an.netto], [0, grenze], String(jahr))
    assert.ok(ab.svB > 0 && ab.svB === Math.round(ab.svBasis * ab.svR * 100) / 100, 'Beiträge vom ganzen Betrag ' + jahr)
  }
  assert.equal(rechne(a, {}).netto, 400)
  assert.equal(rechne(a, { vollVersichert: true }).netto, 339.52)
  assert.equal(rechne(a, { grundgehalt: 551.11 }).netto, 467.78)
  assert.equal(rechne(a, { jahr: 2024, grundgehalt: 518.45 }).netto, 440.06)
})

test('Sonderzahlungen zählen nicht zur Grenze und sind mit frei; einmalige Prämien zählen', () => {
  const a = app(), lz = rechne(a, sz(400))
  assert.deepEqual([lz.svB, lz.szSV, lz.szSVBasis, lz.szNach.svBasis, lz.netto], [0, 0, 0, 0, 800])
  assert.ok(rechne(a, praemie(200, 'stpfl')).svB > 0)
  assert.equal(rechne(a, praemie(200, 'steuerfrei')).svB, 0)
  const beg = rechne(a, praemie(300, 'begunstigt'))
  assert.deepEqual([beg.svB, beg.szSV, beg.netto], [0, 0, 700])
  assert.ok(rechne(a, { grundgehalt: 0, ...sz(400) }).szSV > 0, 'nur Sonderzahlung: wie bisher mit SV')
  assert.ok(rechne(a, { lehrling: true }).svB > 0)
})

test('Trotzdem voll versichert in Wien: 0,75 %', () => {
  const a = app(), w = rechne(a, { vollVersichert: true, bundesland: 'W' })
  assert.deepEqual([w.svB, w.netto], [61.48, 338.52])
  assert.equal(rechne(a, { bundesland: 'W' }).svB, 0)
  // 2027 genau an der Grenze: 15,87 % mit Wien, 15,62 % ohne
  const g = { jahr: 2027, grundgehalt: 551.10, vollVersichert: true }
  assert.deepEqual([rechne(a, { ...g, bundesland: 'W' }).svB, rechne(a, g).svB], [87.46, 86.08])
})

test('Feld und Hinweise nur, wenn sie den Monat betreffen', () => {
  const a = app()
  oeffne(a, 11, 2026)
  assert.match(text(a, 'gf-hint'), /^Geringfügig \(bis 551,10 € im Monat\): kein SV-Abzug/)
  assert.ok(!a.dom.window.document.getElementById('voll-field').hidden)
  assert.equal(text(a, 'wbf-hint'), '')
  oeffne(a, 11, 2024)
  assert.match(text(a, 'gf-hint'), /bis 518,44 €/)
  for (const x of ['state.grundgehalt=3000', 'state.lehrling=true', 'state.grundgehalt=0']) {
    oeffne(a, 11, 2026, 'state.grundgehalt=400;state.lehrling=false;' + x)
    assert.ok(a.dom.window.document.getElementById('voll-field').hidden, x)
    assert.equal(text(a, 'gf-hint'), '', x)
  }
  const mit = (x) => { oeffne(a, 11, 2026, 'state.lehrling=false;state.grundgehalt=400;state.urlaubsgeldAktiv=false;state.extras=[];' + x); return text(a, 'gf-hint') }
  assert.match(mit("state.extras=[{id:1,name:'P',betrag:300,steuer:'begunstigt'}]"), /als begünstigt erfasst/)
  assert.doesNotMatch(mit("state.extras=[{id:1,name:'P',betrag:100,steuer:'begunstigt'}]"), /Unsicher/)
  assert.match(mit("state.extras=[{id:1,name:'Urlaubsersatzleistung',betrag:50,steuer:'stpfl'}]"), /Urlaubsersatzleistung/)
  assert.match(mit('state.grundgehalt=0;state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=400'), /nur eine Sonderzahlung/)
})

test('Wechsel im Jahr: Hinweis nur bei Sonderzahlung', () => {
  const data = { monat: 10, jahr: 2026, grundgehalt: 3000, dayMap: {}, extras: [] }
  const a = app({ lzr_monate: { '2026-10': { status: 'offen', draft: { data, at: 1 }, history: [] } } })
  oeffne(a, 11, 2026)
  assert.doesNotMatch(text(a, 'gf-hint'), /wechselst/)
  oeffne(a, 11, 2026, 'state.urlaubsgeldAktiv=true;state.urlaubsgeldBetrag=400')
  assert.match(text(a, 'gf-hint'), /wechselst/)
})

test('Gespeicherte Monate ändern sich erst nach „Neu berechnen“', () => {
  const data = { monat: 11, jahr: 2026, grundgehalt: 400, dayMap: {}, extras: [] }
  const alt = { brutto: 400, netto: 339.52, sv: 60.48, lst: 0, taggeld: 0, zaEnde: 0, ruheEnde: 0, urlaubTage: 0, lohnarten: [] }
  const a = app({ lzr_monate: { '2026-11': { status: 'gespeichert', saved: { data, erg: alt, at: 1, version: '3.13.0' }, draft: { data, at: 1 }, history: [] } } })
  oeffne(a, 11, 2026)
  a.run(`geheZu('monate');renderAktiveView()`)
  assert.equal(a.storage().lzr_monate['2026-11'].saved.erg.netto, 339.52)
  assert.ok(a.run(`recVeraltet(readMonate()['2026-11'])`))
  a.run(`neuBerechnen('2026-11')`)
  assert.equal(a.storage().lzr_monate['2026-11'].saved.erg.netto, 400)
})

test('Nach dem Speichern kein Hinweis „erst, wenn du neu speicherst“', () => {
  const a = app()
  oeffne(a, 11, 2026, 'state.grundgehalt=3000')
  a.run('speichereMonat()')
  assert.doesNotMatch(text(a, 'wbf-hint'), /neu speicherst/)
  a.run(`state.bundesland='W';render()`)
  assert.match(text(a, 'wbf-hint'), /neu speicherst/)
  a.run('speichereMonat()')
  assert.doesNotMatch(text(a, 'wbf-hint'), /neu speicherst/)
})

test('Auswahl Wien und Häkchen bleiben in einem leeren Monat beim Blättern erhalten', () => {
  const a = app()
  oeffne(a, 11, 2026, "state.bundesland='W';state.vollVersichert=true")
  a.run('flushAutosave();speichereEntwurf();monatWechseln(1)')
  assert.equal(a.run('state.bundesland+state.vollVersichert'), 'false')
  a.run('monatWechseln(-1)')
  assert.equal(a.run('state.bundesland+state.vollVersichert'), 'Wtrue')
})

test('Jahres-CSV zeigt bei Lehrlingen kein Bundesland', () => {
  const a = app()
  oeffne(a, 11, 2026, "state.bundesland='W';state.lehrling=true")
  a.run('speichereMonat()')
  assert.doesNotMatch(a.run('jahrCSV(2026)'), /Wien/)
})

// Differenzlauf gegen 3.13.0; übersprungen, wenn die Git-Historie fehlt
let alt = null
try { alt = execFileSync('git', ['show', '055e6718091f512cede35287c15d6a84f5b20a43:index.html'], { maxBuffer: 1 << 25, stdio: ['ignore', 'pipe', 'ignore'] }).toString() } catch {}

test('Über der Grenze, bei Lehrlingen und mit Häkchen wie 3.13.0 (Startwert 2100031)', { skip: !alt }, (t) => {
  const lauf = `(()=>{let s=2100031;const z=()=>(s=(s*48271)%2147483647)/2147483647,n=k=>Math.floor(z()*k),out=[]
    const arten=['frei','buero','homeoffice','montage','reise','za','ruhe','urlaub']
    for(let i=0;i<6000;i++){
      const jahr=2024+n(4),monat=1+n(12),dayMap={},klein=z()<0.3
      for(let t=1;t<=28;t++)if(z()<(klein?0.05:0.6))dayMap[jahr+'-'+String(monat).padStart(2,'0')+'-'+String(t).padStart(2,'0')]={mode:arten[n(8)],stunden:n(49)/4,fahrzeit:n(9)/2,land:['AT','DE','CH'][n(3)]}
      const d={monat,jahr,grundgehalt:n(klein?60001:1200001)/100,taggeld:n(80),lehrling:z()<0.3,zaTopfMax:n(100),zaTopfStart:n(60)-20,ruheStart:n(20),dayMap,urlaubSatz:n(10),
        bundesland:z()<0.3?'W':'',urlaubsgeldAktiv:z()<0.3,urlaubsgeldBetrag:n(20000),extras:z()<0.3?[{id:1,name:'x',betrag:n(3000),steuer:['stpfl','steuerfrei','begunstigt'][n(3)]}]:[]}
      const res=rechneMonat(d,{avNeu:z()<0.5});out.push({lehrling:d.lehrling,wien:d.bundesland,d,lz:res.lz,ruhe:res.ruhe})
    }
    return JSON.stringify(out)})()`
  const a = app(), neu = JSON.parse(a.run(lauf)), ref = JSON.parse(app({}, alt).run(lauf))
  let ueber = 0, lehr = 0, voll = 0
  neu.forEach((x, i) => {
    const { gf, ...lz } = x.lz, grenze = x.d.jahr === 2024 ? 518.44 : 551.10
    if (gf) {
      assert.deepEqual([lz.svB, lz.szSV], [0, 0])
      // Mit Häkchen wie bisher; in Wien ab 2026 gilt dann 0,75 %
      if (x.wien && x.d.jahr >= 2026) return
      a.dom.window.__d = { ...x.d, vollVersichert: true }
      const v = JSON.parse(a.run('JSON.stringify(rechneMonat(window.__d,{avNeu:' + (lz.svBasis > 0 && x.d.jahr === 2027) + '}).lz)'))
      if (x.d.jahr !== 2027) { delete v.gf; assert.deepEqual(v, ref[i].lz, 'voll versichert, Monat ' + i); voll++ }
      return
    }
    assert.deepEqual(lz, ref[i].lz, 'Monat ' + i); assert.deepEqual(x.ruhe, ref[i].ruhe)
    if (x.lehrling) lehr++
    else if (lz.svBasisRoh > grenze) ueber++
  })
  t.diagnostic(`verglichen: ${ueber} Monate über der Grenze, ${lehr} Lehrlingsmonate, ${voll} mit Häkchen`)
  assert.ok(ueber >= 1000 && lehr >= 1000 && voll > 100, `über ${ueber}, Lehrlinge ${lehr}, voll ${voll}`)
})

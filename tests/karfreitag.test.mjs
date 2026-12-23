// Karfreitag ist in Österreich seit 2019 kein gesetzlicher Feiertag (stattdessen „persönlicher Feiertag“ als Urlaubstag)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ladeApp } from './helpers.mjs'

const mo = (h, x = {}) => ({ mode: 'montage', stunden: h, fahrzeit: 0, ...x })

test('Karfreitag: in Österreich kein Feiertag, Ostermontag und die übrigen bleiben', () => {
  const a = ladeApp()
  // Karfreitag 2026: 3. April, 2027: 26. März
  assert.equal(a.run(`getFeiertagName(new Date(2026,3,3))`), null)
  assert.equal(a.run(`getFeiertagName(new Date(2027,2,26))`), null)
  assert.equal(a.run(`isFT(new Date(2026,3,3))`), false)
  assert.equal(a.run(`nazForDate(new Date(2026,3,3))`), 5.5, 'normaler Freitag mit 5,5 h Normalarbeitszeit')
  assert.equal(a.run(`getFeiertagName(new Date(2026,3,6))`), 'Ostermontag')
  assert.equal(a.run(`getFeiertagName(new Date(2026,4,14))`), 'Christi Himmelfahrt')
  assert.equal(a.run(`getFeiertagName(new Date(2026,4,25))`), 'Pfingstmontag')
  assert.equal(a.run(`getFeiertagName(new Date(2026,5,4))`), 'Fronleichnam')
  // 13 gesetzliche Feiertage in Österreich je Jahr
  assert.equal(a.run(`(()=>{let n=0;for(let d=new Date(2026,0,1);d.getFullYear()===2026;d.setDate(d.getDate()+1))if(isFT(d))n++;return n})()`), 13)
})

test('Karfreitag: andere Länder unverändert (z. B. Deutschland bei Montage im Ausland)', () => {
  const a = ladeApp()
  assert.equal(a.run(`dayFeiertag(new Date(2026,3,3),{mode:'montage',land:'DE',region:'BY'}).ft`), true)
  assert.equal(a.run(`dayFeiertag(new Date(2026,3,3),{mode:'montage',land:'AT'}).ft`), false)
  assert.equal(a.run(`dayFeiertag(new Date(2026,3,3),{mode:'buero'}).ft`), false)
})

test('Karfreitag: Arbeit an dem Tag ist ein normaler Freitag ohne Feiertagszuschlag und ohne Feiertagsentgelt', () => {
  const a = ladeApp()
  a.dom.window.__t = { '2026-04-03': mo(9) }
  a.run('ladeMonat(4,2026);state.grundgehalt=3600;state.dayMap=window.__t;render()')
  const l = JSON.parse(a.run('JSON.stringify(state._res.lz)'))
  assert.equal(l.ue68_2Std, 0, 'kein Feiertagszuschlag')
  assert.equal(l.feiertagStd, 8.25, 'Feiertagsentgelt nur für Ostermontag (6.4.)')
  assert.equal(l.zaTopfNeu, 3.5, '9 h − 5,5 h Normalarbeitszeit → ZA')
})

test('Karfreitag: gespeicherter Monat behält seine Fassung und zeigt „veraltet“, wenn sich die Rechnung ändert', () => {
  const a = ladeApp()
  // April 2026 mit der alten Feiertagsliste (Karfreitag als Feiertag) speichern
  a.run(`window.__neu=getFeiertagName;getFeiertagName=d=>(d.getFullYear()===2026&&d.getMonth()===3&&d.getDate()===3)?'Karfreitag':window.__neu(d)`)
  a.dom.window.__t = { '2026-04-03': mo(9), '2026-04-07': mo(9) }
  a.run('ladeMonat(4,2026);state.grundgehalt=3600;state.dayMap=window.__t;render();flushAutosave();speichereMonat()')
  const alt = a.run(`readMonate()['2026-04'].saved.erg.brutto`)
  // Mai ohne Karfreitag-Bezug zum Vergleich
  a.dom.window.__t = { '2026-05-05': mo(9) }
  a.run('ladeMonat(5,2026);state.grundgehalt=3600;state.dayMap=window.__t;render();flushAutosave();speichereMonat()')
  a.run('getFeiertagName=window.__neu')
  assert.equal(a.run(`readMonate()['2026-04'].saved.erg.brutto`), alt, 'gespeicherte Fassung bleibt')
  assert.equal(a.run(`recVeraltet(readMonate()['2026-04'])`), true, 'Neuberechnung ergibt andere Werte → veraltet')
  assert.equal(a.run(`recVeraltet(readMonate()['2026-05'])`), false)
  assert.ok(a.run(`rechneMonat(readMonate()['2026-04'].saved.data,cfg()).lz.summeBrutto`) < alt, 'ohne Feiertagszuschlag weniger Brutto')
})

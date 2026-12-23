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

// ── Altbestand: vor 3.10.0 mit 0 h eingetragene Karfreitage ──────────────────
const null_h = (mode) => ({ mode, stunden: 0, fahrzeit: 0 })
const lege = (a, m, j, dayMap, x = {}, speichern = true) => {
  a.dom.window.__t = dayMap; a.dom.window.__x = x
  a.run(`ladeMonat(${m},${j});state.grundgehalt=3600;state.dayMap=window.__t;Object.assign(state,window.__x);render();scheduleAutosave();flushAutosave();${speichern ? 'speichereMonat()' : ''}`)
}
const hinweise = (a, tag, mode, stunden) => JSON.parse(a.run(`(()=>{const d={monat:4,jahr:2026,grundgehalt:3600,zaTopfStart:50,ruheStart:20,dayMap:{'${tag}':{mode:'${mode}',stunden:${stunden}}}};return JSON.stringify(pruefeMonat(d,rechneMonat(d,cfg())).filter(x=>x.typ!=='annahme').map(x=>x.typ+': '+x.text))})()`))

test('0 h an einem Arbeitstag: Warnung mit Normalarbeitszeit für Zeitausgleich, Ruhezeit und Urlaub', () => {
  const a = ladeApp()
  for (const [mode, name] of [['za', 'Zeitausgleich'], ['ruhe', 'Ruhezeit'], ['urlaub', 'Urlaub']]) {
    const w = `warnung: Fr 3.4.: ${name} mit 0 h an einem Arbeitstag – es wird nichts gebucht. Die Normalarbeitszeit an diesem Tag ist 5,50 h.`
    assert.deepEqual(hinweise(a, '2026-04-03', mode, 0), [w])
    assert.deepEqual(hinweise(a, '2026-04-03', mode, 5.5), [])
    assert.equal(hinweise(a, '2026-04-06', mode, 0).some((x) => /an einem Arbeitstag/.test(x)), false, 'Ostermontag bleibt Feiertag')
    assert.equal(hinweise(a, '2026-04-06', mode, 0).length, 1)
  }
  const en = ladeApp({ storage: { lzr_settings: { lang: 'en' } } })
  assert.match(en.run(`pcT('Fr 3.4.: Urlaub mit 0 h an einem Arbeitstag – es wird nichts gebucht. Die Normalarbeitszeit an diesem Tag ist 5,50 h.')`), /leave with 0 h on a working day – nothing is booked\. Normal working time on this day is 5\.50 h\./)
})

test('Alte Karfreitage: gefunden werden nur Karfreitage mit 0 h (Zeitausgleich, Ruhezeit, Urlaub)', () => {
  const a = ladeApp()
  lege(a, 4, 2026, { '2026-04-03': null_h('za'), '2026-04-06': null_h('urlaub'), '2026-04-10': null_h('za') })
  lege(a, 3, 2027, { '2027-03-26': null_h('urlaub') }, {}, false)
  lege(a, 4, 2025, { '2025-04-18': { mode: 'ruhe', stunden: 5.5, fahrzeit: 0 } })
  assert.deepEqual(JSON.parse(a.run('JSON.stringify(karfreitageOhneStunden())')), [
    { key: '2026-04', tag: '2026-04-03', mode: 'za', stunden: 5.5, gespeichert: true },
    { key: '2027-03', tag: '2027-03-26', mode: 'urlaub', stunden: 5.5, gespeichert: false }])
})

test('Alte Karfreitage: ohne Bestätigung bleibt alles; Korrektur ändert nur den Eingabestand, die gespeicherte Fassung bleibt', () => {
  const a = ladeApp()
  lege(a, 4, 2026, { '2026-04-03': null_h('za'), '2026-04-10': null_h('za') }, { zaTopfStart: 50 })
  lege(a, 3, 2027, { '2027-03-26': null_h('urlaub') })
  a.run('ladeMonat(5,2026)')
  const vor = a.run('JSON.stringify(readMonate())')
  a.run('karfreitageOhneStunden();karfreitageKorrigieren([])')
  assert.equal(a.run('JSON.stringify(readMonate())'), vor)
  const saved = a.run(`JSON.stringify(readMonate()['2026-04'].saved)`), andere = a.run(`JSON.stringify(readMonate()['2027-03'])`)
  assert.equal(a.run(`karfreitageKorrigieren(['2026-04-03','2026-04-10'])`), 1, 'nur der Karfreitag, nicht der 10. April')
  assert.equal(a.run(`readMonate()['2026-04'].draft.data.dayMap['2026-04-03'].stunden`), 5.5)
  assert.equal(a.run(`readMonate()['2026-04'].draft.data.dayMap['2026-04-10'].stunden`), 0)
  assert.equal(a.run(`JSON.stringify(readMonate()['2026-04'].saved)`), saved)
  assert.equal(a.run(`recGeaendert(readMonate()['2026-04'])`), true)
  assert.equal(a.run(`JSON.stringify(readMonate()['2027-03'])`), andere, 'nicht gewählter Monat unverändert')
  // bewusstes Speichern: neue Werte, alte Fassung im Verlauf
  a.run('ladeMonat(4,2026);speichereMonat()')
  const rec = JSON.parse(a.run(`JSON.stringify(readMonate()['2026-04'])`))
  assert.equal(rec.saved.erg.zaEnde, 44.5)
  assert.equal(rec.history.length, 1)
  assert.deepEqual(rec.history[0].erg, JSON.parse(saved).erg)
  assert.deepEqual(JSON.parse(a.run('JSON.stringify(karfreitageOhneStunden().map(x=>x.tag))')), ['2027-03-26'])
})

test('Alte Karfreitage: der gerade geöffnete Monat übernimmt die Korrektur sofort', () => {
  const a = ladeApp()
  lege(a, 4, 2026, { '2026-04-03': null_h('urlaub') })
  a.run(`karfreitageKorrigieren(['2026-04-03'])`)
  assert.equal(a.run(`state.dayMap['2026-04-03'].stunden`), 5.5)
  assert.equal(a.run('state._res.lz.urlaubTage'), 1)
  a.run('scheduleAutosave();flushAutosave()')
  assert.equal(a.run(`readMonate()['2026-04'].draft.data.dayMap['2026-04-03'].stunden`), 5.5)
})

test('„veraltet“ erkennt geänderte Urlaubstage auch bei gleichem Geldbetrag', () => {
  const a = ladeApp()
  a.run(`window.__neu=getFeiertagName;getFeiertagName=d=>dateKey(d)==='2026-04-03'?'Karfreitag':window.__neu(d)`)
  lege(a, 4, 2026, { '2026-04-03': { mode: 'urlaub', stunden: 5.5, fahrzeit: 0 } })
  a.run('getFeiertagName=window.__neu')
  const [alt, neu] = JSON.parse(a.run(`(()=>{const s=readMonate()['2026-04'].saved;return JSON.stringify([s.erg,zusammenfassung(rechneMonat(s.data,cfg()))])})()`))
  assert.deepEqual([alt.urlaubTage, neu.urlaubTage, alt.netto === neu.netto], [0, 1, true])
  assert.equal(a.run(`recVeraltet(readMonate()['2026-04'])`), true)
})

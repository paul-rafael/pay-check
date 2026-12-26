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
  // März ohne Karfreitag-Bezug zum Vergleich (Monate nach April können über den Durchschnitt mitbetroffen sein)
  a.dom.window.__t = { '2026-03-05': mo(9) }
  a.run('ladeMonat(3,2026);state.grundgehalt=3600;state.dayMap=window.__t;render();flushAutosave();speichereMonat()')
  a.run('getFeiertagName=window.__neu')
  assert.equal(a.run(`readMonate()['2026-04'].saved.erg.brutto`), alt, 'gespeicherte Fassung bleibt')
  assert.equal(a.run(`recVeraltet(readMonate()['2026-04'])`), true, 'Neuberechnung ergibt andere Werte → veraltet')
  assert.equal(a.run(`recVeraltet(readMonate()['2026-03'])`), false)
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

test('Alte Karfreitage: Auslandsmontage, halbe Tage und andere Tage bleiben unberührt', () => {
  const a = ladeApp()
  lege(a, 4, 2026, { '2026-04-03': { mode: 'montage', stunden: 0, fahrzeit: 0, land: 'DE', region: 'BY' } })
  lege(a, 4, 2025, { '2025-04-18': { mode: 'urlaub', stunden: 2.75, fahrzeit: 0 } })
  lege(a, 3, 2024, { '2024-03-29': { mode: 'frei', stunden: 0, fahrzeit: 0 } })
  const vor = a.run('JSON.stringify(readMonate())')
  assert.equal(a.run('karfreitageOhneStunden().length'), 0)
  assert.equal(a.run(`karfreitageKorrigieren(['2026-04-03','2025-04-18','2024-03-29'])`), 0)
  assert.equal(a.run('JSON.stringify(readMonate())'), vor)
})

test('Alte Karfreitage: Folgemonat – ZA, Ruhezeit und Urlaubskonto rechnen weiter, ein festgehaltener Startsaldo bleibt', () => {
  const a = ladeApp()
  a.run(`settings.urlaubStaende={'2025-04':25}`)
  lege(a, 4, 2026, { '2026-04-03': null_h('za') }, { zaTopfStart: 50, ruheStart: 0 })
  lege(a, 5, 2026, {}, { zaTopfStart: 50, ruheStart: 0 })
  lege(a, 3, 2027, { '2027-03-26': null_h('ruhe') }, { zaTopfStart: 50, ruheStart: 20 })
  lege(a, 4, 2025, { '2025-04-18': null_h('urlaub') })
  const mai = a.run(`JSON.stringify(readMonate()['2026-05'])`)
  assert.equal(a.run('urlaubStand(5,2025).start'), 25)
  a.run('karfreitageKorrigieren(karfreitageOhneStunden().map(x=>x.tag))')
  assert.equal(a.run('uebertragVon(5,2026).za'), 44.5)
  assert.equal(a.run('uebertragVon(4,2027).ruhe'), 14.5)
  assert.equal(a.run('uebertragVon(4,2027).za'), 50)
  assert.equal(a.run('urlaubStand(5,2025).start'), 24, 'ein Urlaubstag weniger')
  assert.equal(a.run(`JSON.stringify(readMonate()['2026-05'])`), mai, 'Folgemonat nicht still geändert')
  a.run('ladeMonat(5,2026)')
  assert.equal(a.run(`document.getElementById('uebertrag-box').hidden`), false, 'Übernahme des neuen Endstands wird angeboten')
})

test('Alte Karfreitage: alte Sicherung importieren, korrigieren, zweiter Start ändert nichts mehr', () => {
  const alt = ladeApp()
  lege(alt, 4, 2026, { '2026-04-03': null_h('za') }, { zaTopfStart: 50 })
  const a = ladeApp()
  a.dom.window.__s = JSON.parse(alt.run(`JSON.stringify({typ:'sicherung',monate:readMonate()})`))
  a.run('importDaten(window.__s)')
  assert.equal(a.run('karfreitageOhneStunden().length'), 1)
  a.run('karfreitageKorrigieren(karfreitageOhneStunden().map(x=>x.tag))')
  const speicher = a.storage(), b = ladeApp({ storage: speicher })
  assert.equal(b.run('karfreitageOhneStunden().length'), 0)
  assert.equal(b.run('karfreitageKorrigieren(["2026-04-03"])'), 0)
  // ohne den Zeitstempel der automatischen Sicherung
  const kern = (m) => Object.entries(m).map(([k, x]) => [k, x.status, x.draft.data, x.saved, x.history])
  assert.deepEqual(kern(b.storage().lzr_monate), kern(speicher.lzr_monate))
})

test('Karte „Alte Karfreitage prüfen“: „So lassen“ gilt dauerhaft und ändert keine Monate, „Auf 5,5 h setzen“ nur die gelisteten Tage', () => {
  const a = ladeApp()
  lege(a, 4, 2026, { '2026-04-03': null_h('za') })
  a.run(`location.hash='monate';zeigeView()`)
  const zu = (x) => x.run(`document.getElementById('karfreitag-card').hidden`)
  assert.equal(zu(a), false)
  assert.match(a.run(`document.getElementById('karfreitag-list').textContent`), /April 2026Fr 3\.4\.Zeitausgleich/)
  const vor = a.run('JSON.stringify(readMonate())')
  a.run('karfreitageBelassen()')
  assert.equal(zu(a), true)
  assert.equal(a.run('JSON.stringify(readMonate())'), vor)
  // Neustart: keine erneute Rückfrage, Tag weiter wie eingetragen
  const b = ladeApp({ storage: a.storage() })
  b.run(`location.hash='monate';zeigeView()`)
  assert.equal(zu(b), true)
  assert.equal(b.run(`readMonate()['2026-04'].draft.data.dayMap['2026-04-03'].stunden`), 0)
  a.run('settings.karfreitagBelassen=[];renderAktiveView();karfreitageBestaetigen()')
  assert.equal(zu(a), true)
  assert.equal(a.run(`readMonate()['2026-04'].draft.data.dayMap['2026-04-03'].stunden`), 5.5)
  assert.equal(a.run(`readMonate()['2026-04'].saved.data.dayMap['2026-04-03'].stunden`), 0)
})

// ── Als „Frei“ eingetragene Karfreitage aus Dienstplänen (N1) ────────────────
// Trägt einen Dienstplan wie in 3.9.0 ein: Der Karfreitag galt dort als Feiertag
const planAlt = (a, seg, start, m, j, t = {}) => {
  a.dom.window.__p = { seg, t: { stunden: 10, za: true, ...t } }
  return JSON.parse(a.run(`(()=>{const alt=getFeiertagName;getFeiertagName=d=>istKarfreitag(d)?'Karfreitag':alt(d);
    try{return JSON.stringify(rhythmusMonat({seg:window.__p.seg,tausch:false},keyToDate('${start}'),${m},${j},window.__p.t,'AT',''))}finally{getFeiertagName=alt}})()`))
}

test('N1: Karfreitag „Frei“ aus 5/2 und eigenem Dienstplan steht in der Karte und ändert sich erst nach Bestätigung', () => {
  // Karfreitag 3.4.2026 als planfreier Tag: 5/2 ab So 29.3., eigener Plan 4/3 ab Mo 30.3.
  for (const [seg, start] of [[[[5, 2]], '2026-03-29'], [[[4, 3]], '2026-03-30'], [[[12, 1]], '2026-03-22']]) {
    const a = ladeApp(), plan = planAlt(a, seg, start, 4, 2026)
    assert.deepEqual(plan['2026-04-03'], { mode: 'frei', stunden: 0, fahrzeit: 0 }, JSON.stringify(seg))
    lege(a, 4, 2026, plan, { zaTopfStart: 50 })
    assert.deepEqual(JSON.parse(a.run('JSON.stringify(karfreitageOhneStunden())')), [{ key: '2026-04', tag: '2026-04-03', mode: 'frei', stunden: 5.5, gespeichert: true }])
    const vor = a.run('JSON.stringify(readMonate())'), za = a.run(`readMonate()['2026-04'].saved.erg.zaEnde`)
    a.run(`location.hash='monate';zeigeView()`)
    assert.match(a.run(`document.getElementById('karfreitag-list').textContent`), /April 2026Fr 3\.4\.Freilaut Dienstplan – wird Zeitausgleich/)
    assert.equal(a.run('JSON.stringify(readMonate())'), vor, 'Anzeigen ändert nichts')
    a.run('karfreitageBestaetigen()')
    const rec = JSON.parse(a.run(`JSON.stringify(readMonate()['2026-04'])`))
    assert.deepEqual(rec.draft.data.dayMap['2026-04-03'], { mode: 'za', stunden: 5.5, fahrzeit: 0 })
    assert.deepEqual(rec.saved, JSON.parse(vor)['2026-04'].saved, 'gespeicherte Fassung bleibt')
    assert.equal(a.run(`rechneMonat(recDaten(readMonate()['2026-04']),cfg()).lz.zaTopfEnde`), za - 5.5)
    assert.equal(a.run('karfreitageOhneStunden().length'), 0)
  }
})

test('N1: nicht gelistet – Plan ohne ZA-Option, Wochenendtausch, von Hand „Frei“ ohne Plan, heutiger Plan', () => {
  const nicht = (dayMap, was) => { const a = ladeApp(); lege(a, 4, 2026, typeof dayMap === 'function' ? dayMap(a) : dayMap); assert.equal(a.run('karfreitageOhneStunden().length'), 0, was) }
  const frei = { mode: 'frei', stunden: 0, fahrzeit: 0 }
  nicht((a) => planAlt(a, [[4, 3]], '2026-03-31', 4, 2026, { za: false }), 'ohne ZA-Option sind auch andere Werktage frei')
  nicht({ '2026-04-02': mo(10, { tausch: true }), '2026-04-03': { ...frei, tausch: true }, '2026-04-04': { ...frei, tausch: true } }, '10/4')
  nicht({ '2026-04-01': { mode: 'buero', stunden: 8.25, fahrzeit: 0 }, '2026-04-02': frei, '2026-04-03': frei }, 'Büromonat ohne Plan')
  nicht({ '2026-04-14': mo(10), '2026-04-03': frei }, 'einzelner Tag ohne Nachbarn')
  nicht((a) => JSON.parse(a.run(`JSON.stringify(rhythmusMonat({seg:[[4,3]]},keyToDate('2026-03-30'),4,2026,{stunden:10,za:true},'AT',''))`)), 'heute trägt der Plan 5,5 h ein')
})

test('N3 (Logik): Karfreitage lassen sich einzeln setzen oder belassen', () => {
  const a = ladeApp()
  lege(a, 4, 2025, { '2025-04-18': null_h('za') }); lege(a, 4, 2026, { '2026-04-03': null_h('urlaub') }); lege(a, 3, 2027, { '2027-03-26': null_h('ruhe') })
  const offen = () => JSON.parse(a.run('JSON.stringify(karfreitageOffen().map(x=>x.tag))'))
  a.run(`karfreitageBestaetigen(['2026-04-03'])`)
  assert.deepEqual(offen(), ['2025-04-18', '2027-03-26'])
  a.run(`karfreitageBelassen(['2025-04-18'])`)
  assert.deepEqual(offen(), ['2027-03-26'])
  const std = (k, t) => a.run(`readMonate()['${k}'].draft.data.dayMap['${t}'].stunden`)
  assert.deepEqual([std('2025-04', '2025-04-18'), std('2026-04', '2026-04-03'), std('2027-03', '2027-03-26')], [0, 5.5, 0])
})

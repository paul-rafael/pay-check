// Differenzlauf gegen 3.14.0 ohne die geänderten Fälle; übersprungen, wenn die Git-Historie fehlt. Erfundene Monate.
// Ausgenommen: Karfreitag „Frei“ bei Montage außerhalb Österreichs und Monate mit reiner Auswahl
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { ladeApp } from './helpers.mjs'

let alt = null
try { alt = execFileSync('git', ['show', 'ea536944ffbbba7cd27b9fc25d2eb265b9098d18:index.html'], { maxBuffer: 1 << 25, stdio: ['ignore', 'pipe', 'ignore'] }).toString() } catch {}

// Je Durchlauf ein Monat samt Vormonat
const lauf=`(()=>{let s=31410001;const z=()=>(s=(s*48271)%2147483647)/2147483647,n=k=>Math.floor(z()*k),out=[]
 const arten=['frei','buero','homeoffice','montage','montage_reise','za','ruhe','urlaub']
 const laender=['AT','DE','CH','FR','ES','IT','HU']
 for(let i=0;i<1000;i++){
  localStorage.clear()
  const jahr=2024+n(4),kf=(()=>{const k=easterSunday(jahr);k.setDate(k.getDate()-2);return k})()
  const monat=z()<0.5?kf.getMonth()+1:1+n(12),land=z()<0.5?'AT':laender[n(7)],recs={}
  const tage=(m)=>{const d={};for(let t=1;t<=new Date(jahr,m,0).getDate();t++)if(z()<0.7){const mode=arten[n(8)],k=dateKey(new Date(jahr,m-1,t));d[k]={mode,stunden:mode==='frei'||z()<0.15?0:n(49)/4,fahrzeit:mode==='montage_reise'?n(9)/2:0};if(isMontageMode(mode)){d[k].land=land;d[k].region=land==='DE'&&z()<0.5?'BY':''};if(z()<0.05)d[k].tausch=true}
   const kk=dateKey(kf);if(kf.getMonth()+1===m&&z()<0.6)d[kk]={mode:['frei','za','urlaub','ruhe'][n(4)],stunden:0,fahrzeit:0}
   // der ausgenommene Fall: Karfreitag „Frei“ bei Montage außerhalb Österreichs
   if(land!=='AT'&&d[kk]&&d[kk].mode==='frei')d[kk]={mode:'za',stunden:5.5,fahrzeit:0}
   return d}
  const data=(m)=>({monat:m,jahr,grundgehalt:n(900000)/100,taggeld:n(60),zaTopfMax:n(100),zaTopfStart:n(60)-20,ruheStart:n(20),lehrling:z()<0.2,urlaubsgeldAktiv:z()<0.3,urlaubsgeldBetrag:n(15000),
    extras:z()<0.3?[{id:1,name:'x',betrag:n(3000),steuer:['stpfl','steuerfrei','begunstigt'][n(3)]}]:[],dayMap:tage(m),urlaubSatz:z()<0.5?n(10):null,urlaubDurchschnitt:null,...(z()<0.3?{bundesland:'W'}:{})})
  const prev=monat>1?monat-1:null
  for(const m of [prev,monat])if(m){const d=data(m);if(!monatHatInhalt(d))d.urlaubsgeldAktiv=true,d.urlaubsgeldBetrag=1000
    const rec={status:'offen',created:1,history:[],draft:{data:d,at:1}};if(z()<0.3){rec.status='gespeichert';rec.saved={data:d,erg:zusammenfassung(rechneMonat(d,cfg())),at:1}};recs[monatKey(m,jahr)]=rec}
  localStorage.setItem('lzr_monate',JSON.stringify(recs))
  const key=monatKey(monat,jahr),rec=readMonate()[key],d=recDaten(rec),res=rechneImJahr(d)
  ladeMonat(monat,jahr)
  out.push({erg:zusammenfassung(res),lz:res.lz,kf:karfreitageOhneStunden(),ue:uebertragVon(monat===12?1:monat+1,monat===12?jahr+1:jahr),veraltet:recVeraltet(rec),st:snapshot(),
    seite:['karfreitag-list','hinweise','uebertrag-box','vorlage-box','karfreitag-box'].map(x=>document.getElementById(x).textContent)})
 }
 return JSON.stringify(out)})()`
const S = { lzr_migriert_v2: true, lzr_settings: { _saved: 1, _hellV23: true, grundgehalt: 3000, taggeld: 20, zaTopfMax: 100 } }

test('Rechnung, Übertrag, Karfreitagsliste und Anzeige wie 3.14.0: 1.000 Monate (Startwert 31410001)', { skip: !alt }, () => {
  const lade = (quelle) => JSON.parse(ladeApp({ storage: S, quelle }).run(lauf))
  const neu = lade(), ref = lade(alt)
  assert.equal(neu.length, 1000)
  assert.ok(neu.reduce((s, x) => s + x.kf.length, 0) > 100, 'genug gelistete Karfreitage')
  neu.forEach((x, i) => assert.deepEqual(x, ref[i], 'Monat ' + i))
})

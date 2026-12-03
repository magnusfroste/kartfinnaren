/* verify.cjs – kontrollerar Kartfinnarens data, kartor och röst.
   Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const here = __dirname;
const sandbox = { window: {}, console };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(here, 'public/kartor.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(here, 'public/data.js'), 'utf8'), sandbox);
const D = sandbox.window.KF;
const KARTOR = sandbox.window.KARTOR;

let fel = 0;
const kolla = (ok, msg) => { if (!ok) { fel += 1; console.log('FEL:', msg); } };

kolla(D && Array.isArray(D.nivaer) && D.nivaer.length === 3, 'tre nivåer');
kolla(D.FIGURER === 5, 'fem frågor per nivå');

const allaNamn = [];
D.nivaer.forEach((nv, ni) => {
  const karta = (KARTOR[nv.karta] || {}).land;
  kolla(Array.isArray(karta) && karta.length > 0, `nivå ${ni + 1}: kartformer finns (${nv.karta})`);
  kolla(nv.markorer.length === 6, `nivå ${ni + 1}: sex markörer`);
  const bokstaver = nv.markorer.map(m => m.bokstav);
  kolla(new Set(bokstaver).size === 6, `nivå ${ni + 1}: unika bokstäver`);
  nv.markorer.forEach(m => {
    kolla(m.x >= 0 && m.x <= 1 && m.y >= 0 && m.y <= 1, `nivå ${ni + 1}: ${m.namn} inom kartan`);
    allaNamn.push(m.namn);
  });
  kolla(nv.uppgifter.length === 5, `nivå ${ni + 1}: fem uppgifter`);
  const targets = nv.uppgifter.map(u => u.target);
  kolla(new Set(targets).size === 5, `nivå ${ni + 1}: fem olika mål`);
  targets.forEach(t => {
    const m = nv.markorer.find(x => x.id === t);
    kolla(!!m, `nivå ${ni + 1}: målet ${t} finns som markör`);
  });
  nv.uppgifter.forEach((u, ui) => {
    const m = nv.markorer.find(x => x.id === u.target);
    if (!m) return;
    kolla(u.q.includes(m.namn) || (m.id === 'amazonas' && u.q.includes('Amazonfloden')),
      `nivå ${ni + 1} fråga ${ui + 1}: frågan namnger platsen`);
    kolla(u.q.trim().endsWith('?'), `nivå ${ni + 1} fråga ${ui + 1}: är en fråga`);
    kolla(u.bra.length > 20 && u.fel2.length > 20, `nivå ${ni + 1} fråga ${ui + 1}: förklaringar finns`);
    kolla(!/prick [A-F]\b/.test(u.q), `nivå ${ni + 1} fråga ${ui + 1}: avslöjar inte bokstaven`);
  });
});

kolla(new Set(allaNamn).size === allaNamn.length, 'inga dubblerade platsnamn');

/* varje markör ska ligga där den hör hemma: hav i vatten, övriga på land */
function inne(x, y, ring) {
  let c = false;
  for (let i = 0; i < ring.length; i += 1) {
    const x1 = ring[i][0], y1 = ring[i][1], x2 = ring[(i + ring.length - 1) % ring.length][0], y2 = ring[(i + ring.length - 1) % ring.length][1];
    if (((y1 > y) !== (y2 > y)) && (x < (x2 - x1) * (y - y1) / (y2 - y1) + x1)) c = !c;
  }
  return c;
}
D.nivaer.forEach((nv, ni) => {
  const kart = KARTOR[nv.karta] || {};
  nv.markorer.forEach(m => {
    const land = (kart.land || []).some(r => inne(m.x, m.y, r));
    if (m.hav) kolla(!land, `nivå ${ni + 1}: ${m.namn} ligger i vattnet`);
    else kolla(land, `nivå ${ni + 1}: ${m.namn} ligger på land`);
  });
});

/* rösten: varje mening appen säger ska ha en mp3 */
const stemmer = JSON.parse(fs.readFileSync(path.join(here, 'stemmer.json'), 'utf8'));
const lines = fs.readFileSync(path.join(here, 'public/ljud/lines.js'), 'utf8');
const ROST = JSON.parse(lines.slice(lines.indexOf('{'), lines.lastIndexOf('}') + 1));
const saknas = stemmer.filter(s => !ROST[s]);
kolla(saknas.length === 0, `rösttäckning: ${saknas.length} meningar saknar fil`);
stemmer.forEach(s => {
  const id = ROST[s];
  if (!id) return;
  const p = path.join(here, 'public/ljud', id + '.mp3');
  kolla(fs.existsSync(p) && fs.statSync(p).size > 400, `mp3 finns: ${s.slice(0, 40)}`);
});

/* ingen talsyntes någonstans i appens kod */
['public/app.js', 'public/data.js', 'public/index.html', 'public/ljud/rosten.js'].forEach(f => {
  const kod = fs.readFileSync(path.join(here, f), 'utf8');
  kolla(!kod.includes('speechSynthesis'), `${f}: ingen speechSynthesis`);
});

/* kartformen: alla punkter i 0..1 */
Object.keys(KARTOR).forEach(k => {
  ['land', 'granser', 'sjoar', 'floder'].forEach(del => {
    (KARTOR[k][del] || []).forEach(ring => ring.forEach(p => {
      kolla(p[0] >= 0 && p[0] <= 1 && p[1] >= 0 && p[1] <= 1, `${k}.${del}: punkt utanför kartan`);
    }));
  });
  kolla((KARTOR[k].land || []).length > 0, `${k}: landformer finns`);
});

console.log(`${stemmer.length} meningar, ${allaNamn.length} platser, ${Object.keys(KARTOR).length} kartor`);
console.log(fel === 0 ? '0 fel' : `${fel} fel`);
process.exit(fel ? 1 : 0);

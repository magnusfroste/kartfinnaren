/* app.js – Kartfinnaren. Namn och läge på geografiska objekt i Sverige, Europa
   och världen (Lgr22 GE.4-6.1.5). Kartan ritas i kod ur inbäddade koordinater,
   ingen bildfil, ingen talsyntes – bara förinspelade mp3-filer. */
(function () {
'use strict';
const D = window.KF;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 0, i: 0, stjarnor: [0, 0, 0], fel: 0, klar: false, ljud: true
};
let duckTimer = null;
let knappar = [];

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

function skicka(ev, extra) {
  if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
}

/* ---------- Kotten ----------
   Åk 4–6: no Kotten on the start screen or in the game – only a small official
   jublar.svg (Skolappar's picture, kept in kotten/) in the box between levels. */
function kotten() {
  return '';
}

/* ---------- canvas ---------- */
const farg = (namn, fallback) => getComputedStyle(document.documentElement)
  .getPropertyValue(namn).trim() || fallback;

let duk, ctx, karta;
const PAD = 34;

/* where the map goes on the canvas: a map with `aspekt` (width/height) keeps its shape
   and sits in the middle; older maps fill the canvas as before */
function ram(w, h, kart) {
  const aw = w - PAD * 2, ah = h - PAD * 2;
  const a = kart && kart.aspekt;
  if (!a || aw <= 0 || ah <= 0) return { ox: PAD, oy: PAD, mw: aw, mh: ah };
  const mw = Math.min(aw, ah * a), mh = mw / a;
  return { ox: PAD + (aw - mw) / 2, oy: PAD + (ah - mh) / 2, mw: mw, mh: mh };
}

function layout() {
  const r = karta.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  duk.width = Math.round(r.width * dpr);
  duk.height = Math.round(r.height * dpr);
  duk.style.width = r.width + 'px';
  duk.style.height = r.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  rita(r.width, r.height);
  placeraMarkorer(r.width, r.height);
}

function rita(w, h) {
  const n = D.nivaer[S.niva];
  const kart = (window.KARTOR || {})[n.karta] || {};
  const former = kart.land || [];
  const granser = kart.granser || [];
  const sjoar = kart.sjoar || [];
  const floder = kart.floder || [];
  const grann = kart.grann || [];
  const hav = farg('--hav', '#E4EFF2');
  const land = farg('--land', '#EFE7D4');
  const strand = farg('--strand', '#D6C9AE');

  ctx.fillStyle = hav;
  ctx.fillRect(0, 0, w, h);

  const r = ram(w, h, kart);
  const mw = r.mw, mh = r.mh;
  if (mw <= 0 || mh <= 0) return;
  const X = function (p) { return r.ox + p[0] * mw; };
  const Y = function (p) { return r.oy + p[1] * mh; };

  /* rutnät – en diskret hjälp att se läget */
  ctx.strokeStyle = 'rgba(47,110,98,.10)';
  ctx.lineWidth = 1;
  for (let k = 1; k < 4; k += 1) {
    ctx.beginPath(); ctx.moveTo(r.ox + mw * k / 4, r.oy); ctx.lineTo(r.ox + mw * k / 4, r.oy + mh); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.ox, r.oy + mh * k / 4); ctx.lineTo(r.ox + mw, r.oy + mh * k / 4); ctx.stroke();
  }

  /* grannländer – dämpade, så landet på kartan syns tydligt */
  ctx.fillStyle = 'rgba(214,201,174,.28)';
  ctx.strokeStyle = 'rgba(214,201,174,.9)';
  ctx.lineWidth = 1;
  ctx.lineJoin = 'round';
  grann.forEach(function (ring) {
    if (!ring.length) return;
    ctx.beginPath();
    ring.forEach(function (p, k) { if (k === 0) ctx.moveTo(X(p), Y(p)); else ctx.lineTo(X(p), Y(p)); });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = land;
  ctx.strokeStyle = strand;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  former.forEach(function (ring) {
    if (!ring.length) return;
    ctx.beginPath();
    ring.forEach(function (p, k) {
      const x = X(p), y = Y(p);
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  /* sjöar och floder */
  ctx.fillStyle = 'rgba(90,150,180,.55)';
  ctx.strokeStyle = 'rgba(90,150,180,.55)';
  sjoar.forEach(function (ring) {
    if (!ring.length) return;
    ctx.beginPath();
    ring.forEach(function (p, k) {
      const x = X(p), y = Y(p);
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
  });
  ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.004);
  ctx.lineCap = 'round';
  floder.forEach(function (seg) {
    if (seg.length < 2) return;
    ctx.beginPath();
    seg.forEach(function (p, k) {
      const x = X(p), y = Y(p);
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });

  /* landsgränser – tunna, så länderna går att känna igen */
  ctx.strokeStyle = 'rgba(44,42,38,.20)';
  ctx.lineWidth = 1.2;
  granser.forEach(function (ring) {
    if (ring.length < 2) return;
    ctx.beginPath();
    ring.forEach(function (p, k) {
      const x = X(p), y = Y(p);
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
  });
}

function placeraMarkorer(w, h) {
  const n = D.nivaer[S.niva];
  const r = ram(w, h, (window.KARTOR || {})[n.karta]);
  knappar.forEach(function (b) {
    const m = n.markorer.find(function (x) { return x.id === b.dataset.id; });
    b.style.left = (r.ox + m.x * r.mw) + 'px';
    b.style.top = (r.oy + m.y * r.mh) + 'px';
  });
}

/* ---------- uppgiftsflöde ---------- */
function niva() { return D.nivaer[S.niva]; }
function uppgift() { return niva().uppgifter[S.i]; }

function visaPrickar() {
  const p = $('#prickar');
  p.innerHTML = '';
  niva().uppgifter.forEach(function (_, k) {
    const i = document.createElement('i');
    if (k < S.i) i.className = 'gjord';
    if (k === S.i) i.className = 'nu';
    p.appendChild(i);
  });
}

function byggMarkorer() {
  const wrap = $('#markorer');
  wrap.innerHTML = '';
  knappar = [];
  niva().markorer.forEach(function (m) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mark';
    b.dataset.id = m.id;
    b.innerHTML = '<span class="bok">' + m.bokstav + '</span>';
    b.setAttribute('aria-label', 'Prick ' + m.bokstav);
    b.addEventListener('click', function () { tryck(m.id); });
    wrap.appendChild(b);
    knappar.push(b);
  });
}

function startaBild(tyst) {
  S.klar = false;
  S.fel = 0;
  clearTimeout(duckTimer);
  duckTimer = null;
  const u = uppgift();
  $('#fragText').textContent = D.fraga(u);
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  const kk = $('#kotte');
  kk.innerHTML = kotten('tanker'); kk.className = 'hopp';
  setTimeout(function () { kk.className = ''; }, 300);
  visaPrickar();
  byggMarkorer();
  layout();
  if (!tyst) tala(D.fraga(u));
}

function startaNiva(nr, tyst) {
  S.niva = nr;
  S.i = 0;
  skicka('level', nr + 1);
  $('#nivaKnapp').textContent = niva().namn;
  $('#ruta').hidden = true;
  $('#stjarnText').textContent = S.stjarnor[nr];
  startaBild(tyst);
  if (!tyst) tala(niva().intro);
}

function knappFor(id) {
  return knappar.find(function (b) { return b.dataset.id === id; });
}

function visaNamn(id, klass) {
  const b = knappFor(id);
  const m = niva().markorer.find(function (x) { return x.id === id; });
  if (!b || !m) return;
  if (b.querySelector('.namn')) return;
  const s = document.createElement('span');
  s.className = 'namn ' + (klass || '');
  s.textContent = m.namn;
  b.appendChild(s);
}

function tryck(id) {
  if (S.klar) return;
  const u = uppgift();
  const b = knappFor(id);
  if (id === u.target) {
    S.klar = true;
    if (S.fel === 0) {
      S.stjarnor[S.niva] += 1;
      $('#stjarnText').textContent = S.stjarnor[S.niva];
    }
    const txt = D.bra(u);
    $('#svarText').textContent = txt;
    $('#svarText').className = 'ratt';
    b.classList.add('ratt');
    visaNamn(id, 'ratt');
    const kk = $('#kotte');
    kk.innerHTML = kotten('firar'); kk.className = 'hopp';
    tala(txt);
    skicka('round_done', Math.round(((S.niva * D.FIGURER + S.i + 1) / (D.nivaer.length * D.FIGURER)) * 100));
    visaPrickar();
    stegaVidare(1900);
    return;
  }
  S.fel += 1;
  if (b) {
    b.classList.add('felval');
    setTimeout(function () { b.classList.remove('felval'); }, 600);
  }
  if (S.fel === 1) {
    const txt = D.fel1(niva());
    $('#svarText').textContent = txt;
    $('#svarText').className = '';
    tala(txt);
    return;
  }
  S.klar = true;
  const txt = D.fel2(u);
  $('#svarText').textContent = txt;
  $('#svarText').className = '';
  tala(txt);
  skicka('hint');
  knappar.forEach(function (x) { x.disabled = true; });
  const ratt = knappFor(u.target);
  if (ratt) {
    ratt.classList.add('pulse');
    visaNamn(u.target, '');
  }
  stegaVidare(2200);
}

function stegaVidare(extra) {
  duckTimer = setTimeout(function () {
    if ($('#spel').hidden || !S.klar) return;
    S.i += 1;
    if (S.i >= niva().uppgifter.length) return klartNiva();
    startaBild();
  }, extra);
}

function klartNiva() {
  const sista = S.niva === D.nivaer.length - 1;
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = '<img src="kotten/jublar.svg" alt="" width="72" height="72">';
  $('#rutaText').textContent = sista ? D.FRASER.klar : D.FRASER.klarniva;
  $('#rutaSiffra').textContent =
    'Du har ' + S.stjarnor.reduce(function (a, b) { return a + b; }, 0) + ' av ' +
    (D.nivaer.length * D.FIGURER) + ' stjärnor';
  $('#rutaKnapp').textContent = sista ? '↺' : '▶';
  tala(sista ? D.FRASER.klar : D.FRASER.klarniva);
}

/* ---------- start ---------- */
function starta() {
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  startaNiva(0);
  layout();
  tala(D.FRASER.start);
  skicka('round_start');
}

function init() {
  duk = $('#duk');
  ctx = duk.getContext('2d');
  karta = $('#karta');
  $('#kotte').innerHTML = kotten('glad');
  $('#startkotte').innerHTML = kotten('glad');

  $('#spela').addEventListener('click', starta);

  $('#nivaKnapp').addEventListener('click', function () {
    startaNiva((S.niva + 1) % D.nivaer.length, true);
  });

  $('#rutaKnapp').addEventListener('click', function () {
    const n2 = S.niva + 1;
    if (n2 >= D.nivaer.length) {
      S.stjarnor = [0, 0, 0];
      startaNiva(0, true);
    } else {
      startaNiva(n2, true);
    }
  });

  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', String(S.ljud));
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) {
      if (window.__rostStopp) window.__rostStopp();
      skicka('sound_off');
    }
  });

  document.addEventListener('keydown', function (ev) {
    if ($('#spel').hidden) return;
    if (ev.key >= '1' && ev.key <= '6') {
      const b = knappar[Number(ev.key) - 1];
      if (b && !b.disabled) b.click();
      ev.preventDefault();
    }
    if (ev.key === 'Enter' && !$('#ruta').hidden) { $('#rutaKnapp').click(); ev.preventDefault(); }
  });

  window.addEventListener('resize', function () { if (!$('#spel').hidden) layout(); });

  window.__game = {
    S: S, starta: starta, startaNiva: startaNiva, niva: niva,
    uppgift: uppgift, tryck: tryck, knappar: function () { return knappar; },
    kotten: kotten, D: D, rita: rita, layout: layout
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();

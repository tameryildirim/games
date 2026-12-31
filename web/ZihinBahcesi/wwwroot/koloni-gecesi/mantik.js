"use strict";
// Koloni Gecesi · saf oyun mantığı (DOM yok, rastgelelik yok: her şey tohumla belirlenir).
// Harita: 10 düğüm (oda/geçit/giriş), 13 tünel. Seviye (1–4) büyüdükçe düğümler ve tüneller açılır.
// Gece = sıra tabanlı simülasyon: oyuncu önce planlar (tünel kapat / karınca gönder, sınırlı hamle), sonra gece oynar.
// Çözücü (coz) tüm planları dener: her gecenin en az bir hayatta kalma planı olduğu üretimde KANITLANIR.
(function (kok) {
  const K = {};
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const popc = x => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
  function rng(x) { let a = x >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let y = Math.imul(a ^ (a >>> 15), 1 | a); y ^= y + Math.imul(y ^ (y >>> 7), 61 | y); return ((y ^ (y >>> 14)) >>> 0) / 4294967296; }; }
  const hash = (...a) => { let h = 2166136261 >>> 0; for (const v of a) { const s = String(v); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= 0x9e3779b9; h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };

  // ---------- harita ----------
  const HOME = 6, EGG = 8, DEPO = 5, KUYU = 9, TMAX = 18;
  const NODES = [
    { id: 0, ad: "on", tip: "giris", d: 0, x: 44, y: 34, lv: 1 },
    { id: 1, ad: "arka", tip: "giris", d: 0, x: 180, y: 34, lv: 4 },
    { id: 2, ad: "solg", tip: "gecit", d: 1, x: 44, y: 72, lv: 1 },
    { id: 3, ad: "ortag", tip: "gecit", d: 1, x: 112, y: 72, lv: 2 },
    { id: 4, ad: "sagg", tip: "gecit", d: 1, x: 180, y: 72, lv: 4 },
    { id: 5, ad: "ambar", tip: "ambar", d: 2, x: 44, y: 112, lv: 1 },
    { id: 6, ad: "nobet", tip: "nobet", d: 2, x: 112, y: 112, lv: 1 },
    { id: 7, ad: "mantar", tip: "oda", d: 2, x: 180, y: 112, lv: 3 },
    { id: 8, ad: "yumurta", tip: "yumurta", d: 3, x: 112, y: 152, lv: 1 },
    { id: 9, ad: "kuyu", tip: "oda", d: 3, x: 44, y: 152, lv: 3 }
  ];
  // sabit: kapatılamayan giriş tünelleri; yol: köşe noktaları (düğümden düğüme)
  const EDGES = [[0, 2, 1], [1, 4, 1], [2, 3], [3, 4], [2, 5], [3, 6], [4, 7], [5, 6], [6, 7], [6, 8], [5, 9], [9, 8], [7, 8]].map(([a, b, s]) => ({
    a, b, sabit: !!s, lv: Math.max(NODES[a].lv, NODES[b].lv), yol: null
  }));
  EDGES[12].yol = [[180, 112], [180, 152], [112, 152]]; // Mantar → Yumurta (L biçimli)
  const GRAF = [];
  function graf(lv) {
    lv = clamp(lv | 0, 1, 4);
    if (GRAF[lv]) return GRAF[lv];
    const aktifN = new Uint8Array(10), dugum = [];
    NODES.forEach(n => { if (n.lv <= lv) { aktifN[n.id] = 1; dugum.push(n.id); } });
    const kenar = [];
    EDGES.forEach((e, i) => { if (aktifN[e.a] && aktifN[e.b] && e.lv <= lv) kenar.push(i); });
    const adj = NODES.map(() => []);
    kenar.forEach(i => { const e = EDGES[i]; adj[e.a].push([e.b, i]); adj[e.b].push([e.a, i]); });
    adj.forEach(l => l.sort((p, q) => p[0] - q[0]));
    return (GRAF[lv] = { lv, dugum, aktifN, kenar, adj, girisler: dugum.filter(i => NODES[i].tip === "giris"), mumkun: kenar.filter(i => !EDGES[i].sabit) });
  }
  const seviye = n => n >= 10 ? 4 : n >= 6 ? 3 : n >= 3 ? 2 : 1;
  const hamle = n => 3 + (n >= 6 ? 1 : 0) + (n >= 15 ? 1 : 0);
  const kapasite = lv => [5, 6, 7, 8][clamp(lv, 1, 4) - 1];

  // ---------- karıncalar ----------
  const OZELLIK = { isci: { g: 1 }, guclu: { g: 2 }, cesur: { g: 1 }, tatli: { g: 1 }, kazici: { g: 1 }, hizli: { g: 1 } };
  const OZELLIKLER = Object.keys(OZELLIK);
  const ISIMLER = ["Fındık", "Kırıntı", "Pamuk", "Zeytin", "Çıtır", "Badem", "Minik", "Kestane", "Nane", "Tarçın", "Susam", "Mercimek", "Nohut", "Yosun", "Kiraz", "Toprak", "Kıvılcım", "Limon", "Bulut", "Karpuz", "Pırasa", "Çam", "Fıstık", "Zerdeçal"];
  const KISI_SAYISI = 8;
  const guc = a => OZELLIK[a.tr].g + clamp(Math.floor((a.zafer || 0) / 3), 0, 2);
  function yeniKarinca(kol, r, tr) {
    const kullanilan = new Set(kol.ants.map(a => a.ad));
    const bos = ISIMLER.filter(x => !kullanilan.has(x));
    const ad = bos.length ? bos[Math.floor(r() * bos.length)] : ISIMLER[Math.floor(r() * ISIMLER.length)] + " " + (kol.sid + 1);
    if (!tr) { const w = [["isci", 35], ["guclu", 15], ["cesur", 15], ["tatli", 12], ["kazici", 12], ["hizli", 11]]; let x = r() * 100; tr = "isci"; for (const [k, v] of w) { x -= v; if (x <= 0) { tr = k; break; } } }
    kol.sid++;
    return { id: kol.sid, ad, tr, kisi: Math.floor(r() * KISI_SAYISI), zafer: 0, dog: kol.n };
  }
  function kolOlustur(tohum) {
    const kol = { tohum: tohum >>> 0, n: 1, yiyecek: 2, sid: 0, ants: [], yuva: 1 };
    const r = rng(hash(tohum, "baslangic"));
    [["Fındık", "cesur", 0], ["Kırıntı", "guclu", 3], ["Pamuk", "tatli", 7]].forEach(([ad, tr, kisi]) => { kol.sid++; kol.ants.push({ id: kol.sid, ad, tr, kisi, zafer: 0, dog: 1 }); });
    r();
    return kol;
  }

  // ---------- yol bulma ----------
  // hedefe giden en kısa yol; kapalı tünel: bocek için geçilmez, ayı için 3 maliyet (kazar). Eşitlikte küçük numaralı oda.
  function adimBul(gr, from, to, mh, agirlikli) {
    const dist = new Int16Array(10).fill(999); dist[to] = 0;
    const ke = gr.kenar;
    for (let it = 0; it < 10; it++) {
      let ch = false;
      for (let j = 0; j < ke.length; j++) {
        const i = ke[j], e = EDGES[i], w = (mh >> i) & 1 ? (agirlikli ? 3 : 999) : 1;
        if (dist[e.a] + w < dist[e.b]) { dist[e.b] = dist[e.a] + w; ch = true; }
        if (dist[e.b] + w < dist[e.a]) { dist[e.a] = dist[e.b] + w; ch = true; }
      }
      if (!ch) break;
    }
    if (dist[from] >= 999 || from === to) return null;
    let best = null, bd = 9999;
    for (const [nb, ei] of gr.adj[from]) {
      const sealed = (mh >> ei) & 1, w = sealed ? (agirlikli ? 3 : 999) : 1, v = dist[nb] + w;
      if (v < bd) { bd = v; best = { node: nb, edge: ei, muhurlu: !!sealed }; }
    }
    return bd >= 999 ? null : best;
  }

  // ---------- simülasyon ----------
  // G: {graf, ants:[{id,tr,g}], threats:[{k,giris,hp,dmg,gecik}]}; muhur: kapalı tünel maskesi; yer[i]: karıncanın odası (-1 = nöbet odası)
  function simule(G, muhur, yer, kay) {
    const gr = G.graf, adj = gr.adj, ants = G.ants, nA = ants.length;
    const pos = new Int8Array(nA), st = new Uint8Array(nA), zaf = new Uint8Array(nA), neden = new Int8Array(nA);
    for (let i = 0; i < nA; i++) { pos[i] = yer && yer[i] >= 0 ? yer[i] : HOME; st[i] = 1; }
    let mh = muhur | 0, eggs = true, depoK = false, bitis = false, ziy = 0, ziyW = 0, ikna = false, yBocek = false, yAyi = false, sonT = 0;
    const th = G.threats.map(h => ({ k: h.k, node: -1, hp: h.hp, dmg: h.dmg, gecik: h.gecik, giris: h.giris, faz: 0, say: 0, kz: -1, sonuc: "", sulu: null }));
    const D = NODES.map(n => n.d);
    let cur = null;
    const ev = o => { if (cur) cur.ev.push(o); };
    function suEtki(h, n) {
      for (let i = 0; i < nA; i++) if (st[i] === 1 && pos[i] === n) { st[i] = 0; neden[i] = h.k === "su" ? 3 : 4; ev({ tip: "bogul", ant: i, node: n }); }
      if (n === EGG) { eggs = false; bitis = true; ev({ tip: "yumurtaSu", node: n }); }
      if (n === DEPO && !depoK) { depoK = true; ev({ tip: "ambarSu", node: n }); }
    }
    for (let t = 1; t <= TMAX && !bitis; t++) {
      cur = kay ? { t, ev: [] } : null;
      let canli = false;
      for (let hi = 0; hi < th.length && !bitis; hi++) {
        const h = th[hi];
        if (h.faz === 5) continue;
        if (t <= h.gecik) { canli = true; continue; }
        const su = h.k === "su" || h.k === "sel";
        if (t === h.gecik + 1) {
          canli = true; h.faz = 1;
          if (su) { const src = h.k === "su" ? h.giris : KUYU; h.sulu = new Uint8Array(10); h.sulu[src] = 1; h.node = src; ziy |= 1 << src; ev({ tip: "belirdi", h: hi, node: src }); suEtki(h, src); }
          else { h.node = h.giris; ziy |= 1 << h.giris; ziyW |= 1 << h.giris; ev({ tip: "belirdi", h: hi, node: h.node }); }
          continue;
        }
        canli = true;
        if (su) {
          const yeni = [];
          for (let n = 0; n < 10; n++) if (h.sulu[n]) for (const [nb, ei] of adj[n]) {
            if (h.sulu[nb] || ((mh >> ei) & 1)) continue;
            if (h.k === "su" ? D[nb] >= D[n] : D[nb] <= D[n]) if (yeni.indexOf(nb) < 0) yeni.push(nb);
          }
          if (!yeni.length) { h.faz = 5; h.sonuc = "durdu"; ev({ tip: "suDurdu", h: hi }); }
          else for (const nb of yeni) { h.sulu[nb] = 1; ziy |= 1 << nb; ev({ tip: "su", h: hi, node: nb }); suEtki(h, nb); if (bitis) break; }
          continue;
        }
        // yürüyen tehdit: önce savaş
        const here = [];
        for (let i = 0; i < nA; i++) if (st[i] === 1 && pos[i] === h.node) here.push(i);
        if (here.length) {
          if (h.k === "bocek" && h.hp <= 3) { const tt = here.find(i => ants[i].tr === "tatli"); if (tt !== undefined) { h.faz = 5; h.sonuc = "ikna"; ikna = true; zaf[tt] = 1; ev({ tip: "ikna", h: hi, ant: tt, node: h.node }); continue; } }
          let dm = 0;
          for (const i of here) dm += ants[i].g + (ants[i].tr === "cesur" && here.length === 1 ? 1 : 0);
          h.hp -= dm; ev({ tip: "vurus", h: hi, node: h.node, dm, hp: Math.max(0, h.hp), ants: here.slice() });
          if (h.hp <= 0) {
            h.faz = 5; h.sonuc = "yenildi"; for (const i of here) zaf[i] = 1;
            if (h.k === "bocek") yBocek = true; else yAyi = true;
            ev({ tip: "yenildi", h: hi, node: h.node }); continue;
          }
          const sira = here.slice().sort((p, q) => (ants[p].g - ants[q].g) || (p - q));
          let k = h.dmg;
          for (const i of sira) {
            if (k <= 0) break; k--;
            if (ants[i].tr === "hizli") { st[i] = 2; ev({ tip: "kacti", ant: i, node: h.node }); }
            else { st[i] = 0; neden[i] = h.k === "bocek" ? 1 : 2; ev({ tip: "oldu", ant: i, node: h.node, h: hi }); }
          }
          continue;
        }
        if (h.k === "bocek") {
          if (h.node === EGG) { eggs = false; bitis = true; h.faz = 5; h.sonuc = "yumurta"; ev({ tip: "yumurta", h: hi, node: h.node }); continue; }
          const s = adimBul(gr, h.node, EGG, mh, false);
          if (!s) { h.say++; ev({ tip: "tikali", h: hi, node: h.node }); if (h.say >= 2) { h.faz = 5; h.sonuc = "tikandi"; ev({ tip: "geri", h: hi, node: h.node }); } continue; }
          h.say = 0; h.node = s.node; ziy |= 1 << s.node; ziyW |= 1 << s.node; ev({ tip: "yuru", h: hi, node: s.node });
        } else {
          if (h.faz === 3) { h.say++; ev({ tip: "yiyor", h: hi, node: h.node }); if (h.say >= 2) { depoK = true; h.faz = 5; h.sonuc = "doydu"; ev({ tip: "doydu", h: hi, node: h.node }); } continue; }
          if (h.node === DEPO) { h.faz = 3; h.say = 1; ev({ tip: "yiyor", h: hi, node: h.node }); continue; }
          const s = adimBul(gr, h.node, DEPO, mh, true);
          if (!s) { h.faz = 5; continue; }
          if (s.muhurlu) {
            if (h.kz !== s.edge) { h.kz = s.edge; h.say = 0; }
            h.say++;
            if (h.say >= 2) { mh &= ~(1 << s.edge); h.say = 0; h.kz = -1; h.node = s.node; ziy |= 1 << s.node; ziyW |= 1 << s.node; ev({ tip: "kazdi", h: hi, node: s.node, edge: s.edge }); }
            else ev({ tip: "kaziyor", h: hi, node: h.node, edge: s.edge });
          } else { h.say = 0; h.node = s.node; ziy |= 1 << s.node; ziyW |= 1 << s.node; ev({ tip: "yuru", h: hi, node: s.node }); }
        }
      }
      sonT = t;
      if (kay) {
        const sulu = []; th.forEach(h => { if (h.sulu) for (let n = 0; n < 10; n++) if (h.sulu[n] && sulu.indexOf(n) < 0) sulu.push(n); });
        cur.mh = mh; cur.sulu = sulu; cur.th = th.map(h => ({ k: h.k, node: h.node, hp: Math.max(0, h.hp), faz: h.faz, sonuc: h.sonuc }));
        cur.ants = Array.from(pos).map((p, i) => ({ pos: p, st: st[i] }));
        kay.push(cur);
      }
      if (!canli) break;
    }
    const olu = [], kacti = [], zafer = [];
    for (let i = 0; i < nA; i++) { if (st[i] === 0) olu.push(i); else if (st[i] === 2) kacti.push(i); if (zaf[i] && st[i] !== 0) zafer.push(i); }
    const yildiz = eggs ? 1 + (olu.length === 0 ? 1 + (!depoK ? 1 : 0) : 0) : 0;
    return { eggs, depoK, olu, kacti, zafer, ikna, yBocek, yAyi, ziy, tur: sonT, yildiz, ziyW, neden: Array.from(neden), sonuc: th.map(h => h.sonuc) };
  }

  const maliyet = (G, muhur, yer) => {
    const s = popc(muhur | 0); let a = 0;
    if (yer) for (let i = 0; i < yer.length; i++) if (yer[i] >= 0 && yer[i] !== HOME) a++;
    return s + a - (G.kaz && s > 0 ? 1 : 0);
  };

  // ---------- çözücü ----------
  // Bütün plan kümesini (kapatılan tüneller × karınca yerleşimleri), hamle sınırı içinde dener.
  // Dönen: en iyi yıldız (en), o yıldıza en az hamle (m), hayatta kalmaya en az hamle (sv), plan, yıldız başına plan sayısı.
  function coz(G, ap, secenek) {
    const dur = secenek && secenek.dur, kota = (secenek && secenek.kota) || 1e9; let sayac = 0;
    const nA = G.ants.length, mum = G.graf.mumkun, say = [0, 0, 0, 0];
    const sinif = G.ants.map(a => a.tr + a.g);
    const en = { y: -1, m: 999, muhur: 0, yer: null }, sv = { m: 999, muhur: 0, yer: null };
    const tum = secenek && secenek.tum;
    const maxS = Math.min(ap + (G.kaz ? 1 : 0), mum.length, 4);
    const maskeler = [0];
    (function alt(basla, k, m) { if (k === maxS) return; for (let i = basla; i < mum.length; i++) { const x = m | (1 << mum[i]); maskeler.push(x); alt(i + 1, k + 1, x); } })(0, 0, 0);
    let dondu = false;
    function degerlendir(r, c, mask, yer) {
      say[r.yildiz]++; if (++sayac > kota) dondu = true;
      if (dur && r.yildiz >= dur) dondu = true;
      if (r.yildiz > en.y || (r.yildiz === en.y && c < en.m)) { en.y = r.yildiz; en.m = c; en.muhur = mask; en.yer = yer ? Array.from(yer) : null; }
      if (r.yildiz >= 1 && c < sv.m) { sv.m = c; sv.muhur = mask; sv.yer = yer ? Array.from(yer) : null; }
    }
    const yer = new Int8Array(nA).fill(-1);
    for (const mask of maskeler) {
      if (dondu) break;
      const s = popc(mask), cs = s - (G.kaz && s > 0 ? 1 : 0);
      if (cs > ap) continue;
      if (!tum && en.y === 3 && cs >= en.m && sv.m <= cs) continue;
      const r0 = simule(G, mask, null);
      degerlendir(r0, cs, mask, null);
      if (r0.yildiz === 3 && !tum) continue;
      const rb = ap - cs;
      if (rb <= 0) continue;
      const dom = []; let siginak = -1;
      if ((r0.ziy >> HOME) & 1) for (let n = 0; n < 10; n++) if (G.graf.aktifN[n] && n !== HOME && !((r0.ziy >> n) & 1)) { siginak = n; break; }
      for (let n = 0; n < 10; n++) { const w = ((r0.ziyW >> n) & 1) && G.graf.aktifN[n] && n !== HOME; if (n === siginak || w) dom.push(n); }
      if (!dom.length) continue;
      const rank = i => yer[i] < 0 ? -1 : dom.indexOf(yer[i]);
      (function dfs(i, kalan, adet) {
        if (dondu) return;
        if (i === nA) { if (adet) { const r = simule(G, mask, yer); degerlendir(r, cs + adet, mask, yer); } return; }
        const ayni = i > 0 && sinif[i] === sinif[i - 1], oncekiAtandi = ayni && yer[i - 1] >= 0;
        if (!oncekiAtandi) { yer[i] = -1; dfs(i + 1, kalan, adet); }
        if (kalan > 0) {
          const minR = ayni ? rank(i - 1) : -1;
          for (let d = Math.max(0, minR); d < dom.length; d++) {
            if (!tum && en.y === 3 && cs + adet + 1 >= en.m) break;
            yer[i] = dom[d]; dfs(i + 1, kalan - 1, adet + 1);
          }
          yer[i] = -1;
        }
      })(0, rb, 0);
    }
    return { kota: sayac > kota, en: en.y, par: en.m, hayatta: sv.m, plan: { muhur: en.muhur, yer: en.yer }, planHayatta: { muhur: sv.muhur, yer: sv.yer }, say };
  }

  // ---------- gece üretimi ----------
  const girdi = (ants, spec, lv) => ({ lv, graf: graf(lv), ants: ants.map(a => ({ id: a.id, tr: a.tr, g: guc(a) })), threats: spec.t, ap: spec.ap, kaz: ants.some(a => a.tr === "kazici") });
  function aday(tohum, n, d, lv, ap, ants) {
    const gs = ants.map(guc).sort((a, b) => b - a), sc = gs.reduce((s, x) => s + x, 0), top = k => gs.slice(0, Math.max(0, k)).reduce((s, x) => s + x, 0);
    const r = rng(hash(tohum, n, "g", d)), gr = graf(lv), yum = d >= 14 ? 1 + Math.floor((d - 14) / 5) : 0, art = d < 14 ? d % 5 : 0;
    if (n === 1) return { n, lv, ap, t: [{ k: "bocek", giris: 0, hp: 5, dmg: 1, gecik: 0 }] };
    const kinds = [["bocek", 45]];
    if (n >= 4) kinds.push(["su", 20]); if (n >= 6) kinds.push(["ayi", 20]); if (n >= 9 && lv >= 3) kinds.push(["sel", 15]);
    let c = n < 8 ? 1 : n < 16 ? (r() < .5 ? 2 : 1) : (r() < .35 ? 3 : 2);
    if (d >= 20) c = 1; else if (d >= 14) c = Math.min(c, 2);
    const t = [];
    const zorla = n === 4 ? "su" : n === 6 ? "ayi" : n === 9 && lv >= 3 ? "sel" : n === 2 ? "bocek" : null;
    for (let i = 0; i < c; i++) {
      let k = (i === 0 && zorla) ? zorla : null;
      if (!k) {
        const ok = kinds.filter(([x]) => !(x === "ayi" && t.some(q => q.k === "ayi")) && !(x === t[0]?.k && x !== "bocek" && i > 0));
        let x = r() * ok.reduce((s, q) => s + q[1], 0); k = "bocek"; for (const [kk, w] of ok) { x -= w; if (x <= 0) { k = kk; break; } }
      }
      const giris = gr.girisler[Math.floor(r() * gr.girisler.length)], gecik = i === 0 ? 0 : (i === 1 ? 1 + Math.floor(r() * 3) : 3 + Math.floor(r() * 3));
      let hp = 0, dmg = 1;
      if (k === "bocek") { hp = Math.round(.45 * sc + 1 + r() * 3) + art; dmg = 1 + (n >= 12 && r() < .4 ? 1 : 0); }
      else if (k === "ayi") { hp = top(ap - 1) + 1 - Math.floor(r() * 3) + (art > 2 ? 1 : 0); dmg = 2; }
      hp = Math.max(k === "bocek" || k === "ayi" ? 2 : 0, Math.min(k === "ayi" ? 12 : 10, hp) - yum);
      t.push({ k, giris, hp, dmg, gecik });
    }
    return { n, lv, ap, t };
  }
  // kol: {tohum, ants, ...}. Her zaman en az bir hayatta kalma planı olan bir gece döner (spec.hayatta ≤ ap).
  function geceUret(kol, n, secenek) {
    const lv = (secenek && secenek.lv) || seviye(n), ap = (secenek && secenek.ap) || hamle(n);
    const parHedef = clamp(1 + Math.floor(n / 6), 1, ap);
    for (let d = 0; d < 34; d++) {
      const spec = aday(kol.tohum, n, d, lv, ap, kol.ants), G = girdi(kol.ants, spec, lv);
      const ph = spec.t.some(x => x.k === "ayi") ? Math.max(1, parHedef - 1) : parHedef;
      if (ph > 1 ? coz(G, ph - 1, { dur: 3, kota: 7000 }).en === 3 : simule(G, 0, null).yildiz === 3) continue;   // fazla kolay: gereksiz
      const lim = d < 20 ? Math.min(ap, ph + 1) : ap;
      for (let b = ph; b <= lim; b++) {
        const c = coz(G, b, { dur: 3, kota: d < 20 ? 7000 : 40000 });
        if (c.en === 3) { spec.en = 3; spec.par = c.par; spec.plan = c.plan; spec.deneme = d; return spec; }
      }
    }
    // ikinci tur: zorluk hedefini bırak, yalnızca 3 yıldızlı bir plan olan en güçlü adayı al
    for (let d = 14; d < 20; d++) {
      const spec = aday(kol.tohum, n, d, lv, ap, kol.ants), G = girdi(kol.ants, spec, lv), c = coz(G, ap, { dur: 3, kota: 30000 });
      if (c.en === 3) { spec.en = 3; spec.par = c.par; spec.plan = c.plan; spec.deneme = 50 + d; return spec; }
    }
    // son çare: tek küçük böcek; bir karıncayı yumurta odasına koymak her zaman çözer
    const spec = { n, lv, ap, t: [{ k: "bocek", giris: 0, hp: 1, dmg: 1, gecik: 0 }] }, G = girdi(kol.ants, spec, lv);
    const c = coz(G, ap, { dur: 1 });
    spec.en = c.en; spec.par = c.par; spec.plan = c.plan; spec.deneme = 99;
    return spec;
  }

  // ---------- sabah: sonucu koloniye uygula ----------
  function uygula(kol, spec, sonuc) {
    const k = JSON.parse(JSON.stringify(kol)), rap = { olenler: [], dogan: null, siginan: [], yiyecek: 0, seviyeAtladi: false, hamleArti: false, cokus: false, veteran: [], yildiz: sonuc.yildiz, nedenler: {} };
    if (!sonuc.eggs) { rap.cokus = true; return { kol: k, rap }; }
    const eskiLv = seviye(k.n);
    const hayat = [];
    k.ants.forEach((a, i) => {
      if (sonuc.olu.indexOf(i) >= 0) { rap.olenler.push(Object.assign({}, a, { neden: sonuc.neden[i] })); return; }
      if (sonuc.zafer.indexOf(i) >= 0) { const e = guc(a); a.zafer = (a.zafer || 0) + 1; if (guc(a) > e) rap.veteran.push(a.ad); }
      hayat.push(a);
    });
    k.ants = hayat;
    const eski = k.yiyecek;
    let y = k.yiyecek;
    if (sonuc.depoK) y = spec.t.some(h => h.k === "ayi") ? 0 : Math.floor(y / 2);
    else y += 3;
    y += k.ants.filter(a => a.tr === "isci").length;
    const r = rng(hash(k.tohum, spec.n, "dogum"));
    const kapa = kapasite(seviye(k.n + 1));
    if (y >= 3 && k.ants.length < kapa) { y -= 3; const a = yeniKarinca(k, r); k.ants.push(a); rap.dogan = a; }
    if (k.ants.length < 2) { while (k.ants.length < 2) { const a = yeniKarinca(k, r); k.ants.push(a); rap.siginan.push(a); } }
    k.yiyecek = y; rap.yiyecek = y - eski;
    k.n += 1;
    rap.seviyeAtladi = seviye(k.n) > eskiLv;
    rap.hamleArti = hamle(k.n) > hamle(k.n - 1);
    return { kol: k, rap };
  }

  // ---------- günlük gece ve seri ----------
  const GUNLUK_KARINCALAR = [["Fındık", "cesur", 0], ["Kırıntı", "guclu", 3], ["Pamuk", "tatli", 7], ["Zeytin", "kazici", 6], ["Çıtır", "hizli", 1], ["Badem", "isci", 5]];
  function gunlukOlustur(tarih) {
    const h = hash("gunluk", tarih), kol = { tohum: h, n: 12, yiyecek: 3, sid: 0, ants: [], yuva: 1 };
    GUNLUK_KARINCALAR.forEach(([ad, tr, kisi]) => { kol.sid++; kol.ants.push({ id: kol.sid, ad, tr, kisi, zafer: 0, dog: 1 }); });
    const spec = geceUret(kol, 12 + (h % 9), { lv: 4, ap: 4 });
    return { kol, spec, tarih };
  }
  const pad = x => (x < 10 ? "0" : "") + x;
  const bugun = (d) => { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const gunNo = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : null; };
  function seriTamamla(seri, bg) {
    seri = Object.assign({ son: "", n: 0, en: 0 }, seri || {});
    if (seri.son === bg) return seri;
    const a = gunNo(seri.son), b = gunNo(bg);
    let n;
    if (a == null || b == null) n = 1;
    else if (b - a === 1) n = seri.n + 1;
    else if (b - a < 0) n = Math.max(1, seri.n);
    else n = 1;
    return { son: bg, n, en: Math.max(seri.en || 0, n) };
  }
  // ekranda gösterilen seri: bir günden fazla ara verildiyse 0 (kayıt silinmez, rekor kalır)
  function seriGoster(seri, bg) {
    if (!seri || !seri.son) return 0;
    const a = gunNo(seri.son), b = gunNo(bg);
    if (a == null || b == null) return 0;
    return b - a <= 1 ? seri.n : 0;
  }

  // ---------- kayıt doğrulama ----------
  function karincaDogrula(a) {
    if (!a || typeof a !== "object" || !OZELLIK[a.tr]) return null;
    return { id: clamp(a.id | 0, 1, 1e6), ad: String(a.ad || "Karınca").slice(0, 16), tr: a.tr, kisi: clamp(a.kisi | 0, 0, KISI_SAYISI - 1), zafer: clamp(a.zafer | 0, 0, 999), dog: clamp(a.dog | 0, 1, 1e6) };
  }
  function kolDogrula(k) {
    if (!k || typeof k !== "object" || !Array.isArray(k.ants)) return null;
    const ants = k.ants.map(karincaDogrula).filter(Boolean).slice(0, 8);
    if (ants.length < 1) return null;
    return { tohum: (k.tohum >>> 0) || 1, n: clamp(k.n | 0, 1, 99999), yiyecek: clamp(k.yiyecek | 0, 0, 999), sid: clamp(k.sid | 0, ants.reduce((m, a) => Math.max(m, a.id), 0), 1e6), ants, yuva: clamp(k.yuva | 0, 1, 99999) };
  }

  // ---------- önizleme (tehdit yolu / su sırası; savaş sonucunu göstermez) ----------
  function onizle(G, muhur) {
    const gr = G.graf, D = NODES.map(n => n.d);
    return G.threats.map(h => {
      if (h.k === "su" || h.k === "sel") {
        const src = h.k === "su" ? h.giris : KUYU, t = new Array(10).fill(-1); t[src] = 1; let cur = [src], tk = 1;
        while (cur.length) { tk++; const nx = []; for (const n of cur) for (const [nb, ei] of gr.adj[n]) if (t[nb] < 0 && !((muhur >> ei) & 1) && (h.k === "su" ? D[nb] >= D[n] : D[nb] <= D[n])) { t[nb] = tk; nx.push(nb); } cur = nx; }
        return { k: h.k, giris: src, sure: t };
      }
      const hedef = h.k === "bocek" ? EGG : DEPO, yol = [h.giris], kazma = []; let n = h.giris, mh = muhur | 0, tikali = false;
      for (let i = 0; i < 20 && n !== hedef; i++) {
        const s = adimBul(gr, n, hedef, mh, h.k === "ayi");
        if (!s) { tikali = true; break; }
        if (s.muhurlu) { kazma.push(s.edge); mh &= ~(1 << s.edge); }
        yol.push(s.node); n = s.node;
      }
      return { k: h.k, yol, kazma, tikali };
    });
  }

  Object.assign(K, { NODES, EDGES, HOME, EGG, DEPO, KUYU, TMAX, graf, seviye, hamle, kapasite, OZELLIK, OZELLIKLER, ISIMLER, KISI_SAYISI, guc, rng, hash, popc, clamp,
    kolOlustur, yeniKarinca, adimBul, simule, maliyet, coz, girdi, aday, geceUret, uygula, gunlukOlustur, bugun, gunNo, seriTamamla, seriGoster, kolDogrula, karincaDogrula, onizle, GUNLUK_KARINCALAR });
  kok.KOLONI = K;
})(typeof window !== "undefined" ? window : globalThis);

"use strict";
// Terazi Telaşı · SAF oyun mantığı (DOM yok, Math.random / Date / performance yok). Tarayıcıda global TTM, Node'da module.exports.
// İçerik: kurallar, zorluk profili, tohumlu üretici, DP çözücü, doğrulama, tam sayı tikli zaman motoru, skor, otopsi, politikalar, görev, kayıt temizleme.
// URETIM_SURUM üretici/profil değişirse artırılır; AYNI değişiklikte sw.js ONBELLEK sürümü ve test anlık görüntü karmaları güncellenir.
(function (kok) {
  const Z = typeof ZORLUK !== "undefined" ? ZORLUK : (typeof require === "function" ? require("./zorluk.js") : null);
  const SURUM = 1, URETIM_SURUM = 2, KAYIT_ANAHTAR = "terazi-telasi-v1", TOPLAM_BOLUM = 100, BOLGE_BOY = 20;
  const MEKANIKLER = ["iri", "balon", "tek", "gizli", "ikiz"];
  const PARAM = {
    ADIM: 20, KILIT: 780, ARA: 260, TAM_ARA: 380, ARA_IRI: 520, HAZIR: 1200, HAZIR_TEKRAR: 700, HIZLI_KAT: 6,
    TOLERANS: 120, ONKARAR_BEKLE: 260, HIZLI_KORUMA: 200, ONKARAR_BOLUM: 6, EGITIM_Y: 300, EGITIM_BEKLE: 3000, GOZ_SURE: 600,
    CARPAN_UST: 5, DENEME_UST: 300, KURAK: 6, KURAK_GEC: 4, GEC_DALGA: 9, SONSUZ_SINIR: 5, SONSUZ_ENAZ: 3, YAY_TABAN: 1300,
    PUAN: { kon: 10, hizli: 10, tam: 100, kilPayi: 25, donus: 50, bitis: 200, sonTam: 300 }
  };
  const ADIM = PARAM.ADIM;
  const KURGULAR = ["ayni", "merdiven", "yagmur"];
  const GUNLUK_BANT = [45, 8, 20, 40, 60, 80, 100];
  const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
  const nesneMi = o => o !== null && typeof o === "object" && !Array.isArray(o);

  const PENCERE = z => (z >= 5 ? 2 : z >= 3 ? 3 : 4);
  const GICIRTI = s => Math.max(s - 1, Math.ceil(0.75 * s));
  function esikler(eniyi) {
    const hedef = Math.floor((eniyi + 1) / 2), uc = Math.max(hedef, Math.floor((4 * eniyi + 2) / 5));
    return { hedef, iki: Math.ceil((hedef + uc) / 2), uc };
  }
  // Sonuç ekranı: bir üst yıldıza kaç tam denge kaldı (iki === uc ise 2. basamak yoktur, hedef 3 yıldızdır).
  function yildizaKalan(yildiz, tam, eniyi) {
    const E = esikler(eniyi), hed = (yildiz === 1 && E.iki > tam && E.iki < E.uc) ? E.iki : E.uc;
    return { n: hed === E.uc ? 3 : 2, k: Math.max(1, hed - tam) };
  }
  function yildizHesapla(tam, eniyi, devrildi) {
    const E = esikler(eniyi);
    if (devrildi || tam < E.hedef) return 0;
    return tam >= E.uc ? 3 : tam >= E.iki ? 2 : 1;
  }

  // ---------- rastgelelik ----------
  function tohum(metin) { let x = 0x811c9dc5; const s = String(metin); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193); } return x >>> 0; }
  function karma(a, b) { let h = (a ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (b >>> 0), 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16; return h >>> 0; }
  function rastgele(t) { let a = t >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));

  // ---------- profil ----------
  function profil(no) {
    const b = Z.bilgi(no, MEKANIKLER), etkin = Z.sec(b, 2);
    const zb = Math.round(b.z * 1000), zc = Math.min(400, zb), u = zc / 400;
    const has = id => etkin.indexOf(id) >= 0;
    const sinir = zb >= 320 ? 4 : zb >= 180 ? 5 : 6;
    const kurgu = no % 10 === 5 ? KURGULAR[Math.floor(no / 10) % 3] : null;
    const p = {
      no, z: b.z, zb, u, tur: b.tur, yeni: b.yeni, odak: b.odak, acik: b.acik, etkin,
      n: no <= 3 ? 6 + 2 * no : no <= 8 ? [18, 20, 20, 21, 22][no - 4] : 20 + Math.round(zc / 40), sinir,
      vmax: Math.min(sinir, zb >= 120 ? 5 : zb >= 48 ? 4 : 3),
      dusme: 1800 - 20 * Math.round(zc / 16), onizleme: has("tek") && !has("iri") ? 1 : 2, gizli: has("gizli"),
      iriSay: has("iri") ? (b.yeni === "iri" ? 1 : 1 + Math.floor(zc / 160)) : 0,
      balonOran: has("balon") ? .18 + .12 * u : 0, ikizOran: has("ikiz") ? .15 + .10 * u : 0, pSifir: .34 - .12 * u,
      kurgu, sabit: no === 1
    };
    if (no >= 4 && no <= 10 && !has("ikiz") && !has("iri")) { p.etkin = etkin.concat(["ikiz"]); p.ikizOran = no === 4 ? .22 : .14; if (no === 4) p.yeni = "ikiz"; }   // ilk kıvrım 4. bölümde: hafif mekanik (ikiz yük)
    if (kurgu) { p.iriSay = 0; p.ikizOran = 0; p.balonOran = kurgu === "yagmur" ? .5 : 0; p.gizli = false; p.onizleme = 2; p.etkin = []; }   // kurgu bölümlerinde gizli/iri/tek bileşimi yok
    return p;
  }
  function gunlukProfil(no, t) {
    const p = profil(no), r = rastgele(karma(t >>> 0, 0x67)), acik = p.acik.slice();
    const r0 = r(), band = GUNLUK_BANT.indexOf(no);   // Pzt 8 · Sal 20 · Çar 40 · Per 60 · Cum 80 · Cmt 100 · Paz 45
    const adet = Math.min(acik.length, band === 1 ? 0 : band === 2 ? 0 : band === 3 || band === 4 || band === 0 ? 1 : band === 5 ? (r0 < .5 ? 1 : 2) : band === 6 ? 2 : Math.floor(r0 * 3));
    for (let i = acik.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const x = acik[i]; acik[i] = acik[j]; acik[j] = x; }
    let etkin = acik.slice(0, adet);
    if (etkin.indexOf("gizli") >= 0 && etkin.indexOf("tek") >= 0) etkin = etkin.filter(x => x !== "tek");
    const has = id => etkin.indexOf(id) >= 0, u = p.u, zc = Math.min(400, p.zb);
    p.etkin = etkin; p.yeni = null; p.odak = null; p.kurgu = null; p.sabit = false;
    p.onizleme = has("tek") ? 1 : 2; p.gizli = has("gizli");
    p.iriSay = has("iri") ? 1 + Math.floor(zc / 160) : 0;
    p.balonOran = has("balon") ? .18 + .12 * u : 0; p.ikizOran = has("ikiz") ? .15 + .10 * u : 0;
    p.dusme = Math.max(p.dusme, 1500 - 20 * Math.round(no / 5), 1300);   // gün bandı kolaysa daha yavaş; her durumda ≥1300 (kilit ≥1 sn)
    return p;
  }
  // mx: oyuncunun ulaştığı en yüksek bölüm; mekanikler kampanyadaki açılış eşikleriyle (21 balon, 41 sis, 61 gizli, 81 ikiz) aynı sırayla açılır.
  function sonsuzProfil(i, dusme0, mx) {
    mx = mx == null ? 100 : mx;
    const gizli = mx >= 61 && i >= 8 && i % 4 === 0, tek = !gizli && mx >= 41 && i >= 6 && i % 2 === 0, bal = mx >= 21 && i >= 2, ikz = mx >= 81 && i >= 4;
    const zor = Math.min(1, i / 10);
    return { no: i, n: 12 + Math.min(6, Math.floor(i / 2)), sinir: PARAM.SONSUZ_SINIR, vmax: Math.min(5, 3 + Math.floor(i / 2)), dusme: Math.max(900, dusme0 - 100 * i), onizleme: tek ? 1 : 2, gizli,
      iriSay: 0, balonOran: bal ? .2 + .1 * zor : 0, ikizOran: ikz ? .15 + .1 * zor : 0, pSifir: .28 - .08 * zor, kurgu: null, sabit: false, etkin: [], yeni: null };
  }

  // ---------- üretim (kesin RNG tüketim sırası; şartname § 5.3) ----------
  const SABIT = [[2, 1, 1], [2, -1, 1], [3, 1, -1], [3, -1, -1]];   // [v, ref, yan0]
  function kur(p, t0) {
    const N = p.kurgu === "ayni" ? p.n - p.n % 2 : p.kurgu === "merdiven" ? p.n - p.n % 3 : p.n;
    const r = rastgele(t0), S = p.sinir, L = [];
    if (p.kurgu === "ayni") {
      const v = ri(r, 2, Math.min(3, p.vmax));
      for (let i = 0; i < N; i++) L.push({ tip: "agirlik", e: v, a: 0, b: 0, yan0: r() < .5 ? -1 : 1, ref: i % 2 ? -1 : 1 });
      return L;
    }
    if (p.kurgu === "merdiven") {
      for (let i = 0; i < N; i++) L.push({ tip: "agirlik", e: i % 3 + 1, a: 0, b: 0, yan0: r() < .5 ? -1 : 1, ref: i % 3 === 2 ? -1 : 1 });
      return L;
    }
    const iriYer = [];
    for (let den = 0; iriYer.length < p.iriSay && den < 50; den++) { const i = ri(r, 4, N - 5); if (iriYer.every(j => Math.abs(j - i) >= 4)) iriYer.push(i); }
    let ref = 0, once = 0;
    for (let i = 0; i < N; i++) {
      if (p.sabit && i < SABIT.length) { const s = SABIT[i]; once = ref; ref += s[1] * s[0]; L.push({ tip: "agirlik", e: s[0], a: 0, b: 0, yan0: s[2], ref: s[1] }); continue; }
      const kalan = N - i; let tip = "agirlik", e = 0, yan = 1, a = 0, b2 = 0;
      const x = r();   // tür zarı: her zaman 1 çekiliş
      if (iriYer.indexOf(i) >= 0 && Math.abs(ref) >= 1) { tip = "iri"; e = S + ri(r, 1, Math.min(3, Math.abs(ref))); yan = ref > 0 ? -1 : 1; }
      else if (kalan === 1) { e = Math.abs(ref); yan = ref > 0 ? -1 : 1; if (e < 1 || e > p.vmax) return null; }
      else {
        if (kalan > 3 && x < p.balonOran) tip = "balon"; else if (kalan > 3 && x < p.balonOran + p.ikizOran) tip = "ikiz";
        const sonraIri = iriYer.indexOf(i + 1) >= 0, aday = [];
        for (let v = 1; v <= p.vmax; v++) for (let si = 0; si < 2; si++) {
          const s = si ? -1 : 1, n2 = ref + s * v;
          if (Math.abs(n2) > S) continue;
          if (kalan === 2 && (n2 === 0 || Math.abs(n2) > p.vmax)) continue;
          if (sonraIri && n2 === 0) continue;
          if (i >= 2 && Math.abs(L[i - 1].e) === v && Math.abs(L[i - 2].e) === v) continue;
          aday.push([v, s, n2]);
        }
        if (!aday.length) return null;
        const sifir = aday.filter(q => q[2] === 0), diger = aday.filter(q => q[2] !== 0);
        const tekYuk = i >= 1 && once === 0;
        let sec;
        if (sifir.length && kalan > 2 && r() < (tekYuk ? p.pSifir : 2 * p.pSifir)) sec = sifir[ri(r, 0, sifir.length - 1)];
        else { const h = diger.length ? diger : aday; sec = h[ri(r, 0, h.length - 1)]; }
        e = sec[0]; yan = sec[1];
        if (tip === "balon") { e = -e; yan = -yan; }
        if (tip === "ikiz") { b2 = ri(r, 1, 9 - e); a = b2 + e; }
      }
      once = ref; ref += yan * e;
      L.push({ tip, e, a, b: b2, yan0: r() < .5 ? -1 : 1, ref: yan });
    }
    return ref === 0 ? L : null;
  }

  // ---------- DP ve politikalar ----------
  // g[k][d]: k yük konduktan sonra fark d iken sona kadar devrilmeden toplanabilecek en çok tam denge (−1 = mahkûm). d, −S…S (negatif indisler de geçerli).
  function cozumDizi(L, S, sonSifir) {
    const N = L.length, g = new Array(N + 1);
    let satir = []; for (let d = -S; d <= S; d++) satir[d] = sonSifir ? (d === 0 ? 0 : -1) : 0;
    g[N] = satir;
    for (let k = N - 1; k >= 0; k--) {
      satir = []; const e = L[k].e, alt = g[k + 1];
      for (let d = -S; d <= S; d++) {
        let en = -1;
        for (let si = 0; si < 2; si++) { const n2 = d + (si ? -e : e); if (n2 > S || n2 < -S) continue; const a = alt[n2]; if (a < 0) continue; const v = a + (n2 === 0 ? 1 : 0); if (v > en) en = v; }
        satir[d] = en;
      }
      g[k] = satir;
    }
    return g;
  }
  function cozum(plan, opt) { const S = opt && opt.sinir != null ? opt.sinir : plan.sinir; return cozumDizi(plan.dizi, S, !!(opt && opt.sonSifir)); }
  const eniyi = plan => cozum(plan)[0][0];
  function kesinDizi(L, S, k, d, m) {
    if (m === 0 || k >= L.length) return false;
    for (let si = 0; si < 2; si++) { const n2 = d + (si ? -1 : 1) * L[k].e; if (Math.abs(n2) <= S && !kesinDizi(L, S, k + 1, n2, m - 1)) return false; }
    return true;
  }
  function enCokDizi(L, S, k, d, m) {
    if (m === 0 || k >= L.length) return 0;
    let b = -1;
    for (let si = 0; si < 2; si++) { const n2 = d + (si ? -1 : 1) * L[k].e; if (Math.abs(n2) > S) continue; const a = enCokDizi(L, S, k + 1, n2, m - 1); if (a >= 0) b = Math.max(b, a + (n2 === 0 ? 1 : 0)); }
    return b;
  }
  function adilDizi(L, S, P, g) {
    const N = L.length; let ulas = [0];
    for (let k = 0; k < N; k++) {
      const yeni = [];
      for (const d of ulas) {
        if (g[k][d] < 0) continue;
        for (let si = 0; si < 2; si++) {
          const n2 = d + (si ? -1 : 1) * L[k].e; if (Math.abs(n2) > S) continue;
          if (g[k + 1][n2] < 0) { if (!kesinDizi(L, S, k + 1, n2, P)) return { ok: false, k, d }; }
          else if (yeni.indexOf(n2) < 0) yeni.push(n2);
        }
      }
      ulas = yeni;
    }
    return { ok: true };
  }
  const adil = (plan, g) => adilDizi(plan.dizi, plan.sinir, plan.onizleme, g || cozum(plan));
  function politikaDizi(L, S, P, ad, g) {
    let d = 0;
    if (ad === "referans") return L.map(it => it.ref);
    if (ad === "hafif") return L.map(it => { const a = Math.abs(d + it.e), b = Math.abs(d - it.e); const s = a < b ? 1 : b < a ? -1 : it.yan0; d += s * it.e; return s; });
    if (ad === "eniyi") {
      g = g || cozumDizi(L, S, false);
      return L.map((it, k) => {
        let en = -2, sec = it.ref;
        for (const s of [it.ref, -it.ref]) { const n2 = d + s * it.e; if (Math.abs(n2) > S || g[k + 1][n2] < 0) continue; const v = g[k + 1][n2] + (n2 === 0 ? 1 : 0); if (v > en) { en = v; sec = s; } }
        d += sec * it.e; return sec;
      });
    }
    // ufuk: görünen yüklerle açgözlü planlama
    return L.map((it, k) => {
      let sec = [];
      for (let si = 0; si < 2; si++) { const s = si ? -1 : 1, n2 = d + s * it.e; if (Math.abs(n2) > S || kesinDizi(L, S, k + 1, n2, P)) continue; sec.push([s, n2, (n2 === 0 ? 1 : 0) + enCokDizi(L, S, k + 1, n2, P)]); }
      if (!sec.length) sec = [[it.yan0, d + it.yan0 * it.e, 0]];
      sec.sort((a, b) => b[2] - a[2] || Math.abs(a[1]) - Math.abs(b[1]) || b[0] - a[0]);
      d = sec[0][1]; return sec[0][0];
    });
  }
  const politika = (plan, ad) => politikaDizi(plan.dizi, plan.sinir, plan.onizleme, ad);

  // ---------- kural çekirdeği (motor ve zamansız oyna aynı işlevi kullanır) ----------
  // D: { d, sinir, tam, zincir, bos, kurak, enZincir, puan, kilPayi, donus, serit, sonsuz }
  function kural(D, e, yan, hizli, out) {
    const once = D.d, d = once + yan * e, P = PARAM.PUAN;
    D.d = d;
    if (Math.abs(d) > D.sinir) { D.serit += "r"; return "devrildi"; }
    if (!D.sonsuz) D.puan += P.kon + (hizli ? P.hizli : 0);
    if (d === 0) {
      const donus = Math.abs(once) === D.sinir;
      D.zincir = D.zincir >= 1 && D.bos <= PENCERE(D.zincir) - 1 ? D.zincir + 1 : 1;
      if (donus) { D.zincir += 1; D.donus += 1; D.puan += P.donus; if (out) out.push({ tur: "donus" }); }
      D.bos = 0; D.tam += 1; D.enZincir = Math.max(D.enZincir, D.zincir);
      const carpan = Math.min(PARAM.CARPAN_UST, D.zincir), puan = P.tam * carpan;
      D.puan += puan; D.serit += "g";
      if (out) out.push({ tur: "tam", zincir: D.zincir, carpan, puan, adet: D.tam });
      if (D.sonsuz) { D.kurak = 0; if (D.sinir < PARAM.SONSUZ_SINIR) { D.sinir += 1; if (out) out.push({ tur: "genisledi", sinir: D.sinir }); } }
      return "tam";
    }
    if (Math.abs(d) === D.sinir) { D.kilPayi += 1; D.puan += P.kilPayi; D.serit += "y"; if (out) out.push({ tur: "kilPayi", d }); }
    else D.serit += "w";
    D.bos += hizli ? .5 : 1;   // hızlı bırakılan yük fitili yarım yakar: karar anında ▼ artık tamamen risksiz değil
    if (D.zincir >= 1 && D.bos >= PENCERE(D.zincir)) { D.zincir = 0; if (out) out.push({ tur: "zincirBitti" }); }
    if (D.sonsuz) {
      D.kurak += 1;
      if (D.kurak >= (D.kurakUst || PARAM.KURAK) && D.sinir > PARAM.SONSUZ_ENAZ && Math.abs(d) <= D.sinir - 1) { D.sinir -= 1; D.kurak = 0; if (out) out.push({ tur: "daraldi", sinir: D.sinir }); }
    }
    return "kon";
  }
  const yeniD = (sinir, sonsuz) => ({ d: 0, sinir, tam: 0, zincir: 0, bos: 0, kurak: 0, enZincir: 0, puan: 0, kilPayi: 0, donus: 0, serit: "", sonsuz: !!sonsuz });
  function oynaDizi(L, S, secimler, hizlilar, hedef, sonsuz) {
    const D = yeniD(S, sonsuz), izler = []; let hizli = 0;
    for (let k = 0; k < L.length; k++) {
      const s = secimler[k] === -1 ? -1 : secimler[k] === 1 ? 1 : L[k].yan0, h = !!(hizlilar && hizlilar[k]);
      if (h) hizli++;
      const r = kural(D, L[k].e, s, h, null); izler.push(D.d);
      if (r === "devrildi") return { devrildi: true, k, d: D.d, tam: D.tam, puan: D.puan, enZincir: D.enZincir, kilPayi: D.kilPayi, donus: D.donus, izler, serit: D.serit, sonTam: false, hizli, basari: false };
    }
    const sonTam = L.length > 0 && D.d === 0, basari = hedef == null ? true : D.tam >= hedef;
    if (basari && !sonsuz) D.puan += PARAM.PUAN.bitis + (sonTam ? PARAM.PUAN.sonTam : 0);
    return { devrildi: false, k: L.length, d: D.d, tam: D.tam, puan: D.puan, enZincir: D.enZincir, kilPayi: D.kilPayi, donus: D.donus, izler, serit: D.serit, sonTam, hizli, basari };
  }
  const oyna = (plan, secimler, hizlilar) => oynaDizi(plan.dizi, plan.sinir, secimler, hizlilar, plan.hedef, plan.mod === "sonsuz");

  // ---------- plan kurma ----------
  function dondur(plan) { plan.dizi.forEach(Object.freeze); Object.freeze(plan.dizi); Object.freeze(plan.etkin); return Object.freeze(plan); }
  function planYap(p, mod, t0, L, deneme, ek) {
    const plan = { v: 1, us: URETIM_SURUM, mod, no: p.no, tohum: t0 >>> 0, sinir: p.sinir, vmax: p.vmax, onizleme: p.onizleme, gizli: !!p.gizli, dusme: p.dusme,
      etkin: (p.etkin || []).slice(), yeni: p.yeni || null, kurgu: p.kurgu || null, sabit: !!p.sabit,
      onKarar: mod === "bolum" ? p.no >= PARAM.ONKARAR_BOLUM : mod !== "demo", n: L.length, dizi: L, deneme };
    if (mod !== "sonsuz") {
      const en = cozumDizi(L, p.sinir, false)[0][0], E = esikler(en);
      plan.eniyi = en; plan.hedef = E.hedef; plan.iki = E.iki; plan.uc = E.uc;
      plan.gorev = mod === "bolum" && p.no > 10 ? gorevSec(plan) : null;
    }
    if (ek) Object.assign(plan, ek);
    return dondur(plan);
  }
  function xxOran(L) {
    let ref = 0, bas = -1, xx = 0, rt = 0;
    for (let i = 0; i < L.length; i++) { if (ref === 0) bas = i; ref += L[i].ref * L[i].e; if (ref === 0) { rt++; if (i - bas === 1 && Math.abs(L[i].e) === Math.abs(L[bas].e)) xx++; } }
    return { xx, rt };
  }
  function kabul(p, L) {   // bölüm / günlük kabul koşulları; döner: null (kabul) ya da ret nedeni
    const S = p.sinir, g = cozumDizi(L, S, false), en = g[0][0];
    if (en < Math.max(3, Math.floor(p.n / 6))) return "g5";
    if (L.filter(x => x.tip === "iri").length < Math.min(1, p.iriSay)) return "iri";
    if (!adilDizi(L, S, p.onizleme, g).ok) return "g3";
    if (p.kurgu === "ayni" || p.kurgu === "merdiven") return null;
    const E = esikler(en);
    if (!p.sabit) { const q = xxOran(L); if (q.xx * 100 > 35 * q.rt) return "xx"; }
    const h = oynaDizi(L, S, politikaDizi(L, S, p.onizleme, "hafif"), null, E.hedef);
    if (!h.devrildi && (h.tam < E.hedef || (p.no > 10 && h.tam >= E.uc))) return "g6";
    if (p.no <= 10) { const u = oynaDizi(L, S, politikaDizi(L, S, p.onizleme, "ufuk"), null, E.hedef); if (u.devrildi || u.tam < E.uc) return "g6u"; }
    if (p.no > 10 && p.vmax >= S - 1) { if (cozumDizi(L, S - 2, false)[0][0] >= en) return "g7"; }
    return null;
  }
  function yedekDizi(p) {
    const L = [], n = p.n; let k = 0;
    const ekle = (v, ref) => L.push({ tip: "agirlik", e: v, a: 0, b: 0, yan0: L.length % 2 ? -1 : 1, ref });
    if (n % 2) { ekle(1, 1); ekle(2, 1); ekle(3, -1); }
    while (L.length < n) { const v = 1 + k % p.vmax; ekle(v, 1); ekle(v, -1); k++; }
    return L;
  }
  const yedekPlan = (p, mod, t0) => planYap(p, mod || "bolum", t0 || 0, yedekDizi(p), PARAM.DENEME_UST, { yedek: true });
  function uretP(p, t0, mod) {
    for (let den = 0; den < PARAM.DENEME_UST; den++) {
      const s = den === 0 ? t0 >>> 0 : (t0 ^ Math.imul(den, 0x9e3779b9)) >>> 0;
      const L = kur(p, s); if (!L) continue;
      if (mod === "sonsuz") return planYap(p, mod, t0, L, den);
      if (kabul(p, L)) continue;
      return planYap(p, mod, t0, L, den);
    }
    if (mod === "sonsuz") { const q = Object.assign({}, p, { vmax: Math.min(p.vmax, 3) }); return planYap(p, mod, t0, yedekDizi(q), PARAM.DENEME_UST, { yedek: true }); }
    return yedekPlan(p, mod, t0);
  }
  const uretOnbellek = {};
  function uret(no) {
    const n = sinirla(Math.floor(Number(no)) || 1, 1, 100000);
    if (!uretOnbellek[n]) uretOnbellek[n] = uretP(profil(n), tohum("terazi-telasi|bolum|" + n), "bolum");
    return uretOnbellek[n];
  }
  const gunlukUret = (t, no) => uretP(gunlukProfil(no, t >>> 0), t >>> 0, "gunluk");
  const sonsuzParca = (t, i, dusme0, mx) => uretP(sonsuzProfil(i, dusme0, mx), karma(t >>> 0, i), "sonsuz");
  const planOzet = plan => plan.n + "|" + plan.sinir + "|" + plan.onizleme + "|" + (plan.gizli ? 1 : 0) + "|" + plan.dusme + "|" +
    plan.dizi.map(x => x.tip.slice(0, 2) + x.e + ":" + x.a + ":" + x.b + ":" + x.yan0 + ":" + x.ref).join(",");

  // ---------- görev ----------
  const GOREVLER = ["hizli5", "zincir3", "sinirsiz", "sonTam"];
  function gorevSec(plan) {
    const aday = plan.no >= 20 ? ["hizli5"] : [], L = plan.dizi, S = plan.sinir;
    if (oynaDizi(L, S, politikaDizi(L, S, plan.onizleme, "eniyi"), null, plan.hedef).enZincir >= 3) aday.push("zincir3");
    if (S >= 2 && cozumDizi(L, S - 1, false)[0][0] >= plan.hedef) aday.push("sinirsiz");
    if (cozumDizi(L, S, true)[0][0] >= plan.hedef) aday.push("sonTam");
    if (!aday.length) return null;
    return aday[Math.floor(rastgele(karma(plan.tohum, 0x6f))() * aday.length)];
  }
  function gorevTamam(id, o) {
    if (!o || !o.basari) return false;
    return id === "hizli5" ? o.hizli >= 5 : id === "zincir3" ? o.enZincir >= 3 : id === "sinirsiz" ? o.kilPayi === 0 : id === "sonTam" ? o.sonTam === true : false;
  }

  // ---------- doğrulama ----------
  function dusmeYuk(plan, i) {
    const y = plan.dizi[i];
    if (plan.mod === "sonsuz" || plan.mod === "demo") return (y && y.dusme) || plan.dusme;
    const n = plan.dizi.length;
    if (i >= n - Math.floor(n / 3)) return Math.min(plan.dusme, Math.max(PARAM.YAY_TABAN, Math.round(plan.dusme * 17 / 400) * 20));
    return plan.dusme;
  }
  function dogrula(plan) {
    const H = [], L = plan && plan.dizi, hata = m => H.push(m);
    if (!plan || !Array.isArray(L)) return { tamam: false, hatalar: ["plan yok"] };
    const S = plan.sinir, n = L.length, vmax = plan.vmax || S, sonsuz = plan.mod === "sonsuz";
    if (plan.n !== n) hata("n");
    L.forEach((y, i) => {
      const m = Math.abs(y.e);
      if (y.yan0 !== 1 && y.yan0 !== -1) hata("yan0 " + i);
      if (y.ref !== 1 && y.ref !== -1) hata("ref " + i);
      if (y.tip === "agirlik") { if (!(y.e >= 1 && y.e <= vmax)) hata("agirlik " + i); }
      else if (y.tip === "iri") { if (sonsuz) hata("sonsuz iri"); if (!(y.e >= S + 1 && y.e <= S + 3)) hata("iri e " + i); if (i < 4 || i > n - 5) hata("iri yer " + i); }
      else if (y.tip === "balon") { if (!(y.e < 0 && m <= vmax)) hata("balon " + i); }
      else if (y.tip === "ikiz") { if (!(y.a - y.b === y.e && y.b >= 1 && y.b < y.a && y.a <= 9 && y.e <= vmax)) hata("ikiz " + i); }
      else hata("tip " + i);
      if (sonsuz && m > 5) hata("sonsuz e " + i);
      // üçleme: üretici yalnız serbest seçimde eler; zorunlu son yük ve iri yük muaftır (hakem proto4 ile aynı)
      if (plan.kurgu !== "ayni" && !plan.yedek && i >= 2 && i < n - 1 && y.tip !== "iri" && Math.abs(L[i - 1].e) === m && Math.abs(L[i - 2].e) === m) hata("ucleme " + i);
      const kilitMs = Math.ceil(dusmeYuk(plan, i) / ADIM * 39 / 50) * ADIM;
      if (kilitMs < (sonsuz ? 700 : 1000)) hata("g4 " + i);
    });
    if (sonsuz) return { tamam: !H.length, hatalar: H };
    const g = cozumDizi(L, S, false);
    if (g[0][0] < 0) hata("g1");
    let R = [0];
    for (let k = 0; k < n; k++) { const Y = []; for (const d of R) for (const s of [1, -1]) { const n2 = d + s * L[k].e; if (Math.abs(n2) <= S && Y.indexOf(n2) < 0) Y.push(n2); } R = Y; }
    if (R.indexOf(0) < 0) hata("g2");
    let ref = 0; for (const y of L) { ref += y.ref * y.e; if (Math.abs(ref) > S) { hata("referans sinir"); break; } }
    if (ref !== 0) hata("referans son");
    if (!adilDizi(L, S, plan.onizleme, g).ok) hata("g3");
    const en = g[0][0], E = esikler(Math.max(0, en));
    if (plan.eniyi !== en || plan.hedef !== E.hedef || plan.iki !== E.iki || plan.uc !== E.uc) hata("g5 esik");
    if (en < Math.max(3, Math.floor(n / 6))) hata("g5");
    const kosullu = !plan.yedek && plan.kurgu !== "ayni" && plan.kurgu !== "merdiven";
    if (kosullu) {
      if (!plan.sabit) { const q = xxOran(L); if (q.xx * 100 > 35 * q.rt) hata("xx"); }
      const h = oynaDizi(L, S, politikaDizi(L, S, plan.onizleme, "hafif"), null, E.hedef);
      if (!h.devrildi && (h.tam < E.hedef || (plan.no > 10 && h.tam >= E.uc))) hata("g6");
      if (plan.no <= 10) { const u = oynaDizi(L, S, politikaDizi(L, S, plan.onizleme, "ufuk"), null, E.hedef); if (u.devrildi || u.tam < E.uc) hata("g6 ufuk"); }
      if (plan.no > 10 && vmax >= S - 1 && cozumDizi(L, S - 2, false)[0][0] >= en) hata("g7");
    }
    return { tamam: !H.length, hatalar: H };
  }

  // ---------- otopsi ----------
  const yukMetin = y => (y.tip === "iri" ? y.e + "!" : y.tip === "balon" ? "−" + Math.abs(y.e) : y.tip === "ikiz" ? y.a + "│" + y.b : String(y.e));
  function otopsi(plan, secimler, opt) {
    opt = opt || {};
    const R = { tur: "yok", gec: false, digerYanKurtarir: false, digerFark: 0, hataAdim: -1, hataDeger: "", hataDogruYan: 0, kacanAdim: -1, kacanDeger: "", kacanDogruYan: 0, izSon: [], adim: -1, deger: "", yan: 0 };
    const mod = opt.mod || (plan && plan.mod);
    if (mod === "sonsuz") {   // DP yok: yalnız "öbür yana gitseydi"
      const s = opt.son; R.izSon = (opt.izler || []).slice(-5);
      if (!s) return R;
      R.tur = "devrilme"; R.adim = s.i; R.deger = s.deger; R.yan = s.yan; R.gec = opt.gecI === s.i;
      const diger = s.once - s.yan * s.e;
      if (Math.abs(diger) <= s.sinir) { R.digerYanKurtarir = true; R.digerFark = Math.abs(diger); }
      return R;
    }
    const L = plan.dizi, S = plan.sinir, g = cozumDizi(L, S, false), ds = [0];
    let d = 0, dev = -1;
    for (let k = 0; k < L.length && k < secimler.length; k++) { d += secimler[k] * L[k].e; ds.push(d); if (Math.abs(d) > S) { dev = k; break; } }
    R.izSon = ds.slice(1).slice(-5);
    if (dev >= 0) {
      const y = L[dev], once = ds[dev], diger = once - secimler[dev] * y.e;
      R.tur = "devrilme"; R.adim = dev; R.deger = yukMetin(y); R.yan = secimler[dev]; R.gec = opt.gecI === dev;
      if (Math.abs(diger) <= S) { R.digerYanKurtarir = true; R.digerFark = Math.abs(diger); return R; }
      for (let k = 0; k < dev; k++) {
        if (g[k][ds[k]] >= 0 && g[k + 1][ds[k + 1]] < 0) {
          R.hataAdim = k; R.hataDeger = yukMetin(L[k]);
          let en = -2, yan = -secimler[k];
          for (const s of [1, -1]) { const n2 = ds[k] + s * L[k].e; if (Math.abs(n2) > S || g[k + 1][n2] < 0) continue; const v = g[k + 1][n2] + (n2 === 0 ? 1 : 0); if (v > en) { en = v; yan = s; } }
          R.hataDogruYan = yan; break;
        }
      }
      return R;
    }
    for (let k = 0; k < ds.length - 1; k++) {
      const a = g[k][ds[k]], b = g[k + 1][ds[k + 1]] + (ds[k + 1] === 0 ? 1 : 0);
      if (a > b) { R.tur = "kacan"; R.kacanAdim = k; R.kacanDeger = yukMetin(L[k]); R.kacanDogruYan = -secimler[k]; R.adim = k; return R; }
    }
    return R;
  }

  // ---------- zaman motoru (tam sayı tik) ----------
  function etkinYuk(y, sinir, sonsuz) {
    if (!sonsuz || Math.abs(y.e) <= sinir) return y;
    const e = (y.e < 0 ? -1 : 1) * sinir;
    return Object.assign({}, y, { e, a: y.tip === "ikiz" ? y.b + e : y.a });
  }
  function dalgaKopya(plan) { return plan.dizi.map((y, i) => ({ tip: y.tip, e: y.e, a: y.a, b: y.b, yan0: y.yan0, ref: y.ref, onizleme: plan.onizleme, gizli: plan.gizli, dusme: plan.dusme, dalga: plan.no, dalgaBas: i === 0 })); }
  function kosuYeni(plan, opt) {
    opt = opt || {};
    const sonsuz = plan.mod === "sonsuz", hiz = opt.hiz === 75 || opt.hiz === 60 ? opt.hiz : 100;
    const K = {
      plan, dizi: sonsuz ? dalgaKopya(plan) : plan.dizi, hiz, mod: plan.mod, faz: "hazir", tik: 0, tikTop: 0,
      bekle: (opt.tekrar ? PARAM.HAZIR_TEKRAR : PARAM.HAZIR) / ADIM, i: -1, T: 0, kilitTik: 0, bitisTik: 0, hizBas: 0, yan: 1, kilitli: false, hizli: false,
      kilitTikTop: -9999, onKarar: 0, onKararli: false, onay: false, gecI: -1, egitim: !!opt.egitim, bekTik: 0, bekBitti: false, yuk: null,
      sinir: plan.sinir, d: 0, sol: [], sag: [], tam: 0, zincir: 0, bos: 0, kurak: 0, enZincir: 0, puan: 0, kilPayi: 0, donus: 0, hizliSay: 0,
      goz: 1, gozTik: 0, dalga: 0, secimler: [], hizlilar: [], izler: [], serit: "", basari: false, sebep: "", sonTam: false, artik: 0,
      onceki: opt.onceki || null, isaret: opt.isaret == null ? -1 : opt.isaret, sonsuz, sonKoy: null, iriGorulen: 0,
      kuyruk: plan.hedef ? [{ tur: "hedef", n: plan.hedef }] : []
    };
    return K;
  }
  function planEkle(K, plan) { if (K && K.sonsuz && plan && plan.mod === "sonsuz") Array.prototype.push.apply(K.dizi, dalgaKopya(plan)); }
  const gizliMi = K => (K.sonsuz ? !!((K.dizi[Math.max(0, K.i)] || {}).gizli) : !!K.plan.gizli);
  const onizlemeSay = K => (K.sonsuz ? ((K.dizi[Math.max(0, K.i)] || {}).onizleme || 2) : K.plan.onizleme);
  function onizleme(K) {   // görünen sıradaki yükler (sonsuzda o anki sınırla kırpılmış)
    const P = onizlemeSay(K), l = [];
    for (let j = K.i + 1; j < K.dizi.length && l.length < P; j++) l.push({ i: j, yuk: etkinYuk(K.dizi[j], K.sinir, K.sonsuz) });
    return l;
  }
  function dusmeEtkin(K, i) {
    const ham = K.sonsuz ? K.dizi[i].dusme : dusmeYuk(K.plan, i);
    return Math.round(ham * 100 / K.hiz / ADIM) * ADIM;
  }
  const bekNokta = K => Math.floor(K.T * 3 / 10);
  const beklemede = K => K.egitim && K.i < 2 && !K.bekBitti && K.faz === "dusuyor" && !K.kilitli && K.tik === bekNokta(K);
  function dogur(K, out) {
    K.i += 1;
    const ham = K.dizi[K.i];
    K.yuk = etkinYuk(ham, K.sinir, K.sonsuz);
    K.T = dusmeEtkin(K, K.i) / ADIM; K.kilitTik = Math.ceil(K.T * 39 / 50); K.bitisTik = K.T;
    K.tik = 0; K.kilitli = false; K.hizli = false; K.onay = false; K.hizBas = 0; K.bekTik = 0; K.bekBitti = false;
    K.onKararli = K.onKarar !== 0; K.yan = K.onKarar || ham.yan0; K.onKarar = 0;
    K.faz = "dusuyor";
    if (K.sonsuz && ham.dalgaBas) { K.dalga = ham.dalga; K.kurakUst = ham.dalga >= PARAM.GEC_DALGA ? PARAM.KURAK_GEC : PARAM.KURAK; out.push({ tur: "dalga", n: ham.dalga + 1 }); }
    if (!K.sonsuz && K.mod !== "demo") { const n = K.dizi.length, bas = n - Math.floor(n / 3); if (K.i === bas && bas > 0 && bas < n) out.push({ tur: "sonBolge", kalan: n - bas }); }
    out.push({ tur: "dogdu", i: K.i, yan: K.yan, onKararli: K.onKararli });
  }
  function tikIsle(K, out) {
    if (K.faz === "bitti") return;
    if (K.kuyruk.length) { Array.prototype.push.apply(out, K.kuyruk); K.kuyruk = []; }
    K.tikTop += 1;
    if (K.gozTik > 0) { K.gozTik -= 1; if (K.gozTik === 0) out.push({ tur: "gozBitti" }); }
    if (K.faz === "hazir") { K.bekle -= 1; if (K.bekle <= 0) dogur(K, out); return; }
    if (K.faz === "ara") {
      K.tik += 1;
      if (K.bekle > 0) K.bekle -= 1;
      if (K.bekle <= 0 && K.i + 1 < K.dizi.length) dogur(K, out);
      return;
    }
    // dusuyor
    if (beklemede(K)) { K.bekTik += 1; if (K.bekTik >= PARAM.EGITIM_BEKLE / ADIM) K.bekBitti = true; else return; }
    K.tik += 1;
    if (K.tik === K.kilitTik && !K.kilitli) { K.kilitli = true; K.kilitTikTop = K.tikTop; out.push({ tur: "kilit", i: K.i }); }
    if (K.tik >= K.bitisTik) kondurSar(K, out);
  }
  // kondur, kural çekirdeğinin ürettiği olayları (kilPayi, donus, tam, zincirBitti, daraldi, genisledi) doğru sırada yayar
  function kondurSar(K, out) {
    const y = K.yuk, yan = K.yan, once = K.d, i = K.i, hizli = K.hizli, ic = [];
    K.secimler.push(yan); K.hizlilar.push(hizli);
    K.sonKoy = { i, once, e: y.e, yan, sinir: K.sinir, deger: yukMetin(y) };
    const r = kural(K, y.e, yan, hizli, ic);
    K.izler.push(K.d);
    out.push({ tur: "kondu", i, yan, once, d: K.d });
    (yan > 0 ? K.sol : K.sag).push({ i, yuk: y });
    if (y.tip === "ikiz") (yan > 0 ? K.sag : K.sol).push({ i, yuk: { tip: "kucuk", e: y.b, a: y.a, b: y.b } });
    if (r === "devrildi") {
      K.faz = "bitti"; K.basari = false; K.sebep = "devrildi";
      out.push({ tur: "devrildi", i, yan, d: K.d }); out.push({ tur: "bitti", basari: false, sebep: "devrildi", sonTam: false });
      return;
    }
    for (const o of ic) { if (o.tur === "tam") o.adet = K.sol.length + K.sag.length; out.push(o); }
    if (r === "tam") { K.sol = []; K.sag = []; }
    if (!K.sonsuz && i === K.dizi.length - 1) {
      K.sonTam = K.d === 0; K.basari = K.plan.hedef ? K.tam >= K.plan.hedef : true; K.sebep = K.basari ? "tamam" : "hedef";
      if (K.basari) K.puan += PARAM.PUAN.bitis + (K.sonTam ? PARAM.PUAN.sonTam : 0);
      K.faz = "bitti"; out.push({ tur: "bitti", basari: K.basari, sebep: K.sebep, sonTam: K.sonTam });
      return;
    }
    K.faz = "ara"; K.tik = 0;
    K.bekle = (r === "tam" ? PARAM.TAM_ARA : y.tip === "iri" ? PARAM.ARA_IRI : PARAM.ARA) / ADIM;
  }
  function adim(K, dtMs) {
    const out = [];
    if (!K || K.faz === "bitti") return out;
    K.artik += dtMs;
    while (K.artik >= ADIM && K.faz !== "bitti") { K.artik -= ADIM; tikIsle(K, out); }
    if (K.faz === "bitti") K.artik = 0;
    return out;
  }
  function hizliBirak(K) {
    if (!K || K.faz !== "dusuyor" || K.kilitli || beklemede(K)) return [];
    K.kilitli = true; K.hizli = true; K.kilitTikTop = K.tikTop; K.hizBas = K.tik;
    K.bitisTik = K.tik + Math.max(1, Math.ceil((K.T - K.tik) / PARAM.HIZLI_KAT));
    K.hizliSay += 1;
    return [{ tur: "hizli", i: K.i }];
  }
  function yonVer(K, yan) {
    yan = yan > 0 ? 1 : -1;
    if (!K || K.faz === "hazir" || K.faz === "bitti") return [];
    const kilittenBeri = (K.tikTop - K.kilitTikTop) * ADIM;
    if (K.faz === "ara") {
      if (kilittenBeri < PARAM.ONKARAR_BEKLE) { if (!K.hizli) K.gecI = K.i; return [{ tur: "gec", i: K.i }]; }
      if (K.plan.onKarar) { K.onKarar = yan; return [{ tur: "onKarar", yan }]; }
      return [];
    }
    if (K.kilitli) {
      if (!K.hizli && kilittenBeri < PARAM.TOLERANS) { if (yan !== K.yan) { K.yan = yan; return [{ tur: "yon", i: K.i, yan, gecikmeli: true }]; } return []; }
      if (!K.hizli) K.gecI = K.i;   // hızlı bırakmada oyuncu yönü kendisi seçti: "geç kaldın" dersi yazılmaz
      return [{ tur: "gec", i: K.i }];
    }
    const bek = beklemede(K) || (K.egitim && K.i < 2 && !K.bekBitti);
    let out;
    if (yan !== K.yan) { K.yan = yan; K.onKararli = false; out = [{ tur: "yon", i: K.i, yan }]; }
    else if (bek || K.tik * ADIM < PARAM.HIZLI_KORUMA) out = [{ tur: "onay", i: K.i }];
    else if (K.onKararli && !K.onay) { K.onay = true; out = [{ tur: "onay", i: K.i }]; }
    else out = hizliBirak(K);
    if (K.egitim && K.i < 2 && !K.bekBitti) {
      if (K.i === 0) K.bekBitti = true;
      else { const hafif = K.d > 0 ? -1 : K.d < 0 ? 1 : K.yan; if (K.yan === hafif) K.bekBitti = true; }
    }
    return out;
  }
  function gozAt(K) {
    if (!K || K.faz === "bitti" || !gizliMi(K) || K.goz <= 0) return [];
    K.goz = 0; K.gozTik = PARAM.GOZ_SURE / ADIM;
    return [{ tur: "gozAt" }];
  }
  // çizim için düşüş konumu (‰); motor mantığı buna bakmaz
  function yKonum(K) {
    if (K.faz !== "dusuyor" || !K.T) return 0;
    if (!K.hizli) return Math.min(1000, K.tik * 1000 / K.T);
    const yBas = K.hizBas * 1000 / K.T, bol = Math.max(1, K.bitisTik - K.hizBas);
    return Math.min(1000, yBas + (1000 - yBas) * (K.tik - K.hizBas) / bol);
  }
  function ozet(K) {
    const p = K.plan, sonsuz = K.sonsuz, devrildi = K.sebep === "devrildi";
    const o = {
      basari: !!K.basari, sebep: K.sebep, puan: K.puan, tam: K.tam, eniyi: sonsuz ? 0 : (p.eniyi || 0), hedef: sonsuz ? 0 : (p.hedef || 0),
      yildiz: sonsuz || p.eniyi == null ? 0 : (K.faz === "bitti" ? yildizHesapla(K.tam, p.eniyi, devrildi) : 0),
      enZincir: K.enZincir, kilPayi: K.kilPayi, donus: K.donus, sonTam: !!K.sonTam && !!K.basari, hizli: K.hizliSay, konan: K.secimler.length, n: K.dizi.length,
      sureMs: K.tikTop * ADIM, kusursuz: !sonsuz && p.eniyi != null && K.basari && K.tam === p.eniyi, gorevTamam: false, serit: K.serit, dalga: K.dalga + 1
    };
    o.gorevTamam = !!p.gorev && gorevTamam(p.gorev, o);
    return o;
  }

  // ---------- kayıt ----------
  function varsayilanKayit() {
    return { v: 1, max: 1, y: {}, enTam: {}, puan: {}, kus: {}, bit: {}, gor: {}, ekY: 0, bitti100: false, rekor: 0, enDalga: 0, enZincir: 0, gun: {},
      ay: { ses: 1, tit: 1, hiz: 100, tus: 0 },
      gorulen: { ogr: 0, hz: 0, ok: 0, b1: 0, b2: 0, b3: 0, b4: 0, b5: 0, b6: 0, b7: 0, sonuc: 0, zincir: 0, yay: 0, iriIpucu: 0, yeni: {} },
      ist: { tur: 0, devrilme: 0, tam: 0, yuk: 0, kilPayi: 0, sonTam: 0, kusursuz: 0 } };
  }
  const guvenli = k => k !== "__proto__" && k !== "constructor" && k !== "prototype";
  const sayi = (x, a, b, v) => { const n = typeof x === "number" ? x : (typeof x === "string" && x.trim() !== "" ? Number(x) : NaN); return Number.isFinite(n) ? sinirla(Math.floor(n), a, b) : v; };
  const bayrak = x => (x === true || x === 1 || x === "1" ? 1 : 0);
  const TARIH = /^\d{4}-\d{2}-\d{2}$/;
  function bolumHaritasi(h, ust, enaz) {
    const o = {};
    if (!nesneMi(h)) return o;
    for (const k of Object.keys(h)) { const no = Number(k); if (!guvenli(k) || !Number.isInteger(no) || no < 1 || no > TOPLAM_BOLUM) continue; const v = ust === 1 ? (h[k] === true ? 1 : sayi(h[k], 0, ust, -1)) : sayi(h[k], 0, ust, -1); if (v >= (enaz || 0) && v >= 0) o[no] = v; }
    return o;
  }
  function kayitTemizle(h) {
    const V = varsayilanKayit();
    if (!nesneMi(h)) return V;
    const koru = (hedef, kaynak) => { if (nesneMi(kaynak)) for (const k of Object.keys(kaynak)) if (guvenli(k) && !(k in hedef)) hedef[k] = kaynak[k]; return hedef; };
    const o = {};
    for (const k of Object.keys(h)) if (guvenli(k) && !(k in V)) o[k] = h[k];   // bilinmeyen üst düzey alanlar aynen korunur
    o.v = Math.max(1, Number.isInteger(h.v) ? h.v : 1);
    o.max = sayi(h.max, 1, TOPLAM_BOLUM, 1);
    o.y = bolumHaritasi(h.y, 3); o.enTam = bolumHaritasi(h.enTam, 99); o.puan = bolumHaritasi(h.puan, 1e7);
    o.kus = bolumHaritasi(h.kus, 1, 1); o.bit = bolumHaritasi(h.bit, 1, 1); o.gor = bolumHaritasi(h.gor, 1, 1);
    o.ekY = sayi(h.ekY, 0, 100000, 0); o.bitti100 = h.bitti100 === true;
    o.rekor = sayi(h.rekor, 0, 1e9, 0); o.enDalga = sayi(h.enDalga, 0, 1e6, 0); o.enZincir = sayi(h.enZincir, 0, 1e6, 0);
    o.gun = {};
    if (nesneMi(h.gun)) for (const k of Object.keys(h.gun)) {
      const g = h.gun[k]; if (!TARIH.test(k) || !nesneMi(g)) continue;
      const q = { deneme: sayi(g.deneme, 0, 1e6, 0), tam: sayi(g.tam, 0, 99, 0), eniyi: sayi(g.eniyi, 0, 99, 0), puan: sayi(g.puan, 0, 1e7, 0), yildiz: sayi(g.yildiz, 0, 3, 0) };
      if (nesneMi(g.ilk)) q.ilk = { tam: sayi(g.ilk.tam, 0, 99, 0), yildiz: sayi(g.ilk.yildiz, 0, 3, 0), serit: typeof g.ilk.serit === "string" && /^[gwyr]{0,40}$/.test(g.ilk.serit) ? g.ilk.serit : "" };
      koru(q, g); o.gun[k] = q;
    }
    const ay = nesneMi(h.ay) ? h.ay : {};
    o.ay = { ses: "ses" in ay ? bayrak(ay.ses) : 1, tit: "tit" in ay ? bayrak(ay.tit) : 1, hiz: (() => { const hz = sayi(ay.hiz, 60, 100, 100); return hz === 75 || hz === 60 ? hz : 100; })(), tus: bayrak(ay.tus) };
    koru(o.ay, ay);
    const gr = nesneMi(h.gorulen) ? h.gorulen : {};
    o.gorulen = {};
    for (const k of Object.keys(V.gorulen)) if (k !== "yeni" && k !== "iriIpucu") o.gorulen[k] = bayrak(gr[k]);
    o.gorulen.iriIpucu = sayi(gr.iriIpucu, 0, 3, 0);
    for (const k of Object.keys(gr)) if (guvenli(k) && !(k in o.gorulen) && k !== "yeni") o.gorulen[k] = gr[k];
    o.gorulen.yeni = {};
    if (nesneMi(gr.yeni)) for (const m of MEKANIKLER) if (bayrak(gr.yeni[m])) o.gorulen.yeni[m] = 1;
    const ist = nesneMi(h.ist) ? h.ist : {};
    o.ist = {}; for (const k of Object.keys(V.ist)) o.ist[k] = sayi(ist[k], 0, 1e9, 0);
    koru(o.ist, ist);
    return o;
  }
  function kayitOku(depo, anahtar) {   // okurken depoya ASLA yazmaz
    let ham = null;
    try { ham = depo.getItem(anahtar || KAYIT_ANAHTAR); } catch (e) { ham = null; }
    if (ham == null || ham === "") return { kayit: varsayilanKayit(), bozuk: null };
    let h; try { h = JSON.parse(ham); } catch (e) { h = undefined; }
    if (!nesneMi(h)) return { kayit: varsayilanKayit(), bozuk: String(ham).slice(0, 20000) };
    // Gelecekteki bir sürümün kaydı: temizlenip yazılmadan önce ham hali bir kez yedeklenir.
    return { kayit: kayitTemizle(h), bozuk: Number.isInteger(h.v) && h.v > SURUM ? String(ham).slice(0, 20000) : null };
  }
  function gunBuda(gun, ust) {   // yalnız kaydet sırasında: en eski anahtarlardan
    const l = Object.keys(gun).sort();
    while (l.length > (ust || 365)) delete gun[l.shift()];
  }

  const TTM = {
    SURUM, URETIM_SURUM, KAYIT_ANAHTAR, TOPLAM_BOLUM, BOLGE_BOY, MEKANIKLER, PARAM, GUNLUK_BANT, GOREVLER,
    PENCERE, GICIRTI, esikler, yildizaKalan, tohum, karma, rastgele, profil, gunlukProfil, sonsuzProfil,
    kur, uret, gunlukUret, sonsuzParca, yedekPlan, planOzet, cozum, eniyi, adil, dogrula, gorevSec, gorevTamam,
    oyna, politika, otopsi, dusmeYuk, kosuYeni, yonVer, hizliBirak, gozAt, adim, planEkle, ozet, yildizHesapla,
    varsayilanKayit, kayitTemizle, kayitOku, gunBuda, yukMetin, onizleme, onizlemeSay, gizliMi, yKonum, beklemede, etkinYuk, xxOran
  };
  kok.TTM = TTM;
  if (typeof module !== "undefined" && module.exports) module.exports = TTM;
})(typeof window !== "undefined" ? window : globalThis);

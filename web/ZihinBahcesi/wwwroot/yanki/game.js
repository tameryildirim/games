"use strict";
// Yankı · oyun katmanı: kayıt, ses/titreşim, gerçek zaman saati, giriş, HUD, paneller. Motor (YKMANTIK) süre bilmez; "gec/son" kararını bu dosya verir.
// Kayıt: yalnız "yanki-v1". Açılış HİÇBİR yanki* anahtarı yazmaz; ilk yazma oyuncunun eylemiyle olur. Yükleme asla silmez; bozuk kayıtta varsayılana döner.
(function () {
  const MT = YKMANTIK, ANAHTAR = "yanki-v1";
  const $ = id => document.getElementById(id);
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const t = (k, p) => YKDil.t(k, p);
  const CK = () => (typeof Cekicilik !== "undefined" ? Cekicilik : null);
  const K = { hazir: false };
  const YASAK = { __proto__: 1, constructor: 1, prototype: 1 };

  // ---------------------------------------------------------------- kayıt
  function kaba() { try { return !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches); } catch (e) { return false; } }
  function varsayilan() {
    return { v: 1, ses: true, tit: kaba(), az: "oto", hiz: 100, dugme: "oto", kamp: { s: 1, y: {} }, ekY: 0, enIyi: {}, enAz: {}, final: {}, seri: 0, enSeri: 0, rs: 0, _ek: { top: {}, rozet: {}, gor: {}, istat: {} }, den: { no: 1, harcandi: false },
      sonsuz: { enUzak: 0, enPuan: 0, kosu: 0, kapi: 2 },
      gun: { anahtar: "", uretici: MT.URETICI, deneme: 0, isik: 0, toplam: 0, carpma: 0, yildiz: 0, puan: 0, dilim: "", enIyiDeneme: 0, ilk: { isik: 0, carpma: 0, yildiz: 0, dilim: "", basari: false } },
      istat: { parkur: 0, temiz: 0, kusursuz: 0, isik: 0, carpma: 0, sonAnda: 0, komut: 0 }, rozet: {}, gor: {}, serbest: { g: 2, tempo: 1, hayalet: "tam", pul: true } };
  }
  const say = (x, a, b, v) => { const n = Math.floor(Number(x)); return isFinite(n) ? sinir(n, a, b) : v; };
  const nesne = o => !!o && typeof o === "object" && !Array.isArray(o);
  const sec = (x, l, v) => (l.indexOf(x) >= 0 ? x : v);
  const dilimMi = s => (typeof s === "string" && /^[tck]{10}$/.test(s) ? s : "");
  function harita(o, a, b) { const r = {}; if (!nesne(o)) return r; for (const k of Object.keys(o)) { if (YASAK[k]) continue; const n = Number(k); if (!(n >= 1 && n <= 120 && Math.floor(n) === n)) continue; const v = Math.floor(Number(o[k])); if (isFinite(v) && v >= a && v <= b) r[n] = v; } return r; }
  const TOP = ["v", "ses", "tit", "az", "hiz", "dugme", "kamp", "ekY", "enIyi", "enAz", "final", "seri", "enSeri", "rs", "den", "sonsuz", "gun", "istat", "rozet", "gor", "serbest", "_ek"], ROZ = ["g3", "g4", "kor", "gunIlk"];
  // Bilinmeyen alanlar (gelecek sürüm / başka dal) atılmaz: _ek altında taşınır, kaydederken geri yazılır.
  function artik(o, bilinen) { const r = {}; if (!nesne(o)) return r; for (const k of Object.keys(o)) { if (YASAK[k] || bilinen.indexOf(k) >= 0) continue; try { r[k] = JSON.parse(JSON.stringify(o[k])); } catch (e) {} } return r; }
  function temizle(o) {
    const d = varsayilan();
    if (!nesne(o) || o.v !== 1) return d;
    d.ses = o.ses !== false; d.tit = typeof o.tit === "boolean" ? o.tit : d.tit; d.az = sec(o.az, ["oto", "ac", "kapali"], "oto"); d.hiz = sec(Number(o.hiz), [100, 80, 65], 100); d.dugme = sec(o.dugme, ["oto", "ac", "kapali"], "oto");
    if (nesne(o.kamp)) { d.kamp.s = say(o.kamp.s, 1, 120, 1); d.kamp.y = harita(o.kamp.y, 1, 3); }
    d.ekY = say(o.ekY, 0, 100000, 0); d.enIyi = harita(o.enIyi, 0, 1e7); d.enAz = harita(o.enAz, 0, 3); d.final = harita(o.final, 1, 1);
    d.seri = say(o.seri, 0, 100000, 0); d.enSeri = Math.max(d.seri, say(o.enSeri, 0, 100000, 0));
    if (nesne(o.den)) d.den = { no: say(o.den.no, 1, 120, 1), harcandi: o.den.harcandi === true };
    if (nesne(o.sonsuz)) d.sonsuz = { enUzak: say(o.sonsuz.enUzak, 0, MT.UST_SATIR, 0), enPuan: say(o.sonsuz.enPuan, 0, 1e8, 0), kosu: say(o.sonsuz.kosu, 0, 1e6, 0), kapi: say(o.sonsuz.kapi, 2, 4, 2) };
    if (nesne(o.gun) && typeof o.gun.anahtar === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.gun.anahtar)) {
      const g = o.gun, i = nesne(g.ilk) ? g.ilk : {};
      d.gun = { anahtar: g.anahtar, uretici: say(g.uretici, 1, 9999, 1), deneme: say(g.deneme, 0, 100000, 0), isik: say(g.isik, 0, 999, 0), toplam: say(g.toplam, 0, 999, 0), carpma: say(g.carpma, 0, 3, 0), yildiz: say(g.yildiz, 0, 3, 0), puan: say(g.puan, 0, 1e7, 0),
        dilim: dilimMi(g.dilim), enIyiDeneme: say(g.enIyiDeneme, 0, 100000, 0), ilk: { isik: say(i.isik, 0, 999, 0), carpma: say(i.carpma, 0, 3, 0), yildiz: say(i.yildiz, 0, 3, 0), dilim: dilimMi(i.dilim), basari: i.basari === true } };
    }
    if (nesne(o.istat)) for (const k of Object.keys(d.istat)) d.istat[k] = say(o.istat[k], 0, 1e9, 0);
    if (nesne(o.rozet)) for (const k of ["g3", "g4", "kor", "gunIlk"]) if (o.rozet[k]) d.rozet[k] = 1;
    if (nesne(o.gor)) for (const k of GOR) { const v = o.gor[k]; if (k === "sahne" || k === "kart") { const n = say(v, 0, k === "sahne" ? 3 : 255, 0); if (n) d.gor[k] = n; } else if (v) d.gor[k] = 1; }
    if (nesne(o.serbest)) d.serbest = { g: say(o.serbest.g, 2, 4, 2), tempo: say(o.serbest.tempo, 0, 2, 1), hayalet: sec(o.serbest.hayalet, ["tam", "iz", "yok"], "tam"), pul: o.serbest.pul !== false };
    d.rs = say(o.rs, 0, 1e6, 0);
    d._ek = { top: artik(o, TOP), rozet: artik(o.rozet, ROZ), gor: artik(o.gor, GOR), istat: artik(o.istat, Object.keys(d.istat)) };
    return d;
  }
  const GOR = ["rehber", "sahne", "kart", "pul", "hayalet", "iptal", "dolu", "kuyruk", "iz", "yok", "sis", "g3", "hizlanma", "kapali", "g4", "gecit"];
  let yedekHam = null, kayitUyari = false;
  function yukle() {
    yedekHam = null; let h = null;
    try { h = localStorage.getItem(ANAHTAR); } catch (e) { return varsayilan(); }
    if (!h) return varsayilan();
    let o; try { o = JSON.parse(h); } catch (e) { yedekHam = h; return varsayilan(); }   // bozuk gövde: ham metin ilk yazmadan önce yedeğe alınır
    if (!nesne(o) || o.v !== 1) yedekHam = h;                                              // bilinmeyen/gelecek sürüm: aynı
    try { return temizle(o); } catch (e) { yedekHam = h; return varsayilan(); }
  }
  function yazilacak() {
    const o = Object.assign({}, S), ek = S._ek || {}; delete o._ek;
    const ust = ek.top || {}; for (const k of Object.keys(ust)) if (!Object.prototype.hasOwnProperty.call(o, k)) o[k] = ust[k];
    for (const a of ["rozet", "gor", "istat"]) o[a] = Object.assign({}, ek[a] || {}, S[a]);
    return o;
  }
  // Başka sekme/PWA daha ilerideyse onun ilerlemesi geri alınmaz: artan alanlar max ile birleşir. Sıfırlama sayacı (rs) daha yeniyse o kayıt benimsenir.
  function birlestir() {
    let h; try { h = localStorage.getItem(ANAHTAR); } catch (e) { return; } if (!h) return;
    let d; try { const o = JSON.parse(h); if (!nesne(o) || o.v !== 1) return; d = temizle(o); } catch (e) { return; }
    if (d.rs > S.rs) { S = d; return; }
    if (d.rs < S.rs) return;
    const mx = Math.max, a = S.sonsuz, b = d.sonsuz;
    S.kamp.s = mx(S.kamp.s, d.kamp.s); for (const k in d.kamp.y) S.kamp.y[k] = mx(S.kamp.y[k] || 0, d.kamp.y[k]);
    S.ekY = mx(S.ekY, d.ekY); S.enSeri = mx(S.enSeri, d.enSeri);
    for (const k in d.enIyi) S.enIyi[k] = mx(S.enIyi[k] || 0, d.enIyi[k]);
    for (const k in d.enAz) S.enAz[k] = S.enAz[k] == null ? d.enAz[k] : Math.min(S.enAz[k], d.enAz[k]);
    for (const k in d.final) S.final[k] = 1;
    for (const k in S.istat) S.istat[k] = mx(S.istat[k], d.istat[k]);
    for (const k in d.rozet) S.rozet[k] = 1;
    for (const k in d.gor) S.gor[k] = k === "sahne" ? mx(S.gor[k] | 0, d.gor[k]) : k === "kart" ? ((S.gor[k] | 0) | d.gor[k]) : 1;
    a.enUzak = mx(a.enUzak, b.enUzak); a.enPuan = mx(a.enPuan, b.enPuan); a.kosu = mx(a.kosu, b.kosu); a.kapi = mx(a.kapi, b.kapi);
    if (S.gun.anahtar === "" ? d.gun.anahtar !== "" : S.gun.anahtar === d.gun.anahtar && S.gun.uretici === d.gun.uretici && d.gun.deneme > S.gun.deneme) S.gun = d.gun;
    if (d.den.no === S.den.no && d.den.harcandi) S.den.harcandi = true;
  }
  function kaydet(sifir) {
    try {
      if (yedekHam != null) { const yk = ANAHTAR + "-yedek"; if (localStorage.getItem(yk) == null) localStorage.setItem(yk, yedekHam); yedekHam = null; }
      if (!sifir) birlestir();
      localStorage.setItem(ANAHTAR, JSON.stringify(yazilacak())); return true;
    } catch (e) {
      if (!kayitUyari) { kayitUyari = true; try { afis(t("kayit.yok"), "mor"); durumYaz(t("kayit.yok")); } catch (x) {} }
      return false;
    }
  }
  function sifirla() { const eski = S; S = varsayilan(); S.ses = eski.ses; S.tit = eski.tit; S.az = eski.az; S.hiz = eski.hiz; S.dugme = eski.dugme; S.rs = (eski.rs | 0) + 1; kaydet(true);
    if (M) { M.bitti = true; menu(); }   // çalışan tur silinen ilerlemeyi bozmasın (bölüm/yıldız yanlış işlenmesin)
  }

  let S = varsayilan(), M = null, E = null, faz = "menu", oncekiFaz = "oyun", acc = 0, sonAn = 0, manuel = false, sanalAn = 0, sahneAtlaF = false;
  let G = null, parcacik = [], sars = null, dalga = 0, izA = null, afisT = 0, bekleT = 0, ipT = { sol: 0, sag: 0 }, panelAcik = false, sifirlaAn = -1e9, kareler = [], sonKare = 0, sahneNesil = 0;
  const simdi = () => (manuel ? sanalAn : performance.now());
  function az() {
    if (S.az === "ac") return true; if (S.az !== "oto") return false;
    try { if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true; } catch (e) {}
    try { const c = CK(); return !!(c && c.azHareket && c.azHareket()); } catch (e) { return false; }
  }

  // ---------------------------------------------------------------- ses + titreşim
  let ctxA = null, yankiGir = null, yankiDelay = null, tekme = null;
  function sesAc() {
    if (ctxA || !S.ses) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctxA = new AC();
      yankiGir = ctxA.createGain(); yankiDelay = ctxA.createDelay(1); const geri = ctxA.createGain(), cik = ctxA.createGain();
      yankiDelay.delayTime.value = .3; geri.gain.value = .35; cik.gain.value = .5;
      yankiGir.connect(ctxA.destination); yankiGir.connect(yankiDelay); yankiDelay.connect(geri); geri.connect(yankiDelay); yankiDelay.connect(cik); cik.connect(ctxA.destination);
    } catch (e) { ctxA = null; }
  }
  function ton(f, sure, tip, kazanc, gecikme, yanki, f2) {
    if (!S.ses || !ctxA) return null;
    try {
      if (ctxA.state === "suspended") ctxA.resume();
      const t0 = ctxA.currentTime + (gecikme || 0), o = ctxA.createOscillator(), g = ctxA.createGain();
      o.type = tip || "sine"; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + sure);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(kazanc || .12, t0 + .008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
      o.connect(g); g.connect(yanki && yankiGir ? yankiGir : ctxA.destination); o.start(t0); o.stop(t0 + sure + .03);
      return o;
    } catch (e) { return null; }
  }
  const dizi = (l, tip, kazanc, ara) => l.forEach((f, i) => ton(f, .16, tip, kazanc, i * (ara || .08)));
  const notaF = n => 392 * Math.pow(2, MT.PENTA[((n | 0) % 8 + 8) % 8] / 12);
  const SFX = {
    tik: () => ton(660, .04, "square", .04), klik: () => ton(1200, .03, "square", .03), dolu: () => ton(150, .12, "sawtooth", .08), bos: () => ton(300, .08, "triangle", .07, 0, false, 200),
    tok: () => ton(120, .08, "square", .07), pul: d => ton(d > 0 ? 587 : 440, .07, "triangle", .05), onPul: d => ton(d > 0 ? 698 : 523, .07, "triangle", .04),
    yanki: d => { ton(d > 0 ? 440 : 587, .1, "triangle", .12, 0, true); ton(d > 0 ? 587 : 440, .14, "triangle", .12, .07, true); },
    isik: n => ton(notaF(n), .22, "sine", .16, 0, true), sonAn: () => ton(500, .22, "sawtooth", .07, 0, false, 1400), carpma: () => { ton(110, .3, "sawtooth", .16, 0, false, 50); ton(70, .25, "square", .1); },
    kalkan: () => ton(880, .09, "sine", .08), geriSar: () => ton(900, .45, "sine", .06, 0, false, 300), say: () => ton(523, .09, "square", .06), git: () => ton(784, .16, "square", .08),
    kapi: () => dizi([392, 523, 659, 784], "triangle", .1, .09), zafer: tam => dizi(tam ? [523, 659, 784, 1047, 1319] : [523, 587, 698, 880], "triangle", .12, .11),
    yenilgi: () => dizi([523, 466, 415, 392], "sawtooth", .08, .13), rozet: () => dizi([784, 988, 1175], "sine", .1, .07)
  };
  function tekmeIptal() { if (tekme) { try { tekme.stop(); } catch (e) {} tekme = null; } }
  function tekmePlanla() {
    tekmeIptal();
    if (!S.ses || !ctxA || !E || faz !== "oyun" || manuel) return;
    const B = MT.tempoAt(E.plan, Math.min(E.k + 1, E.plan.yol.length - 1)), g = Math.max(0, (B - acc) / (S.hiz / 100) / 1000), vurgulu = (E.k + 1) % 4 === 0;
    tekme = ton(vurgulu ? 130 : 110, .09, "sine", vurgulu ? .2 : .12, g, false, 50);
    try { if (yankiDelay) yankiDelay.delayTime.setTargetAtTime(sinir(B / 2000 / (S.hiz / 100), .05, .9), ctxA.currentTime, .05); } catch (e) {}
  }
  function tit(p) { if (S.tit && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
  function sesYaz(b) { S.ses = !!b; if (!S.ses) tekmeIptal(); kaydet(); }
  function sesCal(tur) { ({ hata: SFX.carpma, kazan: () => SFX.zafer(true), sandik: SFX.rozet, ac: SFX.klik }[tur] || SFX.tik)(); }

  // ---------------------------------------------------------------- küçük DOM yardımcıları
  function h(etiket, oz) {
    const e = document.createElement(etiket);
    if (oz) for (const k in oz) { const v = oz[k]; if (v == null || v === false) continue; if (k === "onclick") e.addEventListener("click", v); else if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else e.setAttribute(k, v === true ? "" : v); }
    for (let i = 2; i < arguments.length; i++) { const c = arguments[i]; if (c == null || c === false) continue; e.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c); }
    return e;
  }
  const dugme = (metin, fn, sinif, oz) => h("button", Object.assign({ type: "button", class: "dugme" + (sinif ? " " + sinif : ""), onclick: e => { SFX.tik(); fn(e); } }, oz || {}), metin);
  function durumYaz(m) { const d = $("durum"); if (d && d.textContent !== m) d.textContent = m || ""; }
  function afis(m, sinif) { const a = $("afis"); if (!a) return; a.textContent = m; a.className = "afis" + (sinif ? " " + sinif : ""); afisT = m === t("oyun.hazir") ? 450 : 950; }
  function panel(icerik, sinif) {
    const k = $("katman"); k.textContent = ""; const kutu = h("div", { class: "panel" + (sinif ? " " + sinif : ""), role: "dialog", "aria-modal": "true" });
    (Array.isArray(icerik) ? icerik : [icerik]).forEach(c => c && kutu.appendChild(c)); k.appendChild(kutu); k.classList.remove("gizli"); panelAcik = true;
    const o = kutu.querySelector("[data-odak]"); if (o) { try { o.focus({ preventScroll: true }); } catch (e) {} }
    return kutu;
  }
  function kapatPanel() { const k = $("katman"); k.textContent = ""; k.classList.add("gizli"); panelAcik = false; }
  function sahneSinif(s) { const e = $("sahne"); e.className = s; const b = document.body; [...b.classList].forEach(k => { if (k.indexOf("mod-") === 0) b.classList.remove(k); }); b.classList.add("mod-" + String(s).split(" ")[0]); }   // yalnız tek "mod-<ana sahne>" sınıfı: "sonuc/sade/rehber" gövdeye sızmaz (aksi halde .sonuc #b-dur duraklat düğmesini sonsuza dek gizliyordu)

  // ---------------------------------------------------------------- parçacıklar
  function karKonum() { if (!G || !E) return { x: 0, y: 0 }; return { x: G.yolSol + (E.serit + .5) * G.serit, y: G.h - (G.kar - .5) * G.hucre }; }
  function sac(n, renk, o) {
    if (az() || !G) return; o = o || {}; const p = o.x != null ? o : karKonum();
    for (let i = 0; i < n && parcacik.length < 40; i++) { const a = Math.random() * Math.PI * 2, v = (o.hiz || 140) * (.4 + Math.random() * .6); parcacik.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.yukari || 0), omur: o.omur || 480, omur0: o.omur || 480, renk, boy: 3 + Math.random() * 4 }); }
  }
  function halka(renk) { if (!G || parcacik.length >= 40) return; const p = karKonum(); parcacik.push({ x: p.x, y: p.y, vx: 0, vy: 0, omur: 380, omur0: 380, renk, boy: 22, halka: true }); }
  function konfeti() { if (az() || !G) return; const R = ["#ffd166", "#38bdf8", "#ff5d5d", "#9ad27c", "#a78bfa"]; for (let i = 0; i < 36 && parcacik.length < 40; i++) parcacik.push({ x: G.w * Math.random(), y: -10, vx: (Math.random() - .5) * 90, vy: 120 + Math.random() * 190, omur: 1500, omur0: 1500, renk: R[i % 5], boy: 5 + Math.random() * 4 }); }

  // ---------------------------------------------------------------- tur kurulumu
  function gunAnahtar() { const c = CK(); try { if (c && c.bugun) return c.bugun(); } catch (e) {} const d = new Date(), p = n => (n < 10 ? "0" : "") + n; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  function gunHazirla(k) { if (S.gun.anahtar !== k || S.gun.uretici !== MT.URETICI) { const v = varsayilan().gun; v.anahtar = k; S.gun = v; } }
  function birakildi() {   // yarıda bırakma / sekme kapanışı: çarpmalı ilk deneme harcanır (seri donar)
    if (!M || !E || M.bitti || !M.ilk || E.carpma <= 0) return;
    if (M.mod === "macera") { if (!S.den.harcandi) { S.den.harcandi = true; kaydet(); } }
    else if (M.mod === "gunluk" && M.bugun) {
      gunHazirla(M.gunKey); const g = S.gun; if (g.deneme > 0) return;
      g.deneme = 1; g.toplam = E.plan.isikSayisi; g.ilk = { isik: E.isik, carpma: sinir(E.carpma, 0, 3), yildiz: 0, dilim: MT.dilimler(E), basari: false }; M.ilk = false; kaydet();
    }
  }
  function macKur(mod, o) {
    o = o || {}; birakildi(); tekmeIptal(); sahneNesil++;
    const m = { mod, no: 0, misafir: false, gunKey: "", ilk: false, sade: false, sure: 0, bitti: false, rehberAdim: 0, kapi: 2, pulGizle: false, hayaletZorla: null, sahne: null, rekorGecti: false, yeniRekor: false, dogalKapi: 2 };
    let plan;
    if (mod === "rehber") { plan = MT.demoPlan("rehber"); m.sade = true; }
    else if (mod === "gunluk") {
      const c = CK(); let b = null; m.gunKey = o.gunKey || gunAnahtar();
      try { if (o.tohum == null && c && c.gunlukBilgi) b = c.gunlukBilgi(m.gunKey); } catch (e) {}
      m.no = sinir(Math.floor(o.no || (b && b.no) || 25), 1, 100000); m.tohum = (o.tohum != null ? o.tohum : b ? b.tohum : MT.tohum("yanki|gunluk|" + m.gunKey)) >>> 0;
      plan = MT.uret(m.no, { tohum: m.tohum, gunluk: true });
      if (m.gunKey === gunAnahtar() && (S.gor.rehber || S.istat.parkur > 0)) { gunHazirla(m.gunKey); m.ilk = S.gun.deneme === 0; m.bugun = true; }
    } else if (mod === "sonsuz") {
      m.kapi = sinir(Math.floor(o.kapi || 2), 2, Math.max(2, S.sonsuz.kapi)); m.dogalKapi = m.kapi;
      plan = MT.sonsuzPlan(((Date.now() & 0x7fffffff) ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0, m.kapi);
    } else if (mod === "serbest") {
      const sv = S.serbest; plan = MT.uretOzel({ G: sv.g, ms: [760, 600, 460][sv.tempo], N: 40, hayalet: sv.hayalet, tohum: (Math.floor(Math.random() * 0x7fffffff) + 1) >>> 0 }); m.pulGizle = !sv.pul;
    } else {
      mod = m.mod = "macera"; m.no = sinir(Math.floor(o.no || S.kamp.s), 1, MT.TOPLAM); m.misafir = !!o.misafir; plan = MT.uret(m.no); m.sade = m.no <= 3;
      if (!m.misafir && m.no === S.kamp.s && !S.kamp.y[m.no]) { if (S.den.no !== m.no) S.den = { no: m.no, harcandi: false }; m.ilk = !S.den.harcandi; }
    }
    m.plan = plan; M = m;
    baslat(o.bas || 0);
    return plan;
  }
  function baslat(bas) {
    E = MT.yeni(M.plan, { bas }); acc = 0; faz = "oyun"; sonAn = simdi(); parcacik = []; sars = null; dalga = 0; izA = null; M.sahne = null; M.bitti = false; M.sure = 0; M.rehberAdim = 0; M.rekorGecti = false; M.yeniRekor = false;
    kapatPanel(); sahneSinif("oyun" + (M.sade ? " sade" : "") + (M.mod === "rehber" ? " rehber" : "")); balonKapat();
    baslikYaz(); hudYaz(); durumYaz(t("oyun.hazir")); afis(t("oyun.hazir")); SFX.say();
    if (K.hazir && K.turBasla) { try { K.turBasla(); } catch (e) {} }
    tekmePlanla(); ipYerlestir();
    if (M.mod === "macera" || M.mod === "gunluk") {
      const ad = M.mod === "macera" && M.no === 1 ? "hayalet" : M.no === 4 && !S.gor.kuyruk ? "kuyruk" : M.no >= 4 && !S.gor.iz && M.plan.varsayilanKip === "iz" ? "iz" : M.no >= 7 && !S.gor.yok && M.plan.hayalet.some(x => x.kip === "yok") ? "yok" : (M.plan.mekanikler || []).find(x => !S.gor[x]);
      if (ad) balon(ad);
    }
  }
  function yeniden() {
    if (!M) return;
    if (M.mod === "sonsuz") return macKur("sonsuz", { kapi: M.kapi });
    birakildi(); tekmeIptal(); sahneNesil++;
    if (M.mod === "macera" && !M.misafir) M.ilk = M.no === S.kamp.s && !S.kamp.y[M.no] && !S.den.harcandi;
    if (M.mod === "gunluk") M.ilk = !!M.bugun && S.gun.deneme === 0;
    baslat(M.mod === "rehber" ? 0 : 2);
  }
  function baslikYaz() {
    const b = $("ust-baslik"); if (!b) return;
    b.textContent = !M || faz === "menu" ? t("ad") : M.mod === "gunluk" ? t("oyun.gunEtiket") : M.mod === "sonsuz" ? t("oyun.sonsuzEtiket") : M.mod === "serbest" ? t("oyun.serbestEtiket") : M.mod === "rehber" ? t("ad") : t("bolumAd", { n: M.no }) + (M.plan.final ? " · " + t("oyun.final") : "");
    const y = $("b-yeniden"); y.textContent = M && M.mod === "rehber" && faz !== "menu" ? t("ogr.atla") : "↻"; y.classList.toggle("yazili", !!(M && M.mod === "rehber" && faz !== "menu"));
  }

  // ---------------------------------------------------------------- HUD
  function hudYaz() {
    if (!E) return;
    const can = MT.CAN - E.carpma, cn = $("h-can"), ez = $("h-ezgi"), cr = $("h-carpan"), pu = $("h-puan");
    cn.textContent = "♥".repeat(Math.max(0, can)) + "♡".repeat(Math.min(MT.CAN, E.carpma)); cn.setAttribute("aria-label", t("er.can", { n: can }));
    const dolu = E.zincir > 0 && E.zincir % 8 === 0 ? 8 : E.zincir % 8;
    if (ez.dataset.n !== String(dolu)) { ez.dataset.n = String(dolu); ez.textContent = ""; for (let i = 0; i < 8; i++) ez.appendChild(h("i", { class: i < dolu ? "dolu" : "" })); }
    ez.setAttribute("aria-label", t("hud.isik", { a: E.isik, b: E.plan.sonsuz ? "∞" : E.plan.isikSayisi }));
    if (cr.textContent !== "×" + E.carpan) { cr.textContent = "×" + E.carpan; cr.setAttribute("aria-label", t("hud.carpan", { n: E.carpan })); cr.dataset.c = String(E.carpan); if (!az()) { cr.classList.remove("zipla"); void cr.offsetWidth; cr.classList.add("zipla"); } }
    pu.textContent = M.mod === "sonsuz" ? (E.k + E.plan.ofset) + " ▲ " + E.puan : String(E.puan); pu.setAttribute("aria-label", t("hud.puan") + " " + E.puan);
    const il = $("ilerleme"), yuzde = E.plan.sonsuz ? Math.round(((E.k % MT.PARCA) / MT.PARCA) * 100) : Math.round(sinir(E.k / E.plan.N, 0, 1) * 100);
    $("ilerleme-ic").style.width = yuzde + "%"; il.setAttribute("aria-valuenow", String(yuzde)); il.setAttribute("aria-label", t("er.ilerleme"));
  }
  function ipYerlestir() {
    const a = $("ip-sol"), b = $("ip-sag"); if (!a || !b) return;
    const gor = faz !== "menu" && (S.dugme === "ac" || (S.dugme === "oto" && kaba()));
    a.classList.toggle("gizli", !gor); b.classList.toggle("gizli", !gor);
    if (!gor || !G) return;
    const dogal = Math.floor((G.kar - .5) * G.hucre - Math.min(G.hucre, G.serit) * .36 - 4), boy = sinir(dogal, 28, 56);
    for (const [e, s] of [[a, 0], [b, 2]]) {
      e.style.width = e.style.height = boy + "px"; e.style.fontSize = Math.round(boy * .5) + "px"; e.style.bottom = "2px";
      // karakterin altına sığmıyorsa (yatay ekran) yolun dışına, kenar boşluğuna alınır
      const x = dogal >= 28 ? G.yolSol + (s + .5) * G.serit - boy / 2 : s === 0 ? Math.max(2, G.yolSol - G.kuyrukGen - boy - 4) : Math.min(G.w - boy - 2, G.yolSol + G.yolGen + 6);
      e.style.left = Math.round(x) + "px";
    }
  }
  function ipYak(d, kirmizi) { const e = $(d < 0 ? "ip-sol" : "ip-sag"); if (!e) return; e.classList.toggle("kirmizi", !!kirmizi); e.classList.add("yan"); ipT[d < 0 ? "sol" : "sag"] = 200; }

  // ---------------------------------------------------------------- balon
  let balonT = 0, panelYut = 0;   // panelYut: otomatik duraklamadan sonra ilk ~450 ms panel dokunuşları yutulur
  function balon(tip) {
    if (S.gor[tip]) return false; S.gor[tip] = 1;
    const b = $("balon"); if (!b) return false; b.textContent = t("balon." + tip); b.classList.remove("gizli"); balonT = 2800; return true;
  }
  function balonKapat() { const b = $("balon"); if (b) b.classList.add("gizli"); balonT = 0; }

  // ---------------------------------------------------------------- saat
  const REHBER_DURAK = [{ a: 2, d: 1, n: 2 }, { a: 5, d: -1, n: 2 }];
  function saatIlerlet(an) {
    const dt = an - sonAn;
    if (dt <= 0) return;
    sonAn = an;
    if (faz !== "oyun" || !E) return;
    if (!manuel && dt > 500) { duraklat(); return; }
    const adim = Math.min(250, dt); M.sure += adim;
    const onceki = acc; acc += adim * S.hiz / 100;
    let guvenlik = 0;
    while (faz === "oyun" && guvenlik++ < 8) {
      const B = MT.tempoAt(E.plan, Math.min(E.k + 1, E.plan.yol.length - 1)), gp = MT.gecP(B);
      if (M.mod === "rehber" && M.rehberAdim < REHBER_DURAK.length) { const dk = REHBER_DURAK[M.rehberAdim]; if (E.k === dk.a - 1 && acc >= gp) { acc = gp; faz = "bekle"; tekmeIptal(); durumYaz(t(dk.d > 0 ? "rehber.sag" : "rehber.sol", { n: dk.n })); $("alan").classList.add(dk.d > 0 ? "parla-sag" : "parla-sol"); ipYak(dk.d); return; } }
      if (onceki < gp && acc >= gp && E.k > E.bas && (E.kuyruk[MT.uygulamaSatiri(E.plan, E.k)] | 0)) SFX.klik();
      if (acc < B) break;
      acc -= B; vurusYap();
    }
  }
  function vurusYap() {
    const ev = MT.vurus(E), plan = E.plan;
    if (E.k === E.bas + 1) { afis(t("oyun.basla"), "iyi"); durumYaz(M.mod === "macera" ? t("bolumAd", { n: M.no }) : M.mod === "gunluk" ? t("oyun.kural", { g: plan.G0 }) : ""); SFX.git(); }
    if (plan.sonsuz && plan.yol.length - E.k < 26) MT.uzat(plan, 1);
    let carp = null, bitti = null;
    for (const e of ev) {
      if (e.tip === "uygula") { SFX.yanki(e.d); tit(10); sac(4, "#eaf6ff", { hiz: 70, omur: 260 }); }
      else if (e.tip === "duvar") SFX.tok();
      else if (e.tip === "isik") { SFX.isik(e.nota); tit(8); halka("#ffd166"); sac(6, "#ffd166", { hiz: 120 }); if (e.tam) { dalga = 1; if (!az()) sac(10, "#fff4c7", { hiz: 200 }); } }
      else if (e.tip === "sonAnda") { afis(t("oyun.sonAnda"), "altin"); SFX.sonAn(); tit([8, 20, 8]); sac(12, "#ffd166", { hiz: 220 }); }
      else if (e.tip === "kurtardin") { afis(t("oyun.kurtardin"), "altin"); SFX.sonAn(); tit([8, 20, 8]); sac(12, "#9ad27c", { hiz: 220 }); }
      else if (e.tip === "siyrik") sac(5, "#eaf6ff", { hiz: 160, omur: 300 });
      else if (e.tip === "kalkan") { SFX.kalkan(); tit(12); afis(t("oyun.kalkan")); }
      else if (e.tip === "kapi") { afis(t("oyun.gecikmeArtti", { g: e.g }), "mor"); SFX.kapi(); durumYaz(t("oyun.gecikmeArtti", { g: e.g })); balon("gecit"); if (M.mod === "sonsuz") { if (e.g > S.sonsuz.kapi) S.sonsuz.kapi = sinir(e.g, 2, 4); } }
      else if (e.tip === "tempo") { afis(t("oyun.hizlandi"), "mor"); durumYaz(t("oyun.hizlandi")); }
      else if (e.tip === "carpma") carp = e;
      else if (e.tip === "bitti") bitti = e;
    }
    if (M.mod === "sonsuz" && !M.rekorGecti && S.sonsuz.enUzak > 0 && E.k + plan.ofset > S.sonsuz.enUzak) { M.rekorGecti = true; afis(t("sonuc.rekor"), "altin"); SFX.rozet(); }
    if (MT.gizliMi(plan, E.k + 2, "sis")) balon("sis"); else if (MT.gizliMi(plan, E.k + 2, "kapali")) balon("kapali");
    hudYaz();
    if (carp) { SFX.carpma(); tit([40, 50, 40]); if (!az()) { sars = { t: 180 }; sac(14, "#ff5d5d", { hiz: 240 }); } }
    if (bitti) return turBitir(bitti.basari, carp);
    if (carp) return sahneBasla(carp);
    tekmePlanla();
  }
  function sucCumle(su) { return su.tur === "zincir" ? t("suc.zincir") : su.tur === "eksik" ? t(su.onerilen > 0 ? "suc.eksikSag" : "suc.eksikSol") : t(su.verilen > 0 ? "suc.yanlisSag" : "suc.yanlisSol"); }
  function sahneBasla(carp) {
    tekmeIptal();
    const su = carp.suclu, tam = (S.gor.sahne | 0) < 3, sade = az();
    if (tam) S.gor.sahne = (S.gor.sahne | 0) + 1;
    M.sahne = { tam, t: 0, sure: sahneAtlaF ? 0 : tam ? (sade ? 700 : 1300) : 500, suclu: su, r: carp.r, serit: carp.serit, sade };
    faz = "sahne"; durumYaz(t("suc.oku", { n: su.vurusOnce }) + " " + sucCumle(su));
    if (tam && !sade) SFX.geriSar();
    if (sahneAtlaF) sahneBitir();
  }
  function sahneBitir() { if (faz !== "sahne") return; M.sahne = null; faz = "oyun"; acc = 0; sonAn = simdi(); tekmePlanla(); }
  function sahneGorunum() {
    const s = M && M.sahne; if (!s) return null;
    let geri = 0, vurgu = true;
    if (s.tam && !s.sade) { const q = sinir((s.t - 220) / 480, 0, 1); geri = Math.min(s.suclu.vurusOnce, 3) * q * q * (3 - 2 * q); vurgu = s.t >= 700; }
    return { geri, vurgu, suclu: s.suclu, etiket: t("suc.once", { n: s.suclu.vurusOnce }), kirik: { r: s.r, serit: s.serit } };
  }
  // gerçek-ms işleri (hız ayarından bağımsız): sahne, bitiş beklemesi, devam geri sayımı, parçacık, afiş
  function gercek(dt) {
    if (faz === "sahne" && M.sahne) { M.sahne.t += dt; if (M.sahne.t >= M.sahne.sure) sahneBitir(); }
    else if (faz === "bitis") { bekleT -= dt; if (bekleT <= 0) sonucAc(); }
    else if (faz === "hazir") { bekleT -= dt; if (bekleT <= 0) { faz = oncekiFaz; sonAn = simdi(); if (faz === "oyun") { afis(t("oyun.basla"), "iyi"); durumYaz(M && M.mod === "macera" ? t("bolumAd", { n: M.no }) : M && M.mod === "gunluk" ? t("oyun.kural", { g: E.plan.G0 }) : ""); tekmePlanla(); } } }
    if (afisT > 0) { afisT -= dt; if (afisT <= 0) $("afis").className = "afis gizli"; }
    if (balonT > 0) { balonT -= dt; if (balonT <= 0) balonKapat(); }
    for (const k of ["sol", "sag"]) if (ipT[k] > 0) { ipT[k] -= dt; if (ipT[k] <= 0) $("ip-" + k).classList.remove("yan", "kirmizi"); }
    if (sars) { sars.t -= dt; if (sars.t <= 0) sars = null; }
    if (dalga > 0) dalga = Math.max(0, dalga - dt / 600);
    if (parcacik.length) { const s = dt / 1000; for (const p of parcacik) { p.omur -= dt; p.x += p.vx * s; p.y += p.vy * s; p.vy += 300 * s * (p.halka ? 0 : 1); } parcacik = parcacik.filter(p => p.omur > 0); }
  }

  // ---------------------------------------------------------------- giriş
  function girisAn(e) { const n = performance.now(), ts = e && e.timeStamp; return ts && Math.abs(ts - n) <= 1000 ? ts : n; }
  function komut(d, an) {
    d = d < 0 ? -1 : 1;
    if (panelAcik || !E || !M) return null;
    if (faz === "sahne") { sahneBitir(); return null; }
    if (faz === "bekle") {
      const dk = REHBER_DURAK[M.rehberAdim];
      if (d !== dk.d) { SFX.dolu(); tit([4, 30, 4]); ipYak(d, true); durumYaz(t("rehber.yanlis") + " " + t(dk.d > 0 ? "rehber.sag" : "rehber.sol", { n: dk.n })); return { tip: "red" }; }
      const r = MT.komut(E, d, {}); M.rehberAdim++; faz = "oyun"; sonAn = an == null ? simdi() : an; $("alan").classList.remove("parla-sag", "parla-sol");
      izA = r.a; SFX.pul(d); tit(6); durumYaz(M.rehberAdim >= REHBER_DURAK.length ? t("rehber.son") : t("rehber.bekle")); balon("pul"); tekmePlanla(); return r;
    }
    if (faz === "hazir") { SFX.bos(); ipYak(d); return null; }   // geri sayımda dokunuş sessizce yutulmasın
    if (faz !== "oyun") return null;
    saatIlerlet(an == null ? simdi() : an);
    if (faz === "sahne" || faz === "bekle") return null;   // vuruş bu dokunuşla çarpmaya/durağa vardı: dokunuş komut sayılmaz
    if (faz !== "oyun") return null;
    if (M.mod === "rehber" && M.rehberAdim < REHBER_DURAK.length) { durumYaz(t("rehber.bekle")); return { tip: "red" }; }
    const plan = E.plan, Bo = MT.tempoAt(plan, Math.max(1, E.k)), B = MT.tempoAt(plan, Math.min(E.k + 1, plan.yol.length - 1)), gp = MT.gecP(B);
    const gec = acc < MT.gecP(Bo) && E.k >= 1 && E.k > E.bas;
    const r = MT.komut(E, d, gec ? { gec: true } : { son: acc >= gp + .75 * (B - gp) });
    if (r.tip === "pul" || r.tip === "onPul") { (r.tip === "pul" ? SFX.pul : SFX.onPul)(d); tit(6); izA = r.a; ipYak(d); if (balonT > 0 && balonT < 2300) balonKapat(); if (M.mod === "macera" && M.no <= 2) balon("pul"); }
    else if (r.tip === "iptal") { SFX.bos(); tit(6); ipYak(d); balon("iptal"); }
    else if (r.tip === "dolu") { SFX.dolu(); tit([4, 30, 4]); ipYak(d, true); balon("dolu"); }
    else if (r.tip === "yok") { SFX.bos(); }
    return r;
  }
  function alanBas(e) {
    if (faz === "menu" || panelAcik) return;
    if ((e.pointerType === "mouse" && e.button !== 0) || e.isPrimary === false) return;   // sağ/orta tık ve ikinci parmak komut değil
    e.preventDefault(); sesAc();
    const r = $("alan").getBoundingClientRect();
    komut(e.clientX < r.left + r.width / 2 ? -1 : 1, girisAn(e));
  }
  function tus(e) {
    if (e.repeat) return;
    const hd = e.target && e.target.tagName; if (hd === "INPUT" || hd === "TEXTAREA" || hd === "SELECT") return;
    if (document.querySelector(".ck-kok")) return;
    document.body.classList.add("klavye"); sesAc();
    const c = e.code;
    if (panelAcik) { if (c === "Escape") { e.preventDefault(); if (faz === "dur") devam(); else if (faz === "menu" || faz === "sonuc") { if (panelEsc) panelEsc(); } } return; }
    if (faz === "sahne") { e.preventDefault(); sahneBitir(); return; }
    if (c === "ArrowLeft" || c === "KeyA" || c === "KeyJ") { e.preventDefault(); komut(-1, girisAn(e)); }
    else if (c === "ArrowRight" || c === "KeyD" || c === "KeyL") { e.preventDefault(); komut(1, girisAn(e)); }
    else if (c === "KeyR") { e.preventDefault(); if (faz !== "menu") yenidenDugme(); }
    else if (c === "Escape" || c === "KeyP") { e.preventDefault(); duraklat(); }
  }
  let panelEsc = null;

  // ---------------------------------------------------------------- duraklatma
  const oyunda = () => faz === "oyun" || faz === "bekle" || faz === "sahne" || faz === "hazir";
  function duraklat() {
    if (!oyunda()) return;
    oncekiFaz = faz === "hazir" ? oncekiFaz : faz === "sahne" ? "oyun" : faz; if (faz === "sahne") { M.sahne = null; acc = 0; }
    faz = "dur"; tekmeIptal(); durumYaz(t("oyun.duraklatildi")); $("alan").classList.remove("parla-sag", "parla-sol"); durPanel();
  }
  function durPanel() {
    panel([h("h2", { text: t("oyun.duraklatildi") }), dugme(t("oyun.devamEt"), devam, "birincil", { "data-odak": true }), dugme("↻ " + t("ust.yeniden"), yenidenDugme), dugme("⚙ " + t("menu.ayar"), () => ayarPanel(durPanel)), dugme(t("oyun.menuye"), menu)], "dar");
    panelEsc = devam;
  }
  function devam() {
    if (faz !== "dur") return;
    kapatPanel(); const B = MT.tempoAt(E.plan, Math.min(E.k + 1, E.plan.yol.length - 1));
    faz = "hazir"; bekleT = sahneAtlaF ? 0 : B * 100 / S.hiz; afis(t("oyun.hazir")); durumYaz(t("oyun.hazir")); SFX.say(); ipYerlestir();
  }
  function yenidenDugme() { if (M && M.mod === "rehber" && faz !== "menu") return rehberBitir(); if (faz !== "menu") yeniden(); }
  function rehberBitir() { S.gor.rehber = 1; kaydet(); M.bitti = true; macKur("macera", { no: 1 }); durumYaz(t("rehber.son")); }

  // ---------------------------------------------------------------- tur sonu
  const toplamYildiz = () => { let n = S.ekY; for (const k in S.kamp.y) n += S.kamp.y[k]; return n; };
  function dahaIyi(y, sr, ey, esr) { return y > ey || (y === ey && sr < esr); }
  function turBitir(basari, carp) {
    tekmeIptal(); M.bitti = true;
    const oz = MT.ozet(E), plan = E.plan, R = M.son = { oz, yeniRekor: false, seriOdul: 0, finalOdul: 0, carpmaRekor: null, onceEnIyi: 0, carp: carp || E.carpmalar[E.carpmalar.length - 1] || null };
    if (basari) { SFX.zafer(oz.yildiz === 3); tit([20, 40, 20, 40, 60]); konfeti(); afis(t(oz.yildiz === 3 ? "oyun.kusursuz" : oz.carpma === 0 ? "oyun.temiz" : "oyun.bitis"), "altin"); }
    else { SFX.yenilgi(); }
    if (basari && M.mod === "macera" && !M.misafir && M.no <= 2 && oz.komutSayisi === 0) { oz.yildiz = 0; R.dokunmadi = true; }   // hiç dokunmadan biten ilk bölümler yıldız vermez
    if (M.mod === "rehber") { const iyi = basari && oz.carpma === 0; if (iyi) { S.gor.rehber = 1; kaydet(); } faz = "bitis"; bekleT = sahneAtlaF ? 0 : 500; durumYaz(iyi ? t("rehber.son") : t("oyun.hazir")); if (sahneAtlaF) sonucAc(); return; }
    const kayitli = (M.mod === "macera" && !M.misafir) || M.mod === "gunluk" || M.mod === "sonsuz";
    if (kayitli) { const i = S.istat; i.parkur++; i.isik += oz.isik; i.carpma += oz.carpma; i.sonAnda += oz.sonAnda; i.komut += oz.komutSayisi; if (basari && oz.carpma === 0) i.temiz++; if (oz.yildiz === 3) i.kusursuz++; }
    const seriIsle = () => { if (!M.ilk) return; if (basari && oz.carpma === 0) { S.seri++; if (S.seri > S.enSeri) S.enSeri = S.seri; if (S.seri % 5 === 0) { S.ekY = Math.min(100000, S.ekY + 1); R.seriOdul = 1; } } else if (!basari) S.seri = 0; };
    if (M.mod === "macera" && !M.misafir) {
      const no = M.no; R.onceEnIyi = S.enIyi[no] || 0;
      if (M.ilk) S.den = { no, harcandi: true };
      seriIsle();
      if (basari) {
        if (oz.yildiz > (S.kamp.y[no] || 0)) S.kamp.y[no] = oz.yildiz;
        if (oz.puan > (S.enIyi[no] || 0)) { R.yeniRekor = R.onceEnIyi > 0; S.enIyi[no] = oz.puan; }
        if (S.enAz[no] == null || oz.carpma < S.enAz[no]) { if (S.enAz[no] != null) R.carpmaRekor = { a: S.enAz[no], b: oz.carpma }; S.enAz[no] = oz.carpma; }
        if (plan.final && !S.final[no]) { S.final[no] = 1; S.ekY = Math.min(100000, S.ekY + 2); R.finalOdul = 2; }
        S.kamp.s = Math.min(MT.TOPLAM, Math.max(S.kamp.s, no + 1));
      }
    } else if (M.mod === "gunluk" && M.bugun) {
      gunHazirla(M.gunKey); const g = S.gun, dl = MT.dilimler(E);
      seriIsle(); g.deneme++;
      if (g.deneme === 1) { g.ilk = { isik: oz.isik, carpma: oz.carpma, yildiz: oz.yildiz, dilim: dl, basari: !!basari }; g.toplam = plan.isikSayisi; if (basari && oz.yildiz === 3) S.rozet.gunIlk = 1; }
      if (basari && (g.enIyiDeneme === 0 || dahaIyi(oz.yildiz, MT.sira(oz), g.yildiz, MT.sira({ kacanIsik: g.toplam - g.isik, carpma: g.carpma })))) { g.isik = oz.isik; g.toplam = plan.isikSayisi; g.carpma = oz.carpma; g.yildiz = oz.yildiz; g.puan = oz.puan; g.dilim = dl; g.enIyiDeneme = g.deneme; }
    } else if (M.mod === "sonsuz") {
      const mesafe = E.k + plan.ofset, s = S.sonsuz; s.kosu++; R.mesafe = mesafe; R.onceEnIyi = s.enUzak;
      if (mesafe > s.enUzak) { R.yeniRekor = s.enUzak > 0; s.enUzak = mesafe; } if (oz.puan > s.enPuan) s.enPuan = oz.puan;
    }
    if (kayitli && basari && M.mod !== "sonsuz") { if (oz.yildiz === 3 && plan.Gson === 3) S.rozet.g3 = 1; if (oz.yildiz === 3 && plan.Gson === 4) S.rozet.g4 = 1; if (oz.carpma === 0 && (plan.sis.length || plan.kapali.length)) S.rozet.kor = 1; }
    if (kayitli) kaydet();
    if (K.hazir && K.turBitti) { try { K.turBitti(M, oz); } catch (e) {} }
    durumYaz(basari ? t("er.bitti", { n: oz.yildiz }) : t("er.basarisiz"));
    faz = "bitis"; bekleT = sahneAtlaF ? 0 : basari ? 650 : 300; if (sahneAtlaF) sonucAc();
  }
  function yildizSatir(oz) {
    const k = h("div", { class: "yildizlar", "aria-label": t("er.bitti", { n: oz.yildiz }) });
    for (let i = 1; i <= 3; i++) k.appendChild(h("span", { class: "yz" + (i <= oz.yildiz ? " dolu" : i === 2 && oz.yildiz === 1 && oz.carpma === 1 ? " yarim" : ""), "aria-hidden": "true" }, "★"));
    return k;
  }
  function siradaSatir() {
    const ad = [], ty = toplamYildiz(), es = [6, 15, 30, 50, 75, 100, 140, 190, 250, 320].find(x => x > ty);
    if (es) ad.push({ kalan: es - ty, m: t("sonuc.sirada.sandik", { n: es - ty }) });
    if (S.kamp.s < MT.TOPLAM || !S.kamp.y[MT.TOPLAM]) { const kl = 10 - ((S.kamp.s - 1) % 10) - 1; ad.push({ kalan: kl, m: kl === 0 ? t("sonuc.sirada.finalSimdi") : t("sonuc.sirada.final", { n: kl }) }); }
    const tm = S.istat.temiz, hd = tm < 10 ? 10 : tm < 50 ? 50 : 0; if (hd) ad.push({ kalan: hd - tm, m: t("sonuc.sirada.rozet", { a: tm, b: hd }) });
    if (!ad.length) return null; let en = ad[0]; for (const a of ad) if (a.kalan < en.kalan) en = a; return en.m;
  }
  function sonucAc() {
    if (M.mod === "rehber") { if (S.gor.rehber) { macKur("macera", { no: 1 }); durumYaz(t("rehber.son")); } else macKur("rehber"); return; }   // çarpmayla biten rehber turu bir kez daha denenir
    faz = "sonuc"; sahneSinif("oyun sonuc" + (M.sade ? " sade" : ""));
    const R = M.son, oz = R.oz, basari = oz.basari, plan = E.plan, ic = [];
    ic.push(h("h2", { text: M.mod === "sonsuz" ? t(basari ? "sonuc.sonsuzBitti" : "sonuc.sonsuzBitti") : t(basari ? "sonuc.tamam" : "sonuc.bitti") }));
    if (M.mod !== "sonsuz") { ic.push(yildizSatir(oz)); const eksikY = !basari || oz.yildiz >= 3 ? "" : (oz.yildiz < 2 ? "★★ " + t("sonuc.y2") + " · " : "") + "★★★ " + t("sonuc.y3"); if (eksikY) ic.push(h("div", { class: "yz-not" }, eksikY)); }
    const st = h("div", { class: "istat" }), satir = (a, b) => st.appendChild(h("div", null, h("small", { text: a }), h("b", { text: String(b) })));
    if (M.mod === "sonsuz") satir(t("sonuc.uzak"), R.mesafe);
    satir(t("sonuc.puan"), oz.puan); satir(t("sonuc.isik"), "💡 " + oz.isik + (plan.sonsuz ? "" : "/" + oz.isikSayisi)); satir(t("sonuc.carpma"), "💥 " + oz.carpma); satir(t("sonuc.sonAn"), "⚡ " + oz.sonAnda);
    if (M.mod === "macera" || M.mod === "gunluk") satir(t("sonuc.seri"), "🔥 " + S.seri);
    ic.push(st);
    const not = m => ic.push(h("p", { class: "not", text: m }));
    if (R.dokunmadi) not(t("sonuc.dokun"));
    if (R.yeniRekor) not("🏆 " + t("sonuc.rekor"));
    if (R.seriOdul) not(t("sonuc.seriOdul", { n: R.seriOdul })); if (R.finalOdul) not(t("sonuc.final", { n: R.finalOdul }));
    if (R.carpmaRekor && R.carpmaRekor.b < R.carpmaRekor.a) not(t("sonuc.carpmaRekor", R.carpmaRekor));
    if (M.mod === "gunluk" && M.bugun) not(S.gun.deneme <= 1 ? t("sonuc.gunKayit") : t("sonuc.gunDeneme", { n: S.gun.deneme }));
    if (M.mod === "serbest") not(t("serbest.not"));
    let yakin = null;
    if (!plan.sonsuz) {
      if (!basari && oz.satir / oz.N >= .85) yakin = t("sonuc.azKaldi", { n: oz.N - oz.satir });
      else if (basari && oz.carpma === 0 && oz.kacanIsik >= 1 && oz.kacanIsik <= 2) yakin = t("sonuc.isikKaldi", { n: oz.kacanIsik });
      else if (basari && oz.carpma === 1) yakin = t("sonuc.tekCarpma");
      else if (R.onceEnIyi > 0 && oz.puan < R.onceEnIyi && oz.puan >= R.onceEnIyi * .95) yakin = t("sonuc.rekorYakin");
    } else if (R.onceEnIyi > 0 && R.mesafe < R.onceEnIyi && R.mesafe >= R.onceEnIyi * .95) yakin = t("sonuc.rekorYakin");
    if (!basari && !plan.sonsuz && M.mod !== "sonsuz") {   // yakın ıska: ilerleme çubuğu + büyük satır başlığın hemen altında
      const yz = Math.round(100 * oz.satir / oz.N);
      ic.splice(2, 0, h("div", { class: "ilerle-bar", role: "img", "aria-label": yz + "%" }, h("i", { style: "width:" + yz + "%" })), h("p", { class: "not yakin buyuk", text: yz + "%" + (yakin ? " · " + yakin : "") }));
    } else if (yakin && !R.dokunmadi) ic.push(h("p", { class: "not yakin", text: yakin }));
    if (M.mod === "macera" && !M.misafir) { const sr = siradaSatir(); if (sr) ic.push(h("p", { class: "not sirada", text: "🎁 " + sr })); }
    let cv = null;
    if (!basari && R.carp) { ic.push(h("p", { class: "not suc", text: t("suc.tekrar") + " " + sucCumle(R.carp.suclu) + " (" + t("suc.once", { n: R.carp.suclu.vurusOnce }) + ")" })); cv = h("canvas", { class: "tekrar-serit", "aria-hidden": "true" }); ic.push(cv); }
    const dg = h("div", { class: "dugmeler" });
    const sonraki = basari && M.mod === "macera" && !M.misafir && M.no < MT.TOPLAM;
    if (sonraki) dg.appendChild(dugme(t("sonuc.sonraki") + " ▶", () => macKur("macera", { no: M.no + 1 }), "birincil", { "data-odak": true }));
    dg.appendChild(dugme("↻ " + t("sonuc.tekrar"), yeniden, (sonraki ? "" : "birincil") + (yakin && !basari ? " nabiz" : ""), sonraki ? null : { "data-odak": true }));
    if (M.mod === "macera" || M.mod === "gunluk") dg.appendChild(dugme("📤 " + t("sonuc.paylas"), paylas));
    if (CK() && M.mod === "macera" && !M.misafir) dg.appendChild(dugme("🗺️ " + t("sonuc.harita"), () => { try { CK().ac("harita"); } catch (e) {} }));
    dg.appendChild(dugme(t("sonuc.menu"), menu));
    ic.push(dg);
    panel(ic, "sonuc"); panelEsc = menu;
    if (cv) { try { YKCIZ.serit(cv, E, R.carp); } catch (e) {} }
  }

  // ---------------------------------------------------------------- paylaşım
  function tarihYaz(k) { const p = k.split("-"); return p[2] + "." + p[1] + "." + p[0]; }
  function paylasMetni() {
    const g = S.gun, yz = n => "⭐".repeat(n) + "☆".repeat(3 - n), sat = (o, top) => "💡 " + o.isik + "/" + top + " · 💥 " + o.carpma + " · " + yz(o.yildiz);
    const KARE = { t: "🟩", k: "🟨", c: "🟥" }; let seri = 0; try { const c = CK(); if (c) seri = c.seri().uzunluk | 0; } catch (e) {}
    return ["⏳ " + t("paylas.gunBaslik") + " · " + tarihYaz(g.anahtar || gunAnahtar()) + " · v" + MT.URETICI,
      t("paylas.ilk") + ": " + (g.deneme ? sat(g.ilk, g.toplam) : "—"),
      t("paylas.enIyi") + ": " + (g.enIyiDeneme ? sat(g, g.toplam) + " (" + t("paylas.deneme", { n: g.enIyiDeneme }) + ")" : "—"),
      (g.ilk.dilim || "").split("").map(c => KARE[c] || "").join(""), "🔥 " + seri].join("\n");
  }
  async function paylas() {
    const c = CK();
    try {
      if (M && M.mod === "macera") { if (c && c.bolumPaylas) return await c.bolumPaylas(M.no); const m = "⏳ " + t("paylas.bolum"); if (navigator.share) return await navigator.share({ text: m, url: location.origin + location.pathname + "?bolum=" + M.no }); return await navigator.clipboard.writeText(m + " " + location.origin + location.pathname + "?bolum=" + M.no); }
      const m = paylasMetni();
      if (c && c.paylas) return await c.paylas(m, c.baglantiUret({ gun: S.gun.anahtar || gunAnahtar() }));
      if (navigator.share) return await navigator.share({ text: m }); await navigator.clipboard.writeText(m);
    } catch (e) {}
  }

  // ---------------------------------------------------------------- menü + paneller
  function menu() {
    birakildi(); tekmeIptal(); sahneNesil++; faz = "menu"; M = null; E = null; parcacik = []; balonKapat(); $("afis").className = "afis gizli"; afisT = 0;
    sahneSinif("menu"); baslikYaz(); durumYaz(""); ipYerlestir();
    if (K.hazir && K.bekle) { try { K.bekle(false); } catch (e) {} }
    const ic = [], c = CK();
    const bas = h("div", { class: "menu-bas" }), msk = h("div", { class: "maskot-yer" }); bas.appendChild(msk);
    bas.appendChild(h("div", null, h("h1", { text: t("ad") }), h("p", { class: "alt", text: t("altyazi") })));
    ic.push(bas);
    const cip = h("div", { class: "cipler" });
    if (S.seri > 0) cip.appendChild(h("span", { class: "cip", text: "🔥 " + t("menu.seri", { n: S.seri }) }));
    if (S.sonsuz.enUzak > 0) cip.appendChild(h("span", { class: "cip", text: "🚩 " + t("menu.rekor", { n: S.sonsuz.enUzak }) }));
    if (cip.childNodes.length) ic.push(cip);
    ic.push(dugme("▶ " + t("menu.oyna") + (S.gor.rehber ? " · " + t("menu.devam", { n: S.kamp.s }) : ""), () => { sesAc(); if (!S.gor.rehber) macKur("rehber"); else macKur("macera", { no: S.kamp.s }); }, "birincil buyuk", { "data-odak": true, id: "m-oyna" }));
    const bg = gunAnahtar(), g = S.gun, bugunVar = g.anahtar === bg && g.uretici === MT.URETICI && g.deneme > 0;
    const gunAlt = bugunVar ? t("menu.gunlukBitti", g.enIyiDeneme ? { a: g.isik, b: g.toplam, n: g.yildiz } : { a: g.ilk.isik, b: g.toplam, n: g.ilk.yildiz }) : "";
    const gunKilit = !S.gor.rehber && !(S.istat.parkur > 0);
    ic.push(dugme("📅 " + t("menu.gunluk") + (gunAlt ? " · " + gunAlt : ""), () => { sesAc(); let acildi = false; try { acildi = !!(c && c.ac && c.ac("gunluk")); } catch (e) {} if (!acildi) macKur("gunluk", {}); }, "", { id: "m-gunluk", disabled: gunKilit }));
    if (gunKilit) ic.push(h("p", { class: "cip-not", text: t("menu.once") }));
    try { if (c && c.saf && c.saf.gunlukBilgi) { const yb = c.saf.gunlukBilgi("yanki", c.saf.gunEkle(bg, 1), [60, 6, 14, 25, 45, 75, 105]); if (yb) ic.push(h("p", { class: "cip-not", text: "⏳ " + t("menu.yarin", { g: MT.seviye(yb.no, { tohum: yb.tohum, gunluk: true }).Gson }) })); } } catch (e) {}
    const iki = h("div", { class: "iki" });
    iki.appendChild(dugme("♾️ " + t("menu.sonsuz"), () => { sesAc(); macKur("sonsuz", { kapi: 2 }); }, "", { id: "m-sonsuz" }));
    iki.appendChild(dugme("🎯 " + t("menu.serbest"), serbestPanel, "", { id: "m-serbest" }));
    ic.push(iki);
    if (S.sonsuz.kapi >= 3) { const kp = h("div", { class: "iki" }); for (let k = 3; k <= S.sonsuz.kapi; k++) kp.appendChild(dugme("♾️ " + t("menu.sonsuzKapi", { g: k }), () => { sesAc(); macKur("sonsuz", { kapi: k }); }, "kucuk")); ic.push(kp); }
    const uc = h("div", { class: "iki" });
    uc.appendChild(dugme("❓ " + t("menu.nasil"), () => { if (typeof YKOgretici !== "undefined") YKOgretici.ac(); }, "", { id: "m-nasil" }));
    uc.appendChild(dugme("⚙ " + t("menu.ayar"), () => ayarPanel(menu), "", { id: "m-ayar" }));
    ic.push(uc);
    const ck = h("div", { class: "ck-satir" }); ic.push(ck);
    panel(ic, "menu"); panelEsc = null;
    if (K.hazir && K.menuEk) { try { K.menuEk(ck, msk); } catch (e) {} }
    if (!ck.childNodes.length) ck.remove();
  }
  function seg(etiket, secenekler, deger, fn) {
    const kap = h("div", { class: "seg", role: "group", "aria-label": etiket });
    secenekler.forEach(([v, ad]) => kap.appendChild(h("button", { type: "button", class: "seg-d" + (v === deger ? " secili" : ""), "aria-pressed": v === deger ? "true" : "false", onclick: () => { SFX.tik(); fn(v); } }, ad)));
    return h("div", { class: "ayar-satir" }, h("span", { class: "ayar-ad", text: etiket }), kap);
  }
  function ayarPanel(geri) {
    const yenile = () => ayarPanel(geri), ak = [[true, t("ayar.acik")], [false, t("ayar.kapali")]], uc = [["oto", t("ayar.oto")], ["ac", t("ayar.acik")], ["kapali", t("ayar.kapali")]];
    const ic = [h("h2", { text: t("ayar.baslik") })];
    ic.push(seg(t("ayar.ses"), ak, !!S.ses, v => { S.ses = v; kaydet(); if (v) sesAc(); else tekmeIptal(); try { const c = CK(); if (c && !!c.ayar("ses") !== !!v) c.ayarla("ses", !!v); } catch (e) {} yenile(); }));
    ic.push(seg(t("ayar.tit"), ak, !!S.tit, v => { S.tit = v; kaydet(); if (v) tit(20); yenile(); }));
    ic.push(seg(t("ayar.hiz"), [[100, t("ayar.hiz100")], [80, t("ayar.hiz80")], [65, t("ayar.hiz65")]], S.hiz, v => { S.hiz = v; kaydet(); yenile(); }));
    ic.push(seg(t("ayar.az"), uc, S.az, v => { S.az = v; kaydet(); yenile(); }));
    ic.push(seg(t("ayar.dugme"), uc, S.dugme, v => { S.dugme = v; kaydet(); ipYerlestir(); yenile(); }));
    const sl = h("select", { id: "dil-sec", "aria-label": t("ayar.dil") });
    Object.keys(DIL_ADLARI).forEach(k => { const ad = DIL_ADLARI[k]; const o = h("option", { value: k }, ad); if (k === YKDil.kod()) o.selected = true; sl.appendChild(o); });
    sl.addEventListener("change", () => { YKDil.ayarla(sl.value); dilUygula(); yenile(); });
    ic.push(h("div", { class: "ayar-satir" }, h("span", { class: "ayar-ad", text: "🌐 " + t("ayar.dil") }), sl));
    if (CK()) ic.push(dugme("♿ " + t("ayar.erisim"), () => { try { CK().ac("ayarlar"); } catch (e) {} }));
    ic.push(h("p", { class: "not kucuk", text: "⌨ " + t("ayar.klavye") }));
    const sifirOnay = () => sifirlaAn > 0 && performance.now() - sifirlaAn < 4000;
    const sf = dugme(sifirOnay() ? t("ayar.emin") : "🗑 " + t("ayar.sifirla"), () => { if (sifirOnay()) { sifirlaAn = -1e9; sifirla(); try { if (K.hazir && K.yenile) K.yenile(); } catch (e) {} } else sifirlaAn = performance.now(); yenile(); }, "tehlike");
    ic.push(sf);
    ic.push(dugme(t("ayar.kapat"), () => { sifirlaAn = -1e9; geri(); }, "birincil", { "data-odak": true }));
    panel(ic, "ayar"); panelEsc = geri;
  }
  function serbestPanel() {
    const v = S.serbest, yenile = serbestPanel, yaz = () => { kaydet(); yenile(); };
    const ic = [h("h2", { text: t("serbest.baslik") })];
    ic.push(seg("⏳ " + t("serbest.gecikme"), [[2, "2"], [3, "3"], [4, "4"]], v.g, x => { v.g = x; yaz(); }));
    ic.push(seg(t("serbest.tempo"), [[0, t("serbest.yavas")], [1, t("serbest.normal")], [2, t("serbest.hizli")]], v.tempo, x => { v.tempo = x; yaz(); }));
    ic.push(seg(t("serbest.hayalet"), [["tam", t("serbest.hTam")], ["iz", t("serbest.hIz")], ["yok", t("serbest.hYok")]], v.hayalet, x => { v.hayalet = x; yaz(); }));
    ic.push(seg(t("serbest.pul"), [[true, t("ayar.acik")], [false, t("ayar.kapali")]], v.pul, x => { v.pul = x; yaz(); }));
    ic.push(h("p", { class: "not kucuk", text: t("serbest.not") }));
    ic.push(dugme("▶ " + t("serbest.basla"), () => { sesAc(); macKur("serbest"); }, "birincil", { "data-odak": true }));
    ic.push(dugme(t("ayar.kapat"), menu));
    panel(ic, "ayar"); panelEsc = menu;
  }

  // ---------------------------------------------------------------- çizim döngüsü
  function gorunumKur() {
    const B = MT.tempoAt(E.plan, Math.min(E.k + 1, E.plan.yol.length - 1));
    const o = { frac: faz === "bitis" || faz === "sonuc" ? 0 : acc / B, az: az(), t: simdi(), izA, sade: M.sade, pulGizle: M.pulGizle, parcacik, sahne: sahneGorunum(), dalga,
      sars: sars && !az() ? { x: (Math.random() - .5) * 12 * (sars.t / 180), y: (Math.random() - .5) * 12 * (sars.t / 180) } : null,
      rekorSatir: M.mod === "sonsuz" && S.sonsuz.enUzak > E.plan.ofset && !M.rekorGecti ? S.sonsuz.enUzak - E.plan.ofset : -1 };
    return YKCIZ.gorunum(E, o);
  }
  function ciz() {
    if (!E || !M) return;
    const cv = $("cv"); if (!cv) return;
    const g = gorunumKur(), r = YKCIZ.ciz(cv, g);
    if (r) { const ilk = !G || G.w !== r.w || G.h !== r.h; G = r; G.hayaletKipi = g.hayaletKipi; if (ilk) ipYerlestir(); }
    if (M.mod === "sonsuz" && faz === "oyun" && !M.rekorGecti && S.sonsuz.enUzak > 0) { const kl = S.sonsuz.enUzak - (E.k + E.plan.ofset); if (kl > 0 && kl <= 30) durumYaz(t("oyun.rekorKala", { n: kl })); }
  }
  function kare(an) {
    requestAnimationFrame(kare);
    if (sonKare) { const d = an - sonKare; kareler.push({ an, d }); while (kareler.length && an - kareler[0].an > 5000) kareler.shift(); if (!manuel) gercek(Math.min(250, d)); }
    sonKare = an;
    if (!manuel) saatIlerlet(an);
    if (faz !== "menu") ciz();
  }
  function ileri(ms) {
    let kalan = Math.max(0, ms);
    while (kalan > 0) { const a = Math.min(20, kalan); kalan -= a; sanalAn += a; saatIlerlet(sanalAn); gercek(a); }
    if (faz !== "menu") ciz();
  }
  function vurusIleri(n) {
    for (let i = 0; i < (n || 1); i++) { if (faz !== "oyun" || !E) break; const k0 = E.k; let g = 0; while (faz === "oyun" && E && E.k === k0 && g++ < 400) ileri(10); }
  }
  function olcekle() { G = null; if (faz !== "menu") ciz(); ipYerlestir(); }

  // ---------------------------------------------------------------- dil
  function dilUygula() {
    const k = YKDil.kod(), el = document.documentElement; el.lang = k; el.dir = YKDil.rtl() ? "rtl" : "ltr";
    document.title = t("ad");
    const ana = $("b-ana"); ana.setAttribute("aria-label", t("ust.ana")); ana.title = t("ust.ana"); $("b-ana-ad").textContent = t("ust.ana");
    $("b-dur").setAttribute("aria-label", t("ust.dur")); $("b-dur").title = t("ust.dur"); $("b-yeniden").setAttribute("aria-label", t("ust.yeniden")); $("b-yeniden").title = t("ust.yeniden");
    $("alan").setAttribute("aria-label", t("er.alan")); $("ip-sol").textContent = "◀"; $("ip-sag").textContent = "▶";
    baslikYaz(); if (E) hudYaz();
    if (faz === "dur") durumYaz(t("oyun.duraklatildi")); else if (faz === "hazir") durumYaz(t("oyun.hazir"));
    if (K.hazir && K.dilDegisti) { try { K.dilDegisti(); } catch (e) {} }
    if (faz === "menu" && panelAcik && document.querySelector(".panel.menu")) menu();
  }

  // ---------------------------------------------------------------- açılış
  function boot() {
    S = yukle(); YKDil.baslat(); faz = "menu";
    const alan = $("alan");
    alan.addEventListener("pointerdown", alanBas, { passive: false });
    alan.addEventListener("contextmenu", e => e.preventDefault());
    document.addEventListener("keydown", tus);
    document.addEventListener("pointerdown", () => { document.body.classList.remove("klavye"); sesAc(); }, { capture: true });
    $("b-dur").addEventListener("click", () => { if (faz === "dur") devam(); else duraklat(); });
    $("b-yeniden").addEventListener("click", yenidenDugme);
    window.addEventListener("blur", () => { if (!manuel) { const o = oyunda(); duraklat(); if (o) panelYut = performance.now() + 450; } });
    ["pointerdown", "click"].forEach(a => document.addEventListener(a, e => { if (performance.now() < panelYut && e.target.closest && e.target.closest(".panel")) { e.preventDefault(); e.stopPropagation(); } }, { capture: true }));
    window.addEventListener("pagehide", () => { if (!manuel) birakildi(); });
    window.addEventListener("storage", e => { if (e.key === ANAHTAR && !manuel && faz === "menu" && !document.querySelector(".panel.ayar")) { S = yukle(); menu(); } });
    document.addEventListener("visibilitychange", () => { if (document.hidden && !manuel) { birakildi(); duraklat(); panelYut = performance.now() + 450; } });
    window.addEventListener("resize", olcekle);
    dilUygula(); menu();
    requestAnimationFrame(kare);
  }
  function kareOlc() { const l = kareler.map(x => x.d).sort((a, b) => a - b); return { sayi: l.length, enUzun: l.length ? l[l.length - 1] : 0, p95: l.length ? l[Math.min(l.length - 1, Math.floor(l.length * .95))] : 0 }; }
  function gorunumBilgi() {
    const sade = !!(M && M.sade), g = G || {};
    return { hucre: g.hucre, kar: g.kar, ileriSatir: g.ileriSatir, yolSol: g.yolSol, yolGen: g.yolGen, serit: g.serit, kuyrukGen: g.kuyrukGen, dpr: g.dpr, hud: { can: true, ezgi: true, carpan: !sade, puan: !sade }, hayaletKipi: g.hayaletKipi, sucluIsaretli: !!g.sucluIsaretli, parcacik: parcacik.length };
  }

  window.YANKI = {
    B: MT, BOT: typeof YKBOT !== "undefined" ? YKBOT : null, CIZ: YKCIZ, S: () => S, M: () => M, E: () => E, faz: () => faz, dur: () => faz === "dur", acc: () => acc, boot, macKur,
    komut: (d, an) => komut(d, an), ileri, vurusIleri, elle: () => manuel, manuel: v => { manuel = !!v; sanalAn = performance.now(); sonAn = simdi(); if (manuel) tekmeIptal(); }, sahneAtla: v => { sahneAtlaF = !!v; },
    menu, kaydet, temizle, varsayilan, sifirla, yukle: () => { S = yukle(); return S; }, t, dilUygula, dilKodu: () => YKDil.kod(), K, SFX, panel, kapatPanel, duraklat, devam, yeniden, paylasMetni, paylas, olcekle, az, sesYaz, sesCal, sesAc,
    ayarDegisti: () => { olcekle(); }, susDegisti: () => {}, gorunum: gorunumBilgi, kare: kareOlc, balon, balonKapat, h, dugme, durumYaz, sahneSinif, toplamYildiz, rehberBitir, sucCumle,
    panelEsc: fn => { panelEsc = fn; }, demoGir: () => { birakildi(); tekmeIptal(); faz = "menu"; M = null; E = null; }
  };
})();

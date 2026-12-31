"use strict";
// Üç Saniye · arayüz, ses ve akış. Oyun kuralları mantik.js içindedir (saf, testli).
(function () {
  const M = window.UC;
  const KEY = "uc-saniye-v1";
  const $ = id => document.getElementById(id);
  const RENK = ["#e8453c", "#3b82f6", "#3fbf5a", "#f2c230", "#a45be8"];
  const KOYU = RENK.map(h => { const n = parseInt(h.slice(1), 16); return "#" + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * .55).toString(16).padStart(2, "0")).join(""); });

  // ---------- kayıt ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  let S = M.kayitYukle(depo, KEY);
  const kaydet = () => M.kayitSakla(depo, KEY, S);
  const bugun = () => M.gunKodu(new Date()), haftaId = () => M.haftaKodu(new Date());

  // ---------- dil ----------
  UCDil.baslat(S.ay.dil);   // kayıttaki eski tr/en seçimi yalnız ilk açılışta okunur; yeni seçim uc-saniye-dil anahtarında
  const dilKodu = () => UCDil.kod();
  const D = () => UCDil.d();
  const t = (k, p) => UCDil.t(k, p);
  const kisaAd = k => t("kisa." + k.t, { a: k.t === "banRenk" ? t("renkler." + k.v) : k.t === "banSekil" ? t("sekiller." + k.v) : "" });
  const uzunAd = k => t("uzun." + k.t, { a: k.t === "banRenk" ? t("renkYe." + k.v) : k.t === "banSekil" ? t("sekilYe." + k.v) : "" });
  const kutuAd = k => t("renkler." + k.r) + " " + t("sekiller." + k.s) + " " + k.n;

  // ---------- az hareket ----------
  function azHareket() { return S.ay.az === 1 ? true : S.ay.az === 2 ? false : !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function azUygula() { document.body.classList.toggle("az", azHareket()); }

  // ---------- ses ----------
  const Ses = {
    ac: null, mg: null, mus: null, izin: false,
    baslat() {
      if (!this.izin) return;
      if (!this.ac) { try { const C = window.AudioContext || window.webkitAudioContext; this.ac = new C(); this.mg = this.ac.createGain(); this.mg.gain.value = .5; this.mg.connect(this.ac.destination); this.mus = this.ac.createGain(); this.mus.gain.value = .45; this.mus.connect(this.mg); } catch (e) { this.ac = null; } }
      if (this.ac && this.ac.state === "suspended") this.ac.resume().catch(() => {});
    },
    ton(f, d, tip, v, gec, hedef, kay) {
      if (!this.ac || (hedef !== this.mus && !S.ay.ses)) return;
      const a = this.ac, o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (gec || 0);
      o.type = tip || "square"; o.frequency.setValueAtTime(f, t0); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, kay), t0 + d);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .12, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(hedef || this.mg); o.start(t0); o.stop(t0 + d + .02);
    },
    dogru(seri) { const n = [523, 587, 659, 784, 880, 988, 1047, 1175], f = n[Math.min(seri, 7)]; this.ton(f, .09, "square", .1); this.ton(f * 1.5, .12, "square", .08, .06); },
    yanlis() { this.ton(170, .32, "sawtooth", .14, 0, null, 70); },
    zaman() { this.ton(240, .35, "triangle", .16, 0, null, 100); },
    tik() { this.ton(1300, .03, "square", .04); },
    kural() { [392, 523, 659, 784].forEach((f, i) => this.ton(f, .13, "square", .09, i * .08)); },
    bitis() { [392, 330, 262, 196].forEach((f, i) => this.ton(f, .22, "triangle", .15, i * .16)); },
    rozet() { [784, 988, 1175, 1568].forEach((f, i) => this.ton(f, .12, "square", .08, i * .07)); },
    tus() { this.ton(660, .05, "square", .06); }
  };
  const MUZ = { bas: [110, 0, 110, 0, 147, 0, 147, 0, 98, 0, 98, 0, 123, 0, 123, 0], lead: [440, 0, 523, 659, 0, 523, 440, 0, 587, 0, 523, 0, 440, 392, 0, 0], adim: 0, zm: 0 };
  function muzikGuncelle() {
    const calsin = S.ay.muz && Ses.ac && (faz === "oyun" || faz === "geri" || faz === "kural");
    if (!calsin) { clearTimeout(MUZ.zm); MUZ.zm = 0; return; }
    if (MUZ.zm) return;
    const adim = () => {
      MUZ.zm = 0; if (!(S.ay.muz && Ses.ac && (faz === "oyun" || faz === "geri" || faz === "kural"))) return;
      const i = MUZ.adim++ % 16, b = MUZ.bas[i], l = MUZ.lead[i];
      if (b) Ses.ton(b, .16, "triangle", .1, 0, Ses.mus); if (l) Ses.ton(l, .1, "square", .04, 0, Ses.mus);
      MUZ.zm = setTimeout(adim, Math.max(95, 175 - (K ? K.rn : 1) * 1.6));
    };
    adim();
  }

  // ---------- çizim ----------
  const FONT = { 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001111" };
  function yazSayi(c, n, x, y, olcek, renk, kenar) {
    const g = FONT[n]; if (!g) return;
    const ciz = (dx, dy, r) => { c.fillStyle = r; for (let i = 0; i < 15; i++) if (g[i] === "1") c.fillRect(x + dx + (i % 3) * olcek, y + dy + Math.floor(i / 3) * olcek, olcek, olcek); };
    if (kenar) for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) ciz(dx, dy, kenar);
    ciz(0, 0, renk);
  }
  function icinde(s, dx, dy) {   // 32x32 ızgarada, merkeze göre
    if (s === 0) return dx * dx + dy * dy <= 132;
    if (s === 1) return Math.abs(dx) <= 10.5 && Math.abs(dy) <= 10.5;
    if (s === 2) return dy >= -11 && dy <= 11 && Math.abs(dx) <= (dy + 11) / 22 * 12.5;
    return Math.abs(dx) + Math.abs(dy) <= 12.5;
  }
  const desenVar = (r, x, y) => r === 0 ? y % 4 === 0 : r === 1 ? (x % 4 === 1 && y % 4 === 1) : r === 2 ? (x + y) % 5 === 0 : r === 3 ? (((x >> 1) + (y >> 1)) % 2 === 0) : x % 4 === 0;
  function kutuCiz(cv, k, desen) {
    const c = cv.getContext("2d"), cx = 15.5, cy = 15.5;
    c.clearRect(0, 0, 32, 32);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const dx = x - cx, dy = y - cy;
      if (!icinde(k.s, dx, dy)) continue;
      const kenar = !icinde(k.s, dx - 1, dy) || !icinde(k.s, dx + 1, dy) || !icinde(k.s, dx, dy - 1) || !icinde(k.s, dx, dy + 1);
      c.fillStyle = kenar ? KOYU[k.r] : (desen && desenVar(k.r, x, y) ? KOYU[k.r] : RENK[k.r]); c.fillRect(x, y, 1, 1);
    }
    yazSayi(c, k.n, 13, 11, 2, "#ffffff", "#0b1020");
  }
  function ikonCiz(cv, kural) {
    const c = cv.getContext("2d"); c.clearRect(0, 0, 16, 16);
    const dolu = (x, y, w, h, r) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
    const bolu = () => { for (let i = 0; i < 14; i++) dolu(1 + i, 14 - i, 2, 1, "#e8453c"); };
    if (kural.t === "banRenk") { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = x - 7.5, dy = y - 7.5; if (dx * dx + dy * dy <= 30) dolu(x, y, 1, 1, RENK[kural.v]); } bolu(); }
    else if (kural.t === "banSekil") { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = (x - 7.5) * 1.5, dy = (y - 7.5) * 1.5; if (icinde(kural.v, dx, dy)) dolu(x, y, 1, 1, "#c8d3ee"); } bolu(); }
    else if (kural.t === "cift") { yazSayi(c, 2, 2, 5, 2, "#7fd1ff", "#0b1020"); yazSayi(c, 4, 9, 5, 2, "#7fd1ff", "#0b1020"); }
    else if (kural.t === "tek") { yazSayi(c, 1, 2, 5, 2, "#ffd36b", "#0b1020"); yazSayi(c, 3, 9, 5, 2, "#ffd36b", "#0b1020"); }
    else if (kural.t === "enBuyuk") { dolu(2, 6, 1, 1, "#7ee08a"); for (let i = 0; i < 4; i++) dolu(2 - i + 2, 2 + i, 1 + i * 2, 1, "#7ee08a"); dolu(3, 6, 3, 6, "#7ee08a"); yazSayi(c, 9, 9, 4, 2, "#fff", "#0b1020"); }
    else if (kural.t === "enKucuk") { for (let i = 0; i < 4; i++) dolu(2 - i + 5, 11 - i, 1 + i * 2, 1, "#ff9a7a"); dolu(3, 3, 3, 6, "#ff9a7a"); yazSayi(c, 1, 9, 4, 2, "#fff", "#0b1020"); }
    else if (kural.t === "ayna") { dolu(2, 7, 12, 2, "#5ac8ff"); dolu(2, 5, 2, 6, "#5ac8ff"); dolu(4, 3, 2, 10, "#5ac8ff"); dolu(10, 3, 2, 10, "#5ac8ff"); dolu(12, 5, 2, 6, "#5ac8ff"); }
    else if (kural.t === "atla") { dolu(2, 3, 3, 10, "#ffffff"); for (let i = 0; i < 5; i++) { dolu(6 + i, 3 + i, 1, 10 - i * 2, "#ffffff"); } }
  }

  // ---------- durum ----------
  let K = null, faz = "menu", kalan = 0, son = 0, tikSayac = 3, onceki = null, hazirTimer = 0;
  const tahta = $("tahta"), atlaBtn = $("b-atla"), katman = $("katman");

  function guncelleMetinler() {
    document.documentElement.lang = dilKodu(); document.documentElement.dir = UCDil.rtl() ? "rtl" : "ltr"; document.title = t("ad");
    $("ust-baslik").textContent = t("baslik"); $("b-ana-ad").textContent = t("ana"); $("b-ana").title = t("ana"); $("b-ana").setAttribute("aria-label", t("ana"));
    $("b-dur").title = t("dur"); $("b-dur").setAttribute("aria-label", t("dur"));
    $("l-puan").textContent = t("puan"); $("l-tur").textContent = t("tur"); $("l-seri").textContent = t("seri"); $("l-can").textContent = t("can"); atlaBtn.textContent = t("atla");
    document.body.dataset.tema = S.ay.tema; azUygula(); if (ucCekim.hazirMi()) { try { Cekicilik.dilDegisti(); } catch (e) {} }
  }
  function ekranDuzeni() {   // menüde oyun alanı bileşenleri gizli
    const oyunda = faz !== "menu";
    ["hud", "zaman", "kurallar"].forEach(i => { $(i).style.display = oyunda ? "" : "none"; });
    $("b-dur").style.visibility = oyunda ? "visible" : "hidden";
  }
  function hudGuncelle() {
    if (!K) { $("v-puan").textContent = "0"; $("v-tur").textContent = "1"; $("v-seri").textContent = "0"; $("v-can").textContent = "♥♥♥"; return; }
    $("v-puan").textContent = K.puan; $("v-tur").textContent = K.rn;
    const c = M.carpan(K.seri); $("v-seri").textContent = K.seri + " ×" + c; $("v-seri").classList.toggle("sicak", c > 1);
    $("v-can").textContent = "♥".repeat(Math.max(0, K.can)) + "♡".repeat(Math.max(0, M.CAN - K.can));
  }
  function barGuncelle() {
    const o = K ? Math.max(0, Math.min(1, kalan / K.sure)) : 1, ic = $("zaman-ic");
    ic.style.width = (o * 100).toFixed(1) + "%"; ic.className = o > .5 ? "" : o > .25 ? "sari" : "kirmizi";
    $("zaman-sn").textContent = kalan.toFixed(1) + " s"; $("zaman").setAttribute("aria-valuenow", kalan.toFixed(1));
  }
  function kurallarCiz(yeni) {
    const kk = $("kurallar"); kk.innerHTML = "";
    K.aktif.forEach(r => {
      const d = document.createElement("div"); d.className = "chip" + (yeni && yeni === r ? " yeni" : "");
      const c = document.createElement("canvas"); c.width = 16; c.height = 16; ikonCiz(c, r); d.appendChild(c);
      const s = document.createElement("span"); s.textContent = kisaAd(r); d.appendChild(s); d.title = uzunAd(r); kk.appendChild(d);
    });
  }
  function yerlestir() {
    if (!K || tahta.classList.contains("gizli")) return;
    const a = $("alan"), n = K.tur.kutular.length, cols = K.tur.cols, rows = n / cols, gap = 10, atlaH = K.aktif.some(r => r.t === "atla") ? 52 + 14 : 0;
    const w = a.clientWidth - 24, h = a.clientHeight - 24 - atlaH;
    const boy = Math.max(56, Math.floor(Math.min((w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows, 170)));
    document.documentElement.style.setProperty("--kutu", boy + "px");
  }
  function tahtaKur() {
    const tr = K.tur; tahta.innerHTML = ""; tahta.style.gridTemplateColumns = "repeat(" + tr.cols + ", var(--kutu))";
    tr.kutular.forEach((k, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "kutu"; b.dataset.i = i; b.tabIndex = -1; b.setAttribute("aria-label", kutuAd(k));
      const c = document.createElement("canvas"); c.width = 32; c.height = 32; kutuCiz(c, k, S.ay.desen); b.appendChild(c);
      const no = document.createElement("span"); no.className = "no"; no.textContent = i + 1; b.appendChild(no); tahta.appendChild(b);
    });
    tahta.classList.toggle("ayna", M.aktifMi(K.aktif, "ayna"));
    atlaBtn.className = M.aktifMi(K.aktif, "atla") ? "" : "gizli";
    tahta.classList.remove("gizli"); yerlestir();
  }
  function tahtaGizle() { tahta.classList.add("gizli"); atlaBtn.className = "gizli"; }

  // ---------- paneller ----------
  function panel(html, birincil) {
    katman.innerHTML = '<div class="panel" role="dialog" aria-modal="true">' + html + "</div>"; katman.classList.add("acik");
    const b = birincil ? katman.querySelector(birincil) : null; if (b) b.focus({ preventScroll: true });
    katman.scrollTop = 0;
  }
  function panelKapat() { katman.classList.remove("acik"); katman.innerHTML = ""; }
  const dugme = (a, metin, sinif, alt) => '<button type="button" class="dugme ' + (sinif || "") + '" data-a="' + a + '">' + metin + (alt ? "<small>" + alt + "</small>" : "") + "</button>";

  // ---------- öğretim durumu (uc-saniye-ogretim-v1: oyun kaydından ayrı; ilk öneri ve ilk turlardaki balonlar bir kez gösterilir) ----------
  const OG_KEY = "uc-saniye-ogretim-v1";
  let OG = { o: 0, b: [0, 0, 0, 0] };
  try { const x = JSON.parse(depo.getItem(OG_KEY) || "null"); if (x && typeof x === "object") { OG.o = x.o ? 1 : 0; OG.b = [0, 1, 2, 3].map(i => (x.b && x.b[i] ? 1 : 0)); } } catch (e) {}
  const ogKaydet = () => { try { depo.setItem(OG_KEY, JSON.stringify(OG)); } catch (e) {} };
  function balon(i) { if (OG.b[i] || S.ist.kosu >= 4 || demoNo) return; OG.b[i] = 1; ogKaydet(); ipucuGoster(t("bal." + i), 3.4); }   // bağlama duyarlı kısa öğretici balon

  // ---------- çekicilik katmanı yardımcıları ----------
  const CK = () => (ucCekim.hazirMi() ? Cekicilik : null);
  const ckBekle = b => { const c = CK(); if (c) { try { c.bekle(b); } catch (e) {} } };
  const ckMetin = (k, v) => { const c = CK(); return c ? c.metin(k, v) : k; };
  function ckDugmeleri(kap) {
    const c = CK(); if (!c || !kap) return;
    ["harita", "album", "rozetler", "susler", "bilgi", "ogretmen"].forEach(e => { try { kap.appendChild(c.dugme(e, { etiket: true })); } catch (err) {} });
  }

  function seriGoster() { const n = S.seri.n; if (!n || !S.seri.son) return 0; const f = M.gunFarki(S.seri.son, bugun()); return f <= 1 ? n : 0; }
  function menuAc(ilkAcilis) {
    demoDur(); faz = "menu"; K = null; tahtaGizle(); $("kurallar").innerHTML = ""; hudGuncelle(); ekranDuzeni(); muzikGuncelle(); onceki = menuAc; ckBekle(false);
    const gp = S.enGun.g === bugun() ? S.enGun.p : 0, sg = seriGoster(), oynandi = S.seri.son === bugun();
    const alt = (sg ? t("gunSeri", { n: sg }) + (oynandi ? " ✓" : "") : t("gunSeriYok")) + (gp ? " · " + t("gunRekor", { n: gp }) : "");
    let hf = ""; const l = S.hafta.id === haftaId() ? S.hafta.liste : [];
    hf = l.length ? '<ul class="liste">' + l.map((e, i) => "<li><span>" + (i + 1) + ". " + (e.mod === "gunluk" ? "☀ " : "") + e.g.slice(5) + "</span><b>" + e.p + "</b></li>").join("") + "</ul>" : '<p class="alt">' + t("haftaBos") + "</p>";
    const oneri = !OG.o && !S.ist.kosu && ilkAcilis === true && !/[?&](bolum|gun)=/.test(location.search);
    if (oneri) { OG.o = 1; ogKaydet(); }   // ilk açılışta bir kez önerilir; menüde kalıcı düğme her zaman vardır
    panel('<div class="mk" id="mk"></div><h1>' + t("baslik") + "</h1><p>" + t("altyazi") + "</p>" +
      (oneri ? '<div class="oneri"><p>' + t("ilkOneri") + "</p>" + dugme("demo", "🎬 " + t("izle"), "") + dugme("oneriGec", t("simdiDegil"), "ikinci kucuk") + "</div>" : "") +
      dugme("oyna", "▶ " + t("serbest"), "", S.en ? t("rekor") + ": " + S.en : "") + dugme("gunluk", "☀ " + t("gunluk"), "gunluk", alt) +
      '<div class="sira3">' + dugme("nasil", "?", "ikinci kucuk", t("nasil")) + dugme("demo", "🎬", "ikinci kucuk", t("izle")) + dugme("ayar", "⚙", "ikinci kucuk", t("ayarlar")) + "</div>" +
      '<div class="ck-satir" id="ck-satir"></div>' +
      "<h2 class=\"k\">" + t("hafta") + "</h2>" + hf + '<p class="alt">' + t("klavye") + "</p>", oneri ? '[data-a="demo"]' : '[data-a="oyna"]');
    ckDugmeleri($("ck-satir"));
    const c = CK(); if (c && $("mk")) { try { $("mk").appendChild(c.maskot(64, "mutlu")); } catch (e) {} }
  }

  // ---------- "Nasıl oynanır?": adım adım, resimli, 16 dilde ----------
  const ORNEK = {   // her kuralın görsel örneği: kutular [renk, şekil, sayı, durum] durum: 1 doğru, 0 yanlış, 2 hedef (ayna), 3 dokunulacak (ayna)
    banRenk: { kural: { t: "banRenk", v: 0 }, kutular: [[0, 1, 4, 0], [0, 2, 7, 0], [1, 3, 2, 1]] },
    banSekil: { kural: { t: "banSekil", v: 0 }, kutular: [[2, 0, 3, 0], [3, 0, 6, 0], [4, 1, 8, 1]] },
    cift: { kural: { t: "cift" }, kutular: [[1, 0, 3, 0], [2, 2, 7, 0], [3, 1, 4, 1]] },
    tek: { kural: { t: "tek" }, kutular: [[1, 0, 2, 0], [2, 2, 8, 0], [3, 1, 5, 1]] },
    enBuyuk: { kural: { t: "enBuyuk" }, kutular: [[1, 0, 3, 0], [2, 2, 9, 1], [3, 1, 6, 0]] },
    enKucuk: { kural: { t: "enKucuk" }, kutular: [[1, 0, 3, 1], [2, 2, 9, 0], [3, 1, 6, 0]] },
    ayna: { kural: { t: "ayna" }, kutular: [[4, 1, 4, 2], [1, 0, 5, 4], [3, 2, 7, 3]] },
    atla: { kural: { t: "atla" }, kutular: [[0, 0, 3, 0], [0, 1, 6, 0], [0, 2, 8, 0]], atla: true }
  };
  const ORNEK_SIRA = ["banRenk", "banSekil", "cift", "tek", "enBuyuk", "enKucuk", "ayna", "atla"];
  function miniKutu(k, durum, boy) {
    const d = document.createElement("div"); d.className = "mt" + (durum === 1 ? " ok" : durum === 0 ? " no" : durum === 2 ? " hedef" : "");
    if (boy) d.style.setProperty("--mt", boy + "px");
    const c = document.createElement("canvas"); c.width = 32; c.height = 32; kutuCiz(c, { r: k[0], s: k[1], n: k[2] }, S.ay.desen); d.appendChild(c);
    const im = document.createElement("span"); im.className = "im"; im.textContent = durum === 1 ? "✓" : durum === 0 ? "✗" : durum === 2 ? "◀" : durum === 3 ? "👆" : ""; d.appendChild(im);
    return d;
  }
  function chipEl(r, yeni) {
    const d = document.createElement("div"); d.className = "chip" + (yeni ? " yeni" : "");
    const c = document.createElement("canvas"); c.width = 16; c.height = 16; ikonCiz(c, r); d.appendChild(c);
    const s = document.createElement("span"); s.textContent = kisaAd(r); d.appendChild(s); return d;
  }
  function nasilResim(i) {   // adım resmi: DOM + oyunun kendi piksel çizimi
    const r = document.createElement("div"); r.className = "resim r" + i;
    const sat = (...c) => { const d = document.createElement("div"); d.className = "sat"; c.forEach(x => d.appendChild(x)); r.appendChild(d); return d; };
    const yaz = (m, s) => { const e = document.createElement("span"); e.className = s || "mt-y"; e.textContent = m; return e; };
    if (i === 0) { sat(miniKutu([0, 0, 3, 1]), miniKutu([1, 1, 7, 0]), miniKutu([2, 2, 4, 1]), yaz("→ 🏆", "buyuk-e")); }
    else if (i === 1) {
      [[1, "#3fbf5a", "3.0"], [.5, "#f2c230", "1.5"], [.17, "#e8453c", "0.5"]].forEach(a => { const b = document.createElement("div"); b.className = "bar"; const ic = document.createElement("i"); ic.style.width = a[0] * 100 + "%"; ic.style.background = a[1]; b.appendChild(ic); const s = document.createElement("b"); s.textContent = a[2] + " s"; b.appendChild(s); sat(b); });
    }
    else if (i === 2) { sat(miniKutu([0, 1, 4, 0]), miniKutu([1, 3, 2, 1]), miniKutu([0, 2, 7, 0]), miniKutu([3, 0, 5, 0])); }
    else if (i === 3) { sat(chipEl({ t: "banRenk", v: 0 }), yaz("+"), chipEl({ t: "cift" }, true), yaz("+"), chipEl({ t: "enBuyuk" })); }
    else if (i === 4) {
      ORNEK_SIRA.forEach(id => {
        const o = ORNEK[id], b = document.createElement("div"); b.className = "ornek";
        const u = document.createElement("div"); u.className = "u"; u.appendChild(chipEl(o.kural)); b.appendChild(u);
        const k = document.createElement("div"); k.className = "k";
        o.kutular.forEach(x => k.appendChild(miniKutu(x, x[3])));
        if (o.atla) { const a = document.createElement("div"); a.className = "mini-atla"; a.textContent = t("atla") + " ✓"; k.appendChild(a); }
        b.appendChild(k);
        const m = document.createElement("p"); m.textContent = t("ornek." + id); b.appendChild(m); r.appendChild(b);
      });
    }
    else if (i === 5) { [["0–4", 1], ["5–9", 2], ["10–14", 3], ["15–19", 4], ["20+", 5]].forEach(a => { const d = document.createElement("div"); d.className = "carp"; d.innerHTML = "<b>×" + a[1] + "</b><small>✓ " + a[0] + "</small>"; r.appendChild(d); }); }
    else if (i === 6) { sat(yaz("♥♥♥", "can-e"), yaz("→ ✗ →", "mt-y"), yaz("♥♥♡", "can-e"), yaz("→ ✗ →", "mt-y"), yaz("♡♡♡", "can-e")); }
    else if (i === 7) {
      const a = document.createElement("div"); a.className = "mini-atla"; a.textContent = t("atla") + " ✓";
      sat(chipEl({ t: "atla" })); sat(miniKutu([0, 0, 3, 0], 0), miniKutu([0, 1, 6, 0], 0), miniKutu([0, 2, 8, 0], 0), a);
      sat(chipEl({ t: "ayna" })); sat(miniKutu(ORNEK.ayna.kutular[0], 2), miniKutu(ORNEK.ayna.kutular[1], null), miniKutu(ORNEK.ayna.kutular[2], 3));
    }
    else { sat(yaz("🔍", "buyuk-e"), yaz("→"), yaz("🔢", "buyuk-e"), yaz("→"), yaz("👆", "buyuk-e")); }
    return r;
  }
  let nasilNo = 0;
  function nasilPaneli(i) {
    onceki = nasilPaneli; if (typeof i !== "number") i = 0; nasilNo = Math.max(0, Math.min(8, i));
    const son = nasilNo === 8;
    katman.innerHTML = '<div class="panel nasil2" role="dialog" aria-modal="true"><div class="ad-sira"><span>' + t("adim", { a: nasilNo + 1, b: 9 }) + '</span><i class="noktalar">' +
      [0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => '<b class="' + (n === nasilNo ? "s" : n < nasilNo ? "g" : "") + '"></b>').join("") + "</i></div>" +
      "<h2>" + t("adimB." + nasilNo) + '</h2><div id="n-resim"></div><p class="ad-metin">' + t("adimM." + nasilNo) + "</p>" +
      '<div class="sira2">' + (nasilNo > 0 ? dugme("nOnceki", "◀ " + t("onceki"), "ikinci kucuk") : "") + (son ? dugme("nBasla", "▶ " + t("basla"), "kucuk") : dugme("nIleri", t("ileri") + " ▶", "kucuk")) + "</div>" +
      dugme("demo", "🎬 " + t("izle"), "ikinci") + dugme("geri", t("kapat"), "ikinci") + "</div>";
    katman.classList.add("acik"); $("n-resim").appendChild(nasilResim(nasilNo)); katman.scrollTop = 0;
    const b = katman.querySelector('[data-a="nIleri"],[data-a="nBasla"]'); if (b) b.focus({ preventScroll: true });
  }

  // ---------- Örnek oynanış (demo): gerçek oyun mantığı, parmak imleci, altyazı; hiçbir şey kaydedilmez ----------
  let demoNo = 0;
  const uyku = ms => new Promise(r => setTimeout(r, ms));
  function demoKapPanel() {
    let b = $("demo-kap"); if (b) return b;
    b = document.createElement("div"); b.id = "demo-kap";
    b.innerHTML = '<div id="parmak" aria-hidden="true">👆</div><div id="demo-alt"><div id="demo-ust"><span id="demo-et"></span><button type="button" id="demo-atla"></button></div><div id="altyazi" role="status" aria-live="polite"></div></div>';
    $("sahne").appendChild(b);
    $("demo-atla").addEventListener("click", () => { Ses.izin = true; demoBitirDugme(true); });
    return b;
  }
  function demoDur() { demoNo = 0; document.body.classList.remove("demoda"); const b = $("demo-kap"); if (b) b.remove(); }
  function demoBitirDugme(menuyeDon) { if (!demoNo) return; demoDur(); if (menuyeDon) { K = null; menuAc(); } }
  function altyaz(m) { const e = $("altyazi"); if (e) e.textContent = m; }
  function parmakGit(hedef, tikla) {
    const p = $("parmak"), s = $("sahne").getBoundingClientRect(); if (!p || !hedef) return;
    const r = hedef.getBoundingClientRect();
    p.style.transform = "translate(" + Math.round(r.left - s.left + r.width * .55) + "px," + Math.round(r.top - s.top + r.height * .5) + "px)"; p.classList.add("goster");
    if (tikla) { setTimeout(() => { p.classList.add("bas"); setTimeout(() => p.classList.remove("bas"), 220); }, 640); }
  }
  async function demoBaslat() {
    Ses.izin = true; Ses.baslat(); panelKapat();
    const ben = ++demoNo, iptal = () => demoNo !== ben;
    demoKapPanel(); $("demo-et").textContent = "🎬 " + t("demoEtiket"); $("demo-atla").textContent = t("demoAtla") + " ▶▶";
    faz = "demo"; muzikGuncelle(); ekranDuzeni(); document.body.classList.add("demoda");
    // elle kurulmuş, kısa kural dizisi: yasak renk → +çift → +ATLA (her adımda gerçek mantik.js hesaplar)
    K = M.yeniKosu("serbest", 20260101); K.kur = [{ t: "banRenk", v: 0 }, { t: "cift" }, { t: "atla" }]; K.rn = 1; M.turBaslat(K);
    hudGuncelle(); kurallarCiz(K.yeniKural); tahtaGizle(); barGuncelle();
    altyaz(t("dm.0")); await uyku(2400); if (iptal()) return;
    async function tur(sonrakiRn, yazi) {
      kurallarCiz(null); tahtaKur(); faz = "demo"; kalan = K.sure; barGuncelle();
      altyaz(yazi); await uyku(1000); if (iptal()) return false;
      const t0 = performance.now(), bek = M.beklenen(K), kutular = tahta.querySelectorAll(".kutu"), hedef = bek.tip === "atla" ? atlaBtn : kutular[bek.i];
      parmakGit(hedef, true);
      while (performance.now() - t0 < 1500) { kalan = Math.max(0, K.sure - (performance.now() - t0) / 1000); barGuncelle(); await uyku(50); if (iptal()) return false; }
      kutular.forEach(b => { if (b !== hedef) b.classList.add("sondu"); }); hedef.classList.add("dogru");
      if (sonrakiRn) K.rn = sonrakiRn;
      const o = M.cevapla(K, bek, kalan); hudGuncelle(); Ses.dogru(Math.min(7, K.seri - 1));
      const p = document.createElement("div"); p.className = "puanuc"; p.textContent = "+" + o.kazanilan; $("alan").appendChild(p);
      await uyku(1100); if (iptal()) return false; document.querySelectorAll(".puanuc").forEach(e => e.remove());
      return true;
    }
    if (!(await tur(5, t("dm.1") + "  " + t("dm.2", { k: uzunAd(K.aktif[0]) })))) return;
    // yeni kural geldi (cift): anlat
    kurallarCiz(K.yeniKural); tahtaGizle(); K.seri = 4;   // örnek için çarpan sınırına yaklaştır
    altyaz(t("dm.5", { k: uzunAd(K.yeniKural) })); Ses.kural(); await uyku(3200); if (iptal()) return;
    if (!(await tur(10, t("dm.3")))) return;
    altyaz(t("dm.6")); await uyku(2600); if (iptal()) return;
    // ATLA kuralı: hiçbir kutunun uymadığı bir tur
    kurallarCiz(K.yeniKural); tahtaGizle(); altyaz(t("dm.5", { k: uzunAd(K.yeniKural) })); Ses.kural(); await uyku(3000); if (iptal()) return;
    for (let d = 1; d < 400; d++) { const tr = M.turUret(K.aktif, 7000 + d * 7919, K.rn, M.kutuSayisi(K.rn)); if (tr.dogru === -1) { K.tur = tr; break; } }
    if (!(await tur(0, t("dm.7")))) return;
    kurallarCiz(null); tahtaGizle(); $("parmak").classList.remove("goster"); altyaz(t("dm.8")); await uyku(1800); if (iptal()) return;
    demoSonPaneli();
  }
  function demoSonPaneli() {
    const b = $("demo-kap"); if (b) b.classList.add("bitti");
    panel("<h2>🎬 " + t("demoEtiket") + "</h2><p>" + t("dm.8") + "</p>" + dugme("demoBasla", "▶ " + t("basla"), "") + dugme("demo", "↻ " + t("tekrarIzle"), "ikinci") + dugme("nasil", "?  " + t("nasil"), "ikinci") + dugme("demoMenu", t("menu"), "ikinci"), '[data-a="demoBasla"]');
  }
  function rozetPaneli() { const c = CK(); if (c) c.ac("rozetler"); }
  function dilPaneli() {
    onceki = dilPaneli;
    panel("<h2>🌐 " + t("dil") + '</h2><div class="diller">' + Object.keys(UCDil.adlar).map(k => '<button type="button" class="dugme ikinci kucuk dilb' + (k === dilKodu() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" lang="' + k + '" dir="' + (k === "ar" ? "rtl" : "ltr") + '">' + UCDil.adlar[k] + "</button>").join("") + "</div>" + dugme("ayar", t("kapat"), ""), '[data-a="ayar"]');
  }
  function ayarPaneli() {
    const az = ["otomatik", "acik", "kapali"][S.ay.az], onoff = v => (v ? t("acik") : t("kapali")), c = CK();
    onceki = ayarPaneli;
    panel("<h2>" + t("ayarlar") + "</h2>" +
      '<div class="satir"><span>' + t("ses") + '</span><button type="button" class="dugme ikinci kucuk" data-a="ses">' + onoff(S.ay.ses) + "</button></div>" +
      '<div class="satir"><span>' + t("muzik") + '</span><button type="button" class="dugme ikinci kucuk" data-a="muz">' + onoff(S.ay.muz) + "</button></div>" +
      '<div class="satir"><span>' + t("dil") + '</span><button type="button" class="dugme ikinci kucuk" data-a="dil">🌐 ' + UCDil.adlar[dilKodu()] + "</button></div>" +
      '<div class="satir"><span>' + t("az") + "<small>" + t("azAlt") + '</small></span><button type="button" class="dugme ikinci kucuk" data-a="az">' + t(az) + "</button></div>" +
      '<div class="satir"><span>' + t("desen") + "<small>" + t("desenAlt") + '</small></span><button type="button" class="dugme ikinci kucuk" data-a="desen">' + onoff(S.ay.desen) + "</button></div>" +
      "<h2>" + t("tema") + '</h2><div class="temalar">' + M.TEMALAR.map(id => { const acik = S.en >= M.TEMA_ESIK[id]; return '<button type="button" class="tema' + (S.ay.tema === id ? " secili" : "") + '" data-a="tema" data-v="' + id + '"' + (acik ? "" : " disabled") + ">" + t("temalar." + id) + (acik ? "" : "<small>🔒 " + t("kilitli", { n: M.TEMA_ESIK[id] }) + "</small>") + "</button>"; }).join("") + "</div>" +
      (c ? dugme("ckAyar", "⚙ " + t("digerAyar"), "ikinci") : "") + dugme("ayarGeri", t("kapat"), ""), '[data-a="ayarGeri"]');
  }
  function duraklat() {
    if (faz !== "oyun") return; faz = "dur"; muzikGuncelle(); onceki = duraklatPaneli; duraklatPaneli();
  }
  function duraklatPaneli() {
    panel("<h2>" + t("duraklatildi") + "</h2>" + dugme("devam", "▶ " + t("devam"), "") + dugme("yeniden", "↻ " + t("yeniden"), "ikinci") + dugme("bitir", t("bitir"), "ikinci") + '<div class="sira3">' + dugme("ayar", "⚙", "ikinci kucuk", t("ayarlar")) + dugme("menuye", "⌂", "ikinci kucuk", t("menu")) + dugme("nasil", "?", "ikinci kucuk", t("nasil")) + "</div>", '[data-a="devam"]');
  }
  function devam() { if (faz !== "dur") return; panelKapat(); faz = "oyun"; muzikGuncelle(); }

  // ---------- akış ----------
  function basla(mod, oz) {
    oz = oz || {}; demoDur(); Ses.baslat(); ckBekle(true);   // çekirdek bildirimleri oyun bitene kadar bekler
    const tohum = oz.tohum != null ? oz.tohum : mod === "gunluk" ? M.gunTohum(bugun()) : (Math.random() * 4294967296) >>> 0;
    K = M.yeniKosu(mod, tohum); K.misafir = !!oz.misafir; K.mek = {}; faz = "kural"; panelKapat(); ekranDuzeni(); turGoster();
  }
  function turGoster() {
    hudGuncelle(); kalan = K.sure; barGuncelle(); $("tahta").classList.remove("sars");
    document.querySelectorAll(".puanuc, .etiket").forEach(e => e.remove());
    if (K.yeniKural) {
      kurallarCiz(K.yeniKural); tahtaGizle(); faz = "kural"; muzikGuncelle(); Ses.kural();
      const k = K.yeniKural;
      panel('<h2>' + t("yeniKural") + (K.rn > 1 ? " · " + K.aktif.length + "/" + K.kur.length : "") + '</h2><canvas id="kp-ik" class="buyik" width="16" height="16"></canvas><p style="font-size:17px">' + uzunAd(k) + '</p><p class="alt">' + t("hazir") + "</p>" + dugme("anladim", t("anladim"), ""), '[data-a="anladim"]');
      ikonCiz($("kp-ik"), k);
    } else { kurallarCiz(null); tahtaKur(); oyunBaslat(); }
  }
  function oyunBaslat() { faz = "oyun"; tikSayac = 3; muzikGuncelle(); if (K.rn === 1) balon(0); if (document.hidden) duraklat(); }
  function kuralTamam() { if (faz !== "kural") return; panelKapat(); tahtaKur(); oyunBaslat(); if (K.rn > 1) balon(3); }

  function ipucuGoster(metin, sn) { const e = $("ipucu"); e.textContent = metin; e.classList.remove("gizli"); clearTimeout(ipucuGoster.z); ipucuGoster.z = setTimeout(() => e.classList.add("gizli"), (sn || 2) * 1000); }
  function basildi(i) { if (faz === "oyun") cevap({ tip: "kutu", i }); }
  function atlaBasildi() { if (faz === "oyun" && M.aktifMi(K.aktif, "atla")) cevap({ tip: "atla" }); }
  function cevap(giris) {
    if (faz !== "oyun") return;
    faz = "geri"; const k0 = kalan, olay = M.cevapla(K, giris, kalan), kutular = tahta.querySelectorAll(".kutu");
    hudGuncelle(); const alan = $("alan");
    // geri bildirim: beklenen yer yeşil, yanlış dokunuş kırmızı
    const bek = olay.beklenen.tip === "atla" ? atlaBtn : kutular[olay.beklenen.i];
    if (bek) bek.classList.add("dogru");
    kutular.forEach(b => { if (b !== bek) b.classList.add("sondu"); });
    if (olay.ok) {
      Ses.dogru(Math.min(7, K.seri - 1));
      const p = document.createElement("div"); p.className = "puanuc"; p.textContent = "+" + olay.kazanilan; alan.appendChild(p);
      if (K.seri === 5) balon(2);
    } else {
      balon(1);
      if (giris && giris.tip === "kutu" && kutular[giris.i]) { kutular[giris.i].classList.remove("sondu"); kutular[giris.i].classList.add("yanlis"); }
      if (giris && giris.tip === "atla") atlaBtn.classList.add("yanlis");
      const e = document.createElement("div"); e.className = "etiket"; e.textContent = (olay.zamanAsimi ? t("nedenSure") : t("nedenYanlis")) + " · " + t("dogruSuydu"); alan.appendChild(e);
      if (olay.zamanAsimi) Ses.zaman(); else Ses.yanlis();
      if (!azHareket()) { tahta.classList.remove("sars"); void tahta.offsetWidth; tahta.classList.add("sars"); }
    }
    setTimeout(() => { if (faz !== "geri") return; if (K.bitti) bitisPaneli(); else { faz = "kural"; turGoster(); } }, olay.ok ? 230 : 1100);
  }
  // koşuyu kayda geçirir; panel göstermez
  function kosuKaydet() {
    if (!K || K.kaydedildi) return null; K.kaydedildi = true;
    const r = M.kosuBitir(S, K, bugun(), haftaId()); S = r.kayit; S.gordu = 1; kaydet(); ckOlaylari(r); return r;
  }
  // koÅu bitti â Ã§ekirdeÄe "bÃ¶lÃ¼m bitti" ve (ilk kez gÃ¶rÃ¼len) mekanik bilgi kartÄ±; oyun kaydÄ± ÃNCE yazÄ±ldÄ±
  function ckOlaylari(r) {
    if (!CK() || !K) return;
    const no = Math.max(1, S.yil.length), yildiz = +S.yil.charAt(S.yil.length - 1) || 1; K.no = no; K.yildiz = yildiz;
    ucCekim.olay("bolumBitti", { no, yildiz, ipucu: 0, hamle: K.cevaplanan, sure: 0, misafir: !!K.misafir });
    const adaylar = [["refleks", true], ["kurallar", K.aktif.length >= 2], ["parite", M.aktifMi(K.aktif, "cift") || M.aktifMi(K.aktif, "tek")], ["ayna", M.aktifMi(K.aktif, "ayna")], ["hata", K.yanlis > 0], ["goz", S.ist.kosu >= 3]];
    const durum = Cekicilik.durum(), kartId = { refleks: "refleks", kurallar: "bellek", parite: "parite", ayna: "ayna", hata: "hata", goz: "goz" };
    for (const [mek, kosul] of adaylar) { if (kosul && !(durum && durum.kart && durum.kart[kartId[mek]])) { ucCekim.olay("mekanik", { id: mek }); break; } }   // koÅu baÅÄ±na en Ã§ok bir kart
  }
  function bitisPaneli(sonuc) {
    faz = "bitis"; muzikGuncelle(); tahtaGizle(); onceki = null; kalan = 0; barGuncelle();
    const r = sonuc || kosuKaydet(), eskiEn = r ? (r.rekor ? 0 : S.en) : S.en;
    const dogruSayi = K.dogru, toplam = K.cevaplanan, isabet = toplam ? Math.round(100 * dogruSayi / toplam) : 0;
    const sira = S.hafta.liste.findIndex(e => e.p === K.puan && e.tur === K.cevaplanan) + 1;
    let h = "<h2>" + t("bitti") + "</h2>";
    h += r && r.rekor ? '<div class="rekor">★ ' + t("yeniRekor") + "</div>" : '<p class="alt">' + t("rekoraKaldi", { n: Math.max(0, S.en - K.puan + 1) }) + "</p>";
    h += '<div class="buyuk-skor">' + K.puan + "</div>";
    h += '<p class="sonuc">' + t("turSayisi") + ": " + K.cevaplanan + " · " + t("isabet") + ": " + (dilKodu() === "tr" || dilKodu() === "ar" ? "%" + isabet : isabet + "%") + "<br>" + t("enSeri") + ": " + K.enSeri + (sira ? "<br>" + t("haftaSira", { n: sira }) : "") + (K.mod === "gunluk" ? "<br>" + t("gunRekor", { n: S.enGun.p }) : "") + "</p>";
    if (r && r.yeniRozet.length) { h += "<h2>" + t("yeniRozet") + '</h2><div class="rozetler">' + r.yeniRozet.map(id => '<div class="rozet var"><i>★</i><div>' + t("rozetAd." + id) + "<small>" + t("rozetAlt." + id) + "</small></div></div>").join("") + "</div>"; Ses.rozet(); }
    else Ses.bitis();
    if (K.mod === "gunluk") h += '<p class="alt">' + t("yarin", { n: seriGoster() }) + "</p>";
    if (K.no) h += '<p class="alt bolum-s">' + "â".repeat(K.yildiz) + "â".repeat(3 - K.yildiz) + " Â· " + ckMetin("bolum", { n: K.no }) + "</p>";
    h += dugme("tekrar", "↻ " + t("tekrar"), "") + (K.mod === "gunluk" ? dugme("serbest", t("serbest"), "ikinci") : dugme("gunluk", "☀ " + t("gunluk"), "ikinci")) + (K.no && CK() ? dugme("paylas", "ð " + ckMetin("arkadasaGonder"), "ikinci") : "") + dugme("menuye", t("menu"), "ikinci");
    panel(h, '[data-a="tekrar"]'); void eskiEn;
    if (CK()) setTimeout(() => { if (faz === "bitis") ckBekle(false); }, 1100);
  }
  function oyunuBitir(sessiz) {   // duraklatma menüsünden: koşuyu kaydet
    if (!K) return menuAc();
    if (!K.cevaplanan) { K = null; return menuAc(); }
    K.bitti = true; const r = kosuKaydet(); if (sessiz) { K = null; return; }
    bitisPaneli(r);
  }

  // ---------- Ã§ekicilik Ã§ekirdeÄi baÄlantÄ±sÄ± ----------
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); }
  function bolumAc(no, bilgi) {   // haritadan ya da ?bolum= baÄlantÄ±sÄ±ndan: arkadaÅ baÄlantÄ±sÄ± aynÄ± kural dizisini (tohum = bÃ¶lÃ¼m no) verir
    if (faz !== "menu" && faz !== "bitis") return;
    if (CK()) { try { Cekicilik.kapat(); } catch (e) {} }
    basla("serbest", bilgi && bilgi.misafir ? { tohum: M.karma(no, 20261), misafir: true } : {});
  }
  function ckSesCal(tur) {
    if (!Ses.izin) return; Ses.baslat();
    if (tur === "hata") Ses.yanlis(); else if (tur === "kazan" || tur === "sandik") Ses.rozet(); else if (tur === "tik") Ses.tik(); else Ses.tus();
  }
  function ckKur() {
    ucCekim.kur({
      kayit: () => S, rozetIdleri: M.ROZETLER, rozetSimge: { ilk: "ð±", p100: "ð¯", p500: "ð", p1000: "ð", p2500: "ð", kombo10: "ð¥", kombo25: "ð", tur10: "ð", tur25: "ð¯", tur40: "ð§", kural8: "ð", gunluk1: "âï¸", seri3: "ð", seri7: "ðï¸", ayna: "ðª", atla: "â­ï¸", kusursuz: "ð" },
      bolumAc, sesYaz, sesCal: ckSesCal,
      ayarDegisti: (ad, v) => {   // Ã§ekirdek ayarÄ± â oyunun kendi ayarÄ±: tek kaynak oyunun kaydÄ±
        if (ad === "azHareket") { if (v !== (S.ay.az === 1)) { S.ay.az = v ? 1 : 0; kaydet(); azUygula(); } }
        else if (ad === "renkKoru") { if (v !== !!S.ay.desen) { S.ay.desen = v ? 1 : 0; kaydet(); } }
        else if (ad === "ses") { if (v !== !!S.ay.ses) sesYaz(v); }
      },
      susDegisti: tak => { const l = Object.keys(tak).map(y => tak[y] && tak[y].emoji).filter(Boolean); $("ust-baslik").dataset.sus = l.join(" "); }
    });
    const c = CK(); if (!c) return;
    // iki sistem tek kayda baÄlanÄ±r: biri aÃ§Ä±ksa ikisi de aÃ§Ä±k olur
    if (S.ay.az === 1 && !c.ayar("azHareket")) c.ayarla("azHareket", true); else if (c.ayar("azHareket") && S.ay.az !== 1) { S.ay.az = 1; kaydet(); azUygula(); }
    if (S.ay.desen && !c.ayar("renkKoru")) c.ayarla("renkKoru", true); else if (c.ayar("renkKoru") && !S.ay.desen) { S.ay.desen = 1; kaydet(); }
    try { c.dilDegisti(); } catch (e) {}
  }

  // ---------- olaylar ----------
  katman.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b) return; Ses.izin = true; Ses.baslat(); Ses.tus();
    const a = b.dataset.a;
    if (a === "oyna" || a === "serbest") basla("serbest");
    else if (a === "gunluk") basla("gunluk");
    else if (a === "tekrar") basla(K ? K.mod : "serbest");
    else if (a === "anladim") kuralTamam();
    else if (a === "nasil") nasilPaneli(0); else if (a === "rozet") rozetPaneli(); else if (a === "ayar") ayarPaneli();
    else if (a === "nIleri") nasilPaneli(nasilNo + 1); else if (a === "nOnceki") nasilPaneli(nasilNo - 1); else if (a === "nBasla") basla("serbest");
    else if (a === "demo") demoBaslat(); else if (a === "demoBasla") { demoDur(); basla("serbest"); } else if (a === "demoMenu") { demoDur(); K = null; menuAc(); }
    else if (a === "oneriGec") menuAc();
    else if (a === "ckAyar") { const c = CK(); if (c) c.ac("ayarlar"); }
    else if (a === "paylas") { const c = CK(); if (c && K && K.no) c.bolumPaylas(K.no); }
    else if (a === "dilSec") { if (UCDil.ayarla(b.dataset.v)) { guncelleMetinler(); if (K) kurallarCiz(null); ayarPaneli(); } }
    else if (a === "geri" || a === "ayarGeri") { if (faz === "dur") duraklatPaneli(); else menuAc(); }
    else if (a === "devam") devam();
    else if (a === "yeniden") { const mod = K ? K.mod : "serbest"; oyunuBitir(true); basla(mod); }
    else if (a === "bitir") oyunuBitir(false);
    else if (a === "menuye") { oyunuBitir(true); menuAc(); }
    else if (a === "ses") { sesYaz(!S.ay.ses); const c = CK(); if (c) c.ayarla("ses", !!S.ay.ses); ayarPaneli(); }
    else if (a === "muz") { S.ay.muz = S.ay.muz ? 0 : 1; kaydet(); muzikGuncelle(); ayarPaneli(); }
    else if (a === "dil") dilPaneli();
    else if (a === "az") { S.ay.az = (S.ay.az + 1) % 3; kaydet(); azUygula(); const c = CK(); if (c) c.ayarla("azHareket", S.ay.az === 1); ayarPaneli(); }
    else if (a === "desen") { S.ay.desen = S.ay.desen ? 0 : 1; kaydet(); const c = CK(); if (c) c.ayarla("renkKoru", !!S.ay.desen); ayarPaneli(); }
    else if (a === "tema") { const v = b.dataset.v; if (M.TEMALAR.includes(v) && S.en >= M.TEMA_ESIK[v]) { S.ay.tema = v; kaydet(); guncelleMetinler(); ayarPaneli(); } }
  });
  tahta.addEventListener("pointerdown", e => { const b = e.target.closest(".kutu"); if (b) { e.preventDefault(); Ses.izin = true; Ses.baslat(); basildi(+b.dataset.i); } });
  tahta.addEventListener("click", e => { const b = e.target.closest(".kutu"); if (b && e.detail === 0) basildi(+b.dataset.i); });
  atlaBtn.addEventListener("pointerdown", e => { e.preventDefault(); Ses.izin = true; Ses.baslat(); atlaBasildi(); });
  atlaBtn.addEventListener("click", e => { if (e.detail === 0) atlaBasildi(); });
  $("b-dur").addEventListener("click", () => { Ses.izin = true; Ses.baslat(); duraklat(); });
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    Ses.izin = true; Ses.baslat(); document.body.classList.add("klavye");
    const k = e.key;
    if (faz === "oyun") {
      if (/^[1-6]$/.test(k) && +k <= K.tur.kutular.length) { e.preventDefault(); basildi(+k - 1); }
      else if (k === " " || k === "Spacebar") { e.preventDefault(); if (document.activeElement) document.activeElement.blur(); atlaBasildi(); }
      else if (k === "p" || k === "P" || k === "Escape") duraklat();
    } else if (faz === "dur") { if (k === "p" || k === "P" || k === "Escape") devam(); }
    else if (faz === "demo" && k === "Escape" && !katman.classList.contains("acik")) { demoBitirDugme(true); }
    else if (faz === "kural" && (k === "Enter" || k === " ")) { if (katman.classList.contains("acik") && katman.querySelector('[data-a="anladim"]')) { e.preventDefault(); kuralTamam(); } }
    else if (faz === "bitis" && (k === "Enter" || k === " ") && document.activeElement === document.body) { e.preventDefault(); basla(K ? K.mod : "serbest"); }
  });
  document.addEventListener("pointerdown", () => { document.body.classList.remove("klavye"); }, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) duraklat(); });
  window.addEventListener("resize", yerlestir);
  window.addEventListener("orientationchange", () => setTimeout(yerlestir, 200));

  function dongu(ts) {
    const dt = Math.min(.1, (ts - son) / 1000 || 0); son = ts;
    if (faz === "oyun" && !document.hidden && K) {
      const once = kalan; kalan -= dt;
      if (kalan <= 0) { kalan = 0; barGuncelle(); cevap(null); }
      else {
        barGuncelle();
        if (tikSayac > 0 && kalan <= tikSayac * .34 && once > kalan) { Ses.tik(); tikSayac--; }
      }
    }
    requestAnimationFrame(dongu);
  }

  // test ve hata ayıklama kancası (oyuncuya görünmez)
  window.__uc = { S: () => S, K: () => K, faz: () => faz, basla, menuAc, cevap, duraklat, devam, kalanAyarla: v => { kalan = v; }, kalan: () => kalan, bitisPaneli, kuralTamam, dogruyaBas: () => { if (faz === "oyun") { const b = M.beklenen(K); cevap(b); } }, yerlestir, tahtaYenile: tahtaKur, atlaTur: rn => { K.rn = rn; M.turBaslat(K); K.yeniKural = null; kurallarCiz(null); tahtaKur(); faz = "oyun"; kalan = K.sure; hudGuncelle(); } };

  ckKur(); guncelleMetinler(); hudGuncelle(); barGuncelle(); ekranDuzeni(); menuAc(true); requestAnimationFrame(dongu);
})();

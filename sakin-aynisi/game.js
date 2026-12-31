"use strict";
// Sakın Aynısı · arayüz, ses, akış, dilimleyici ve tahta önbelleği. Kurallar mantik.js içindedir (saf, testli); taş çizimi ciz.js.
// Çekirdek bağlantısı cekim.js, öğretici + örnek oynama ogretici.js. Dışa açılan tek nesne: window.SAIC.
// Giriş değişmezi: mantık durumu pointerdown anında güncellenir; hiçbir animasyon girişi kilitlemez (tek istisna: kayıptan sonraki 400 ms).
(function () {
  const SA = window.SA, Ciz = window.SACiz;
  const KEY = SA.KAYIT_ANAHTAR, ONB = "sakin-aynisi-onbellek-v1";
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
  const simdi = () => performance.now();
  const OZ = { renk: "Renk", sekil: "Sekil", dolgu: "Dolgu" };

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk ham metin ilk kaydetmede -bozuk anahtarına saklanır) ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  const yuklenen = SA.kayitOku(depo, KEY);
  let S = yuklenen.kayit, bozukHam = yuklenen.bozuk;
  function kaydet() {
    try {
      if (bozukHam != null) { const eski = depo.getItem(KEY + "-bozuk"); if (eski != null) depo.setItem(KEY + "-bozuk2", eski); depo.setItem(KEY + "-bozuk", bozukHam); bozukHam = null; }
      depo.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }
  // Aynı oyun iki sekmede açıksa diğer sekmenin ilerlemesi (en büyük değerler) kaybolmasın: storage olayında birleştir.
  function birlestir(d) {
    const mx = (a, b) => (b > a ? b : a);
    S.max = mx(S.max, d.max); S.rekor = mx(S.rekor, d.rekor); S.enTur = mx(S.enTur, d.enTur); S.enSeri = mx(S.enSeri, d.enSeri); S.boncuk = mx(S.boncuk, d.boncuk);
    Object.keys(d.y).forEach(k => { S.y[k] = mx(S.y[k] || 0, d.y[k]); });
    ["gec", "altin"].forEach(a => Object.keys(d[a]).forEach(k => { S[a][k] = 1; }));
    Object.keys(d.en).forEach(k => { if (!S.en[k] || d.en[k].a > S.en[k].a) S.en[k] = d.en[k]; });
    Object.keys(d.gunluk).forEach(k => { if (!S.gunluk[k] || (d.gunluk[k].bitti && !S.gunluk[k].bitti)) S.gunluk[k] = d.gunluk[k]; });
    Object.keys(d.ist).forEach(k => { S.ist[k] = mx(S.ist[k] || 0, d.ist[k]); });
    Object.keys(d.sayac).forEach(k => { S.sayac[k] = mx(S.sayac[k] || 0, d.sayac[k]); });
  }
  window.addEventListener("storage", e => {
    if (e.key !== KEY || !e.newValue) return;
    try { const j = JSON.parse(e.newValue); if (!j || typeof j !== "object" || Array.isArray(j)) return; const once = JSON.stringify(S); birlestir(SA.kayitTemizle(j)); if (JSON.stringify(S) !== once) kaydet(); } catch (x) {}
  });

  // ---------- dil / erişilebilirlik ----------
  SADil.baslat();
  const t = (k, p) => SADil.t(k, p);
  const kok = document.documentElement;
  const cls = c => kok.classList.contains(c);
  const medya = q => !!(window.matchMedia && matchMedia(q).matches);
  const kalin = () => cls("ck-yuksek-karsitlik") || medya("(prefers-contrast: more)");
  const renkKoru = () => cls("ck-renk-koru") || kalin();
  const azHareket = () => cls("ck-az-hareket") || medya("(prefers-reduced-motion: reduce)");
  const ic = (f, ...a) => { try { return typeof SAIC[f] === "function" ? SAIC[f](...a) : undefined; } catch (e) { return undefined; } };   // çekirdek köprüsü (cekim.js ekler)

  // ---------- ses (WebAudio sentezi; harici dosya yok) ----------
  const PENTA_HZ = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047];   // kökten iki oktav üstüne 11 basamak
  const Ses = {
    ac: null, mg: null, izin: false,
    baslat() {
      if (!this.izin) return;
      if (!this.ac) { try { const C = window.AudioContext || window.webkitAudioContext; this.ac = new C(); this.mg = this.ac.createGain(); this.mg.gain.value = .5; this.mg.connect(this.ac.destination); } catch (e) { this.ac = null; } }
      if (this.ac && this.ac.state === "suspended") this.ac.resume().catch(() => {});
    },
    askiya() { if (this.ac && this.ac.state === "running") this.ac.suspend().catch(() => {}); },
    ton(f, d, tip, v, gec, kay) {
      if (!this.ac || !S.ay.ses) return;
      try {
        const a = this.ac, o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (gec || 0);
        o.type = tip || "triangle"; o.frequency.setValueAtTime(f, t0); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, kay), t0 + d);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .12, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
        o.connect(g); g.connect(this.mg); o.start(t0); o.stop(t0 + d + .02);
      } catch (e) {}
    },
    tik() { this.ton(880, .04, "square", .04); },
    topla(k, n) {   // merdiven tahta uzunluğuna ölçeklenir: son taş her tahtada aynı tepe notaya varır
      const b = n > 1 ? Math.round(k * 10 / (n - 1)) : 10, f = PENTA_HZ[sinir(b, 0, 10)];
      this.ton(f, .11, "triangle", .16); this.ton(f * 1.5, .1, "triangle", .06, .06);
      if (k >= n - 1) { this.ton(f * 1.25, .4, "triangle", .1, .02); this.ton(f * 1.5, .45, "triangle", .09, .04); this.ton(f * 2, .5, "triangle", .07, .08); }
    },
    uyari() { this.ton(200, .3, "sawtooth", .06, 0, 120); },
    yasak() { this.ton(200, .3, "sawtooth", .12, 0, 120); },
    cikmaz() { [392, 311, 233].forEach((f, i) => this.ton(f, .2, "triangle", .13, i * .14)); },
    neredeyse() { [523, 659, 784, 740].forEach((f, i) => this.ton(f, i === 3 ? .4 : .11, "triangle", .12, i * .11, i === 3 ? 600 : 0)); },
    tok() { this.ton(70, .09, "sine", .3); this.ton(70, .09, "sine", .24, .16); },
    sonTik() { this.ton(880, .05, "square", .07); },
    seri() { [523, 659, 784, 1047].forEach((f, i) => this.ton(f, .08, "triangle", .1, i * .06)); },
    can(i) { this.ton([1047, 1319, 1568][i] || 1568, .3, "sine", .1, i * .16); },
    parlak() { this.ton(988, .12, "triangle", .12); this.ton(1319, .25, "triangle", .12, .1); },
    kazan() { [523, 659, 784].forEach((f, i) => this.ton(f, .16, "triangle", .1, .25 + i * .09)); }
  };
  function audio() { Ses.izin = true; Ses.baslat(); }
  function sesCal(tur) {
    if (!Ses.izin) return; Ses.baslat();
    if (tur === "hata") Ses.yasak(); else if (tur === "kazan" || tur === "sandik") Ses.kazan(); else Ses.tik();
  }
  function titre(p) {
    if (!S.ay.tit || azHareket() || typeof navigator === "undefined" || !navigator.vibrate) return;
    try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate(p); } catch (e) {}
  }

  // ---------- durum ----------
  let faz = "menu";          // menu | oyun | dur | kart | demo
  let G = null;              // etkin tahta oturumu (aynı tahtadaki denemeler boyunca yaşar)
  let bekleyenKart = false, nesil = 0, oncekiOdak = null, bantZ = 0, zorZ = 0, zorSay = 0, seritSoru = false, onYasak = 0;
  const zamanlar = [];       // tura bağlı zamanlayıcılar (yeni turda hepsi iptal)
  const sonra = (f, ms) => { const z = setTimeout(f, ms); zamanlar.push(z); return z; };
  const zamanTemizle = () => { while (zamanlar.length) clearTimeout(zamanlar.pop()); clearTimeout(bantZ); clearInterval(zorZ); zorZ = 0; };
  const olBellek = new Map();   // kampanya: bölüm no → ölü çıktığı görülen ilk taşlar (S.den yaşadıkça bellekte)
  const tahtaEl = $("tahta"), tahtaKap = $("tahta-kap"), kap = $("oyun-kap"), katman = $("katman"), bant = $("bant"), serit = $("serit"), fx = $("fx");
  const yazilir = () => !!G && !G.misafir && !G.dondur && G.mod !== "alistirma";

  // ---------- tahta önbelleği + parçalı üretim (mantık eşzamanlı çalışmaz) ----------
  const bellek = new Map(), isler = new Map(); let pompaZ = 0;
  function bellekKoy(a, th) { bellek.set(a, th); if (bellek.size > 16) bellek.delete(bellek.keys().next().value); }
  function uretIste(anahtar, yap, cb, on) {
    if (bellek.has(anahtar)) { if (cb) cb(bellek.get(anahtar)); return; }
    let is = isler.get(anahtar);
    if (!is) { is = { anahtar, U: yap(), cbs: [], on: false }; isler.set(anahtar, is); }
    if (cb) is.cbs.push(cb);
    if (on) is.on = true;
    if (!pompaZ) pompaZ = setTimeout(pompa, 0);
  }
  function pompa() {
    pompaZ = 0; let is = null;
    for (const x of isler.values()) { if (x.on) { is = x; break; } if (!is) is = x; }
    if (!is) return;
    const t0 = simdi(), adim = is.U.p.n >= 13 ? 1 : 2;
    do { SA.uretAdim(is.U, adim); } while (!is.U.bitti && simdi() - t0 < 6);   // dilim ≤ ~10 ms
    if (is.U.bitti) {
      isler.delete(is.anahtar);
      const th = SA.uretSonuc(is.U); bellekKoy(is.anahtar, th);
      is.cbs.forEach(f => { try { f(th); } catch (e) { if (window.console) console.error(e); } });
    }
    if (isler.size && !pompaZ) pompaZ = setTimeout(pompa, is.on || [...isler.values()].some(x => x.on) ? 0 : 24);
  }
  function ikiKare(f) {   // gösterge boyansın diye iki kare beklenir (gizli sekmede rAF çalışmaz: zaman aşımı yedeği)
    let oldu = false; const bir = () => { if (oldu) return; oldu = true; f(); };
    try { requestAnimationFrame(() => requestAnimationFrame(bir)); } catch (e) {}
    setTimeout(bir, 140);
  }
  function onbellekOku(gun, hg) {
    try {
      const o = JSON.parse(depo.getItem(ONB) || "null");
      if (o && o.gun === gun && o.hg === hg && o.tahta && o.tahta.D === 1 && o.tahta.n === SA.GUN_N[hg] && SA.dogrula(o.tahta).tamam) return o.tahta;
    } catch (e) {}
    return null;
  }
  function onbellekYaz(gun, hg, th) { try { depo.setItem(ONB, JSON.stringify({ gun, hg, tahta: th })); } catch (e) {} }
  function bugunHazirla() {   // menü açıkken boşta: günün tahtası + sıradaki bölüm
    try {
      const C = typeof Cekicilik !== "undefined" ? Cekicilik : null, b = C && C.gunlukBilgi();
      if (b && !bellek.has("g" + b.anahtar)) {
        const th = onbellekOku(b.anahtar, b.haftaGunu);
        if (th) bellekKoy("g" + b.anahtar, th);
        else uretIste("g" + b.anahtar, () => SA.gunlukUretici(b.tohum >>> 0, b.haftaGunu), x => onbellekYaz(b.anahtar, b.haftaGunu, x), false);
      }
    } catch (e) {}
    const no = sinir(S.max, 1, SA.TOPLAM_BOLUM);
    uretIste("b" + no, () => SA.bolumUretici(no), null, false);
  }

  // ---------- yerleşim: --vh ve taş boyu ----------
  function yerlestir() {
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    kok.style.setProperty("--vh", Math.round(h) + "px");
    if (!G || !G.tahta) return;
    const a = $("alan"), K = G.tahta.K, R = G.tahta.R;
    // sonuç/kayıp şeridi tahtanın alt satırını örtmesin: örten kısım kadar alt boşluk bırakılır, taş gerekirse küçülür
    let sh = 0;
    if (!serit.classList.contains("gizli")) {
      const sa = $("sahne"), alt = parseFloat(getComputedStyle(serit).bottom) || 0;
      sh = Math.max(0, a.offsetTop + a.offsetHeight - (sa.clientHeight - alt - serit.offsetHeight));
      if (sh > 0) sh += 6;
    }
    kap.style.paddingBottom = sh ? sh + "px" : "";
    const boy = Math.floor(sinir(Math.min((a.clientWidth - 20 - (K - 1) * 8) / K, (a.clientHeight - sh - (R - 1) * 8) / R), 44, window.innerWidth >= 900 && h >= 760 ? 128 : G.tahta.n <= 9 ? 120 : 96));   // küçük tahtada taşlar büyür
    tahtaEl.style.setProperty("--tas", boy + "px"); tahtaEl.style.setProperty("--K", K);
    fx.style.setProperty("--tas", boy + "px");
  }
  window.addEventListener("resize", yerlestir); window.addEventListener("orientationchange", yerlestir);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", yerlestir);
  yerlestir();

  // ---------- metinler ----------
  function guncelleMetinler() {
    kok.lang = SADil.kod(); kok.dir = SADil.rtl() ? "rtl" : "ltr";
    document.title = t("ad");
    const et = (id, k) => { const e = $(id); e.setAttribute("aria-label", t(k)); e.title = t(k); };
    et("b-ana", "ana"); et("b-dur", "dur"); et("b-ipucu", "oyun.ipucu"); et("b-geri", "oyun.geriAl"); et("b-yeniden", "oyun.yeniden");
    $("h-sure").setAttribute("aria-label", t("hud.sure"));
    baslikGuncelle(); if (G && G.tahta) { tahtaGuncelle(); hudGuncelle(); }
  }
  function baslikGuncelle() {
    let b = t("baslik");
    if (G && faz !== "menu" && faz !== "demo") b = G.mod === "gunluk" ? t("oyun.gunEtiket") : G.mod === "alistirma" ? t("oyun.alistirma") : G.mod === "serbest" ? t("serbestBaslik", { n: G.K.tur }) : t("bolumAd", { n: G.no });
    else if (faz === "demo") b = t("demo.baslik");
    const e = $("ust-baslik"); e.textContent = b; e.style.fontSize = ""; e.style.letterSpacing = "";
    for (let f = parseFloat(getComputedStyle(e).fontSize) || 16, n = 0; e.clientWidth > 0 && e.scrollWidth > e.clientWidth && f > 9 && n < 12; n++) { f -= 1; e.style.fontSize = f + "px"; e.style.letterSpacing = "0"; }
  }
  const sureMetni = sn => { sn = Math.max(0, Math.floor(sn)); return Math.floor(sn / 60) + ":" + String(sn % 60).padStart(2, "0"); };
  function sureCiz() {
    if (!G) return;
    const e = $("h-sure"), icEl = $("h-sure-ic"), x = $("h-sure-x");
    e.style.visibility = G.mod === "bolum" && G.no <= 3 && !G.sureli ? "hidden" : "";   // süresiz öğretici bölümlerde sayaç baskı kurmasın
    if (G.sureli) {
      const o = sinir(G.kalan / G.sure, 0, 1);
      icEl.style.transform = "scaleX(" + o.toFixed(4) + ")"; x.textContent = String(Math.ceil(G.kalan));
      e.classList.toggle("bekler", !G.ilk); e.classList.toggle("son5", G.ilk && G.kalan <= 5); e.classList.remove("sinirsiz");
      e.setAttribute("aria-valuetext", String(Math.ceil(G.kalan)));
    } else {
      icEl.style.transform = "scaleX(1)"; x.textContent = sureMetni(G.uyg);
      e.classList.add("sinirsiz"); e.classList.remove("bekler", "son5");
    }
  }
  function hudGuncelle() {
    if (!G) return;
    const th = G.tahta, T = G.T, goster = (id, b) => $(id).classList.toggle("gizli", !b);
    $("v-say").textContent = t("sayac", { a: T ? T.sira.length : 0, b: th ? th.n : 0 });
    $("h-say").setAttribute("aria-label", t("hud.toplanan") + ": " + $("v-say").textContent);
    let en = "";
    if (G.mod === "serbest") en = "★" + G.K.puan;
    else if (G.mod === "bolum" && !G.misafir && !S.y[G.no] && S.en[G.no] && S.en[G.no].a > 0 && G.deneme > 1) en = "▲" + S.en[G.no].a;
    $("v-eniyi").textContent = en; if (en && G.mod === "bolum") $("v-eniyi").title = t("hud.enIyi");
    goster("h-seri", G.mod === "bolum" && S.seri >= 2); $("v-seri").textContent = S.seri; $("h-seri").setAttribute("aria-label", t("hud.seri") + ": " + S.seri);
    goster("h-can", G.mod === "serbest");
    if (G.mod === "serbest") { $("v-can").textContent = "♥".repeat(G.K.can) + "♡".repeat(3 - G.K.can); $("h-can").setAttribute("aria-label", t("hud.can") + ": " + G.K.can); }
    goster("h-den", G.mod === "gunluk"); $("v-den").textContent = G.deneme; $("h-den").setAttribute("aria-label", t("hud.deneme") + ": " + G.deneme);
    const pr = !!(th && T && (th.parite || (G.mod === "gunluk" && th.D && th.n % 2 === 1)));   // günlükte de tek sayılı üç özellikli tahtada ●/○ sayacı (azınlıkla başlamak çıkmazdır)
    goster("h-dolgu", pr);
    if (pr) {
      let d = 0, b = 0; for (let i = 0; i < th.n; i++) if (!(T.mask >>> i & 1)) { if (th.tas[i].d === 0) d++; else b++; }
      $("v-dolu").textContent = d; $("v-bos").textContent = b; $("h-dolgu").setAttribute("aria-label", t("hud.dolu") + ": " + d + ", " + t("hud.bos") + ": " + b);
    }
    sureCiz(); araclarGuncelle();
  }
  function araclarGuncelle() {
    const oyunda = !!G && !!G.T && faz === "oyun" && G.durum === "oyun";
    const ip = $("b-ipucu"); ip.disabled = !oyunda || G.ipHak <= 0; $("b-ipucu-n").textContent = G && G.ipHak > 0 ? "×" + G.ipHak : "";
    const g = $("b-geri"); g.classList.toggle("gizli", !G || !G.geriAl); g.disabled = !G || !G.T || faz !== "oyun" || !G.T.sira.length || !(G.durum === "oyun" || (G.durum === "kayip" && G.T.durum === "cikmaz"));
    $("b-yeniden").disabled = !G || !G.T || faz !== "oyun" || G.mod === "serbest" || !(G.durum === "oyun" || G.durum === "kayip");
  }

  // ---------- bant (tahtanın üst kenarına bindirilen tek satır) + canlı bölge ----------
  function bantYaz(m, sinif, sn) {
    clearTimeout(bantZ); bant.textContent = m || ""; bant.className = sinif || "";
    if (m && sn) bantZ = setTimeout(() => { if (bant.textContent === m) bantVarsayilan(); }, sn * 1000);
  }
  function bantVarsayilan() {
    if (!G || !G.T || faz === "menu" || G.durum !== "oyun") { bantYaz(""); return; }
    if (G.T.sira.length || (G.mod === "serbest")) { bantYaz(""); return; }
    const th = G.tahta;
    bantYaz(t(G.mod === "bolum" && G.no === 1 && !S.gorulen.balon.b2 ? "balon.b1" : th.D ? "oyun.kuralUclu" : th.koruma ? "oyun.kural" : "oyun.planla"), "");
  }
  function canli(m) { const e = $("canli"); e.textContent = ""; e.textContent = m || ""; }
  function balonBir(id) { if (!G || G.misafir || S.gorulen.balon[id]) return false; S.gorulen.balon[id] = 1; kaydet(); return true; }

  // ---------- taş çizimi ----------
  const tasAd = x => { const ay = t("ayrac"); return t("deger.renk." + x.r) + ay + t("deger.sekil." + x.s) + (G.tahta.D ? ay + t("deger.dolgu." + x.d) : ""); };
  const tasEl = i => tahtaEl.querySelector('.tas[data-i="' + i + '"]');
  function tahtaCiz(dagit) {
    const th = G.tahta; let h = "";
    for (let r = 0; r < th.R; r++) {
      h += '<div class="sr-satir" role="row">';
      for (let c = 0; c < th.K; c++) {
        const hc = r * th.K + c, i = th.hucre[hc];
        if (i < 0) h += '<div class="bosluk" role="gridcell" aria-hidden="true"></div>';
        else h += '<button type="button" class="tas" role="gridcell" data-i="' + i + '" data-h="' + hc + '" style="--i:' + hc + '">' +
          Ciz.tasSvg(th.tas[i], { id: "t" + i, renkKoru: renkKoru(), kalin: kalin() }) + '<span class="kat" aria-hidden="true"></span></button>';
      }
      h += "</div>";
    }
    tahtaEl.className = ""; tahtaEl.innerHTML = h; tahtaEl.setAttribute("aria-label", t(th.D ? "oyun.kuralUclu" : "oyun.kural"));
    tahtaKap.classList.remove("nabiz"); fx.textContent = ""; onYasak = 0;
    yerlestir(); tahtaGuncelle();
    if (dagit && !azHareket()) { void tahtaEl.offsetWidth; tahtaEl.classList.add("dagit"); sonra(() => tahtaEl.classList.remove("dagit"), 700); }
  }
  function tahtaGuncelle() {
    if (!G || !G.T) return;
    const th = G.tahta, T = G.T, isaretli = !th.kor; let yasakMask = 0, odak = -1;
    const aktif = document.activeElement && document.activeElement.classList && document.activeElement.classList.contains("tas") ? +document.activeElement.dataset.i : -1;
    tahtaEl.querySelectorAll(".tas").forEach(b => {
      const i = +b.dataset.i, hc = +b.dataset.h, top = (T.mask >>> i & 1) === 1, son = T.son === i, yasak = !top && SA.yasakMi(T, i);
      const sira = top ? T.sira.indexOf(i) : -1, olu = !top && G.olu && G.olu.has(i), altin = th.altin === i;
      if (yasak) yasakMask |= 1 << i;
      let c = "tas";
      if (top) c += " top" + (son ? " son" : "");
      else { if (yasak && isaretli) c += " yasak" + (!(onYasak >>> i & 1) && T.sira.length && !azHareket() ? " tit" : ""); if (altin) c += " altin"; if (G.vurgu === i) c += " vurgu"; }
      b.className = c;
      b.style.setProperty("--s", Math.max(0, sira));
      b.querySelector(".kat").innerHTML = (yasak && isaretli ? '<i class="x">✕</i>' : "") + (top ? '<i class="no">' + (sira + 1) + "</i>" : olu ? '<i class="alt">⊘</i>' : altin ? '<i class="alt altin">★</i>' : "");
      const durum = top ? (son ? "son" : "toplandi") : yasak && isaretli ? "yasak" : olu ? "olu" : altin ? "altin" : "";
      const p = { r: Math.floor(hc / th.K) + 1, c: hc % th.K + 1, ad: tasAd(th.tas[i]), durum: durum ? t("durum." + durum) : "" };
      b.setAttribute("aria-label", durum ? t("oyun.tasEtiket", p) : t("oyun.tasEtiketSade", p));
      if (top) b.setAttribute("aria-disabled", "true"); else b.removeAttribute("aria-disabled");
      b.tabIndex = -1;
      if (!top && (odak < 0 || i === aktif)) odak = i;
    });
    onYasak = yasakMask;
    const o = odak >= 0 ? tasEl(odak) : null; if (o) o.tabIndex = 0;
  }
  function salla(b) { if (!b || azHareket()) return; b.classList.remove("salla"); void b.offsetWidth; b.classList.add("salla"); setTimeout(() => b.classList.remove("salla"), 320); }
  function toplaFx(b, i, k) {
    const th = G.tahta;
    Ses.topla(k, th.n); titre(10);
    const sy = $("h-say"); sy.classList.remove("zipla");
    if (azHareket() || !b) return;
    void sy.offsetWidth; sy.classList.add("zipla");
    const r = b.getBoundingClientRect(), kr = tahtaKap.getBoundingClientRect(), cx = r.left - kr.left + r.width / 2, cy = r.top - kr.top + r.height / 2, renk = Ciz.RENK[th.tas[i].r];
    const adet = 8 + (k % 5);
    for (let j = 0; j < adet; j++) {
      const p = document.createElement("i"), ac = (j / adet) * 6.2832 + k, uz = r.width * (.55 + (j % 3) * .18);
      p.className = "pr"; p.style.left = cx + "px"; p.style.top = cy + "px"; p.style.background = j % 3 ? renk : "#fff";
      p.style.setProperty("--dx", Math.round(Math.cos(ac) * uz) + "px"); p.style.setProperty("--dy", Math.round(Math.sin(ac) * uz) + "px");
      fx.appendChild(p); setTimeout(() => p.remove(), 520);
    }
    // taşın kopyası a/n sayacına yay çizerek uçar
    const hr = sy.getBoundingClientRect(), u = document.createElement("div");
    u.className = "ucan"; u.style.left = r.left + "px"; u.style.top = r.top + "px"; u.style.width = r.width + "px"; u.style.height = r.height + "px";
    u.innerHTML = Ciz.tasSvg(th.tas[i], { id: "u" + i + "_" + k });
    document.body.appendChild(u);
    requestAnimationFrame(() => { u.style.transform = "translate(" + Math.round(hr.left + hr.width / 2 - r.left - r.width / 2) + "px," + Math.round(hr.top + hr.height / 2 - r.top - r.height / 2) + "px) scale(.22)"; u.style.opacity = ".3"; });
    setTimeout(() => u.remove(), 460);
  }
  function konfeti() {
    if (azHareket()) return;
    for (let j = 0; j < 26; j++) {
      const p = document.createElement("i"); p.className = "konfeti"; p.style.left = (4 + (j * 37) % 92) + "vw"; p.style.background = [Ciz.RENK[j % 4], "#ffd166", "#c4b5fd"][j % 3 === 0 ? 0 : j % 3]; p.style.animationDelay = (j % 7) * 60 + "ms";
      document.body.appendChild(p); setTimeout(() => p.remove(), 2200);
    }
  }

  // ---------- paneller (modal) ----------
  function panel(html, odak, saydam) {
    if (!katman.classList.contains("acik")) oncekiOdak = document.activeElement;
    katman.classList.add("acik"); katman.classList.toggle("saydam", !!saydam);
    katman.innerHTML = '<div class="panel" role="dialog" aria-modal="true">' + html + "</div>";
    const p = katman.firstChild, b = p.querySelector("h1, h2"); if (b) { if (!b.id) b.id = "p-baslik"; p.setAttribute("aria-labelledby", b.id); }
    const f = (odak && p.querySelector(odak)) || p.querySelector("button, a[href]"); if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    p.scrollTop = 0;
    return p;
  }
  function panelKapat() {
    katman.classList.remove("acik", "saydam"); katman.innerHTML = "";
    const o = oncekiOdak; oncekiOdak = null; if (o && o.isConnected && o.focus) { try { o.focus({ preventScroll: true }); } catch (e) {} }
  }
  const panelAcik = () => katman.classList.contains("acik");
  function seritGoster(html, sinif) {
    serit.className = sinif || ""; serit.innerHTML = html; yerlestir();
    if (document.body.classList.contains("klavye")) { const b = serit.querySelector(".dugme"); if (b) { try { b.focus({ preventScroll: true }); } catch (e) {} } }
  }
  function seritKapat() { serit.className = "gizli"; serit.innerHTML = ""; seritSoru = false; yerlestir(); }
  const seritAcik = () => !serit.classList.contains("gizli");
  const dg = (a, metin, sinif) => '<button class="dugme ' + (sinif || "") + '" data-a="' + a + '" type="button">' + metin + "</button>";

  function ekranDuzeni() {
    const menu = faz === "menu";
    document.body.classList.toggle("menude", menu); document.body.classList.toggle("oyunda", !menu && faz !== "demo"); document.body.classList.toggle("demoda", faz === "demo");
    $("b-dur").style.visibility = menu || faz === "demo" ? "hidden" : "visible";
    baslikGuncelle();
  }

  // ---------- menü / ayarlar ----------
  function ozetSatiri() {
    const p = [t("menu.ilerleme", { a: Object.keys(S.y).length, b: SA.TOPLAM_BOLUM })];
    if (S.enSeri >= 2) p.push(t("menu.enSeri", { n: S.enSeri }));
    if (S.rekor) p.push(t("menu.rekor", { n: S.rekor }));
    if (S.enTur) p.push(t("menu.enTur", { n: S.enTur }));
    return p.map(esc).join(" · ");
  }
  function menuAc() {
    nesil++; zamanTemizle(); faz = "menu"; G = null; seritKapat(); kap.classList.add("gizli"); kap.classList.remove("bulanik"); bantYaz(""); ic("bekle", false); ekranDuzeni();
    const ilk = S.max <= 1 && !Object.keys(S.y).length;
    let gun = "";
    try { const C = typeof Cekicilik !== "undefined" ? Cekicilik : null; if (C && C.gunlukSonuc(C.bugun())) gun = '<p class="alt gb">📅 ' + esc(t("menu.gunlukBitti")) + "</p>"; } catch (e) {}
    panel('<div class="mk" id="mk-yer"></div><h1>' + esc(t("baslik")) + "</h1>" +
      dg("oyna", "<span>▶ " + esc(ilk ? t("menu.oyna") : t("menu.devam", { n: S.max })) + "</span>") +
      '<div class="sira2">' + dg("serbest", "<span>♾️ " + esc(t("menu.serbest")) + "</span>", "ikinci kucuk") + dg("nasil", "<span>❓ " + esc(t("menu.nasil")) + "</span>", "ikinci kucuk") + "</div>" +
      '<div class="sira2">' + dg("demo", "<span>🎬 " + esc(t("menu.demo")) + "</span>", "ikinci kucuk") + dg("ayar", "<span>⚙️ " + esc(t("menu.ayarlar")) + "</span>", "ikinci kucuk") + "</div>" +
      '<div class="ck-satir" id="ck-yer"></div>' + dg("erisim", "<span>♿ " + esc(t("menu.erisim")) + "</span>", "ikinci kucuk") + gun + '<p class="alt ozet">' + ozetSatiri() + "</p>", '[data-a="oyna"]');
    ic("menuEk", $("ck-yer"), $("mk-yer"));
    setTimeout(() => { if (faz === "menu") bugunHazirla(); }, 350);
  }
  function ayarPaneli() {
    const vib = typeof navigator !== "undefined" && !!navigator.vibrate;
    const satir = (a, ad, v, alt) => '<div class="satir"><span>' + esc(ad) + (alt ? "<small>" + esc(alt) + "</small>" : "") + '</span><button class="dugme ikinci kucuk" data-a="' + a + '" type="button" role="switch" aria-checked="' + (v ? "true" : "false") + '">' + esc(v ? t("ay.acik") : t("ay.kapali")) + "</button></div>";
    const diller = Object.keys(DIL_ADLARI).map(k => '<button class="dugme ikinci kucuk' + (k === SADil.kod() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" type="button" lang="' + k + '"' + (k === SADil.kod() ? ' aria-current="true"' : "") + ">" + esc(DIL_ADLARI[k]) + "</button>").join("");
    panel("<h2>" + esc(t("ay.baslik")) + "</h2>" + satir("ses", t("ay.ses"), S.ay.ses) + (vib ? satir("tit", t("ay.tit"), S.ay.tit) : "") + satir("rahat", t("ay.rahat"), S.ay.rahat, t("ay.rahatAlt")) +
      '<h2 class="k">' + esc(t("ay.dil")) + '</h2><div class="diller">' + diller + "</div>" +
      dg("erisim", "♿ " + esc(t("ay.erisim")), "ikinci") + dg("menuyeDon", esc(t("tamam")), "yapis"), '[data-a="menuyeDon"]');
  }
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); }
  function ayarDegisti(ad, deger) {   // çekirdek ayarı → oyunun kendi ayarı; görünüm ayarlarında tahta yeniden çizilir
    if (ad === "ses") { if (!!deger !== !!S.ay.ses) sesYaz(!!deger); return; }
    setTimeout(() => { if (G && G.tahta && G.T && faz !== "menu") { const s = tahtaEl.className; tahtaCiz(false); tahtaEl.className = s.replace(/\bdagit\b/, ""); } yerlestir(); baslikGuncelle(); }, 0);
  }

  // ---------- tur açılışı ----------
  function basla(a) {
    a = a || {}; ogDur(); zamanTemizle();
    const n = ++nesil; canli("");
    ic("bekle", true); panelKapat(); seritKapat();
    faz = "oyun"; kap.classList.remove("gizli", "bulanik"); tahtaKap.classList.remove("nabiz");
    G = { mod: a.mod || "bolum", no: a.no || 0, misafir: !!a.misafir, ayar: a, durum: "hazirlaniyor", tahta: null, T: null, K: a.K || null, deneme: 1, yeniden: 0, tekrarGitti: false, yakin: false,
      say: a.say || { tas: 0, temiz: 0, hizli: 0, uclu: 0, isaretsiz: 0, donus: 0, altin: 0 }, olu: new Set(), vurgu: -1, dondur: false, sureli: false, sure: 30, kalan: 30, uyg: 0, ilk: false, ipHak: 0, ipucu: 0, geriAl: false, rahat: false, kilit: 0, sonL1: "" };
    let anahtar, yap, hazirTahta = null;
    if (G.mod === "serbest") {
      if (!G.K) G.K = SA.kosuYeni({ bas: Date.now() >>> 0, lv0: SA.lv0Hesapla(S.max), uclu: S.max >= 61 || !!S.gorulen.balon.y_uclu, isaretsiz: !!S.gorulen.balon.y_isaretsiz });   // tek rastgelelik kaynağı: koşu başı
      const K = G.K, o = { lv0: K.lv0, uclu: K.uclu, isaretsiz: K.isaretsiz, kayip: K.kayip };
      anahtar = "s" + K.bas + "|" + K.k + "|" + K.kayip; yap = () => SA.serbestUretici(K.bas, K.k, o);
    } else if (G.mod === "gunluk") {
      anahtar = "g" + a.gun; yap = () => SA.gunlukUretici(a.tohum >>> 0, a.hg);
      if (!bellek.has(anahtar)) { const th = onbellekOku(a.gun, a.hg); if (th) bellekKoy(anahtar, th); }
    } else if (G.mod === "alistirma") hazirTahta = SA.ALISTIRMA_UCLU;
    else { G.no = sinir(Math.floor(G.no) || 1, 1, SA.TOPLAM_BOLUM); anahtar = "b" + G.no; const no = G.no; yap = () => SA.bolumUretici(no); }
    ekranDuzeni(); tahtaEl.innerHTML = ""; tahtaEl.className = ""; hudGuncelle();
    const hazir = th => { if (n !== nesil || !G) return; turKur(th); };
    if (hazirTahta) hazir(hazirTahta);
    else if (bellek.has(anahtar)) hazir(bellek.get(anahtar));
    else { bantYaz(t("hazirlaniyor"), "hazir"); ikiKare(() => { if (n === nesil) uretIste(anahtar, yap, hazir, true); }); }
  }
  function turKur(th) {
    const a = G.ayar, gor = S.gorulen.balon;
    G.tahta = th; G.rahat = G.mod === "bolum" && !!S.ay.rahat;
    G.geriAl = G.mod === "gunluk" || G.rahat;
    G.sureli = (G.mod === "bolum" && !th.koruma && !G.rahat) || G.mod === "serbest";
    G.sure = G.mod === "serbest" ? th.sure + G.K.devir : th.sure;
    if (G.mod === "bolum" && !G.misafir) {
      G.deneme = S.y[G.no] ? 1 : Math.max(1, S.den[G.no] || 1);
      if (!S.y[G.no] && olBellek.has(G.no)) G.olu = olBellek.get(G.no); else olBellek.set(G.no, G.olu);
    } else if (G.mod === "gunluk") {
      let g = S.gunluk[a.gun];
      if (g && g.bitti) { G.dondur = true; G.deneme = 1; }
      else {
        if (!g) g = S.gunluk[a.gun] = { d: 0, b: [], ip: 0, bitti: 0, sn: 0, ol: [], h: 0 };
        if (!g.d || g.h) g.d = Math.min(1e6, (g.d || 0) + 1);   // yeniden açış, önceki oturumda hamle yapılmadıysa yeni deneme sayılmaz
        g.h = 0; G.deneme = g.d; (g.ol || []).forEach(i => { if (i < th.n) G.olu.add(i); });
        if (th.D && !gor.y_uclu) gor.y_uclu = 1;   // kart aşağıda gösterilir
        kaydet();
      }
    }
    turSifirla(true);
    // yeni kavram kartı (bölümün ilk açılışında bir kez; süre zaten başlamamıştır)
    let yeni = null;
    if (G.mod === "bolum" && !G.misafir) { const y = SA.profil(G.no).yeni; if (y && !gor["y_" + y]) { gor["y_" + y] = 1; kaydet(); yeni = y; } }
    else if ((G.mod === "alistirma" || G.mod === "gunluk") && !a.kartGoruldu && a.uclKart) { a.kartGoruldu = true; yeni = "uclu"; }
    if (yeni) kavramKarti(yeni); else sunKart();
    if (document.hidden && G.sureli && G.ilk) duraklat();
  }
  function kavramKarti(id) {
    faz = "kart";
    panel('<div class="kart-ik" aria-hidden="true">💡</div><p id="p-baslik">' + esc(t("yeni." + id)) + "</p>" + dg("anladim", esc(t("yeni.anladim"))), '[data-a="anladim"]', true);
  }
  function ipHakHesapla() {
    if (G.mod === "gunluk" && !G.dondur) { const g = S.gunluk[G.ayar.gun]; return g && g.ip ? 0 : 1; }
    return 1;
  }
  function turSifirla(ilkAcilis) {
    zamanTemizle(); seritKapat(); kap.classList.remove("bulanik");
    if (G.mod === "bolum" && !G.tahta.parite && G.tahta.D && G.tahta.n % 2 === 1 && G.deneme >= 2) G.tahta.parite = 1;   // tek sayılı üç özellikli tahtada ilk kayıptan sonra azınlıkla başlama engellenir
    G.T = SA.turYeni(G.tahta, { ipucuHak: 1 }); G.durum = "oyun"; G.ilk = false; G.uyg = 0; G.kalan = G.sure; G.ipucu = 0; G.ipHak = ipHakHesapla(); G.vurgu = -1; G.kilit = 0;
    tahtaCiz(true); hudGuncelle();
    const eski = G.sonL1; G.sonL1 = "";
    if (eski && !ilkAcilis) bantYaz(eski, "uyari", 1); else bantVarsayilan();
    merdiven();
    if (G.mod === "serbest") { const n = nesil, T = G.T; sonra(() => { if (n === nesil && G && G.T === T) G.ilk = true; }, azHareket() ? 0 : 350); }   // serbestte geri sayım dağıtım bitince başlar
  }
  function merdiven() {   // takılan oyuncu merdiveni (yıldızı etkilemez: deneme zaten > 2)
    if (!yazilir() || (G.mod !== "bolum" && G.mod !== "gunluk")) return;
    const zor = G.tahta.olcu && G.tahta.olcu.sans > 0 && G.tahta.olcu.sans < .2 ? 2 : 0;   // rastgele oyuncunun şansı <%20 olan tahtada merdiven 2 deneme erken başlar
    const k = G.deneme - 1 + zor; let degisti = false;
    if (k >= 3) {
      SA.oluIlkler(G.tahta).forEach(i => { if (!G.olu.has(i)) { G.olu.add(i); degisti = true; } });
      if (!S.gorulen.balon.sezgi) { S.gorulen.balon.sezgi = 1; kaydet(); bantYaz(t("merdiven.sezgi"), "balon", 6); }
    }
    if (k >= (G.mod === "gunluk" ? 8 : 5)) { const i = SA.ipucuAl(G.T); if (i >= 0) { G.vurgu = i; degisti = true; if (bant.className !== "balon") bantYaz(t("merdiven.ilk"), "balon", 5); } }
    if (degisti) tahtaGuncelle();
  }
  function denemeArt() {
    G.deneme++;
    if (!yazilir()) return;
    if (G.mod === "bolum") { if (!S.y[G.no]) S.den[G.no] = G.deneme; }
    else if (G.mod === "gunluk") { const g = S.gunluk[G.ayar.gun]; if (g) { g.d = G.deneme; g.h = 0; } }
    kaydet();   // sıcak yol: tek setItem, çekirdek çağrısı yok
  }
  function gunlukB(a) { const g = S.gunluk[G.ayar.gun]; if (!g) return; if (!Array.isArray(g.b)) g.b = []; g.b.push(a); if (g.b.length > 12) g.b = g.b.slice(-12); }

  // ---------- süre (tek kural) ----------
  const akiyor = () => faz === "oyun" && !!G && G.durum === "oyun" && !!G.T && G.T.durum === "oyun" && G.ilk && !panelAcik() && !seritSoru && !ic("pencereAcik") && !document.hidden;
  function ilerlet(dt) {
    if (!(dt > 0) || !akiyor()) return false;
    G.uyg += dt;
    if (G.sureli) {
      const once = G.kalan; G.kalan = Math.max(0, G.kalan - dt);
      if (G.kalan > 0 && G.kalan <= 5 && Math.ceil(G.kalan) !== Math.ceil(once)) Ses.sonTik();
      if (G.kalan <= 0) { sureCiz(); kayip("sure", -1); return true; }
    }
    sureCiz(); return true;
  }
  let sonTs = 0;
  function dongu(ts) { const dt = sonTs ? Math.min(.25, Math.max(0, (ts - sonTs) / 1000)) : 0; sonTs = ts; try { ilerlet(dt); } catch (e) { if (window.console) console.error(e); } requestAnimationFrame(dongu); }

  // ---------- hamle ----------
  function zorunluDenetle() {
    const z = !G.tahta.kor && SA.zorunlu(G.T);
    tahtaKap.classList.toggle("nabiz", z);
    if (z && !zorZ) { zorSay = 0; const vur = () => { if (!G || !tahtaKap.classList.contains("nabiz") || zorSay >= 4) { clearInterval(zorZ); zorZ = 0; return; } if (akiyor() || !G.sureli) { zorSay++; Ses.tok(); } }; vur(); zorZ = setInterval(vur, 1000); }
    if (!z && zorZ) { clearInterval(zorZ); zorZ = 0; }
  }
  function zorunluDur() { tahtaKap.classList.remove("nabiz"); clearInterval(zorZ); zorZ = 0; }
  function dokunTas(i) {
    if (!G || faz !== "oyun" || G.durum !== "oyun" || !G.T || seritSoru) return;   // ipucu sorusu açıkken tahta hamle almaz
    const T = G.T, th = G.tahta, r = SA.dokun(T, i);
    if (r.tur === "gecersiz") return;
    if (G.mod === "gunluk" && yazilir()) { const gg = S.gunluk[G.ayar.gun]; if (gg && !gg.h) { gg.h = 1; kaydet(); } }
    const b = tasEl(i);
    if (r.tur === "parite") { salla(b); Ses.uyari(); const m = t(r.ozellik === "dolu" ? "balon.pariteDolu" : "balon.pariteBos"); bantYaz(m, "uyari", 3); canli(m); return; }
    if (r.tur === "uyari") {
      salla(b); Ses.uyari(); titre([60, 40, 60]);
      let m = t("kayip.yasak" + OZ[r.ozellik]); if (balonBir("b3")) m = t("balon.b3");
      bantYaz(m, "uyari", 2.2); canli(m);
      if (G.sureli) {   // ceza: 3 sn geri sayımdan düşer ve uygulama süresine eklenir
        G.uyg += 3; G.kalan = Math.max(0, G.kalan - 3);
        const e = $("h-sure"); e.classList.remove("ceza"); void e.offsetWidth; e.classList.add("ceza");
        sureCiz(); if (G.kalan <= 0) kayip("sure", -1);
      }
      return;
    }
    if (r.tur === "yasak") { kayip("yasak", i, r.ozellik); return; }
    G.ilk = true; G.vurgu = -1;
    if (!G.dondur) G.say.tas++;
    toplaFx(b, i, T.sira.length - 1);
    tahtaGuncelle(); hudGuncelle();
    canli(t("oyun.toplandi", { ad: tasAd(th.tas[i]), n: r.kalan }));
    if (r.bitti === "kazandi") { kazan(); return; }
    if (r.bitti === "cikmaz") { kayip("cikmaz", -1); return; }
    if (r.geriSar != null) { korumaGeri(r.geriSar); return; }
    if (T.sira.length === 1 && G.mod === "bolum" && G.no === 1 && balonBir("b2")) bantYaz(t("balon.b2"), "balon", 6);
    else if (bant.className !== "balon") bantYaz("");
    zorunluDenetle();
  }
  function korumaGeri(k) {   // korumalı tahta (bölüm 1-3, alıştırma): çıkmaz turu bitirmez, son çözülebilir duruma sarılır
    const T = G.T, n = nesil; zorunluDur();
    balonBir("b4"); const m = t("balon.b4"); bantYaz(m, "uyari", 3.2); canli(m); Ses.cikmaz();
    if (!azHareket()) { tahtaEl.classList.remove("sars"); void tahtaEl.offsetWidth; tahtaEl.classList.add("sars"); }
    sonra(() => { if (n !== nesil || !G || G.T !== T) return; SA.geriSar(T, k); tahtaGuncelle(); hudGuncelle(); }, 600);   // öğretici bölümlerde oyunun kendi geri sarımı deneme/yıldız maliyeti doğurmaz
  }
  function geriAl() {
    if (!G || !G.geriAl || !G.T || faz !== "oyun") return;
    const kayipta = G.durum === "kayip" && G.T.durum === "cikmaz";
    if (!(G.durum === "oyun" || kayipta) || (kayipta && kilitli()) || !SA.geriAl(G.T)) return;
    if (kayipta) { G.durum = "oyun"; seritKapat(); tahtaEl.classList.remove("kayip", "yakin", "geri"); tahtaEl.querySelectorAll(".hata").forEach(e => e.classList.remove("hata")); }
    denemeArt(); Ses.tik(); tahtaGuncelle(); hudGuncelle(); bantYaz(""); zorunluDenetle();
  }
  function ipucuIste() {
    if (!G || faz !== "oyun" || G.durum !== "oyun" || !G.T || G.T.durum !== "oyun" || G.ipHak <= 0 || seritSoru) return;
    const T = G.T;
    if (!SA.kazanilabilir(T)) {   // yol kapanmış: hak harcanmadan sorulur
      const k = SA.geriSarHedef(G.tahta, T.sira);
      seritSoru = true;
      seritGoster('<p class="s2">' + esc(t("oyun.ipucuDon", { n: k + 1 })) + '</p><div class="dg">' + dg("ipDon", "↩ " + esc(t("oyun.don"))) + dg("ipVazgec", esc(t("oyun.vazgec")), "ikinci") + "</div>", "soru");
      return;
    }
    const i = SA.ipucuAl(T); if (i < 0) return;
    ipucuHarca(); G.vurgu = i; tahtaGuncelle(); Ses.parlak();
    if (!T.sira.length) bantYaz(t("oyun.ipucuBasla"), "balon", 2.5);
    const n = nesil; sonra(() => { if (n === nesil && G && G.vurgu === i) { G.vurgu = -1; tahtaGuncelle(); } }, 1500);
  }
  function ipucuHarca() {
    G.ipHak--; G.ipucu++; G.T.ipucu++;
    if (G.mod === "gunluk" && yazilir()) { const g = S.gunluk[G.ayar.gun]; if (g) { g.ip = 1; kaydet(); } }
    if (yazilir()) ic("ol", "ipucu", {});
    araclarGuncelle();
  }
  function ipucuDon() {
    if (!seritSoru || !G || !G.T) return;
    seritKapat(); const k = SA.geriSarHedef(G.tahta, G.T.sira);
    SA.geriSar(G.T, k); ipucuHarca(); denemeArt(); tahtaGuncelle(); hudGuncelle(); zorunluDenetle();
  }

  // ---------- kayıp ----------
  function kayip(tur, yasakTas, oz) {
    const T = G.T, th = G.tahta, n = th.n, a = T.sira.length, kalan = T.kalan, no = G.no;
    if (tur === "sure") SA.sureBitti(T);
    G.durum = "kayip"; G.kilit = simdi() + 400; zorunluDur(); clearTimeout(bantZ);
    const hata = tur === "sure" ? { k: -1, neden: "yok" } : SA.hataHamlesi(th, T.sira, yasakTas);
    const yakin = kalan <= 2 && tur !== "sure";
    let enIyi = false;
    if (yakin) G.yakin = true;
    if (hata.neden === "olu" && hata.k === 0 && (G.mod === "bolum" || G.mod === "gunluk")) G.olu.add(T.sira[0]);
    if (yazilir()) {
      S.ist.tahta++; S.ist[tur] = (S.ist[tur] || 0) + 1; if (yakin) S.ist.yakin++;
      if (G.mod === "bolum" && !S.y[no]) {
        const e = S.en[no] || (S.en[no] = { a: 0, sn: 0, d: 0 });
        if (a > e.a) { enIyi = e.a > 0; e.a = a; }
      } else if (G.mod === "gunluk") {
        const g = S.gunluk[G.ayar.gun]; gunlukB(a);
        if (g && hata.neden === "olu" && hata.k === 0) { if (!Array.isArray(g.ol)) g.ol = []; if (g.ol.indexOf(T.sira[0]) < 0 && g.ol.length < 14) g.ol.push(T.sira[0]); }
      }
      kaydet();
    }
    if (tur === "yasak") Ses.yasak(); else if (yakin) Ses.neredeyse(); else Ses.cikmaz();
    titre([80, 50, 80]);
    // satırlar: 1 yakın-ıska ya da ne oldu · 2 skor (+ tahta rekoru) · 3 neden
    const ne = tur === "sure" ? t("kayip.sure") : tur === "cikmaz" ? t("kayip.cikmaz") : t("kayip.yasak" + OZ[oz || "renk"]);
    const l1 = yakin ? t(kalan === 1 ? "kayip.birTas" : "kayip.ikiTas") : ne + " " + t("kayip.kalan", { n: kalan });
    const l2 = t("kayip.skor", { a, b: n }) + (enIyi ? " · " + t("kayip.enIyi") : "");
    const l3 = [];
    if (tur === "cikmaz") l3.push(t("neden." + SA.cikmazNeden(th, T.mask, T.son)));
    if (hata.neden === "olu") l3.push(hata.k === 0 ? t("neden.oluIlk") : t("neden.olu", { n: hata.k + 1 }));
    if (tur === "yasak" && yakin) l3.push(ne);
    if (tur === "cikmaz" && G.mod === "bolum" && no >= 4 && hata.neden !== "olu" && balonBir("b5")) l3.push(t("balon.b5"));   // neden.olu zaten "yol kapandı" diyor: aynı cümle iki kez yazılmaz
    G.sonL1 = l1; canli(l1 + " " + l2 + " " + l3.join(" "));
    bantYaz("");
    // kalanlar kırmızı yanıp söner; geri sarım: sıra numaraları görünür, hata hamlesi taşı çerçevelenir
    tahtaGuncelle();
    tahtaEl.classList.add("kayip"); if (yakin) tahtaEl.classList.add("yakin");
    if (hata.neden !== "yok") {
      tahtaEl.classList.add("geri");
      const hi = hata.neden === "olu" ? T.sira[hata.k] : yasakTas, he = hi >= 0 ? tasEl(hi) : null; if (he) he.classList.add("hata");
    }
    let dugmeler = "";
    if (G.mod === "serbest") {
      const r = SA.kosuSonuc(G.K, { kazandi: false });
      hudGuncelle();
      if (r.bitti) { kosuYaz(); const nn = nesil; sonra(() => { if (nn === nesil) serbestBitir(); }, 900); seritGoster('<p class="s1">' + esc(l1) + '</p><p class="s2">' + esc(l2) + '</p><p class="s3">' + l3.map(esc).join(" · ") + "</p>", "kayip"); return; }
      l3.unshift(t("oyun.canGitti"));
      dugmeler = dg("serbestSonraki", esc(t("oyun.sonraki")) + " ▶");
    } else {
      const geri = G.geriAl && tur === "cikmaz";
      dugmeler = (geri ? dg("geriAl", "↩ " + esc(t("oyun.geriAl"))) : "") + dg("yeniden", "↻ " + esc(t("oyun.yeniden")), geri ? "ikinci" : "") +
        (G.mod === "bolum" && yazilir() && !S.y[no] && G.deneme - 1 >= 8 ? dg("gec", esc(t("oyun.gec")), "ikinci") : "");
    }
    seritGoster('<p class="s1">' + esc(l1) + '</p><p class="s2">' + esc(l2) + "</p>" + (l3.length ? '<p class="s3">' + l3.map(esc).join(" · ") + "</p>" : "") + '<div class="dg">' + dugmeler + "</div>", "kayip");
    araclarGuncelle();
  }
  const kilitli = () => !!G && simdi() < G.kilit;
  function yeniden() {
    if (!G || !G.tahta || !G.T || faz !== "oyun" || G.mod === "serbest") return;
    if (G.durum === "kayip") { if (kilitli()) return; }
    else if (G.durum !== "oyun") return;
    else if (!G.T.sira.length && !G.T.yanlis) return;   // dokunulmamış tahta: sayılacak bir deneme yok
    else if (G.mod === "gunluk" && yazilir()) gunlukB(G.T.sira.length);
    G.yeniden++; denemeArt(); turSifirla(false);
  }
  function bolumGec() {
    if (!G || G.mod !== "bolum" || !yazilir() || kilitli()) return;
    const no = G.no;
    S.y[no] = Math.max(S.y[no] || 0, 1); S.gec[no] = 1; delete S.den[no]; olBellek.delete(no);
    if (no === S.max) S.max = Math.min(SA.TOPLAM_BOLUM, no + 1); if (no >= SA.TOPLAM_BOLUM) S.bitti120 = true;
    S.seri = 0; S.gorulen.ogr = 1; kaydet();
    cekFlush({ no, yildiz: 1, ipucu: 1, hamle: G.deneme, sure: 0 }); ic("yenile"); ic("bekle", false);
    if (no < SA.TOPLAM_BOLUM) basla({ mod: "bolum", no: no + 1 }); else menuAc();
  }

  // ---------- kazanma ----------
  function zincirGoster() { tahtaGuncelle(); tahtaEl.classList.add("zincir"); }
  function kazan() {
    const T = G.T, th = G.tahta, n = th.n, no = G.no, uyg = G.uyg, sn = Math.max(1, Math.round(uyg));
    G.durum = "kazandi"; zorunluDur(); bantYaz("");
    const temiz = G.deneme === 1 && T.yanlis === 0 && G.ipucu === 0, hizli = uyg <= th.hizliSn;
    const say = G.say, sayEkle = () => { if (temiz) say.temiz++; if (hizli) say.hizli++; if (th.D) say.uclu++; if (th.kor) say.isaretsiz++; };
    zincirGoster(); titre(40);
    if (G.mod === "serbest") { serbestKazan(temiz, sayEkle); return; }
    const gecikme = azHareket() ? 250 : 900, nn = nesil;
    if (G.mod === "alistirma") {
      Ses.kazan();
      sonra(() => { if (nn !== nesil) return; seritGoster('<p class="s1">' + esc(t("sonuc.bolumTamam")) + '</p><div class="dg">' + dg("alistirmaBitti", esc(t("oyun.alistirmaBitti")) + " ▶") + "</div>", "kazan"); }, gecikme);
      return;
    }
    let yildiz, bitis = null, ek = [], yeniEnIyi = false, sonrakiVar = false, eksik = "";
    if (G.mod === "gunluk") {
      const g = S.gunluk[G.ayar.gun], e = 3 + Math.floor(n / 4);
      if (G.dondur || !g) { yildiz = 0; ek.push(t("sonuc.tekrarNot")); }
      else {
        yildiz = SA.yildizHesapla({ mod: "gunluk", deneme: G.deneme, ipucu: g.ip ? 1 : 0, n });
        gunlukB(n); g.bitti = 1; g.sn = sn; g.d = G.deneme; S.ist.tahta++; S.ist.kazan++; S.ist.bolum++; sayEkle(); if (G.yakin) say.donus++;
        kaydet();
        bitis = { no: G.ayar.cekNo || 1, yildiz, ipucu: g.ip ? 1 : 0, hamle: G.deneme, sure: sn, gunluk: G.ayar.gun };
        if (yildiz < 3) eksik = t("sonuc.neden.gunluk", { n: e });
      }
    } else {
      const erken = no <= 3;   // ilk 3 bölüm kuralı öğretir: hız yıldızı yok, yıldız yalnız yanlış dokunuş ve ipucuna bağlı
      yildiz = SA.yildizHesapla({ mod: "bolum", deneme: erken ? 1 : G.deneme, uygSn: erken ? 0 : uyg, hizliSn: th.hizliSn, ipucu: G.ipucu, rahat: G.rahat, n });
      if (erken && T.yanlis > 0) yildiz = Math.min(yildiz, 2);
      if (G.rahat) eksik = t("sonuc.neden.rahat"); else if (G.ipucu > 0) eksik = t("sonuc.neden.ipucu"); else if (erken) eksik = T.yanlis > 0 ? t("sonuc.neden.yanlis") : ""; else if (G.deneme > 2) eksik = t("sonuc.neden.deneme"); else if (!hizli) eksik = t("sonuc.neden.hizli", { n: th.hizliSn });
      if (yildiz >= 3) eksik = "";
      if (erken && yildiz >= 3 && !G.misafir) ek.push("✨ " + t("sonuc.hicYanlis"));
      if (!G.misafir) {
        const eski = S.y[no] || 0, ilkKez = !eski, oncekiSeri = S.seri;
        S.y[no] = Math.max(eski, yildiz);
        if (no === S.max) S.max = Math.min(SA.TOPLAM_BOLUM, no + 1);
        if (no >= SA.TOPLAM_BOLUM) S.bitti120 = true;
        const e = S.en[no] || (S.en[no] = { a: 0, sn: 0, d: 0 });
        if (!ilkKez && ((e.sn > 0 && sn < e.sn) || (e.d > 0 && G.deneme < e.d))) yeniEnIyi = true;
        e.sn = e.sn > 0 ? Math.min(e.sn, sn) : sn; e.d = e.d > 0 ? Math.min(e.d, G.deneme) : G.deneme; e.a = Math.max(e.a || 0, 0);
        delete S.den[no]; olBellek.delete(no);
        S.ist.tahta++; S.ist.kazan++; S.ist.bolum++; S.gorulen.ogr = 1;
        if (ilkKez) {
          if (G.deneme <= 2 && G.ipucu === 0) { S.seri++; S.enSeri = Math.max(S.enSeri, S.seri); if (S.seri >= 2) { ek.push("🔥 " + t("oyun.seriX", { n: S.seri })); Ses.seri(); } }
          else { if (oncekiSeri >= 2) ek.push(t("oyun.seriKirildi")); S.seri = 0; }
          sayEkle();
        }
        if (th.altin >= 0) {
          if (T.son === th.altin) { if (!S.altin[no]) { S.altin[no] = 1; S.boncuk = Math.min(1e7, S.boncuk + 2); say.altin++; ek.push("🥇 " + t("oyun.altin")); Ses.parlak(); } }
          else if (!S.altin[no]) ek.push(t("oyun.altinKacti"));
        }
        if (G.yakin) { ek.push("💪 " + t("oyun.geriDonus")); if (ilkKez) { S.boncuk = Math.min(1e7, S.boncuk + 1); say.donus++; } Ses.parlak(); }
        if (hizli && yildiz >= 3) ek.push("⚡ " + t("oyun.hizli"));
        kaydet();
        sonrakiVar = no < SA.TOPLAM_BOLUM;
      }
      bitis = { no, yildiz, ipucu: G.ipucu, hamle: G.deneme, sure: sn };
      if (G.misafir) bitis.misafir = true;
    }
    Ses.kazan(); if (yildiz >= 3) konfeti();
    G.bitis = bitis;
    sonra(() => {
      if (nn !== nesil || !G) return;
      // pencere sırası: önce oyun kaydı (yukarıda), sonra şerit görünür, SONRA çekirdek olayları + bekle(false)
      const yz = yildiz ? '<div class="yildizlar" role="img" aria-label="' + esc(t("sonuc.yildiz") + ": " + yildiz + "/3") + '">' + [0, 1, 2].map(i => '<i class="' + (i < yildiz ? "ac" : "") + '">★</i>').join("") + "</div>" : "";
      const bilgi = "⏱ " + sureMetni(sn) + " · ↻ " + G.deneme + (yeniEnIyi ? " · " + t("sonuc.yeniEnIyi") : "");
      let dugmeler;
      if (G.mod === "gunluk") dugmeler = dg("paylas", "📤 " + esc(t("sonuc.paylas"))) + dg("menu", esc(t("sonuc.menu")), "ikinci") + dg("tekrarOyna", "↻", "ikinci dar");
      else dugmeler = (sonrakiVar ? dg("sonraki", esc(t("oyun.sonraki")) + " ▶") : dg("menu", esc(t("sonuc.menu")))) + dg("tekrarOyna", "↻", "ikinci dar") + (sonrakiVar ? "" : "");
      seritGoster('<p class="s1">' + esc(t(G.mod === "gunluk" ? "sonuc.gunTamam" : "sonuc.bolumTamam")) + "</p>" + yz + '<p class="s2">' + esc(bilgi) + "</p>" +
        (ek.length ? '<p class="s2">' + ek.map(esc).join(" · ") + "</p>" : "") + (eksik ? '<p class="s3">' + esc(eksik) + "</p>" : "") + '<div class="dg">' + dugmeler + "</div>", "kazan");
      serit.querySelectorAll(".dg .dugme").forEach(b => { b.setAttribute("aria-label", b.dataset.a === "tekrarOyna" ? t("sonuc.yenidenOyna") : b.textContent); });
      canli(t(G.mod === "gunluk" ? "sonuc.gunTamam" : "sonuc.bolumTamam"));
      G.bitis = null;
      if (bitis) { cekFlush(bitis); if (G.mod === "bolum" && !G.misafir) bekleyenKart = true; ic("yenile"); }   // bilgi kartı şeridi örtmesin: bir sonraki tahta açılınca / menüye dönünce gösterilir
      ic("bekle", false);
      if (sonrakiVar) uretIste("b" + (no + 1), () => SA.bolumUretici(no + 1), null, false);   // sonraki tahta boşta önceden üretilir
    }, gecikme);
  }
  function cekFlush(bitis) {
    if (!G || G.misafir && !bitis || G.mod === "alistirma" || G.dondur) return;
    if (!G.misafir) {
      const s = G.say;
      ["tas", "temiz", "hizli", "uclu", "isaretsiz", "donus", "altin"].forEach(k => { if (s[k] > 0) { ic("ol", k, { miktar: s[k] }); if (k === "tas") S.ist.tas += s[k]; else S.sayac[k] = (S.sayac[k] || 0) + s[k]; s[k] = 0; } });
      if (G.yeniden > 0 && !G.tekrarGitti) { G.tekrarGitti = true; ic("ol", "tekrar", {}); }
      kaydet();
    }
    if (bitis) ic("ol", "bolumBitti", bitis);
  }
  const KART_SIRA = [["kural", 2], ["plan", 6], ["cogunluk", 23], ["daryol", 43], ["uclu", 63], ["isaretsiz", 83]];
  function sunKart() {   // bekleyen çekirdek bilgi kartı: şerit kapandıktan sonra (yeni tahta hazır ya da menü), en çok bir kez
    if (!bekleyenKart) return; bekleyenKart = false;
    ic("bekle", false); kartTetik(); if (faz !== "menu") ic("bekle", true);
  }
  function kartTetik() {
    try {
      const d = ic("durum"), gor = (d && d.kart) || {}, en = S.bitti120 ? SA.TOPLAM_BOLUM : S.max - 1;
      for (const [id, esik] of KART_SIRA) if (en >= esik && !gor[id]) { ic("ol", "mekanik", { id }); break; }
    } catch (e) {}
  }

  // ---------- serbest koşu ----------
  function serbestKazan(temiz, sayEkle) {
    const K = G.K, th = G.tahta, nn = nesil, oncekiTur = K.tur;
    const r = SA.kosuSonuc(K, { kazandi: true, n: th.n, kalanSn: G.kalan, temiz: G.T.yanlis === 0 && G.ipucu === 0, ipucu: G.ipucu > 0 });
    sayEkle(); S.ist.tahta++; S.ist.kazan++; kaydet();
    hudGuncelle();
    if (r.turTamam) { bantYaz(t("oyun.turTamam", { n: oncekiTur }) + " · +" + (r.puan + r.bonus), "iyi"); Ses.seri(); Ses.can(0); } else { bantYaz("+" + r.puan + (K.seri >= 2 ? " · ×" + SA.carpan(K.seri) : ""), "iyi"); }
    const o = { lv0: K.lv0, uclu: K.uclu, isaretsiz: K.isaretsiz, kayip: K.kayip };
    uretIste("s" + K.bas + "|" + K.k + "|" + K.kayip, () => SA.serbestUretici(K.bas, K.k, o), null, true);   // yeni tahta zincir gösterisi sırasında üretilir
    sonra(() => { if (nn === nesil) basla({ mod: "serbest", K, say: G.say }); }, azHareket() ? 500 : 1000);
  }
  function serbestSonraki() { if (!G || G.mod !== "serbest" || G.durum !== "kayip" || kilitli() || G.K.bitti) return; basla({ mod: "serbest", K: G.K, say: G.say }); }
  // Koşu biter bitmez (can 0) rekor + istatistik EŞZAMANLI yazılır: 900 ms'lik şerit penceresinde menüye çıkış ya da sekme kapanışı veri kaybettirmez.
  function kosuYaz() {
    const K = G.K; if (K.yazildi) return; K.yazildi = true; G.yeniRekor = false;
    S.ist.serbestKosu++; if (K.puan > S.rekor) { S.rekor = K.puan; G.yeniRekor = K.puan > 0; } S.enTur = Math.max(S.enTur, K.tur - 1); kaydet();
  }
  function serbestBitir() {
    const K = G.K; kosuYaz(); const yeniRekor = !!G.yeniRekor;
    G.durum = "sonuc";
    cekFlush(null); ic("yenile");
    tahtaEl.classList.remove("geri");
    seritGoster('<p class="s1">' + esc(t("sonuc.serbestBitti")) + (yeniRekor ? " · " + esc(t("sonuc.yeniRekor")) : "") + '</p><p class="s2">' + esc(t("sonuc.puan")) + ": " + K.puan + " · " + esc(t("sonuc.tur")) + ": " + (K.tur - 1) + " · " + esc(t("sonuc.tahta")) + ": " + K.tahta + "</p>" +
      '<div class="dg">' + dg("serbest", "↻ " + esc(t("sonuc.yenidenOyna"))) + dg("menu", esc(t("sonuc.menu")), "ikinci") + "</div>", "kayip");
    if (yeniRekor) konfeti();
    ic("bekle", false); araclarGuncelle();
  }

  // ---------- duraklat ----------
  function duraklat() {
    if (faz !== "oyun" || !G || !G.T || G.durum !== "oyun") return;
    faz = "dur"; Ses.askiya();
    kap.classList.toggle("bulanik", G.ilk && G.sureli);   // ilk dokunuştan önce, rahat kipte ve günlükte tahta gizlenmez
    panel("<h2>" + esc(t("duraklat.baslik")) + '</h2><p class="alt">' + esc(t(G.tahta.D ? "oyun.kuralUclu" : "oyun.kuralTam")) + "</p>" + dg("devamEt", esc(t("duraklat.devam"))) +
      (G.mod === "serbest" ? "" : dg("bastan", esc(t("duraklat.yeniden")), "ikinci")) + dg("kosuMenu", esc(t("duraklat.menu")), "ikinci") + dg("erisim", "♿ " + esc(t("menu.erisim")), "ikinci kucuk"), '[data-a="devamEt"]', true);
  }
  function devamEt() { if (faz !== "dur" && faz !== "kart") return; panelKapat(); kap.classList.remove("bulanik"); faz = "oyun"; Ses.baslat(); araclarGuncelle(); sunKart(); }
  function kosudanCik() {
    if (G && G.mod === "serbest" && G.K && !G.K.bitti && !G.K.yazildi && (G.K.tahta > 0 || G.K.kayip > 0) && yazilir()) { S.ist.serbestKosu++; if (G.K.puan > S.rekor) S.rekor = G.K.puan; S.enTur = Math.max(S.enTur, G.K.tur - 1); }
    if (G && G.mod === "gunluk" && yazilir() && G.durum === "oyun" && G.T && G.T.sira.length) gunlukB(G.T.sira.length);
    if (G) { cekFlush(G.bitis || null); G.bitis = null; if (!G.misafir && G.mod !== "alistirma") ic("yenile"); }
    if (!S.gorulen.ogr) S.gorulen.ogr = 1;
    kaydet(); menuAc(); sunKart();
  }

  // ---------- giriş ----------
  function birincil() { const b = serit.querySelector(".dg .dugme"); if (b) b.click(); }
  function eylem(a, b) {
    if (a === "oyna") bolumAc(S.max, {});
    else if (a === "serbest") basla({ mod: "serbest" });
    else if (a === "nasil") { if (window.SAOG) SAOG.nasil(0, k => { if (k === "bitir") bolumAc(sinir(S.max, 1, SA.TOPLAM_BOLUM)); else menuAc(); }); }
    else if (a === "demo") { if (window.SAOG) SAOG.demo(); }
    else if (a === "ayar") ayarPaneli();
    else if (a === "menuyeDon") menuAc();
    else if (a === "ses") { sesYaz(!S.ay.ses); ic("cekAyarla", "ses", !!S.ay.ses); ayarPaneli(); }
    else if (a === "tit") { S.ay.tit = S.ay.tit ? 0 : 1; kaydet(); if (S.ay.tit) titre(30); ayarPaneli(); }
    else if (a === "rahat") { S.ay.rahat = S.ay.rahat ? 0 : 1; kaydet(); ayarPaneli(); }
    else if (a === "dilSec") { if (SADil.ayarla(b.dataset.v)) { guncelleMetinler(); ic("dilDegisti"); ayarPaneli(); } }
    else if (a === "erisim") ic("ac", "ayarlar");
    else if (a === "devamEt" || a === "anladim") devamEt();
    else if (a === "bastan") { devamEt(); yeniden(); }
    else if (a === "kosuMenu" || a === "menu") kosudanCik();
    else if (a === "yeniden") yeniden();
    else if (a === "geriAl") geriAl();
    else if (a === "gec") bolumGec();
    else if (a === "serbestSonraki") serbestSonraki();
    else if (a === "sonraki") { if (G && G.mod === "bolum") bolumAc(G.no + 1, {}); }
    else if (a === "tekrarOyna") { if (G) basla(Object.assign({}, G.ayar, { K: null, say: null })); }
    else if (a === "alistirmaBitti") { S.gorulen.balon.y_uclu = 1; kaydet(); const f = G && G.ayar.sonra; if (f) f(); else menuAc(); }
    else if (a === "ipDon") ipucuDon();
    else if (a === "ipVazgec") seritKapat();
    else if (a === "paylas") gunlukPaylas();
  }
  function gunlukPaylas() {
    try {
      const C = Cekicilik, a = G.ayar.gun;
      C.paylas(C.paylasimMetni(a) + "\n" + SA.denemeSatirlari(S.gunluk[a], G.tahta.n), C.baglantiUret({ gun: a }));
    } catch (e) {}
  }
  function altKur() {
    const tikla = e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      const a = b.dataset.a;
      if (e.detail > 0 && G && G.durum === "kayip" && kilitli() && (a === "yeniden" || a === "geriAl" || a === "gec" || a === "serbestSonraki")) return;   // kayıp anındaki dokunuşun hayalet tıklaması
      audio(); Ses.tik(); eylem(a, b);
    };
    katman.addEventListener("click", tikla); serit.addEventListener("click", tikla);
    let isaretci = null;
    tahtaEl.addEventListener("pointerdown", e => {
      if (e.isPrimary === false) return;                       // çoklu dokunuşta yalnız ilk işaretçi
      if (e.pointerType === "mouse" && e.button !== 0) return;
      audio(); document.body.classList.remove("klavye"); isaretci = e.pointerId;
      if (!G || faz !== "oyun") return;
      if (G.durum === "kayip") { e.preventDefault(); if (kilitli()) return; if (G.mod === "serbest") serbestSonraki(); else yeniden(); return; }
      const b = e.target.closest(".tas"); if (!b) return;
      e.preventDefault(); dokunTas(+b.dataset.i);
    });
    tahtaEl.addEventListener("click", e => {   // klavye/ekran okuyucu: Enter ve Boşluk tıklama üretir (fare/dokunma pointerdown ile işlendi)
      const b = e.target.closest(".tas"); if (!b || e.detail !== 0) return; audio();
      if (G && G.durum === "kayip") return;
      dokunTas(+b.dataset.i);
    });
    $("b-ipucu").addEventListener("click", () => { audio(); ipucuIste(); });
    $("b-geri").addEventListener("click", () => { audio(); geriAl(); });
    $("b-yeniden").addEventListener("click", () => { audio(); yeniden(); });
    $("b-dur").addEventListener("click", () => { audio(); duraklat(); });
    $("b-ana").addEventListener("click", e => {
      if (faz === "menu") return;   // menüde: ana sayfaya gider
      e.preventDefault(); audio();
      if (faz === "demo") { ogDur(); demoFaz(false); menuAc(); } else kosudanCik();
    });
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key, kk = k.length === 1 ? k.toLowerCase() : k;
      if (panelAcik()) { if (k === "Tab") odakTuzagi(e); return; }
      if (faz !== "oyun" || !G) return;
      document.body.classList.add("klavye");
      const dugmede = document.activeElement && (document.activeElement.tagName === "BUTTON" || document.activeElement.tagName === "A") && !document.activeElement.classList.contains("tas");
      if (G.durum === "kayip") {
        if (kk === "z" || k === "Backspace") { geriAl(); e.preventDefault(); }
        else if (kk === "r" || ((k === "Enter" || k === " ") && !dugmede)) { e.preventDefault(); if (kilitli()) return; if (G.mod === "serbest") { if (G.K.bitti) return; serbestSonraki(); } else yeniden(); }
        return;
      }
      if (G.durum === "kazandi" || G.durum === "sonuc") { if (k === "Enter" && !dugmede && seritAcik()) { birincil(); e.preventDefault(); } return; }
      if (G.durum !== "oyun") return;
      if (seritSoru) { if (k === "Escape") { seritKapat(); e.preventDefault(); } else if (k === "Enter" && !dugmede) { birincil(); e.preventDefault(); } return; }
      if (kk === "r") { yeniden(); e.preventDefault(); }
      else if (kk === "h") { audio(); ipucuIste(); }
      else if (kk === "z" || k === "Backspace") { geriAl(); e.preventDefault(); }
      else if (kk === "p" || k === "Escape") { duraklat(); e.preventDefault(); }
      else if (k.indexOf("Arrow") === 0) { okGez(k); e.preventDefault(); }
    });
    katman.addEventListener("keydown", e => {
      if (e.key === "Tab") odakTuzagi(e);
      else if (e.key === "Escape") {
        if (faz === "dur" || faz === "kart") { devamEt(); e.stopPropagation(); }
        else if (faz === "menu" && katman.querySelector('[data-a="menuyeDon"]')) { menuAc(); e.stopPropagation(); }
      }
    });
    document.addEventListener("pointerdown", () => document.body.classList.remove("klavye"), true);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { if (faz === "oyun" && G && G.durum === "oyun" && G.ilk && G.sureli) duraklat(); Ses.askiya(); } else sonTs = 0; });
  }
  function okGez(k) {   // gezici tabindex: boş ve toplanmış hücreler atlanır
    const th = G.tahta, T = G.T, a = document.activeElement;
    let hc = a && a.classList && a.classList.contains("tas") ? +a.dataset.h : -1;
    const acik = h => { const i = th.hucre[h]; return i >= 0 && !(T.mask >>> i & 1); };
    if (hc < 0) { for (let h = 0; h < th.hucre.length; h++) if (acik(h)) { odakla(th.hucre[h]); return; } return; }
    const dr = k === "ArrowUp" ? -1 : k === "ArrowDown" ? 1 : 0, dc = k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0;
    let r = Math.floor(hc / th.K), c = hc % th.K;
    for (let n = 0; n < 4; n++) {
      r += dr; c += dc;
      if (r < 0 || r >= th.R || c < 0 || c >= th.K) break;
      if (acik(r * th.K + c)) { odakla(th.hucre[r * th.K + c]); return; }
    }
    // aynı yönde açık hücre yoksa en yakın açık hücre (satır/sütun önceliğiyle)
    let en = -1, enU = 1e9; const r0 = Math.floor(hc / th.K), c0 = hc % th.K;
    for (let h = 0; h < th.hucre.length; h++) {
      if (!acik(h) || h === hc) continue;
      const rr = Math.floor(h / th.K) - r0, cc = h % th.K - c0;
      if ((dr && rr * dr <= 0) || (dc && cc * dc <= 0)) continue;
      const u = Math.abs(rr) * (dr ? 1 : 3) + Math.abs(cc) * (dc ? 1 : 3); if (u < enU) { enU = u; en = h; }
    }
    if (en >= 0) odakla(th.hucre[en]);
  }
  function odakla(i) { tahtaEl.querySelectorAll(".tas").forEach(b => { b.tabIndex = +b.dataset.i === i ? 0 : -1; }); const b = tasEl(i); if (b) { try { b.focus({ preventScroll: true }); } catch (e) {} } }
  function odakTuzagi(e) {
    const p = katman.firstChild; if (!p) return;
    const l = [...p.querySelectorAll("button, a[href]")].filter(x => !x.disabled && x.getClientRects().length); if (!l.length) return;
    const a = l.indexOf(document.activeElement);
    if (e.shiftKey && a <= 0) { l[l.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && (a < 0 || a === l.length - 1)) { l[0].focus(); e.preventDefault(); }
  }
  function ogDur() { try { if (window.SAOG && SAOG.dur) SAOG.dur(); } catch (e) {} }
  function demoFaz(b) {
    if (b) { nesil++; zamanTemizle(); G = null; seritKapat(); panelKapat(); kap.classList.add("gizli"); faz = "demo"; ic("bekle", true); }
    else { faz = "menu"; ic("bekle", false); }
    ekranDuzeni();
  }

  // ---------- çekirdek giriş noktaları ----------
  function bolumAc(no, o) {
    o = o || {};
    const n = Math.floor(Number(no));
    if (!Number.isFinite(n) || n < 1 || n > SA.TOPLAM_BOLUM) return;   // kapsam dışı: hiçbir şey yapılmaz
    ic("kapat"); audio();
    if (n > S.max) { if (o.kaynak === "baglanti") basla({ mod: "bolum", no: n, misafir: true }); else basla({ mod: "bolum", no: Math.min(S.max, SA.TOPLAM_BOLUM) }); return; }
    basla({ mod: "bolum", no: n });   // çekirdeğin misafir bayrağı yok sayılır: açılmış bölüm normal oynanır
  }
  function gunlukBaslat(b) {
    if (!b || !b.anahtar) return;
    ic("kapat"); audio();
    const kartGerek = !S.gorulen.balon.y_uclu;
    const asil = kart => basla({ mod: "gunluk", gun: b.anahtar, tohum: b.tohum >>> 0, hg: sinir(Math.floor(b.haftaGunu) || 0, 0, 6), cekNo: b.no, gecmis: !!b.gecmis, uclKart: !!kart });
    if (kartGerek && S.max < 61) basla({ mod: "alistirma", uclKart: true, sonra: () => asil(false) });   // üç özellik alıştırması: günlükten önce bir kez
    else asil(kartGerek);
  }
  function boot() {
    SADil.baslat(); guncelleMetinler(); ekranDuzeni();
    const linkli = /[?&](bolum|gun)=/.test(location.search);
    if (!S.gorulen.ogr && !linkli) basla({ mod: "bolum", no: 1 });   // ilk açılış: öğretici ve menü yok, doğrudan bölüm 1
    else menuAc();
    requestAnimationFrame(dongu);
  }

  altKur();
  const SAIC = {
    S: () => S, kaydet, t, esc, dil: () => SADil.kod(), basla, bolumAc, gunlukBaslat, sesCal, audio, ayarDegisti, sesYaz, kayit: () => S, menu: menuAc, boot,
    SFX: Ses, panel, panelKapat, panelAcik, renkKoru, kalin, azHareket, titre, guncelleMetinler, ayarPaneli, faz: () => faz, demoFaz, yerlestir,
    susDegisti: tak => { const l = Object.keys(tak || {}).map(y => tak[y] && tak[y].emoji).filter(Boolean); $("ust-baslik").dataset.sus = l.join(" "); },
    ogrBitti: () => { if (!S.gorulen.ogr) { S.gorulen.ogr = 1; kaydet(); } },
    _test: {
      durum: () => ({ faz, mod: G && G.mod, no: G && G.no, durum: G && G.durum, deneme: G && G.deneme, ilk: G && G.ilk, kalan: G && G.kalan, uyg: G && G.uyg, sureli: G && G.sureli, ipHak: G && G.ipHak,
        toplanan: G && G.T ? G.T.sira.length : 0, yanlis: G && G.T ? G.T.yanlis : 0, kilitli: kilitli(), serit: seritAcik(), bant: bant.textContent, misafir: G && G.misafir, can: G && G.K ? G.K.can : null, tur: G && G.K ? G.K.tur : null }),
      G: () => G, T: () => (G ? G.T : null), tahta: () => (G ? G.tahta : null), ozet: () => (G && G.tahta ? SA.ozet(G.tahta) : null), hazir: () => !!(G && G.T),
      dokun: i => dokunTas(i), yeniden, geriAl, ipucu: ipucuIste, duraklat, devamEt,
      sureIlerle: sn => ilerlet(Math.max(0, Number(sn) || 0)),
      cozum() {   // etkin durumdan gömülü çözümle (gerekirse baştan) kazanır; dokunuş sayısını döner
        if (!G || !G.T || G.durum !== "oyun") return 0;
        if (G.T.sira.length) { SA.geriSar(G.T, 0); tahtaGuncelle(); }
        let s = 0; for (const i of G.tahta.cozum) { if (!G || G.durum !== "oyun") break; dokunTas(i); s++; }
        return s;
      },
      cikmazaSok() {   // çıkmaza giden bir sıra bulup oynar (yoksa false)
        if (!G || !G.T || G.durum !== "oyun") return false;
        const th = G.tahta, n = th.n; let yol = null;
        const ara = (mask, son, sira) => {
          if (yol) return;
          const ser = []; for (let i = 0; i < n; i++) if (!(mask >>> i & 1) && (son < 0 || SA.uyum(th.tas[son], th.tas[i], th.D))) ser.push(i);
          if (!ser.length) { if (sira.length < n) yol = sira.slice(); return; }
          for (const i of ser) { sira.push(i); ara(mask | 1 << i, i, sira); sira.pop(); if (yol) return; }
        };
        ara(0, -1, []);
        if (!yol) return false;
        SA.geriSar(G.T, 0); for (const i of yol) dokunTas(i);
        return true;
      },
      bellek: () => [...bellek.keys()], isler: () => [...isler.keys()], kilitBitir: () => { if (G) G.kilit = 0; }, olu: () => (G ? [...G.olu] : [])
    }
  };
  window.SAIC = SAIC;
})();

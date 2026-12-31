"use strict";
// Yörünge Sekmesi · arayüz, döngü, ses, giriş ve kayıt yazımı. Kurallar mantik.js içindedir (saf, testli); çizim ciz.js.
// Çekirdek bağlantısı cekim.js, öğretici + örnek oynama ogretici.js. Dışa açılan tek nesne: window.YSIC.
// Fazlar: menu | oyun | dur | olum (bitti → şerit çıkana dek) | sonuc (şerit açık) | demo.
(function () {
  const YS = window.YS, Ciz = window.YSCiz, KEY = YS.KAYIT_ANAHTAR, ADIM = YS.ADIM, KILIT = 250;
  const ACILIS_LINK = /[?&](bolum|gun)=/.test(location.search);
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk ham metin ilk kaydetmede -bozuk anahtarına bir kez saklanır) ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  const yuklenen = YS.kayitOku(depo, KEY);
  let S = yuklenen.kayit, bozukHam = yuklenen.bozuk;
  function kaydet() {
    try {
      if (bozukHam != null) {   // bozuk ham metin hiçbir zaman ezilmez: ilk yuva doluysa ikinci, o da doluysa en eski yedek yerine ikinci yuva yenilenir
        if (depo.getItem(KEY + "-bozuk") == null) depo.setItem(KEY + "-bozuk", bozukHam); else depo.setItem(KEY + "-bozuk-2", bozukHam);
        bozukHam = null;
      }
      depo.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }

  // ---------- dil / erişilebilirlik ----------
  YSDil.baslat();
  const t = (k, p) => YSDil.t(k, p);
  const kok = document.documentElement;
  const cls = c => kok.classList.contains(c);
  const renkKoru = () => cls("ck-renk-koru");
  const azHareket = () => cls("ck-az-hareket") || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const yaziOlcek = () => (cls("ck-buyuk-yazi") ? 1.18 : 1);
  const ic = (f, ...a) => { try { return typeof YSIC[f] === "function" ? YSIC[f](...a) : undefined; } catch (e) { return undefined; } };   // çekirdek köprüsü (cekim.js ekler)

  // ---------- ses (WebAudio sentezi; harici dosya yok) ----------
  const DIZI = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51], AKTAR = [0, 5, 7];
  const Ses = {
    ac: null, mg: null, izin: false, gb: null,
    baslat() {
      if (!this.izin) return;
      if (!this.ac) { try { const C = window.AudioContext || window.webkitAudioContext; this.ac = new C(); this.mg = this.ac.createGain(); this.mg.gain.value = .5; this.mg.connect(this.ac.destination); } catch (e) { this.ac = null; } }
      if (this.ac && this.ac.state === "suspended" && !document.hidden) this.ac.resume().catch(() => {});
    },
    askiya() { if (this.ac && this.ac.state === "running") this.ac.suspend().catch(() => {}); },
    ton(f, d, tip, v, gec, kay) {
      if (!this.ac || !S.ay.ses) return;
      const a = this.ac, o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (gec || 0);
      o.type = tip || "sine"; o.frequency.setValueAtTime(f, t0); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, kay), t0 + d);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .1, t0 + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(this.mg); o.start(t0); o.stop(t0 + d + .02);
    },
    fis(d, v) {   // gürültü fısıltısı
      if (!this.ac || !S.ay.ses) return;
      const a = this.ac;
      if (!this.gb) { this.gb = a.createBuffer(1, a.sampleRate * .3, a.sampleRate); const k = this.gb.getChannelData(0); for (let i = 0; i < k.length; i++) k[i] = Math.random() * 2 - 1; }
      const s = a.createBufferSource(), g = a.createGain(), t0 = a.currentTime; s.buffer = this.gb;
      g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); s.connect(g); g.connect(this.mg); s.start(t0); s.stop(t0 + d);
    },
    tik() { this.ton(880, .04, "square", .04); },
    firlat() { this.ton(300, .12, "sine", .08, 0, 720); this.fis(.09, .035); },
    yakala(e, sayi) {
      const f = DIZI[sayi % 8] * Math.pow(2, AKTAR[Math.floor(sayi / 8) % 3] / 12), d = Math.max(.07, .17 - .012 * Math.min(8, e.akis || 0));
      this.ton(f, d, "triangle", .13);
      if (e.ipek) {
        const okt = e.alev ? 2 : 1, ar = Math.max(.03, .075 - .008 * e.ipekSeri);
        this.ton(f * 1.5 * okt, d, "sine", .09, .04); this.ton(f * 4, .05, "sine", .03, .02);
        for (let k = 0; k < Math.min(4, e.ipekSeri); k++) this.ton(f * okt * [1.25, 1.5, 2, 2.5][k], .07, "sine", .05, .08 + k * ar);
      }
    },
    kalkanKazan() { this.ton(784, .14, "sine", .1); this.ton(1175, .26, "sine", .1, .1); },
    kalkan() { this.fis(.25, .06); this.ton(196, .32, "sine", .12, 0, 130); },
    kacti() { this.ton(520, .38, "triangle", .11, 0, 130); },
    carp() { this.ton(110, .28, "sawtooth", .14, 0, 60); this.fis(.12, .06); },
    yakitTik() { this.ton(1250, .03, "square", .03); },
    esik() { [659, 784, 1047].forEach((f, i) => this.ton(f, .15, "triangle", .1, i * .09)); },
    rekor() { this.ton(1319, .4, "sine", .1); this.ton(1568, .5, "sine", .07, .12); },
    tamam() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.ton(f, .2, "triangle", .1, i * .1)); }
  };
  function audio() { Ses.izin = true; Ses.baslat(); }
  function sesCal(tur) {
    if (!Ses.izin) return; Ses.baslat();
    if (tur === "hata") Ses.kacti(); else if (tur === "kazan" || tur === "sandik") Ses.esik(); else Ses.tik();
  }
  function titre(p) {
    if (!S.ay.tit || azHareket() || typeof navigator === "undefined" || !navigator.vibrate) return;
    try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate(p); } catch (e) {}
  }

  // ---------- sahne: bir motor durumunu (E) bir çiziciye (R) bağlar; kamera, iz, ıska işaretleri, olay → görsel/ses ----------
  // Oyun, örnek oynama ve öğretici figürleri ayrı sahne kullanır.
  function kademeMetin(e) {
    if (e.neden === "carpti") return t("oyun.carpti");
    if (e.oto) return "⛽ " + t("oyun.yakitBitti");   // yakıt bitince "çok geç" denmez: tek rozet
    if (e.kademe === "kil") return t("oyun.kilPayi");
    if (e.kademe === "yakin") return t(e.zamanHata < 0 ? "oyun.erken" : "oyun.gec");
    if (e.kademe === "uzak") return t(e.zamanHata < 0 ? "oyun.cokErken" : "oyun.cokGec");
    return t("oyun.iska");
  }
  function sahneYeni(R, sec) {
    sec = sec || {};
    const Sh = { R, E: null, kam: { y: 0, y0: 0, y1: 0, t0: 0, sure: 0 }, izler: [], olum: null, isaret: null, hayalet: null, sonOlumI: -1, devirT: -1e9, kalkanT: 0, olumT: 0,
      mod: "bolum", no: 1, bolge: 0, rekorI: 0, seritH: 0, demo: !!sec.demo, sonZaman: 0, sesli: sec.sesli !== false, etiketli: sec.etiketli !== false };
    const olcek = () => Math.min(R.w / 100, R.h / 100) * (sec.buyut || 1);
    Sh.olcek = olcek;
    Sh.ekran = (x, y) => { const ol = olcek(); return { x: (R.w - 100 * ol) / 2 + x * ol, y: R.h - (y - Sh.kam.y) * ol }; };
    Sh.kamHedef = i => {   // bulunulan gezegen alttan %30'da; yörünge ve hedef halka tümüyle görünür
      const l = Sh.E.Z.l, A = l[Math.min(i, l.length - 1)], B = l[i + 1], H = R.h / olcek();
      let y = A.y - .3 * H; if (B) y = Math.max(y, B.y + B.Rh + 3 - H);
      return Math.min(y, A.y - A.ro - 4);
    };
    Sh.kur = (E, a) => { Object.assign(Sh, { E, izler: [], olum: null, isaret: null, devirT: -1e9, kalkanT: 0, seritH: 0 }, a || {}); R.temizle(); Sh.kamOtur(); };
    Sh.kamOtur = () => { const y = Sh.kamHedef(Sh.E.i); Sh.kam = { y, y0: y, y1: y, t0: 0, sure: 0 }; };
    Sh.et = o => { if (Sh.etiketli) R.etiket(o); };
    Sh.olay = (e, simdi) => {
      const E = Sh.E, l = E.Z.l, u = E.ucus, rk = renkKoru() ? "#ffb000" : null;
      if (e.t === "firlat") {
        if (Sh.sesli) Ses.firlat();
        Sh.isaret = null;
        // kamera hedefi fırlatma ANINDA belirlenir; kaydırma uçuş + oturma süresinde biter (ıskada kamera oynamaz)
        if (e.tur === "yakala") Sh.kam = { y: Sh.kam.y, y0: Sh.kam.y, y1: Sh.kamHedef(e.i + 1), t0: u.t0, sure: e.sure + YS.T_OTUR };
      } else if (e.t === "yakala") {
        const yol = u.hiz * u.r.t / 1000, x = u.px + u.vx * yol, y = u.py + u.vy * yol;
        Sh.izler.push({ x1: u.px, y1: u.py, x2: x, y2: y }); if (Sh.izler.length > 2) Sh.izler.shift();
        Sh.devirT = simdi;
        R.patlat(x, y, e.ipek ? 22 : 10, { renk: e.ipek ? (rk || "#f5d0fe") : "", hiz: e.ipek ? 34 : 24 });
        if (e.ipek) Sh.et({ ad: "ipek", metin: "✦ " + t("oyun.ipek") + " ×" + e.carpan, alt: e.ek ? t("oyun.ek", { n: e.ek }) : (e.akis >= 5 ? "💨 " + t("oyun.akis") : null), x, y, omur: 900, renk: rk || "#f5d0fe", buyuk: true });
        else if (e.akis === 5) Sh.et({ ad: "ipek", metin: "💨 " + t("oyun.akis"), x, y, omur: 900 });
        if (Sh.sesli) { Ses.yakala(e, E.sayi); titre(e.ipek ? [10, 30, 10] : 15); }
      } else if (e.t === "kalkanKazan") {
        Sh.kalkanT = simdi; const g = l[E.i];
        Sh.et({ ad: "kalkan", metin: "🛡 " + t("oyun.kalkanKazan"), x: g.x, y: g.y - g.ro - 12, omur: 1100, renk: rk || "#fbbf24" });
        if (Sh.sesli) Ses.kalkanKazan();
      } else if (e.t === "kalkan" || e.t === "kacti" || e.t === "carp") {
        const kalkan = e.t === "kalkan", ms = Math.abs(Math.round(e.zamanHata)), Hd = l[e.i + 1];
        if (kalkan) Sh.isaret = { veri: e, bitis: simdi + 1500 }; else { Sh.olum = e; Sh.olumT = simdi; }
        // etiket: en yakın geçiş noktasının hedefe UZAK yanında (halkayı örtmesin)
        let ex = e.px + e.vx * e.enYakin, ey = e.py + e.vy * e.enYakin;
        if (e.neden === "carpti") { ex = e.x; ey = e.y; }
        else if (Hd) { const dx = ex - Hd.x, dy = ey - Hd.y, dd = Math.hypot(dx, dy) || 1; ex += dx / dd * 6; ey += dy / dd * 6 - 4; }
        Sh.et({ ad: "kademe", metin: kademeMetin(e), alt: kalkan ? "🛡 " + t("oyun.kalkanGitti") : (e.oto ? null : (e.kademe !== "yok" && e.neden !== "carpti" && ms > 0 ? t("oyun.ms", { n: ms }) : null)),
          x: ex, y: ey, kacin: [{ x: e.x, y: e.y, r: 7 }, { x: l[e.i].x, y: l[e.i].y, r: l[e.i].ro }].concat(Hd ? [{ x: Hd.x, y: Hd.y, r: Hd.ro }] : []), omur: kalkan ? 1500 : 0, renk: kalkan ? (rk || "#fbbf24") : (rk || "#fb7185"), buyuk: true, sabit: true });
        if (!kalkan) R.patlat(e.x, e.y, 14, { renk: rk || "#fb7185", hiz: 30 });
        if (Sh.sesli) { if (kalkan) { Ses.kalkan(); titre([30, 30, 30]); } else { if (e.t === "carp") Ses.carp(); else Ses.kacti(); titre([80, 50, 80]); } }
      } else if (e.t === "esik") {
        const g = l[E.i]; Sh.et({ ad: "esik", metin: "★ " + t("oyun.yildizKazan", { n: e.yildiz }), x: g.x, y: g.y + g.ro + 16, omur: 1400, renk: rk || "#fbbf24", buyuk: true });
        R.patlat(g.x, g.y, 26, { renk: rk || "#fbbf24", hiz: 44, omur: 800 });
        if (Sh.sesli) { Ses.esik(); titre(40); }
      } else if (e.t === "rekor") {
        const g = l[E.i]; Sh.et({ ad: "rekor", metin: "🚩 " + t("oyun.yeniRekor"), x: g.x, y: g.y - g.ro - 26, omur: 1500, renk: rk || "#fbbf24" });
        R.patlat(g.x, g.y, 20, { renk: rk || "#fbbf24", hiz: 40 }); if (Sh.sesli) Ses.rekor();
      }
    };
    Sh.ciz = simdi => {
      const E = Sh.E; if (!E) return;
      const k = Sh.kam, l = E.Z.l, az = azHareket();
      if (k.sure > 0) { const o = Math.min(1, Math.max(0, (E.t - k.t0) / k.sure)); k.y = k.y0 + (k.y1 - k.y0) * (az ? o : YS.yumusak(o)); if (o >= 1) k.sure = 0; }
      if (Sh.isaret && simdi > Sh.isaret.bitis) Sh.isaret = null;
      const dt = simdi - Sh.sonZaman; Sh.sonZaman = simdi;
      R.ciz({ S: E, olcek: olcek(), kamY: k.y, simdi, dt, az, renkKoru: renkKoru(), ol: yaziOlcek(), demo: Sh.demo,
        yardim: Sh.demo ? YS.yardim("demo", 0, 0, false, 0) : YS.yardim(Sh.mod, Sh.no, E.i, !!S.ay.ok, S.rekorSonsuz),
        bolge: Sh.mod === "sonsuz" ? Math.floor(Math.max(0, E.i - 1) / 20) % 6 : Sh.bolge, rekorI: Sh.rekorI, rekorMetin: Sh.rekorI ? t("rekorEtiket", { n: Sh.rekorI }) : "",
        izler: E.faz === "ucus" && E.ucus ? Sh.izler.concat([{ x1: E.ucus.px, y1: E.ucus.py, x2: YS.konum(E).x, y2: YS.konum(E).y }]) : Sh.izler,
        olum: Sh.olum, olumT: Sh.olumT, isaret: Sh.isaret, hayalet: Sh.hayalet, sonOlumI: Sh.sonOlumI, devirT: Sh.devirT, kalkanT: Sh.kalkanT, seritH: Sh.seritH,
        yakitOran: E.yakitDur || !l[E.i] ? 1 : E.yakit / l[E.i].yakit, agir: E.agirHak && E.faz === "yorunge" && YS.pencerede(E) });
    };
    return Sh;
  }

  // ---------- durum ----------
  const tuval = $("tuval"), alan = $("alan"), katman = $("katman"), serit = $("serit"), balonEl = $("balon"), cipEl = $("cip");
  const R = Ciz.olustur(tuval); Ciz.ana = R;
  const Sh = sahneYeni(R, {});
  let E = null, meta = null, rota = null, faz = "menu", acc = 0, onOdenen = 0, sonKare = 0, suAn = 0, manuel = false, mSaat = 0, raf = 0;
  let olumAn = 0, kuyrukDokun = false, seritAcik = false, oncekiOdak = null, balonZ = 0, cipZ = 0, sonTik = 0, sonDurum = 0, hudOnceki = "", yakitOnceki = -1;
  const gunBildirilen = {}, gunBellek = {};
  const saat = () => (manuel ? mSaat : performance.now());

  // ---------- yerleşim: --vh (iOS adres çubuğu) + tuval boyutu ----------
  function boyutla() {
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    kok.style.setProperty("--vh", Math.round(h) + "px");
    const w = Math.max(50, alan.clientWidth), y = Math.max(50, alan.clientHeight), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w !== R.w || y !== R.h || dpr !== R.dpr) { R.boyut(w, y, dpr); if (E && Sh.kam.sure === 0 && faz !== "olum" && faz !== "sonuc") Sh.kamOtur(); if ((faz === "olum" || faz === "sonuc") && meta && meta.ozet) { seritKur(); if (meta.ozet.neden !== "tamam") olumKamera(); } }
    baslikGuncelle();
  }
  window.addEventListener("resize", boyutla); window.addEventListener("orientationchange", boyutla);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", boyutla);

  // ---------- metinler ----------
  function guncelleMetinler() {
    kok.lang = YSDil.kod(); kok.dir = YSDil.rtl() ? "rtl" : "ltr";
    document.title = t("ad");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    $("h-gez").title = t("hud.gezegen"); $("h-carpan").title = t("hud.carpan"); $("h-akis").title = t("hud.akis"); $("h-kalkan").title = t("hud.kalkan"); $("h-puan").title = t("hud.puan");
    $("h-kalkan").setAttribute("aria-label", t("hud.kalkan")); $("h-rozet").textContent = t("hud.alistirma");
    $("yakit").setAttribute("aria-label", t("hud.yakit")); tuval.setAttribute("aria-label", t("oyun.tuvalAd"));
    baslikGuncelle(); hudOnceki = "";
    if (seritAcik || faz === "olum") seritKur();
    if (faz === "dur") duraklatPanel();   // dil değişince duraklat paneli eski dilde kalmasın
  }
  function baslikGuncelle() {
    let b = t("baslik");
    if (meta && faz !== "menu" && faz !== "demo") b = meta.mod === "gunluk" ? t("oyun.gunEtiket") : meta.mod === "sonsuz" ? t("oyun.sonsuzEtiket") : t("bolumAd", { n: meta.no });
    const e = $("ust-baslik"); e.textContent = b; e.style.fontSize = ""; e.style.letterSpacing = "";
    for (let f = parseFloat(getComputedStyle(e).fontSize) || 16, n = 0; e.clientWidth > 0 && e.scrollWidth > e.clientWidth && f > 9 && n < 12; n++) { f -= 1; e.style.fontSize = f + "px"; if (f < 13) e.style.letterSpacing = "0"; }
  }
  function hud() {
    if (!E || !meta) return;
    const l = E.Z.l, oran = E.yakitDur || !l[E.i] ? 1 : Math.max(0, E.yakit / l[E.i].yakit), y = Math.round(oran * 50);
    const s = E.sayi + "|" + E.carpan + "|" + E.akis + "|" + E.kalkan + "|" + E.puan + "|" + (meta.alistirma ? 1 : 0);
    if (s !== hudOnceki) {
      hudOnceki = s;
      $("v-gez").textContent = E.sayi; $("v-carpan").textContent = "×" + E.carpan; $("v-puan").textContent = E.puan;
      $("h-carpan").className = "hb" + (E.carpan >= 5 ? " c3" : E.carpan >= 3 ? " c2" : E.carpan >= 2 ? " c1" : "");
      $("h-akis").classList.toggle("gizli", E.akis < 2); $("v-akis").textContent = E.akis;
      $("h-kalkan").classList.toggle("gizli", !E.kalkan); $("h-rozet").classList.toggle("gizli", !meta.alistirma);
    }
    if (y !== yakitOnceki) {
      yakitOnceki = y; const el = $("yakit");
      $("yakit-ic").style.width = (y * 2) + "%"; el.setAttribute("aria-valuenow", y * 2); el.classList.toggle("az", oran < .25); el.classList.toggle("orta", oran < .5 && oran >= .25);
    }
  }
  function durumYaz(m) { const s = saat(); if (s - sonDurum < 1000) return; sonDurum = s; $("durum").textContent = m; }

  // ---------- paneller (modal) ----------
  function panel(html, odak) {
    if (!katman.classList.contains("acik")) oncekiOdak = document.activeElement;
    katman.classList.add("acik");
    katman.innerHTML = '<div class="panel" role="dialog" aria-modal="true">' + html + "</div>";
    const p = katman.firstChild, b = p.querySelector("h1, h2"); if (b) { if (!b.id) b.id = "p-baslik"; p.setAttribute("aria-labelledby", b.id); }
    const f = (odak && p.querySelector(odak)) || p.querySelector("button, a[href]"); if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    p.scrollTop = 0;
    return p;
  }
  function panelKapat() {
    katman.classList.remove("acik"); katman.innerHTML = "";
    const o = oncekiOdak; oncekiOdak = null; if (o && o.isConnected && o.focus) { try { o.focus({ preventScroll: true }); } catch (e) {} }
  }
  const panelAcik = () => katman.classList.contains("acik");
  function ekranDuzeni() {
    const menu = faz === "menu";
    document.body.classList.toggle("menude", menu); document.body.classList.toggle("oyunda", !menu && faz !== "demo");
    $("b-dur").style.visibility = faz === "oyun" ? "visible" : "hidden";
    $("b-ana").style.visibility = faz === "oyun" ? "hidden" : "visible";   // koşu sırasında yanlış dokunuşla sayfadan çıkılmaz; çıkış ⏸ → Menü
    baslikGuncelle();
  }

  // ---------- balon (koşuyu durdurmaz; aynı anda en çok bir) ve görev çipi ----------
  function balonGoster(m, kalici, alta) {   // alta: sonuç şeridinin hemen üstü (üstteki halkayı örtmez)
    clearTimeout(balonZ); balonEl.textContent = m; balonEl.classList.toggle("alt", !!alta); balonEl.classList.add("acik");
    if (!kalici) balonZ = setTimeout(balonGizle, 2500);
  }
  function balonGizle() { clearTimeout(balonZ); balonEl.classList.remove("acik"); }
  function balon(id, kalici) {
    if (!meta || meta.mod !== "bolum" || meta.no > 2 || meta.misafir || meta.alistirma || S.gorulen.balon[id]) return false;
    if (id !== "b1") { S.gorulen.balon[id] = 1; kaydet(); }   // b1 ilk fırlatmada işaretlenir
    balonGoster((id === "b1" ? "👆 " : "") + t("balon." + id), kalici, id === "b5");
    return true;
  }
  function gorevMetni(g) { return g ? t("gorev." + g.tur, { n: g.hedef }) : ""; }
  function cipGoster(m) { clearTimeout(cipZ); cipEl.textContent = m; cipEl.classList.add("acik"); cipZ = setTimeout(() => cipEl.classList.remove("acik"), 1500); }

  // ---------- menü ----------
  function ozetSatiri() {
    const p = [t("menu.ilerleme", { a: Object.keys(S.y).length, b: YS.TOPLAM_BOLUM })];
    if (S.rekorSonsuz) p.push(t("menu.rekor", { n: S.rekorSonsuz }));
    if (S.enIpekSeri) p.push(t("menu.enIpek", { n: S.enIpekSeri }));
    return p.map(esc).join(" · ");
  }
  const ileriN = () => (S.rekorSonsuz >= 25 ? 5 * Math.max(3, Math.floor(.4 * S.rekorSonsuz / 5)) : 0);   // ilk basamak 15 (rekor 25-37: 10 çok küçüktü)
  function menuAc() {
    faz = "menu"; seritGizle(); balonGizle(); ic("bekle", false); meta = null;
    // vitrin: sıradaki bölümün ilk gezegeninde dönen yıldız (0. gezegende yakıt işlemez)
    const no = Math.max(1, Math.min(YS.TOPLAM_BOLUM, S.max)), Z = YS.zincirUret({ mod: "bolum", no });
    E = YS.yeni(Z, { hedef: 0 }); Sh.kur(E, { mod: "bolum", no, bolge: Math.floor((no - 1) / 20), rekorI: 0, hayalet: null, sonOlumI: -1 });
    ekranDuzeni();
    const ilk = S.max <= 1 && !Object.keys(S.y).length, n = ileriN();
    let gun = "";
    try { const C = typeof Cekicilik !== "undefined" ? Cekicilik : null; if (C && C.gunlukSonuc(C.bugun())) gun = '<p class="alt gb">📅 ' + esc(t("menu.gunlukBitti")) + "</p>"; } catch (e) {}
    panel('<div class="mk"><span id="mk-yer"></span><canvas id="mk-kuyruk" width="56" height="56" aria-hidden="true"></canvas></div><h1>' + esc(t("baslik")) + "</h1>" +
      '<button class="dugme" data-a="oyna" type="button"><span>▶ ' + esc(ilk ? t("menu.oyna") : t("menu.devam", { n: S.max })) + "</span></button>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="sonsuz" type="button"><span>♾️ ' + esc(t("menu.sonsuz")) + "</span></button>" +
      (n ? '<button class="dugme ikinci kucuk" data-a="ileri" type="button"><span>🚀 ' + esc(t("menu.ileriBasla", { n })) + "</span></button>" : "") +
      '<button class="dugme ikinci kucuk" data-a="nasil" type="button"><span>❓ ' + esc(t("menu.nasil")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="demo" type="button"><span>🎬 ' + esc(t("menu.demo")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="ayar" type="button"><span>⚙️ ' + esc(t("menu.ayarlar")) + "</span></button></div>" +
      '<div class="ck-satir" id="ck-yer"></div>' + gun + '<p class="alt ozet">' + ozetSatiri() + "</p>", '[data-a="oyna"]');
    ic("menuEk", $("ck-yer"), $("mk-yer"));
    try { Ciz.onizle($("mk-kuyruk")); } catch (e) {}
    if (bekleyenKart) { const id = bekleyenKart; bekleyenKart = null; ic("ol", "mekanik", { id }); }
  }

  // ---------- ayarlar ----------
  function ayarPaneli() {
    const vib = typeof navigator !== "undefined" && !!navigator.vibrate;
    const satir = (a, ad, v, alt) => '<div class="satir"><span>' + esc(ad) + (alt ? "<small>" + esc(alt) + "</small>" : "") + '</span><button class="dugme ikinci kucuk" data-a="' + a + '" type="button" role="switch" aria-checked="' + (v ? "true" : "false") + '">' + esc(v ? t("ay.acik") : t("ay.kapali")) + "</button></div>";
    const diller = Object.keys(DIL_ADLARI).map(k => '<button class="dugme ikinci kucuk' + (k === YSDil.kod() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" type="button" lang="' + k + '"' + (k === YSDil.kod() ? ' aria-current="true"' : "") + ">" + esc(DIL_ADLARI[k]) + "</button>").join("");
    panel("<h2>" + esc(t("ay.baslik")) + "</h2>" + satir("ses", t("ay.ses"), S.ay.ses) + (vib ? satir("tit", t("ay.tit"), S.ay.tit) : "") +
      '<div class="satir"><span>' + esc(t("ay.hiz")) + "<small>" + esc(t("ay.hizAlt")) + '</small></span><button class="dugme ikinci kucuk" data-a="hiz" type="button" dir="ltr">' + esc(t("ay.hizDeger", { n: S.ay.hiz })) + "</button></div>" +
      satir("ok", t("ay.ok"), S.ay.ok, t("ay.okAlt")) +
      '<h2 class="k">' + esc(t("ay.dil")) + '</h2><div class="diller">' + diller + "</div>" +
      '<div class="yapis"><button class="dugme ikinci" data-a="erisim" type="button">♿ ' + esc(t("ay.erisim")) + '</button><button class="dugme" data-a="menuyeDon" type="button">' + esc(t("tamam")) + "</button></div>", '[data-a="menuyeDon"]');
  }
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); }
  function ayarDegisti(ad, deger) {   // çekirdek ayarı → oyunun kendi ayarı; görünüm ayarlarında tuval bir sonraki karede yeniden çizilir
    if (ad === "ses") { if (!!deger !== !!S.ay.ses) sesYaz(!!deger); }
    else { R.onb = {}; hudOnceki = ""; if (ad === "azHareket" && deger) R.parc.length = 0; }
  }
  const SUS = { sapka1: ["renk", "#5eead4"], sapka2: ["renk", "#fbbf24"], gozluk1: ["desen", "kesikli"], gozluk2: ["desen", "noktali"], fular1: ["parca", "elmas"], fular2: ["parca", "yildiz"] };
  function susDegisti(tak) {   // takılı süs → kuyruklu yıldız: şapka = kuyruk rengi, gözlük = iz deseni, fular = parçacık biçimi
    const k = Ciz.kuyruk; k.renk = ""; k.desen = "duz"; k.parca = "nokta";
    Object.keys(tak || {}).forEach(y => { const v = tak[y], id = typeof v === "string" ? v : v && v.id, e = SUS[id]; if (e) k[e[0]] = e[1]; });
    try { const c = $("mk-kuyruk"); if (c) Ciz.onizle(c); } catch (e) {}
  }

  // ---------- koşu ----------
  function rotaKur(a) {
    const anahtar = [a.mod, a.no, a.tohum, a.gunluk].join("|");
    if (rota && rota.anahtar === anahtar) return rota;
    let Z;
    if (a.mod === "gunluk") Z = YS.zincirUret({ mod: "gunluk", no: a.no, tohum: a.tohum, n: YS.GUNLUK_ROTA, motif: YS.MOTIF[(a.haftaGunu | 0) % 6] });
    else if (a.mod === "sonsuz") Z = YS.zincirUret({ mod: "sonsuz", tohum: a.tohum, n: 12 });
    else Z = YS.zincirUret({ mod: "bolum", no: a.no });
    rota = { anahtar, Z, hayalet: null, sonOlumI: -1 };
    return rota;
  }
  function basla(ayar) {
    ayar = Object.assign({}, ayar || {});
    const mod = ayar.mod === "gunluk" || ayar.mod === "sonsuz" ? ayar.mod : "bolum";
    ayar.mod = mod; ayar.no = Math.max(1, Math.min(mod === "bolum" ? YS.TOPLAM_BOLUM : 100000, Math.floor(Number(ayar.no) || 1)));
    if (mod === "sonsuz" && ayar.tohum == null) ayar.tohum = Date.now() >>> 0;   // rastgelelik kaynağı yalnız "yeni rota" anında, bir kez
    OGdur(); ic("bekle", true); panelKapat(); seritGizle(); balonGizle(); clearTimeout(cipZ); cipEl.classList.remove("acik");
    const r = rotaKur(ayar), Z = r.Z, alistirma = !!ayar.alistirma;
    const rekor = mod === "bolum" ? (S.enIyi[ayar.no] || 0) : mod === "gunluk" ? (S.gun.anahtar === ayar.gunluk ? S.gun.enIyi : 0) : S.rekorSonsuz;
    E = YS.yeni(Z, { hedef: mod === "bolum" ? YS.ROTA : mod === "gunluk" ? YS.GUNLUK_ROTA : 0, rekor, bas: ayar.bas || 0, alistirma, ilkBekle: ayar.ilk ? 900 : 500 });
    meta = { ayar, mod, no: ayar.no, misafir: !!ayar.misafir, gecmis: !!ayar.gecmis, gunluk: ayar.gunluk || "", alistirma, ipucu: false, hizMin: S.ay.hiz,
      gorev: mod === "bolum" && !alistirma ? YS.gorev(ayar.no) : null, bitti: false, ozet: null, eskiYildiz: 0, yeniRekor: false, gorevTamam: false };
    Sh.kur(E, { mod, no: ayar.no, bolge: mod === "gunluk" ? (ayar.haftaGunu | 0) % 6 : Math.floor((ayar.no - 1) / 20) % 6, rekorI: rekor > E.bas ? rekor : 0, hayalet: r.hayalet, sonOlumI: r.sonOlumI });
    faz = "oyun"; acc = 0; onOdenen = 0; hudOnceki = ""; yakitOnceki = -1; sonKare = suAn = saat();
    ekranDuzeni(); hud();
    if (meta.gorev) cipGoster("🎯 " + gorevMetni(meta.gorev));
    if (mod === "bolum" && !S.gorulen.balon.b1) balon("b1", true);
    $("durum").textContent = t("oyun.dokun");
    if (document.hidden && !manuel) duraklat();
  }
  function yenidenBasla() { if (!meta) return; basla(meta.ayar); }

  function olayIsle(olaylar) {
    if (!olaylar.length) return;
    for (let q = 0; q < olaylar.length; q++) {
      const e = olaylar[q];
      Sh.olay(e, suAn);
      if (e.t === "firlat") {
        if (!meta.alistirma) {
          const b1 = meta.mod === "bolum" && !meta.misafir && !S.gorulen.balon.b1;
          if (!S.gorulen.ilk || b1) { S.gorulen.ilk = 1; if (b1) S.gorulen.balon.b1 = 1; kaydet(); }
        }
        if (balonEl.classList.contains("acik") && balonEl.textContent.indexOf("👆") === 0) balonGizle();
        if (YS.yardim(meta.mod, meta.no, e.i, !!S.ay.ok, S.rekorSonsuz).ipucu) meta.ipucu = true;
      } else if (e.t === "yakala") {
        if (!balon("b2")) { if (e.ipek) balon("b3"); else if (e.korur) balon("b6"); }
        durumYaz(t("oyun.durumYorunge", { n: E.sayi }));
      } else if (e.t === "yakit") { if (e.oran === .5) balon("b4"); }
      else if (e.t === "yakitBitti") { const g = E.Z.l[E.i]; Sh.et({ ad: "yakit", metin: "⛽ " + t("oyun.yakitBitti"), x: g.x, y: g.y - g.ro - 10, omur: 900 }); }
      else if (e.t === "kalkan") $("durum").textContent = t("oyun.kalkanGitti");
      else if (e.t === "bitti") bitir();
    }
    hud();
  }

  // ölüm karesi: en yakın geçiş noktası şeridin üstünde kalan alanın ortasına; öncelik yörünge işaretlerinde (ekran döndürülünce de yeniden hesaplanır)
  function olumKamera() {
    const u = Sh.olum; if (!u || !E) return;
    const ol = Sh.olcek(), sh = Sh.seritH, A = E.Z.l[u.i], py = u.neden === "carpti" ? u.y : u.py + u.vy * u.enYakin;
    const y = Math.min(py - (R.h + sh) / (2 * ol), A.y - A.ro - 4 - sh / ol);
    Sh.kam = { y, y0: y, y1: y, t0: 0, sure: 0 };
  }
  // ---------- koşu sonu: ÖNCE oyun kaydı, sonra çekirdek olayları ----------
  const KARTLAR = ["teget", "ipek", "yakit", "periyot", "kuyruklu", "sapan"];
  function kartTetik(o) {
    try {
      const d = ic("durum"), gor = (d && d.kart) || {}, no = meta.mod === "bolum" ? meta.no : 0;
      const kosul = { teget: S.ist.gezegen > 0, ipek: S.ist.ipek > 0, yakit: o.yakitAz, periyot: no >= 11, kuyruklu: no >= 21, sapan: no >= 41 || (o.korurVar && o.tersVar) };
      // Kart tam ekran penceredir: "tek dokunuşla yeniden" akışını kesmesin diye yalnız doğal molada (bölüm geçildi / rota bitti) hemen,
      // aksi hâlde menüye dönüldüğünde gösterilir.
      for (const id of KARTLAR) if (kosul[id] && !gor[id]) { if (o.neden === "tamam" || (meta.mod === "bolum" && YS.yildiz(o.sayi) > (meta.eskiYildiz || 0))) {   // kutlamayı örtmesin: şerit görünürken ~2,2 sn sonra; o arada yeni koşu/panel açıldıysa menüye dönüşte
        bekleyenKart = id; clearTimeout(kartZ);
        kartZ = setTimeout(() => { if (bekleyenKart === id && (faz === "sonuc" || faz === "olum" || faz === "menu") && !panelAcik()) { bekleyenKart = null; ic("ol", "mekanik", { id }); } }, 2200);
      } else bekleyenKart = id; break; }
    } catch (e) {}
  }
  let bekleyenKart = null, kartZ = 0;
  function bitir() {
    const o = YS.ozet(E), m = meta, tam = o.neden === "tamam", yil = YS.yildiz(o.sayi), kazanilan = Math.max(0, o.sayi - E.bas);
    m.bitti = true; m.ozet = o; m.gorevTamam = !!(m.gorev && YS.gorevTamam(m.gorev, o));
    if (!tam && rota) {
      const u = Sh.olum; rota.sonOlumI = E.i;
      rota.hayalet = u ? { i: u.i, px: u.px, py: u.py, vx: u.vx, vy: u.vy, uz: Math.max(u.enYakin + 14, 30), thBirak: u.thBirak, thKenar: u.thKenar, zamanHata: u.zamanHata } : null;
    }
    let gorevYeni = false;
    if (!m.alistirma && !m.misafir) {
      const ist = S.ist;
      ist.kosu++; ist.gezegen += kazanilan; ist.ipek += o.ipek; ist.kilPayi += o.kilPayi; ist.kalkan += o.kalkan;
      if (tam) { ist.tamRota++; if (o.kusursuz) ist.kusursuz++; }
      else if (o.yakitBitti) ist.yakit++; else if (o.neden === "carpti") ist.carpma++; else ist.iska++;
      S.enIpekSeri = Math.max(S.enIpekSeri, o.enIpekSeri); S.enAkis = Math.max(S.enAkis, o.enAkis);
      if (m.mod === "bolum") {
        m.eskiYildiz = S.y[m.no] || 0;
        if (o.sayi > (S.enIyi[m.no] || 0)) { m.yeniRekor = (S.enIyi[m.no] || 0) > 0; S.enIyi[m.no] = Math.min(YS.ROTA, o.sayi); }
        if (o.puan > (S.puan[m.no] || 0)) S.puan[m.no] = o.puan;
        if (yil > m.eskiYildiz) S.y[m.no] = yil;
        if (yil >= 1 && m.no === S.max) S.max = Math.min(YS.TOPLAM_BOLUM, m.no + 1);
        if (m.gorevTamam && !S.gorev[m.no]) { S.gorev[m.no] = 1; ist.gorev++; gorevYeni = true; }
      } else if (m.mod === "gunluk") {
        const yeniKayit = () => ({ anahtar: m.gunluk, enIyi: 0, puan: 0, ipek: 0, deneme: 0, iz: "", yavas: 0, seri: 0 });
        let g = null;
        if (m.gecmis) g = gunBellek[m.gunluk] || (gunBellek[m.gunluk] = yeniKayit());            // geçmiş gün: yalnız bellekte
        else { if (m.gunluk > S.gun.anahtar || (S.gun.anahtar && YS.gelecekMi(S.gun.anahtar) && !YS.gelecekMi(m.gunluk))) S.gun = yeniKayit(); if (m.gunluk === S.gun.anahtar) g = S.gun; }   // daha ESKİ anahtar (gece yarısını aşan koşu) kayda dokunmaz; gelecekteki (saati ileri alınmış) anahtar gerçek günü kilitlemez
        if (g) {
          g.deneme++;
          if (o.sayi > g.enIyi || (o.sayi === g.enIyi && o.puan > g.puan)) { m.yeniRekor = g.enIyi > 0; g.enIyi = Math.min(YS.GUNLUK_ROTA, o.sayi); g.puan = o.puan; g.ipek = Math.min(YS.GUNLUK_ROTA, o.ipek); g.iz = o.iz.slice(0, 30); g.seri = Math.min(1e6, o.enIpekSeri || 0); g.yavas = m.hizMin < 100 ? 1 : 0; }
        }
      } else {
        if (o.sayi > S.rekorSonsuz) { m.yeniRekor = S.rekorSonsuz > 0; S.rekorSonsuz = o.sayi; }
        if (o.puan > S.rekorPuan) S.rekorPuan = o.puan;
      }
      kaydet();
      // çekirdek: sayaçlar toplu, sonra bolumBitti / tekrar, en çok bir yeni bilgi kartı
      const say = (ad, n) => { if (n > 0) ic("ol", ad, { miktar: n }); };
      say("gezegen", kazanilan); say("ipek", o.ipek); say("akici", o.akici); say("kilPayi", o.kilPayi); say("kosu", 1); say("kalkan", o.kalkan);
      if (tam) { say("tamRota", 1); if (o.kusursuz) say("kusursuz", 1); }
      if (gorevYeni) say("gorev", 1);
      const veri = { no: m.no, yildiz: yil, ipucu: m.ipucu ? 1 : 0, hamle: 0, sure: o.sure };
      if (m.mod === "bolum") { if (yil > m.eskiYildiz) ic("ol", "bolumBitti", veri); else if (o.sayi < 10) ic("ol", "tekrar", {}); }
      else if (m.mod === "gunluk") {
        let onceki = gunBildirilen[m.gunluk] || 0;
        try { const gs = typeof Cekicilik !== "undefined" && Cekicilik.gunlukSonuc(m.gunluk); if (gs && gs.yildiz > onceki) onceki = gs.yildiz; } catch (e) {}
        if (yil >= 1 && yil > onceki) { gunBildirilen[m.gunluk] = yil; veri.gunluk = m.gunluk; ic("ol", "bolumBitti", veri); } else if (o.sayi < 10) ic("ol", "tekrar", {});
      }
      kartTetik(o); ic("yenile");
    } else if (m.misafir && !m.alistirma && yil >= 1) ic("ol", "bolumBitti", { no: m.no, yildiz: yil, ipucu: m.ipucu ? 1 : 0, hamle: 0, sure: o.sure, misafir: true });
    ic("bekle", false);
    if (tam) { Ses.tamam(); titre(40); const g = E.Z.l[E.i]; if (g) { R.patlat(g.x, g.y, 40, { renk: "#fbbf24", hiz: 50, omur: 900 }); Sh.et({ ad: "kademe", metin: "🏁 " + t("oyun.rotaTamam"), x: g.x, y: g.y + g.ro + 10, omur: 0, buyuk: true, sabit: true, renk: "#fbbf24" }); } }
    faz = "olum"; olumAn = suAn; kuyrukDokun = false; ekranDuzeni();
    seritKur();
    // ölüm karesi: en yakın geçiş noktası şeridin üstünde kalan alanın ortasına; öncelik yörünge işaretlerinde
    const u = Sh.olum;
    if (!tam) olumKamera();
    if (!tam) balon("b5");
    $("durum").textContent = (tam ? t("oyun.rotaTamam") : R.etk.length ? kademeMetin(u || {}) : "") + " · " + t("oyun.yeniden");
  }

  // ---------- sonuç şeridi (modal değil; asıl eylem "her yere dokun") ----------
  function adaylar() {
    const m = meta, o = m.ozet, tam = o.neden === "tamam", l = [];
    if (m.alistirma) l.push({ a: "bastan", m: "↺ " + t("sonuc.bastan") });
    else if (m.mod === "bolum") {
      const sonraki = !m.misafir && m.no < YS.TOPLAM_BOLUM && S.max > m.no ? { a: "sonraki", m: t("sonuc.sonraki") + " " + YSDil.okIleri() } : null;
      const alis = !tam && o.sayi >= 6 ? { a: "alistir", m: "🎯 " + t("sonuc.alistirma", { n: o.sayi - 2 }) } : null;
      if (o.sayi >= 10) { if (sonraki) l.push(sonraki); if (alis) l.push(alis); } else { if (alis) l.push(alis); if (sonraki) l.push(sonraki); }
    } else if (m.mod === "gunluk") { if (o.sayi > 0 && paylasMetni()) l.push({ a: "paylas", m: "📤 " + t("sonuc.paylas") }); }
    else { l.push({ a: "yeniRota", m: "🎲 " + t("sonuc.yeniRota") }); const n = ileriN(); if (n) l.push({ a: "ileri", m: "🚀 " + t("menu.ileriBasla", { n }) }); }
    l.push({ a: "kosuMenu", m: "☰ " + t("sonuc.menu") });
    return l;
  }
  function sonucBaslik(kalanN) {
    const m = meta, o = m.ozet, tam = o.neden === "tamam", gecti = o.sayi >= 10;
    if (m.alistirma) return t("oyun.alistirma");
    if (tam) return (m.mod === "gunluk" ? t("sonuc.gunTamam") : t("sonuc.rotaTamam")) + (o.kusursuz ? " · " + t("sonuc.kusursuz") : "");
    const neden = t("neden." + (o.yakitBitti ? "yakit" : o.neden === "carpti" ? "carpti" : "iska"));
    return neden + " · " + (m.mod === "sonsuz" ? t("sonuc.sonsuzBitti") : gecti ? (m.mod === "gunluk" ? t("sonuc.gunTamam") : t("sonuc.bolumTamam")) : (kalanN > 0 && m.mod === "bolum" ? t("sonuc.kalan", { n: kalanN }) : t("sonuc.bolumBitmedi")));
  }
  const yildizHtml = n => '<span class="s-y" role="img" aria-label="' + esc(t("sonuc.yildiz") + ": " + n + "/3") + '">' + [0, 1, 2].map(i => '<i class="' + (i < n ? "ac" : "") + '">★</i>').join("") + "</span>";
  function seritKur() {
    if (!meta || !meta.ozet) return;
    const m = meta, o = m.ozet, dar = alan.clientWidth < 360, yil = YS.yildiz(o.sayi);
    const oz = ["🪐 " + o.sayi, "✦ " + o.ipek, "×" + YS.carpan(o.enIpekSeri, o.enAkis)]; if (m.gorev) oz.push("🎯" + (m.gorevTamam ? "✔" : "—"));
    const enIyi = m.mod === "bolum" ? (S.enIyi[m.no] || 0) : m.mod === "sonsuz" ? S.rekorSonsuz : 0; if (enIyi > 0 && !m.alistirma && !m.misafir) oz.push("🚩" + enIyi);   // rekor rakamla
    const hedefYildiz = m.mod === "sonsuz" || m.alistirma || o.neden === "tamam" ? 0 : (YS.ESIKLER.find(x => x > o.sayi) || 0), kalanN = hedefYildiz ? hedefYildiz - o.sayi : 0;
    const l = adaylar().slice(0, dar ? 1 : 3);
    serit.innerHTML = (dar ? "" : '<div class="s-b">' + esc(sonucBaslik(kalanN)) + (m.yeniRekor ? ' <b class="rekor">' + esc(t("sonuc.yeniRekor")) + "</b>" : "") + "</div>") +
      '<div class="s-o">' + yildizHtml(yil) + '<span dir="ltr">' + esc(oz.join(" · ")) + "</span></div>" +
      (kalanN ? '<div class="s-p" role="progressbar" aria-valuemin="0" aria-valuemax="' + hedefYildiz + '" aria-valuenow="' + o.sayi + '" aria-label="' + esc(t("sonuc.kalan", { n: kalanN })) + '"><i style="width:' + Math.round(100 * o.sayi / hedefYildiz) + '%"></i></div>' : "") +
      '<div class="s-d">' + l.map((x, i) => '<button type="button" class="dugme kucuk' + (i || x.a === "kosuMenu" ? " ikinci" : "") + '" data-a="' + x.a + '"><span>' + esc(x.m) + "</span></button>").join("") +
      '<button type="button" class="dugme kucuk ikinci nokta" data-a="ayrinti" aria-label="' + esc(t("sonuc.ayrinti")) + '" title="' + esc(t("sonuc.ayrinti")) + '">⋯</button></div>' +
      '<div class="s-i">👆 ' + esc(t("oyun.yeniden")) + "</div>";
    serit.classList.add("hazir"); serit.classList.toggle("acik", seritAcik);
    Sh.seritH = serit.offsetHeight; alan.style.setProperty("--serit-h", Sh.seritH + "px"); document.documentElement.style.setProperty("--serit-h", Sh.seritH + "px");
  }
  function seritAc() { if (seritAcik) return; seritAcik = true; serit.classList.add("acik"); faz = "sonuc"; }
  function seritGizle() { seritAcik = false; serit.classList.remove("acik", "hazir"); serit.innerHTML = ""; Sh.seritH = 0; alan.style.setProperty("--serit-h", "0px"); document.documentElement.style.setProperty("--serit-h", "0px"); }
  function ayrintiPaneli() {
    const m = meta, o = m.ozet, yil = YS.yildiz(o.sayi), sat = (a, v) => "<li><span>" + esc(a) + '</span><b dir="ltr">' + esc(v) + "</b></li>";
    const s = [sat(t("sonuc.gezegen"), o.sayi), sat(t("sonuc.puan"), o.puan), sat(t("sonuc.ipek"), o.ipek), sat(t("sonuc.ipekSeri"), o.enIpekSeri), sat(t("sonuc.akis"), o.enAkis)];
    if (m.gorev) s.push(sat("🎯 " + gorevMetni(m.gorev), m.gorevTamam ? "✔" : "—"));
    const kalan = YS.ESIKLER.find(x => x > o.sayi);
    panel("<h2>" + esc(sonucBaslik()) + "</h2>" + '<div class="yildizlar">' + yildizHtml(yil) + "</div>" + (m.yeniRekor ? '<div class="rekor">' + esc(t("sonuc.yeniRekor")) + "</div>" : "") +
      '<ul class="liste">' + s.join("") + "</ul>" + (kalan && m.mod !== "sonsuz" ? '<p class="alt">' + esc(t("sonuc.kalan", { n: kalan - o.sayi })) + "</p>" : "") +
      '<button class="dugme" data-a="tekrarKosu" type="button">↻ ' + esc(o.sayi >= 10 ? t("sonuc.yenidenOyna") : t("sonuc.tekrar")) + "</button>" +
      adaylar().map(x => '<button class="dugme ikinci" data-a="' + x.a + '" type="button"><span>' + esc(x.m) + "</span></button>").join("") +
      '<button class="dugme ikinci" data-a="panelKapat" type="button">' + esc(t("kapat")) + "</button>", '[data-a="tekrarKosu"]');
  }
  function paylasMetni() {
    const m = meta, g = !m.gecmis && S.gun.anahtar === m.gunluk ? S.gun : gunBellek[m.gunluk]; if (!g) return "";
    const bitti = g.enIyi >= YS.GUNLUK_ROTA, sim = { i: "✦", n: "●", k: "🛡" };
    let seri = 0, en = 0; for (const c of g.iz) { if (c === "i") { seri++; en = Math.max(en, seri); } else seri = 0; }
    if (g.seri > en) en = g.seri;   // koşunun tamamındaki en uzun ipek serisi (iz 30 karaktere kesilir)
    return "☄️ " + t("ad") + " · " + t("paylas.gunluk") + "\n" + m.gunluk + "\n🪐 " + g.enIyi + " · ✦ " + g.ipek + " · ×" + YS.carpan(en, 0) + (g.yavas ? " 🐢" : "") + "\n" +
      g.iz.split("").map(c => sim[c] || "").join("") + (g.iz.length >= 30 ? "…" : "") + (bitti ? "🏁" : "💥");
  }
  function paylas() { try { const C = Cekicilik; C.paylas(paylasMetni(), C.baglantiUret({ gun: meta.gunluk })); } catch (e) {} }

  // ---------- duraklat (geri sayım yok: devamda yıldız pencereden 600 ms öncesine yerleştirilir) ----------
  function duraklat() {
    if (faz !== "oyun" || !E) return;
    faz = "dur"; Ses.askiya(); ekranDuzeni(); duraklatPanel();
  }
  function duraklatPanel() {
    panel("<h2>" + esc(t("duraklat.baslik")) + '</h2><button class="dugme" data-a="devamEt" type="button">' + esc(t("duraklat.devam")) + '</button><button class="dugme ikinci" data-a="yeniden" type="button">' + esc(t("duraklat.yeniden")) + '</button><button class="dugme ikinci" data-a="kosuMenu" type="button">' + esc(t("duraklat.menu")) + "</button>", '[data-a="devamEt"]');
  }
  function devamEt() {
    if (faz !== "dur") return;
    panelKapat(); faz = "oyun"; Ses.baslat(); acc = 0; onOdenen = 0; sonKare = suAn = saat(); ekranDuzeni();
    if (E.faz === "yorunge") {
      const g = E.Z.l[E.i]; YS.yerlestir(E, 600, true); E.agirHak = false;   // sömürü yok: süpürme sayacı ve yakıt olduğu gibi kalır
      Sh.et({ ad: "hazir", metin: t("oyun.hazir"), x: g.x, y: g.y - g.ro - 8, omur: 600, sabit: true });
    }
  }
  function kosudanCik() { panelKapat(); ic("bekle", false); menuAc(); }

  // ---------- döngü ----------
  function kareIsle(ts) {
    const dt = Math.min(100, Math.max(0, ts - sonKare)); sonKare = suAn = ts;
    if (R.w !== alan.clientWidth || R.h !== alan.clientHeight) boyutla();
    if (faz === "oyun" && E) {
      acc += dt * S.ay.hiz / 100 - onOdenen; onOdenen = 0;
      if (acc >= ADIM) { const n = Math.floor(acc / ADIM); acc -= n * ADIM; olayIsle(YS.adim(E, n * ADIM)); }
      if (faz === "oyun") {
        hud();
        const g = E.Z.l[E.i], oran = E.yakitDur ? 1 : E.yakit / g.yakit;
        if (oran < .25 && E.faz === "yorunge" && ts - sonTik >= 200 + 800 * oran) { sonTik = ts; Ses.yakitTik(); }
      }
    } else if (faz === "menu" && E) YS.adim(E, Math.round(dt / ADIM) * ADIM);
    if ((faz === "olum") && ts - olumAn >= KILIT) seritAc();
    if (kuyrukDokun && (faz === "olum" || faz === "sonuc") && ts - olumAn >= KILIT) { kuyrukDokun = false; yenidenBasla(); }
    if (faz !== "demo") Sh.ciz(ts);
  }
  function dongu(ts) { raf = requestAnimationFrame(dongu); if (!manuel) kareIsle(ts); }
  // Olay zamanlı giriş: fırlatma zamanı kare sınırına değil dokunuş anına (± ADIM) oturur.
  function girisIsle(zaman) {
    if (faz === "oyun" && E) {
      const ek = Math.max(0, Math.min(50, zaman - sonKare)) * S.ay.hiz / 100 + acc, n = Math.max(0, Math.floor(ek / ADIM)), eski = acc;
      suAn = Math.max(suAn, zaman);
      if (n > 0) olayIsle(YS.adim(E, n * ADIM));
      onOdenen += n * ADIM - eski; acc = 0;
      if (faz !== "oyun") return;
      YS.komut(E, { t: "firlat" });
      olayIsle(YS.adim(E, 0));   // fırlatma olayı (ses, kamera) beklemeden işlensin
    } else if ((faz === "olum" || faz === "sonuc") && zaman - olumAn >= KILIT) yenidenBasla();
    else if (faz === "olum" && zaman - olumAn >= 80) kuyrukDokun = true;   // panik tekrar dokunuşu yutulmaz: kilit bitince koşu başlar
  }

  // ---------- giriş ----------
  function altKur() {
    const eylem = (a, b) => {
      if (a === "oyna") bolumAc(S.max, {});
      else if (a === "sonsuz" || a === "yeniRota") basla({ mod: "sonsuz" });
      else if (a === "ileri") basla({ mod: "sonsuz", bas: ileriN() });
      else if (a === "nasil") { if (window.YSOG) YSOG.nasil(0, () => menuAc()); }
      else if (a === "demo") { if (window.YSOG) YSOG.demo(() => menuAc()); }
      else if (a === "ayar") ayarPaneli();
      else if (a === "menuyeDon") menuAc();
      else if (a === "ses") { sesYaz(!S.ay.ses); ic("cekAyarla", "ses", !!S.ay.ses); ayarPaneli(); }
      else if (a === "tit") { S.ay.tit = S.ay.tit ? 0 : 1; kaydet(); if (S.ay.tit) titre(30); ayarPaneli(); }
      else if (a === "hiz") { S.ay.hiz = S.ay.hiz === 100 ? 85 : S.ay.hiz === 85 ? 70 : 100; kaydet(); ayarPaneli(); }
      else if (a === "ok") { S.ay.ok = S.ay.ok ? 0 : 1; kaydet(); ayarPaneli(); }
      else if (a === "dilSec") { if (YSDil.ayarla(b.dataset.v)) { guncelleMetinler(); ic("dilDegisti"); ayarPaneli(); } }
      else if (a === "erisim") ic("ac", "ayarlar");
      else if (a === "devamEt") devamEt();
      else if (a === "yeniden" || a === "tekrarKosu") { panelKapat(); yenidenBasla(); }
      else if (a === "kosuMenu") kosudanCik();
      else if (a === "panelKapat") panelKapat();
      else if (a === "sonraki") bolumAc(meta.no + 1, {});
      else if (a === "alistir") basla(Object.assign({}, meta.ayar, { bas: meta.ozet.sayi - 2, alistirma: true }));
      else if (a === "bastan") basla(Object.assign({}, meta.ayar, { bas: 0, alistirma: false }));
      else if (a === "paylas") paylas();
      else if (a === "ayrinti") ayrintiPaneli();
    };
    const tikla = e => { const b = e.target.closest("[data-a]"); if (!b) return; audio(); Ses.tik(); eylem(b.dataset.a, b); };
    katman.addEventListener("click", tikla); serit.addEventListener("click", tikla);
    alan.addEventListener("pointerdown", e => {
      if (e.isPrimary === false || (e.pointerType === "mouse" && e.button !== 0)) return;
      if (e.target.closest("button, a, #katman, .ck-kok, #demo-kap")) return;
      e.preventDefault(); audio(); document.body.classList.remove("klavye");
      girisIsle(manuel ? mSaat : (e.timeStamp || performance.now()));
    });
    $("b-dur").addEventListener("click", () => { audio(); duraklat(); });
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key, dugmede = document.activeElement && /^(BUTTON|A)$/.test(document.activeElement.tagName);
      if (panelAcik()) { if (k === "Tab") odakTuzagi(e); return; }
      if (faz !== "oyun" && faz !== "olum" && faz !== "sonuc") return;
      document.body.classList.add("klavye");
      const z = manuel ? mSaat : (e.timeStamp || performance.now());
      if (k === " " || k === "Enter" || k === "ArrowUp") { if (e.repeat || (dugmede && k !== "ArrowUp")) return; e.preventDefault(); audio(); girisIsle(z); }
      else if (k === "r" || k === "R") { if (faz === "oyun" || z - olumAn >= KILIT) { audio(); yenidenBasla(); } }
      else if (faz === "oyun") { if (k === "p" || k === "P" || k === "Escape") duraklat(); }
      else if (k === "n" || k === "N") { if (meta && meta.mod === "bolum" && !meta.misafir && !meta.alistirma && S.max > meta.no && meta.no < YS.TOPLAM_BOLUM) bolumAc(meta.no + 1, {}); }
      else if (k === "m" || k === "M") kosudanCik();
    });
    katman.addEventListener("keydown", e => {
      if (e.key === "Tab") odakTuzagi(e);
      else if (e.key === "Escape") {
        if (faz === "dur") { devamEt(); e.stopPropagation(); }
        else if (faz === "menu" && katman.querySelector('[data-a="menuyeDon"]')) { menuAc(); e.stopPropagation(); }
        else if (katman.querySelector('[data-a="panelKapat"]')) { panelKapat(); e.stopPropagation(); }
      }
    });
    document.addEventListener("pointerdown", () => document.body.classList.remove("klavye"), true);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { if (faz === "oyun" && !manuel) duraklat(); Ses.askiya(); } else if (faz !== "dur") Ses.baslat(); });
  }
  function odakTuzagi(e) {
    const p = katman.firstChild; if (!p) return;
    const l = [...p.querySelectorAll("button, a[href]")].filter(x => !x.disabled && x.getClientRects().length); if (!l.length) return;
    const a = l.indexOf(document.activeElement);
    if (e.shiftKey && a <= 0) { l[l.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && (a < 0 || a === l.length - 1)) { l[0].focus(); e.preventDefault(); }
  }
  function OGdur() { try { if (window.YSOG && YSOG.dur) YSOG.dur(); } catch (e) {} }

  // ---------- çekirdek giriş noktaları ----------
  function bolumAc(no, o) {
    o = o || {};
    const n = Math.floor(Number(no));
    if (!Number.isFinite(n) || n < 1 || n > YS.TOPLAM_BOLUM) return;
    ic("kapat"); audio();
    if (n > S.max) { if (o.kaynak === "baglanti") basla({ mod: "bolum", no: n, misafir: true }); else basla({ mod: "bolum", no: Math.min(S.max, YS.TOPLAM_BOLUM) }); return; }
    basla({ mod: "bolum", no: n });
  }
  function gunlukBaslat(b) {
    if (!b || !b.anahtar) return;
    ic("kapat"); audio();
    basla({ mod: "gunluk", no: b.no, tohum: b.tohum, gunluk: b.anahtar, haftaGunu: b.haftaGunu, gecmis: !!b.gecmis });
  }
  function boot() {
    YSDil.baslat(); guncelleMetinler(); boyutla();
    // çekirdek ?bolum= / ?gun= bağlantısını CK.kur sırasında (boot'tan önce) işler ve sorguyu temizler: o yüzden açılış bağlantısı en başta yakalanır
    const linkli = ACILIS_LINK;
    // ilk açılış: panel ve menü yok, doğrudan Bölüm 1 (0. gezegende yakıt işlemez: oynanabilir öğretici)
    if (meta) { /* bağlantı bölümü zaten açıldı: ezme */ } else if (!S.gorulen.ilk && !linkli) basla({ mod: "bolum", no: 1, ilk: true }); else menuAc();
    if (!raf) raf = requestAnimationFrame(dongu);
  }

  altKur();
  const YSIC = {
    S: () => S, kaydet, t, esc, dil: () => YSDil.kod(), basla, bolumAc, gunlukBaslat, sesCal, audio, ayarDegisti, sesYaz, menu: menuAc, boot,
    SFX: Ses, panel, panelKapat, panelAcik, renkKoru, azHareket, titre, guncelleMetinler, ayarPaneli, faz: () => faz, susDegisti, sahneYeni, paylasMetni,
    ogrBitti: () => { S.gorulen.ogr = 1; kaydet(); },
    demoFaz: b => { faz = b ? "demo" : "menu"; document.body.classList.toggle("demoda", !!b); seritGizle(); balonGizle(); ekranDuzeni(); ic("bekle", !!b); },
    _test: {
      durum: () => ({ faz, mod: meta && meta.mod, no: meta && meta.no, sayi: E && E.sayi, puan: E && E.puan, motorFaz: E && E.faz, t: E && E.t, kalkan: E && E.kalkan, ipekSeri: E && E.ipekSeri,
        tohum: E && E.Z.tohum, alistirma: !!(meta && meta.alistirma), serit: seritAcik, balon: balonEl.classList.contains("acik") ? balonEl.textContent : "", hayalet: !!Sh.hayalet, sonOlumI: Sh.sonOlumI }),
      E: () => E, sahne: () => Sh,
      manuel(v) { manuel = !!v; if (manuel) { mSaat = sonKare = suAn = performance.now(); acc = 0; onOdenen = 0; } else { sonKare = suAn = performance.now(); } },
      ileri(ms) { let k = Math.max(0, Number(ms) || 0); while (k > 1e-9) { const d = Math.min(16, k); k -= d; mSaat += d; kareIsle(mSaat); } },
      firlat() { girisIsle(mSaat); },
      dokun(ms) { girisIsle(sonKare + (Number(ms) || 0)); },   // son "kare"den ms sonra gelmiş dokunuş
      pencereyeGit() {   // yıldızı pencerenin ortasına getirir (manuel kip); true = pencerede
        let g = 0; const k = 400 / S.ay.hiz;
        while (E && E.faz !== "bitti" && !(E.faz === "yorunge" && YS.pencerede(E)) && g++ < 4000) this.ileri(k);
        if (!E || !YS.pencerede(E)) return false;
        const yari = E.Z.l[E.i].pen / 2; let n = 0; while (n * 4 < yari - 8 && YS.pencerede(E)) { this.ileri(k); n++; }
        return YS.pencerede(E);
      },
      kamera: () => { const h = Sh.kamHedef(E.i); return { y: Sh.kam.y, hedef: h, hata: Math.abs(Sh.kam.y - h) * Sh.olcek(), olcek: Sh.olcek() }; },
      // etiket kutuları: görünüm (client) koordinatında
      etiketler: () => { const r = tuval.getBoundingClientRect(); return R.durum().etiketler.map(e => ({ ad: e.ad, x: e.x + r.left, y: e.y + r.top, w: e.w, h: e.h })); }
    }
  };
  window.YSIC = YSIC;
})();

"use strict";
// İnatçı Karınca · arayüz, ses ve akış. Oyun kuralları mantik.js içindedir (saf); çizim ciz.js; çekirdek bağı cekim.js; öğretici + demo ogretici.js.
// Dışa açılan tek nesne: window.IKIC.
(function () {
  const IK = window.IK, Ciz = window.IKCiz;
  const KEY = IK.KAYIT_ANAHTAR;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const kenet = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk ham metin ilk kaydetmede -bozuk anahtarına saklanır) ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  const yuklenen = IK.kayitOku(depo, KEY);
  let S = yuklenen.kayit, bozukHam = yuklenen.bozuk, uyarildi = false;
  function kaydet() {
    try {
      if (bozukHam != null) {
        // her bozulma ayrı, zaman damgalı yedeğe gider; en eski olanlar (3'ten fazlası) silinir — mevcut yedek asla ezilmez
        const ek = KEY + "-bozuk"; let ad = ek + "-" + Date.now(), k = 0; while (depo.getItem(ad) != null) ad = ek + "-" + Date.now() + "-" + (++k);
        depo.setItem(ad, bozukHam); bozukHam = null;
        try {
          if (depo.getItem(ek) == null) depo.setItem(ek, depo.getItem(ad)); // eski tek anahtar da dolu kalsın
          if (depo.length != null && depo.key) { const L = []; for (let i = 0; i < depo.length; i++) { const kk = depo.key(i); if (kk && kk.indexOf(ek + "-") === 0) L.push(kk); } L.sort(); while (L.length > 3) depo.removeItem(L.shift()); }
        } catch (e) {}
      }
      else {
        let o = null; try { const ham = depo.getItem(KEY); if (ham) o = JSON.parse(ham); } catch (e) { o = null; }
        if (o && typeof o === "object" && !Array.isArray(o)) S = IK.kayitBirlestir(S, o);
      }
      depo.setItem(KEY, JSON.stringify(S));
    } catch (e) { if (!uyarildi) { uyarildi = true; try { console.warn("inatci-karinca: kayıt yazılamadı, oyun bellekte sürüyor"); } catch (x) {} } }
  }

  // ---------- dil ----------
  IKDil.baslat();
  const t = (k, p) => IKDil.t(k, p);
  const kok = document.documentElement;
  const cls = c => kok.classList.contains(c);
  const renkKoru = () => cls("ck-renk-koru");
  const azHareket = () => cls("ck-az-hareket") || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const ic = (f, ...a) => { try { return typeof IKIC[f] === "function" ? IKIC[f](...a) : undefined; } catch (e) { return undefined; } };
  const glif = (tur, o) => Ciz.glif(tur, Object.assign({ renkKoru: renkKoru() }, o || {}));

  // ---------- ses (WebAudio sentezi) ve titreşim ----------
  const Ses = {
    ac: null, mg: null, izin: false, sonNota: 0, notaZ: [],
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
        o.type = tip || "square"; o.frequency.setValueAtTime(f, t0); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, kay), t0 + d);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .1, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
        o.connect(g); g.connect(this.mg); o.start(t0); o.stop(t0 + d + .02);
      } catch (e) {}
    },
    tasKoy() { this.ton(180, .06, "triangle", .16); this.ton(90, .04, "sine", .14); },
    tasKaldir() { this.ton(520, .07, "sine", .1, 0, 300); },
    yolNota(i, kap) { const f = 392 * Math.pow(2, (kap || 0) / 4) * Math.pow(2, i / 12); this.ton(f, .025, "square", .03, i * .018); },
    cingirak(s) { const f = [880, 988, 1109, 1319][Math.min(3, s | 0)]; this.ton(f, .18, "sine", .12); this.ton(f * 2, .09, "sine", .06); },
    yakin() { this.ton(660, .04, "triangle", .06); },
    tekUzak() { this.ton(660, .06, "triangle", .08, 0, 880); this.ton(660, .06, "triangle", .08, .09, 880); },
    tasDus() { this.ton(300, .06, "sine", .1, 0, 200); },
    artiSure() { this.ton(1047, .05, "sine", .08); },
    red() { this.ton(160, .18, "sawtooth", .12, 0, 110); },
    isir() { this.ton(1200, .05, "square", .07, 0, 700); },
    tik() { this.ton(880, .04, "square", .05); },
    kazan() { [523, 659, 784, 1047].forEach((f, i) => this.ton(f, .14, "square", .09, i * .1)); },
    sureDoldu() { [392, 311, 233].forEach((f, i) => this.ton(f, .2, "triangle", .13, i * .15)); },
    seriArt() { this.ton(660, .08, "square", .08); this.ton(990, .12, "square", .08, .08); },
    seriBitti() { this.ton(330, .3, "sawtooth", .1, 0, 180); }
  };
  function audio() { Ses.izin = true; Ses.baslat(); }
  function sesCal(tur) {
    if (!Ses.izin) return; Ses.baslat();
    if (tur === "hata") Ses.red(); else if (tur === "kazan" || tur === "sandik") Ses.kazan(); else Ses.tik();
  }
  function titre(p) {
    if (!S.ay.tit || azHareket() || typeof navigator === "undefined" || !navigator.vibrate) return;
    try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate(p); } catch (e) {}
  }

  // ---------- durum ----------
  let O = null, meta = null, faz = "menu", hb = 48, sonGirdi = 0, sonDokunHucre = -1, sonDokunT = 0, odakC = 0;
  let mesajZ = 0, balonZ = 0, ipucuZ = 0, hayaletZ = 0, parmakZ = 0, sonT = performance.now(), sonSn = -1, bankaAkar = true, gosterKes = -1, hayalet = null, yarimBitti = false;
  let M = null, uretimNo = 0, kartGor = false;
  const tahta = $("tahta"), kap = $("tahta-kap"), katman = $("katman"), okap = $("oyun-kap"), mesaj = $("geri-bildirim"), cv = $("yol"), ctx = cv.getContext("2d"), karincaEl = $("karinca"), serit = $("serit"), sahne = $("sahne");
  const hucreler = [];

  // ---------- yerleşim ----------
  function vhAyarla() {
    const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    kok.style.setProperty("--vh", Math.round(h) + "px");
  }
  function hbOlc() { return Math.floor(Math.min((kap.clientWidth - 16) / O.bolum.H.w, kap.clientHeight / O.bolum.H.h, 72)); }
  function boyutla() {
    if (!O) return;
    const H = O.bolum.H;
    ["sik1", "sik2", "sik3"].forEach(c => sahne.classList.remove(c)); kap.classList.remove("kayar");
    let b = hbOlc();
    if (b < 44) { sahne.classList.add("sik1"); b = hbOlc(); }
    if (b < 44) { sahne.classList.add("sik2"); b = hbOlc(); }
    if (b < 44) { sahne.classList.add("sik3"); kap.classList.add("kayar"); b = 44; }
    b = Math.max(20, b); hb = b;
    tahta.style.setProperty("--hb", b + "px");
    tahta.style.width = H.w * b + "px"; tahta.style.height = H.h * b + "px"; tahta.style.gridTemplateColumns = "repeat(" + H.w + "," + b + "px)";
    const dpr = window.devicePixelRatio || 1;
    cv.style.width = H.w * b + "px"; cv.style.height = H.h * b + "px"; cv.width = Math.round(H.w * b * dpr); cv.height = Math.round(H.h * b * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    karincaKonumla(yuru ? yuru.sonT : 0);
    ciz();
  }
  function olcAra() { if (O && faz !== "menu") boyutla(); }
  window.addEventListener("resize", () => { vhAyarla(); olcAra(); }); window.addEventListener("orientationchange", () => { vhAyarla(); olcAra(); });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", () => { vhAyarla(); olcAra(); });
  if (window.ResizeObserver) new ResizeObserver(() => olcAra()).observe(kap);
  vhAyarla();

  // ---------- metinler ----------
  function guncelleMetinler() {
    kok.lang = IKDil.kod(); kok.dir = IKDil.rtl() ? "rtl" : "ltr";
    document.title = t("ad");
    $("l-tas").textContent = t("hud.tas"); $("l-kirinti").textContent = t("hud.kirinti"); $("l-sure").textContent = t("hud.sure");
    $("l-seri").textContent = O && O.mod === "gunluk" ? t("hud.dokunus") : O && O.mod === "maraton" ? t("hud.harita") : t("hud.seri");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    [["b-geri", "geri"], ["b-temizle", "temizle"], ["b-ipucu", "ipucu"], ["b-pusula", "pusula"]].forEach(([id, a]) => { const e = $(id); e.setAttribute("aria-label", t("arac." + a)); e.title = t("arac." + a); });
    $("b-pusula").innerHTML = glif("pusula");
    $("dondur").textContent = t("oyun.dondur");
    tahta.setAttribute("aria-label", t("baslik"));
    baslikGuncelle(); if (O && faz !== "menu") { hudGuncelle(); hucreleriCiz(); }
  }
  function baslikGuncelle() {
    let b = t("baslik");
    if (O && faz !== "menu") b = O.mod === "gunluk" ? t("oyun.gunEtiket") : O.mod === "maraton" ? t("oyun.maratonEtiket") : t("bolumAd", { n: O.bolum.no });
    const e = $("ust-baslik"); e.classList.remove("msj"); e.textContent = b; e.style.fontSize = ""; e.style.letterSpacing = "";
    if (O && O.mod === "gunluk" && faz !== "menu") e.textContent = b + " · " + t("oyun.enAzGizli");
    for (let f = parseFloat(getComputedStyle(e).fontSize) || 16, n = 0; e.clientWidth > 0 && e.scrollWidth > e.clientWidth && f > 9 && n < 12; n++) { f -= 1; e.style.fontSize = f + "px"; if (f < 13) e.style.letterSpacing = "0"; }
  }
  function mesajYaz(m, sinif, sn) {
    clearTimeout(mesajZ);
    mesaj.textContent = m || ""; mesaj.className = sinif || "";
    if (sahne.classList.contains("sik1")) {   // satır kalktı: mesaj başlığın yerine geçici
      const e = $("ust-baslik");
      if (m) { e.textContent = m; e.classList.add("msj"); mesajZ = setTimeout(baslikGuncelle, (sn || 2.4) * 1000); } else baslikGuncelle();
    } else if (sn) mesajZ = setTimeout(() => { if (mesaj.textContent === m) { mesaj.textContent = ""; mesaj.className = ""; amacYaz(); } }, sn * 1000);
  }
  function amacYaz() {
    if (!O || O.mod !== "bolum" || meta.misafir) return;
    if (!mesaj.textContent && O.bitti == null) {
      if (O.kalan !== null && !O.basladi) { mesaj.textContent = t("oyun.hazir"); mesaj.className = "amac"; }
      else if (O.bolum.no <= 5) { mesaj.textContent = O.bolum.H.k.length > 1 ? t("oyun.amacCok") : t("oyun.amac"); mesaj.className = "amac"; }
    }
  }
  const sureMetin = s => { s = Math.max(0, Math.ceil(s)); return s >= 60 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : String(s); };
  function hudGuncelle() {
    if (!O) return;
    const H = O.bolum.H, par = O.bolum.par, gun = O.mod === "gunluk", mar = O.mod === "maraton";
    const tb = $("v-tas");
    if (O.hak <= 5 && !gun) {
      let h = "";
      for (let i = 0; i < O.hak; i++) h += '<span class="pul">' + glif("pul", { kademe: i < par ? "altin" : "gri", dolu: i < O.tas.length }) + "</span>";
      tb.innerHTML = h; tb.setAttribute("aria-label", O.tas.length + "/" + O.hak);
    } else { tb.textContent = gun ? String(O.tas.length) : O.tas.length + "/" + O.hak; tb.removeAttribute("aria-label"); }
    $("v-kirinti").textContent = O.kapsanan.length + "/" + H.k.length;
    $("hb-kirinti").classList.toggle("parla", O.tekUzak);
    const sureVar = O.kalan !== null || gun;
    $("hb-sure").classList.toggle("gizli", !sureVar);
    $("sure-cubuk").classList.toggle("gizli", O.kalan === null);
    if (O.kalan !== null) {
      $("v-sure").textContent = sureMetin(O.kalan);
      const p = O.sureBas > 0 ? Math.max(0, Math.min(100, 100 * O.kalan / O.sureUst)) : 100;
      $("sure-ic").style.width = p + "%"; const cb = $("sure-cubuk"); cb.setAttribute("aria-valuenow", Math.round(p)); cb.classList.toggle("az", O.kalan <= 10 && O.basladi);
      $("hb-sure").classList.toggle("az", O.kalan <= 10 && O.basladi);
    } else if (gun) $("v-sure").textContent = sureMetin(O.gecen);
    const sb = $("hb-seri");
    sb.classList.toggle("gizli", !gun && !mar && O.kalan === null && O.bolum.no <= 5 ? false : false);
    $("v-seri").textContent = gun ? String(O.hamle) : mar ? String(M ? M.cozulen + 1 : 1) : "🔥" + S.seri;
    $("l-seri").textContent = gun ? t("hud.dokunus") : mar ? t("hud.harita") : t("hud.seri");
    sb.classList.toggle("gizli", !(O.mod !== "bolum" || (!meta.misafir)));
    const ik = $("b-ipucu"), kalanH = O.ipucuHak - O.ipucu, ek = O.mod === "bolum" && !meta.misafir && kalanH <= 0;
    $("b-ipucu-n").textContent = kalanH > 0 ? "×" + kalanH : (ek ? "2🍬" : "");
    ik.disabled = !!O.bitti || faz !== "oyun" || (kalanH <= 0 && !ek);
    $("b-geri").disabled = !!O.bitti || faz !== "oyun" || !O.tas.length; $("b-temizle").disabled = $("b-geri").disabled;
    $("b-pusula").disabled = !!O.bitti || faz !== "oyun";
  }

  // ---------- tahta ----------
  const YON_AD = () => IKDil.d().yon || [];
  function hucreIcerik(c) {
    const H = O.bolum.H, z = H.z[c], g = gosterKes >= 0 ? O.tas.slice(0, gosterKes) : O.tas, tasli = g.indexOf(c) >= 0;
    const yolda = O.yol.indexOf(c) >= 0;
    let h = "", ad = t("nesne.bos"), sinif = "";
    if (z === 1) { h = glif("kaya"); ad = t("nesne.kaya"); }
    else if (z === 2) { h = glif("camur"); ad = t("nesne.camur"); }
    else if (z >= 3) { h = glif("tekyon", { yon: z - 3 }); ad = t("nesne.tekyon", { ad: YON_AD()[z - 3] || "" }); }
    if (c === H.s) { h = glif("seker"); ad = t("nesne.seker"); }
    if (c === H.a) { ad = t("nesne.karinca"); }
    const ki = H.k.indexOf(c);
    if (ki >= 0) {
      const d = O.kapsanan.indexOf(c) >= 0 ? "yolda" : O.yakin.indexOf(c) >= 0 ? "yakin" : "bos";
      h = glif("kirinti", { durum: d }); ad = t(d === "yolda" ? "nesne.kirintiYolda" : d === "yakin" ? "nesne.kirintiYakin" : "nesne.kirinti");
    }
    if (H.y && H.y.indexOf(c) >= 0) { h = glif("yuva", { durum: yolda ? "yolda" : "bos" }); ad = t(yolda ? "nesne.yuvaYolda" : "nesne.yuva"); }
    if (tasli) {
      const uy = O.uyuyan.indexOf(c) >= 0;
      h += glif("tas", { durum: uy ? "uyuyan" : "normal" }); ad = t(uy ? "nesne.tasUyuyan" : "nesne.tas"); sinif += " tasli";
    } else if (hayalet && hayalet.indexOf(c) >= 0 && IK.konabilir(H, c)) h += glif("tas", { durum: "hayalet" });
    if (!tasli && IK.konabilir(H, c) && !O.bitti) sinif += " kon";
    if (yolda && c !== H.a && ki < 0 && c !== H.s) { ad += ", " + t("nesne.yolda"); }
    return { h, ad, sinif: sinif + (yolda ? " yol" : ""), tasli };
  }
  const hucreAnahtar = [];
  function hucreGuncelle(c, ek) {
    const e = hucreler[c]; if (!e || !O) return;
    const H = O.bolum.H, r = hucreIcerik(c), x = c % H.w, y = Math.floor(c / H.w);
    const sinif = "h" + ((x + y) % 2 ? " b2" : "") + r.sinif + (ek || "");
    const an = sinif + "|" + r.h + "|" + r.ad;
    if (hucreAnahtar[c] === an && !ek) return;
    const eskiTasli = e.classList.contains("tasli");
    hucreAnahtar[c] = an;
    const ipucu = e.classList.contains("ipucu"), parmak = e.querySelector(".parmak");
    e.className = sinif + (ipucu ? " ipucu" : "") + (r.tasli && !eskiTasli && e.dataset.ilk ? " " : "");
    e.innerHTML = r.h + (parmak ? parmak.outerHTML : "");
    e.setAttribute("aria-label", t("oyun.hucre", { y: y + 1, x: x + 1, ad: r.ad }));
    if (r.tasli) e.setAttribute("aria-pressed", "true"); else e.removeAttribute("aria-pressed");
    e.dataset.ilk = "1";
  }
  function hucreleriCiz() { if (!O) return; for (let c = 0; c < O.bolum.H.w * O.bolum.H.h; c++) hucreGuncelle(c); }
  function tahtaKur() {
    const H = O.bolum.H, n = H.w * H.h;
    tahta.querySelectorAll(".h").forEach(e => e.remove()); hucreler.length = 0; hucreAnahtar.length = 0;
    const f = document.createDocumentFragment();
    for (let c = 0; c < n; c++) {
      const b = document.createElement("button"); b.type = "button"; b.className = "h"; b.dataset.c = c; b.setAttribute("role", "gridcell"); b.tabIndex = c === odakC ? 0 : -1;
      hucreler.push(b); f.appendChild(b);
    }
    tahta.insertBefore(f, cv);
    tahta.setAttribute("aria-rowcount", H.h); tahta.setAttribute("aria-colcount", H.w);
    hucreleriCiz();
  }
  function tasOturt(c) { const e = hucreler[c]; if (e) { e.classList.remove("tasli"); void e.offsetWidth; e.classList.add("tasli"); } }

  // ---------- canvas: yol noktaları, eşitlik okları, parçacıklar ----------
  let yolAnim = null, parcalar = [], pusulaBit = 0, rafId = 0, yuru = null;
  const merkez = c => { const w = O.bolum.H.w; return { x: ((c % w) + .5) * hb, y: (Math.floor(c / w) + .5) * hb }; };
  function ciz(now) {
    if (!O) return;
    now = now || performance.now();
    const H = O.bolum.H;
    ctx.clearRect(0, 0, H.w * hb, H.h * hb);
    const P = renkKoru() ? Ciz.PALET_RK : Ciz.PALET, yol = O.yol, n = yol.length, r = (renkKoru() ? .12 : .1) * hb;
    const az = azHareket();
    for (let i = 0; i < n - 1; i++) {
      const a = merkez(yol[i]), b = merkez(yol[i + 1]);
      for (let j = 0; j < 3; j++) {
        if (i === 0 && j === 0) continue;
        let olc = 1;
        if (yolAnim && !az && i >= yolAnim.bas) {
          const tt = now - yolAnim.t0 - ((i - yolAnim.bas) * 18 + j * 6);
          if (tt < 0) continue;
          const p = Math.min(1, tt / 160); olc = p < 1 ? 1 + .6 * Math.sin(p * Math.PI) : 1;
        }
        const f = j / 3, x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
        ctx.beginPath(); ctx.arc(x, y, r * olc, 0, 6.2832); ctx.fillStyle = P.yol; ctx.fill(); ctx.lineWidth = Math.max(1, hb * .02); ctx.strokeStyle = P.cizgi; ctx.stroke();
      }
    }
    // eşitlik okları (pusula kararının görüldüğü yerler)
    const parla = now < pusulaBit;
    O.esit.forEach(c => {
      const i = yol.indexOf(c); if (i < 0 || i >= n - 1) return;
      const m = merkez(c), y = Ciz.adimYon(c, yol[i + 1], H.w), k = hb * (parla ? .3 : .2);
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(y * Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -k); ctx.lineTo(k * .7, k * .25); ctx.lineTo(-k * .7, k * .25); ctx.closePath();
      ctx.fillStyle = parla ? "#fff" : "rgba(255,255,255,.85)"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = P.cizgi; ctx.stroke(); ctx.restore();
    });
    parcalar.forEach(p => {
      const a = Math.max(0, p.omur / p.maks); ctx.globalAlpha = a;
      if (p.metin) { ctx.font = "900 " + Math.round(hb * .36) + "px sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 3; ctx.strokeStyle = "#000"; ctx.strokeText(p.metin, p.x, p.y); ctx.fillStyle = p.renk; ctx.fillText(p.metin, p.x, p.y); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fillStyle = p.renk; ctx.fill(); }
    });
    ctx.globalAlpha = 1;
  }
  function parcaEkle(x, y, n, renk, hiz) {
    if (azHareket()) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, v = (hiz || 90) * (.4 + Math.random() * .8); parcalar.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, omur: .6 + Math.random() * .3, maks: .9, r: 2 + Math.random() * 3, renk }); }
    animIste();
  }
  function yaziUc(c, metin, renk) { if (azHareket()) return; const m = merkez(c); parcalar.push({ x: m.x, y: m.y - hb * .2, vx: 0, vy: -45, omur: .9, maks: .9, metin, renk: renk || "#fde68a" }); animIste(); }
  function animIste() { if (!rafId) { rafT = performance.now(); rafId = requestAnimationFrame(dongu); } }
  let rafT = 0;
  function dongu(now) {
    rafId = 0; if (!O) return;
    const dt = Math.min(.05, (now - rafT) / 1000); rafT = now;
    parcalar.forEach(p => { p.omur -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; });
    parcalar = parcalar.filter(p => p.omur > 0);
    if (yolAnim) { const son = (O.yol.length - yolAnim.bas) * 18 + 200; if (now - yolAnim.t0 > son) yolAnim = null; }
    if (yuru) yuruAdim(now);
    ciz(now);
    if (yolAnim || parcalar.length || yuru || now < pusulaBit) rafId = requestAnimationFrame(dongu);
  }
  function yolYenile(eski, ses) {
    const bas = Ciz.yolFarki(eski, O.yol);
    yolAnim = azHareket() ? null : { bas: Math.max(0, bas - 1), t0: performance.now() };
    if (ses) { const sayi = Math.min(6, Math.max(0, O.yol.length - bas)); for (let i = 0; i < sayi; i++) Ses.yolNota(i, O.kapsanan.length); }
    karincaYerlestir(); ciz(); animIste();
  }
  // ---------- karınca ----------
  let karincaYon = -1, karincaIfade = "";
  function karincaCiz(yon, ifade) {
    if (yon === karincaYon && ifade === karincaIfade) return; karincaYon = yon; karincaIfade = ifade;
    karincaEl.innerHTML = glif("karinca", { yon, ifade });
  }
  function ilkYon() { const y = O.yol; return y.length > 1 ? Ciz.adimYon(y[0], y[1], O.bolum.H.w) : 0; }
  function karincaKonumla(tt) {
    if (!O || !O.yol.length) return;
    const g = Ciz.yolGeometri(O.yol, O.bolum.H.w, hb), p = g.nokta(tt || 0);
    karincaEl.style.transform = "translate(" + (p.x - hb / 2).toFixed(1) + "px," + (p.y - hb / 2).toFixed(1) + "px)";
  }
  function karincaYerlestir() {
    if (!O) return;
    karincaEl.classList.remove("dans");
    if (!O.yol.length) { karincaKonumla(0); return; }
    karincaCiz(ilkYon(), "bekle"); karincaKonumla(0);
  }

  // ---------- paneller ----------
  let oncekiOdak = null;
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
    katman.classList.remove("acik", "altta"); katman.innerHTML = "";
    const o = oncekiOdak; oncekiOdak = null; if (o && o.isConnected && o.focus) { try { o.focus({ preventScroll: true }); } catch (e) {} }
  }
  const panelAcik = () => katman.classList.contains("acik");
  // yalnız tam ekran çekirdek katmanı (sayfa/pencere) oyunu durdurur; toast/rozet bildirimi durdurmaz
  const ckAcik = () => { const k = document.querySelector(".ck-kok .ck-perde"); return !!(k && k.getClientRects().length); };
  const RTL = () => !!(window.IKDil && IKDil.rtl && IKDil.rtl());
  const OKI = () => RTL() ? "◀" : "▶";
  // alçak yatay ekranda "telefonu dik tut" duvarı görününce süre akmasın
  const yatayDuvar = window.matchMedia ? window.matchMedia("(orientation: landscape) and (max-height: 359px)") : null;

  function ekranDuzeni() {
    const menu = faz === "menu";
    document.body.classList.toggle("menude", menu); document.body.classList.toggle("oyunda", !menu);
    $("b-dur").style.visibility = menu || faz === "sonuc" || faz === "demo" || faz === "hazir" ? "hidden" : "visible";
    baslikGuncelle();
  }

  // ---------- menü ----------
  function ozetSatiri() {
    const toplam = Object.keys(S.y).length, p = [t("menu.ilerleme", { a: toplam, b: IK.TOPLAM_BOLUM })];
    if (S.seri) p.push(t("menu.seri", { n: S.seri }));
    const alt = Object.keys(S.temiz).length; if (alt) p.push(t("menu.altin", { n: alt }));
    if (S.enMaraton) p.push(t("menu.maratonRekor", { n: S.enMaraton }));
    return p.map(esc).join(" · ");
  }
  function menuAc() {
    faz = "menu"; clearTimeout(mesajZ); clearTimeout(balonZ); duraklatTemizle(); okap.classList.add("gizli"); ic("bekle", false); ekranDuzeni(); yuru = null; O = null;
    const ilk = S.max <= 1 && !Object.keys(S.y).length;
    let gunBitti = null;
    try { const b = ic("gunlukBilgi"), r = b && ic("gunlukSonuc", ic("bugun")); if (r && r.hamle != null) gunBitti = r.hamle; else if (r) gunBitti = (S.gun[ic("bugun")] || {}).d; } catch (e) {}
    panel('<div class="mk" id="mk-yer"></div><h1>' + esc(t("baslik")) + "</h1>" +
      '<button class="dugme" data-a="oyna" type="button"><span>' + OKI() + ' ' + esc(ilk ? t("menu.oyna") : t("menu.devam", { n: S.max })) + "</span></button>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="gunluk" type="button"><span>📅 ' + esc(gunBitti != null ? t("menu.gunlukBitti", { n: gunBitti }) : t("menu.gunluk")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="maraton" type="button"><span>🏃 ' + esc(t("menu.maraton")) + "</span></button></div>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="nasil" type="button"><span>❓ ' + esc(t("menu.nasil")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="demo" type="button"><span>🎬 ' + esc(t("menu.demo")) + "</span></button></div>" +
      '<button class="dugme ikinci kucuk" data-a="ayar" type="button"><span>⚙️ ' + esc(t("menu.ayarlar")) + "</span></button>" +
      '<div class="ck-satir" id="ck-yer"></div><p class="alt ozet">' + ozetSatiri() + "</p>", '[data-a="oyna"]');
    ic("menuEk", $("ck-yer"), $("mk-yer"));
    onUretPlan();
  }
  function ayarPaneli() {
    const vib = typeof navigator !== "undefined" && !!navigator.vibrate;
    const satir = (a, ad, v, alt) => '<div class="satir"><span>' + esc(ad) + (alt ? '<br><small class="alt">' + esc(alt) + "</small>" : "") + '</span><button class="dugme ikinci kucuk" data-a="' + a + '" type="button" role="switch" aria-checked="' + (v ? "true" : "false") + '">' + esc(v ? t("ay.acik") : t("ay.kapali")) + "</button></div>";
    const diller = Object.keys(DIL_ADLARI).map(k => '<button class="dugme ikinci kucuk' + (k === IKDil.kod() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" type="button" lang="' + k + '"' + (k === IKDil.kod() ? ' aria-current="true"' : "") + ">" + esc(DIL_ADLARI[k]) + "</button>").join("");
    panel("<h2>" + esc(t("ay.baslik")) + "</h2>" + satir("ses", t("ay.ses"), S.ay.ses) + (vib ? satir("tit", t("ay.tit"), S.ay.tit) : "") + satir("sure", t("ay.sure"), S.ay.sure, t("ay.sureAlt")) +
      '<h2 class="k">' + esc(t("ay.dil")) + '</h2><div class="diller">' + diller + "</div>" +
      '<div class="ayar-alt"><button class="dugme ikinci" data-a="erisim" type="button">♿ ' + esc(t("ay.erisim")) + '</button><button class="dugme" data-a="ayarTamam" type="button">' + esc(t("tamam")) + "</button></div>", '[data-a="ayarTamam"]');
  }
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); }
  function ayarDegisti(ad, deger) {
    if (ad === "ses") { if (!!deger !== !!S.ay.ses) sesYaz(!!deger); }
    else if (O && (faz === "oyun" || faz === "yuru")) { hucreleriCiz(); boyutla(); karincaYon = -1; karincaYerlestir(); hudGuncelle(); }
  }

  // ---------- harita üretimi: dilimli (donma yok); ön-üretim yalnız boştayken ----------
  let on = null, onZ = 0;
  function uretFabrika(ayar) {
    if (ayar.mod === "gunluk") return { key: "g:" + ayar.gunluk, mk: () => IK.gunlukUretici(ayar.tohum, ayar.no), son: b => b };
    if (ayar.mod === "maraton") return { key: "m:" + ayar.bas + ":" + ayar.i, mk: () => IK.maratonUretici(ayar.bas, ayar.i), son: b => b };
    return { key: "b:" + ayar.no, mk: () => IK.uretici(IK.profil(ayar.no), IK.bolumTohum(ayar.no)), son: b => { IK.bolumSakla(b); return b; } };
  }
  function onUretKur(ayar) {
    const f = uretFabrika(ayar); if (on && on.key === f.key) return;
    on = { key: f.key, u: f.mk(), son: f.son, b: null };
  }
  function bostaMi() {
    if (ckAcik() || panelAcik()) return true;
    if (faz === "menu" || faz === "sonuc") return true;
    if (faz === "yuru") return true;
    return faz === "oyun" && performance.now() - sonGirdi >= 600 && !yolAnim && !rafId;
  }
  function onUretPlan() {
    clearTimeout(onZ);
    if (!on || on.b) return;
    onZ = setTimeout(() => {
      if (!on || on.b) return;
      if (bostaMi()) { const b = on.u.adim(1); if (b) on.b = on.son(b); }
      onUretPlan();
    }, 50);
  }
  document.addEventListener("pointerdown", () => { sonGirdi = performance.now(); }, true); document.addEventListener("keydown", () => { sonGirdi = performance.now(); }, true);
  // bölüm ver: önbellek/ön-üretim/dilimli üretim; göstergeyi önce çizer
  function bolumVer(ayar, cb) {
    if (ayar.mod === "bolum" && (ayar.no <= 3 || IK.bolumOnbellekte(ayar.no))) { cb(IK.bolumGetir(ayar.no)); return; }
    const f = uretFabrika(ayar);
    if (on && on.key === f.key && on.b) { const b = on.b; on = null; cb(b); return; }
    if (!(on && on.key === f.key)) on = { key: f.key, u: f.mk(), son: f.son, b: null };
    const o = on; const sira = ++uretimNo;
    const eskiFaz = faz; faz = "hazir"; ekranDuzeni();
    panel('<div class="mk" id="mk-yer"></div><h2>' + esc(t("oyun.hazirlaniyor")) + "</h2>");
    $("mk-yer").innerHTML = '<span style="display:inline-block;width:56px;height:56px">' + glif("karinca", { yon: 1, ifade: "yuru" }) + "</span>";
    requestAnimationFrame(() => {
      const adim = () => {
        if (sira !== uretimNo) return;
        const b = o.u.adim(2);
        if (b) { o.b = o.son(b); if (on === o) on = null; cb(o.b); } else setTimeout(adim, 0);
      };
      setTimeout(adim, 0);
    });
  }

  // ---------- bölüm başlat ----------
  function basla(ayar) {
    ayar = ayar || {}; gosterNo++; gosterIptal();
    clearTimeout(mesajZ); clearTimeout(balonZ); clearTimeout(ipucuZ); clearTimeout(hayaletZ); clearTimeout(parmakZ); duraklatTemizle();
    try { window.IKOG && IKOG.dur && IKOG.dur(); } catch (e) {}
    ic("bekle", true);
    const a = Object.assign({ mod: "bolum" }, ayar);
    if (a.mod === "maraton") {
      if (!M || a.yeni) { M = { bas: Date.now() >>> 0, i0: Math.min(10, Math.max(4, Math.floor((S.max - 1) / 12))), n: 0, banka: 60, puan: 0, cozulen: 0, ipucu: 2 }; a.yeni = false; }
      a.bas = M.bas; a.i = M.i0 + M.n;
    }
    if (a.mod === "bolum" && !a.misafir) {
      if (S.askida && S.askida !== a.no && !a.tekrar) { S.seri = 0; S.askida = 0; kaydet(); audio(); Ses.seriBitti(); }
    }
    bolumVer(a, b => { uretimNo++; panelKapat(); oyunAc(b, a); });
  }
  function oyunAc(bolum, a) {
    const mod = a.mod, no = bolum.no;
    meta = { ayar: Object.assign({}, a), misafir: !!a.misafir, gecmis: !!a.gecmis, tekrar: !!a.tekrar };
    let sure = bolum.sure, sureli = mod === "bolum" && no > 5 && !!S.ay.sure && sure > 0;
    const tk = S.takil && S.takil.no === no ? S.takil.n : 0;
    if (mod === "bolum" && tk >= 1 && sureli) sure += 20;
    const ay = { mod, sureli, sure, deneme: a.deneme || 1 };
    if (mod === "gunluk") { ay.sureli = false; ay.hak = IK.MAKS_TAS; ay.ipucuHak = 1; }
    else if (mod === "maraton") { ay.sureli = true; ay.sure = M.banka; ay.hak = Math.min(IK.MAKS_TAS, bolum.par + 1); ay.ipucuHak = M.ipucu; }
    else ay.ipucuHak = 1;
    O = IK.oyunYeni(bolum, ay);
    hayalet = a.hayalet && a.hayalet.length ? a.hayalet.slice() : null; gosterKes = -1; yolAnim = null; parcalar = []; yuru = null; yarimBitti = false;
    bankaAkar = mod !== "maraton"; odakC = 0;
    faz = "oyun"; ekranDuzeni(); okap.classList.remove("gizli", "seritte"); serit.classList.add("gizli"); $("araclar").classList.remove("gizli"); $("dondur").classList.add("gizli");
    guncelleMetinler();
    tahtaKur(); boyutla(); karincaYon = -1; karincaYerlestir();
    ciz(); hudGuncelle(); mesajYaz(""); amacYaz();
    if (hayalet && !azHareket()) {}
    sonSn = -1; sonT = performance.now();
    if (mod === "maraton") setTimeout(() => { bankaAkar = true; }, azHareket() ? 100 : 700 + O.yol.length * 18);
    if (!azHareket()) { yolAnim = { bas: 0, t0: performance.now() }; animIste(); }
    if (document.hidden) { duraklat(); return; }
    // bir sonraki harita ön-üretimi
    if (mod === "bolum" && no < IK.TOPLAM_BOLUM && no + 1 > 3 && !IK.bolumOnbellekte(no + 1)) onUretKur({ mod: "bolum", no: no + 1 });
    else if (mod === "maraton") onUretKur({ mod: "maraton", bas: M.bas, i: M.i0 + M.n + 1 });
    onUretPlan();
    tanitimBaslat();
  }
  function tanitimBaslat() {
    const gun = O.mod === "gunluk";
    let l = IK.tanitimlar(O.bolum).filter(k => !S.gorulen.balon["y_" + k] && !(gun && /^(ikiTas|ucTas|dortTas)$/.test(k)));
    if (O.bolum.no <= 3 && O.mod === "bolum") l = l.filter(k => k === "pusula" ? O.bolum.no === 3 : false);
    if (O.mod === "bolum" && O.bolum.no <= 2) l = [];
    l = l.slice(0, 3);
    if (l.length && O.mod === "maraton") {
      // maratonda tam ekran panel süreyi bölmesin: tek satırlık toast
      l.forEach(k => { S.gorulen.balon["y_" + k] = 1; }); kaydet(); mesajYaz(t("yeni." + l[0]), "balon", 4); return;
    }
    if (l.length) {
      faz = "balon";
      panel('<h2>💡 ' + esc(t("yeni.baslik")) + '</h2><ul class="balon-liste">' + l.map(k => "<li>" + esc(t("yeni." + k)) + "</li>").join("") + '</ul><button class="dugme" data-a="anladim" type="button">' + esc(t("yeni.anladim")) + "</button>", '[data-a="anladim"]');
      meta.tanitim = l; return;
    }
    baglamBalon();
  }
  function baglamBalon() {
    if (meta.misafir || !O) return;
    if (O.mod === "bolum" && O.bolum.no === 1) { balon("b1"); const c = O.bolum.cozum[0]; parmakKoy(c); }
    else if (O.mod === "bolum" && O.bolum.no === 2) parmakZ = setTimeout(() => { if (faz === "oyun" && O && !O.hamle) parmakKoy(O.bolum.cozum[0]); }, 8000);
    else if (O.mod === "bolum" && O.kalan !== null && !S.gorulen.balon.b7) balon("b7");
  }
  function parmakKoy(c) { const e = hucreler[c]; if (!e || e.querySelector(".parmak")) return; e.insertAdjacentHTML("beforeend", '<span class="parmak" aria-hidden="true">👆</span>'); }
  function parmakKaldir() { tahta.querySelectorAll(".parmak").forEach(e => e.remove()); clearTimeout(parmakZ); }
  function balon(id) {
    if (S.gorulen.balon[id]) return false;
    S.gorulen.balon[id] = 1; kaydet(); mesajYaz(t("balon." + id), "balon", 4);
    return true;
  }
  function anladim() {
    (meta.tanitim || []).forEach(k => { S.gorulen.balon["y_" + k] = 1; }); meta.tanitim = null; kaydet();
    panelKapat(); faz = "oyun"; sonT = performance.now(); Ses.baslat(); baglamBalon(); hudGuncelle();
  }

  // ---------- oyun döngüsü (süre) ----------
  function kare(dt) {
    if (!O || faz !== "oyun") return;
    dt = Math.min(dt, .1);
    if (O.mod === "maraton" && !bankaAkar) return;
    const oncekiSn = O.kalan !== null ? Math.ceil(O.kalan) : -1;
    IK.tik(O, dt);
    if (O.kalan !== null && O.basladi) { const sn = Math.ceil(O.kalan); if (sn <= 10 && sn !== oncekiSn && sn > 0) { Ses.tik(); if (sn === 10) mesajYaz(t("oyun.sureAz"), "kotu", 2); } }
    hudGuncelle();
    if (O.bitti === "sure") sureDoldu();
  }
  setInterval(() => {
    const now = performance.now();
    let el = Math.min(1, (now - sonT) / 1000); sonT = now;
    if (faz === "oyun" && yatayDuvar && yatayDuvar.matches && !panelAcik()) { duraklat(); return; }
    if (faz !== "oyun" || panelAcik() || ckAcik()) return;
    while (el > 1e-6) { const d = Math.min(.1, el); kare(d); el -= d; if (faz !== "oyun") break; }
  }, 250);

  // ---------- dokunuş ----------
  function hucreDokun(c) {
    if (faz !== "oyun" || !O || O.bitti) return;
    audio();
    const eski = O.yol.slice(), ilkMi = !O.basladi;
    const r = IK.dokun(O, c);
    if (!r) return;
    if (r.tur === "red") {
      Ses.red(); titre([40, 30, 40]);
      const e = hucreler[c]; if (e) { e.classList.remove("red"); void e.offsetWidth; e.classList.add("red"); setTimeout(() => e.classList.remove("red"), 400); }
      if (r.neden === "kapali") { karincaIfade = ""; karincaCiz(ilkYon(), "salla"); setTimeout(() => { if (O) { karincaYon = -1; karincaYerlestir(); } }, 700); }
      mesajYaz(t(r.neden === "yasak" ? "oyun.yasak" : r.neden === "hak" ? "oyun.hakBitti" : "oyun.kapali"), "kotu", 2.4);
      if (r.neden === "hak") ["b-geri", "b-temizle"].forEach(id => { const e = $(id); e.classList.remove("nabiz"); void e.offsetWidth; e.classList.add("nabiz"); });
      if (!meta.misafir) { if (r.neden === "kapali") balon("b4"); else if (r.neden === "hak") balon("b5"); }
      return;
    }
    if (ilkMi) { parmakKaldir(); hayaletKaldir(); }
    parmakKaldir();
    if (r.tur === "kondu") { Ses.tasKoy(); titre(10); } else if (r.tur === "kalkti") Ses.tasKaldir(); else Ses.tasKaldir();
    odakC = c;
    r.yol = O.yol;
    // hücreler: taşlar, kırıntı/yuva durumları, uyuyan taşlar
    hucreleriCiz(); if (r.tur === "kondu") tasOturt(c);
    yolYenile(eski, r.degisti);
    r.yeniKapsanan.forEach((k, i) => { Ses.cingirak(Math.min(3, O.kapsanan.indexOf(k))); titre([15, 30, 15]); const e = hucreler[k]; if (e) { e.classList.remove("kapsa"); void e.offsetWidth; e.classList.add("kapsa"); } const m = merkez(k); parcaEkle(m.x, m.y, 8, "#fde68a", 80); });
    if (r.artiSure > 0) { Ses.artiSure(); r.yeniKapsanan.forEach(k => yaziUc(k, t("oyun.artiSure", { n: 3 }), "#fff")); }
    if (r.yeniYakin.length && !r.kazandi) { Ses.yakin(); r.yeniYakin.forEach(k => { const e = hucreler[k]; if (e) { e.classList.remove("titre"); void e.offsetWidth; e.classList.add("titre"); setTimeout(() => e.classList.remove("titre"), 600); } }); }
    if (r.yeniTekUzak && !r.kazandi) { Ses.tekUzak(); mesajYaz(t("oyun.tekUzak"), "iyi", 3); const hk = $("hb-kirinti"); hk.classList.remove("nabiz"); void hk.offsetWidth; hk.classList.add("nabiz"); if (!meta.misafir) balon("b3"); }
    else if (!r.kazandi) {
      if (r.tur === "kondu" && !r.degisti) { mesajYaz(t("oyun.yolDegismedi"), "", 2.4); if (!meta.misafir) balon("b2"); }
      else if (r.yeniKapsanan.length) mesajYaz(O.kapsanan.length === O.bolum.H.k.length ? t("oyun.hepsi") : t("oyun.kapsandi"), "iyi", 2.4);
      else if (r.yeniYakin.length) mesajYaz(t("oyun.yakin"), "", 2.4);
      else if (O.mod === "bolum" && O.tas.length === O.bolum.par + 1 && r.tur === "kondu" && O.hak > O.bolum.par) mesajYaz("★★☆", "", 2);
      else mesajYaz(t("oyun.yolUzunluk", { n: O.uzunluk }), "", 2.4);
    }
    if (O.mod !== "maraton" && O.kalan !== null && ilkMi) mesajYaz("");
    hudGuncelle();
    if (r.kazandi) kazanma(r);
    else if (!O.basladi) amacYaz();
  }
  function hayaletKaldir() {
    if (!hayalet) return;
    const l = hayalet; hayalet = null;
    if (azHareket()) { hucreleriCiz(); return; }
    l.forEach(c => { const e = hucreler[c]; if (e) e.classList.add("sol"); });
    clearTimeout(hayaletZ); hayaletZ = setTimeout(hucreleriCiz, 420);
  }

  // ---------- kazanma ----------
  function kazanma(r) {
    faz = "yuru"; clearTimeout(ipucuZ); hucreler.forEach(e => e.classList.remove("ipucu"));
    hudGuncelle();
    const bekle = r.dusenTas && r.dusenTas.length ? 220 : 0;
    r.dusenTas.forEach(c => { const e = hucreler[c]; if (e) e.classList.add("dusen"); });
    if (bekle) { Ses.tasDus(); mesajYaz(t("oyun.tasDustu"), "", 2); }
    const sn = O.mod === "maraton" ? null : kazanmaKaydi();
    meta.sn = sn; hudGuncelle();
    if (O.mod === "bolum" || O.mod === "gunluk") seritGoster(sn);
    setTimeout(() => { hucreleriCiz(); yuruBaslat(); }, bekle);
  }
  function yuruBaslat() {
    if (!O) return;
    const n = O.yol.length, cap = (O.bolum.no <= 5 && O.mod === "bolum") ? 1200 : O.mod === "maraton" ? 1200 : 2200;
    let sure = Math.min(cap, (n - 1) * 110);
    if (azHareket()) sure = Math.min(400, sure);
    yuru = { t0: performance.now(), sure: Math.max(200, sure), isirilan: [], sonT: 0, bitti: false };
    animIste();
  }
  function yuruAdim(now) {
    const Y = yuru; if (!Y || Y.bitti) return;
    const tt = Math.min(1, (now - Y.t0) / Y.sure), n = O.yol.length;
    Y.sonT = tt;
    const idx = tt * (n - 1), seg = Math.min(n - 2, Math.floor(idx));
    karincaCiz(Ciz.adimYon(O.yol[seg], O.yol[seg + 1], O.bolum.H.w), "yuru"); karincaKonumla(tt);
    O.bolum.H.k.forEach((k, i) => {
      const ki = O.yol.indexOf(k);
      if (ki >= 0 && idx >= ki && Y.isirilan.indexOf(k) < 0) { Y.isirilan.push(k); Ses.isir(); const m = merkez(k); parcaEkle(m.x, m.y, 6, "#f0b354", 70); yaziUc(k, "+25", "#fde68a"); const e = hucreler[k]; if (e) e.innerHTML = glif("bos"); }
    });
    if (tt >= 1) yuruBitis();
  }
  function yuruBitis() {
    const Y = yuru; if (!Y || Y.bitti) return; Y.bitti = true;
    karincaCiz(O.bolum.H.s >= 0 && O.yol.length > 1 ? Ciz.adimYon(O.yol[O.yol.length - 2], O.yol[O.yol.length - 1], O.bolum.H.w) : 0, "dans"); karincaEl.classList.add("dans");
    if (!azHareket()) { const m = merkez(O.bolum.H.s); parcaEkle(m.x, m.y, 26, "#fbbf24", 150); parcaEkle(m.x, m.y, 14, "#84cc16", 130); }
    Ses.kazan(); titre([30, 40, 30, 40, 60]);
    yuruSon();
  }
  function yuruAtla() { if (!yuru || yuru.bitti) return; yuru.t0 = performance.now() - yuru.sure - 1; yuruAdim(performance.now()); }
  function yuruSon() {
    const sn = meta.sn;
    if (O.mod === "maraton") { setTimeout(() => { if (faz === "yuru") maratonSonraki(); }, azHareket() ? 100 : 500); return; }
    if (O.mod === "gunluk") { setTimeout(() => { if (faz === "yuru") sonucPaneli(); }, 450); return; }
    if (sn && (sn.tamPanel)) setTimeout(() => { if (faz === "yuru") sonucPaneli(); }, 450);
    else faz = "yuru";   // şerit açık kalır; Sonraki ▶ ile devam
  }

  // ---------- kayıt: kazanma ----------
  function sayacOl(ad) { ic("ol", ad, { miktar: 1 }); }
  const KART_SIRA = [["enkisa", () => 1], ["pusula", () => 3], ["dolayli", () => 6], ["tersten", () => 21]];
  function kartTetik() {
    try {
      const d = ic("durum"), gor = (d && d.kart) || {}, no = O.bolum.no, H = O.bolum.H;
      const l = [["enkisa", no >= 1], ["pusula", no >= 3], ["dolayli", no >= 6], ["tersten", no >= 21], ["camur", H.z.some(v => v === 2)], ["tekyon", H.z.some(v => v >= 3)]];
      for (const [id, ok] of l) if (ok && !gor[id]) { ic("ol", "mekanik", { id }); break; }
    } catch (e) {}
  }
  function kazanmaKaydi() {
    const b = O.bolum, no = b.no, H = b.H, tas = O.tas.length, yildiz = O.yildiz, gos = O.gosterildi, yaz = !meta.misafir;
    const tekSefer = !gos && O.hamle === b.par && O.ipucu === 0;
    const sn = { yildiz, tas, tekSefer, altin: false, rekor: false, puan: 0, tamPanel: false, ilkBitis: false, odul: null, seri: S.seri, gosterildi: gos, hamle: O.hamle };
    const kalan = O.kalan == null ? 0 : O.kalan, sure = Math.round(O.gecen);
    if (O.mod === "gunluk") {
      const k = meta.ayar.gunluk; let g = S.gun[k]; const ilk = !g;
      if (ilk) { g = S.gun[k] = { d: kenet(O.hamle, 1, 999), y: yildiz, t: kenet(tas, 1, 6) }; S.ist.gunluk++; }
      else { g.y = Math.max(g.y, yildiz); g.t = Math.min(g.t, kenet(tas, 1, 6)); }
      sn.ilkBitis = ilk; sn.d = g.d; sn.puan = IK.puanHesapla({ yildiz, kalan: 0, ilkDeneme: ilk, seri: 0, tekSefer: false });
      S.ist.kazanma++; S.ist.oyun++; S.ist.tas += tas; kaydet();
      if (ilk && !gos) { if (yildiz === 3) { sayacOl("par"); if (b.par === 4) sayacOl("dortTas"); } if (H.z.some(v => v === 2)) sayacOl("camur"); if (H.z.some(v => v >= 3)) sayacOl("tekyon"); }
      ic("ol", "bolumBitti", { no: b.no, yildiz, ipucu: gos ? 3 : O.ipucu, hamle: g.d, sure, gunluk: k });
      kartTetik(); ic("yenile"); sn.tamPanel = true; return sn;
    }
    const eskiY = S.y[no] || 0, eskiP = S.enPuan[no] || 0;
    sn.ilkBitis = !eskiY;
    if (yaz) {
      if (gos) { if (eskiY < 3) { S.seri = 0; S.askida = 0; } } // 3 yıldızlı bölümü yardımla tekrar oynamak seriyi bozmaz
      else if (yildiz === 3) { if (eskiY < 3) { S.seri++; if (S.askida === no) S.askida = 0; } }
      else if (eskiY < 3) S.askida = no;
      S.enSeri = Math.max(S.enSeri, S.seri); sn.seri = S.seri;
      sn.puan = gos ? 100 : IK.puanHesapla({ yildiz, kalan, ilkDeneme: O.deneme === 1, seri: S.seri, tekSefer });
      sn.rekor = eskiP > 0 && sn.puan > eskiP;
      S.y[no] = Math.max(eskiY, yildiz); if (!gos) S.enAz[no] = Math.min(S.enAz[no] || 99, kenet(tas, 1, 6));
      S.enPuan[no] = Math.max(eskiP, sn.puan); S.puan = Object.keys(S.enPuan).reduce((a, k) => a + S.enPuan[k], 0);
      if (no === S.max) S.max = Math.min(120, no + 1); if (no >= 120) S.bitti120 = true;
      if (!eskiY && O.deneme === 1 && tekSefer && !gos) { S.temiz[no] = 1; sn.altin = true; }
      S.takil = { no, n: 0 }; S.ist.kazanma++; S.ist.oyun++; S.ist.tas += tas; S.gorulen.ogr = 1;
      if (eskiY < 3 && yildiz === 3 && !gos) sn.carpanArt = IK.carpan(S.seri) > IK.carpan(S.seri - 1) && S.seri > 0;
      kaydet();
      if (!gos) {
        if (eskiY < 3 && yildiz === 3) { sayacOl("par"); if (b.par === 4) sayacOl("dortTas"); }
        if (!eskiY) { if (H.z.some(v => v === 2)) sayacOl("camur"); if (H.z.some(v => v >= 3)) sayacOl("tekyon"); if (O.deneme >= 3) sayacOl("inat"); if (O.kalan !== null && O.kalan <= 3) sayacOl("sonSaniye"); }
      }
      ic("ol", "bolumBitti", { no, yildiz, ipucu: gos ? 3 : O.ipucu, hamle: tas, sure });
      kartTetik(); ic("yenile");
      if (sn.carpanArt) { Ses.seriArt(); }
    } else {
      sn.puan = gos ? 100 : IK.puanHesapla({ yildiz, kalan, ilkDeneme: O.deneme === 1, seri: 0, tekSefer });
      ic("ol", "bolumBitti", { no, yildiz, ipucu: gos ? 3 : O.ipucu, hamle: tas, sure, misafir: true });
    }
    let top = 0; Object.keys(S.y).forEach(k => { top += S.y[k]; });
    sn.odul = IK.odulSatiri(no, top);
    sn.tamPanel = yildiz < 3 || no % 5 === 0 || sn.rekor || no === 120 || meta.misafir || gos;
    return sn;
  }
  function odulHtml(o) {
    if (!o) return "";
    const m = o.tur === "bolge" ? t("sonuc.odulBolge", { ad: t("cek.bolge." + o.bolge), n: o.n }) : o.tur === "album" ? t("sonuc.odulAlbum", { n: o.n }) : t("sonuc.odulSandik", { n: o.n });
    const p = o.tur === "bolge" ? 100 * (20 - o.n) / 20 : o.tur === "album" ? 100 * (5 - o.n) / 5 : 70;
    return '<div class="odul">' + esc(m) + "<i><b style=\"width:" + Math.round(p) + '%"></b></i></div>';
  }
  function seritGoster(sn) {
    okap.classList.add("seritte"); serit.classList.remove("gizli");
    const yil = "★".repeat(sn.yildiz) + "☆".repeat(3 - sn.yildiz);
    serit.innerHTML = '<div class="sy"><b>' + yil + "</b><small>+" + sn.puan + (sn.altin ? " 🐜✨" : "") + '</small></div>' +
      (O.mod === "bolum" ? '<button id="b-sonraki" class="dugme" type="button">' + esc(t("sonuc.sonrakiKisa")) + '</button><button id="b-ayrinti" class="dugme ikinci kare" type="button" aria-label="' + esc(t("sonuc.ayrinti")) + '" title="' + esc(t("sonuc.ayrinti")) + '">⋯</button>' : "");
    if (O.mod === "bolum" && !sn.tamPanel && sn.odul) { mesajYaz(odulYazi(sn.odul), "amac"); }
  }
  function odulYazi(o) { return o.tur === "bolge" ? t("sonuc.odulBolge", { ad: t("cek.bolge." + o.bolge), n: o.n }) : o.tur === "album" ? t("sonuc.odulAlbum", { n: o.n }) : t("sonuc.odulSandik", { n: o.n }); }

  // ---------- sonuç ----------
  const icinde2 = (d, x) => d.indexOf(x) >= 0;
  function sonucPaneli() {
    if (!O) return;
    faz = "sonuc"; ekranDuzeni(); yuru = null; ic("bekle", false); okap.classList.add("gizli");
    const sn = meta.sn || {}, b = O.bolum, no = b.no, sat = (a, v) => "<li><span>" + esc(a) + "</span><b>" + esc(v) + "</b></li>";
    if (O.bitti === "kazandi") {
      const gun = O.mod === "gunluk", gos = O.gosterildi;
      const yil = '<div class="yildizlar" role="img" aria-label="' + esc(t("sonuc.yildiz") + ": " + sn.yildiz + "/3") + '">' + [1, 2, 3].map(i => '<i class="' + (i <= sn.yildiz ? "ac" : "") + '">★</i>').join("") + "</div>";
      let rz = "";
      if (sn.tekSefer) rz += '<div class="rozet-s">' + esc(t("sonuc.tekSefer")) + "</div> ";
      if (sn.altin) rz += '<div class="rozet-s altin">🐜✨ ' + esc(t("sonuc.altin")) + "</div>";
      if (gos) rz += '<div class="rozet-s">' + esc(t("sonuc.gosterildi")) + "</div>";
      if (sn.rekor) rz += '<div class="rozet-s">' + esc(t("sonuc.rekor", { n: sn.puan })) + "</div>";
      const satirlar = [];
      satirlar.push(sat(t("sonuc.tasSatir", { a: sn.tas, b: b.par }), ""));
      satirlar.push(sat(t("sonuc.dokunusSatir", { a: sn.hamle, b: b.par }), ""));
      if (gun && !sn.ilkBitis) satirlar.push(sat(t("sonuc.ilkCozum", { n: sn.d }), ""));
      satirlar.push(sat(t("sonuc.sure"), t("sn", { n: Math.round(O.gecen) })));
      satirlar.push(sat(t("sonuc.puan"), "+" + sn.puan));
      if (!gun) satirlar.push(sat(t("sonuc.seri"), "🔥 " + S.seri));
      else { const sr = ic("seri"); if (sr && sr.uzunluk != null) satirlar.push(sat(t("sonuc.seri"), "🔥 " + sr.uzunluk)); }
      const kanca = sn.yildiz < 3 && !gun && S.seri >= 1 && !gos ? '<p class="kanca">' + esc(t("sonuc.askida")) + "</p>" : "";
      let bt = "";
      if (gun) {
        bt += '<button class="dugme" data-a="paylasGun" type="button">' + esc(t("sonuc.paylas")) + "</button>";
        if (sn.yildiz < 3) bt += '<button class="dugme ikinci" data-a="dahaAz" type="button">' + esc(t("sonuc.dahaAz")) + "</button>";
      } else {
        if (sn.yildiz === 3 || gos) { if (no < 120 && !meta.misafir) bt += '<button class="dugme" data-a="sonraki" type="button">' + esc(t("sonuc.sonraki")) + " " + OKI() + "</button>"; }
        else bt += '<button class="dugme" data-a="dahaAz" type="button">' + esc(t("sonuc.dahaAz")) + '</button><button class="dugme ikinci" data-a="sonraki" type="button">' + esc(t("sonuc.sonraki")) + " " + OKI() + "</button>";
        if (!meta.misafir) bt += '<button class="dugme ikinci kucuk" data-a="gonder" type="button">' + esc(t("sonuc.gonder")) + "</button>";
      }
      if (sn.yildiz < 3 && !gos && !S.gorulen.balon.b6 && !meta.misafir) { S.gorulen.balon.b6 = 1; kaydet(); kanca === "" && (rz += '<p class="kanca">' + esc(t("balon.b6")) + "</p>"); }
      panel("<h2>" + esc(gun ? t("sonuc.gunTamam") : t("sonuc.kazandin")) + "</h2>" + yil + rz + '<ul class="liste">' + satirlar.join("") + "</ul>" + (gun ? '<p class="alt">' + esc(t("sonuc.ayakIzi")) + "</p>" : odulHtml(sn.odul)) + kanca + bt +
        '<button class="dugme ikinci" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button>", ".dugme");
    } else if (O.bitti === "sure") {
      const kz = O.kapsanan.length, top = b.H.k.length;
      const cumle = O.tekUzak && O.hamle > 0 ? t("sonuc.tekUzak") : kz === top - 1 ? t("sonuc.birKaldi") : t("sonuc.kacKaldi", { a: kz, b: top });
      const tk = S.takil && S.takil.no === no ? S.takil.n : 0;
      katman.classList.add("altta"); hucreleriCiz();
      b.H.k.forEach(c => { if (!icinde2(O.kapsanan, c)) { const e = hucreler[c]; if (e) e.classList.add("kacti"); } });
      okap.classList.remove("gizli"); $("araclar").classList.add("gizli");
      panel("<h2>" + esc(t("sonuc.sureDoldu")) + "</h2><p>" + esc(cumle) + '</p><button class="dugme" data-a="tekrar" type="button">' + esc(tk >= 1 ? t("sonuc.tekrarArti", { n: 20 }) : t("sonuc.tekrar")) + "</button>" +
        (tk >= 5 ? '<button class="dugme ikinci" data-a="yolGoster" type="button">' + esc(t("sonuc.yolGoster")) + "</button>" : "") +
        '<button class="dugme ikinci" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button>", '[data-a="tekrar"]');
    }
  }
  function sureDoldu() {
    if (faz !== "oyun" || !O) return;
    faz = "sonuc"; yuru = null; Ses.sureDoldu(); titre([80, 50, 80]);
    const b = O.bolum;
    if (O.mod === "maraton") { maratonBitir(); return; }
    meta.sonTas = O.tas.slice();
    if (O.mod === "bolum" && !meta.misafir) {
      const tk = S.takil && S.takil.no === b.no ? S.takil.n : 0; S.takil = { no: b.no, n: Math.min(99, tk + 1) };
      S.ist.sureDoldu++; S.ist.oyun++; kaydet();
    }
    sonucPaneli();
  }
  function tekrarBaslat(sureArti) {
    const a = Object.assign({}, meta.ayar, { tekrar: true, deneme: (O ? O.deneme : 1) + 1, hayalet: meta.sonTas || [] });
    if (sureArti) a.deneme = (O ? O.deneme : 1) + 1;
    ic("ol", "tekrar", {});
    panelKapat(); basla(a);
  }
  function dahaAzDene() { const a = Object.assign({}, meta.ayar, { tekrar: true, deneme: (O ? O.deneme : 1) + 1, hayalet: O ? O.tas.slice() : [] }); panelKapat(); basla(a); }
  let gosterZ = [], gosterNo = 0;
  function gosterIptal() { gosterZ.forEach(clearTimeout); gosterZ = []; }
  function yolGosterBaslat() {
    if (!O || O.bitti === "kazandi") return;
    gosterIptal();
    const b = O.bolum, a = Object.assign({}, meta.ayar, { tekrar: true, deneme: O.deneme + 1 });
    panelKapat(); faz = "hazir";
    // bölümü yeniden aç (süresiz), sonra çözümü göster; gösterim sırasında dokunuş/duraklat/süre kapalı
    const sn0 = ++gosterNo;
    bolumVer(a, bo => {
      if (sn0 !== gosterNo) return;
      oyunAc(bo, a);
      if (O) { O.kalan = null; } gosterIptal();
      if (faz === "menu") return;
      faz = "goster"; panelKapat();
      const sira = IK.yolGoster(O);
      const r = { dusenTas: [], kazandi: O.bitti === "kazandi" };
      gosterKes = 0; hucreleriCiz();
      sira.forEach((c, i) => gosterZ.push(setTimeout(() => { if (!O || faz !== "goster") return; gosterKes = i + 1; hucreleriCiz(); tasOturt(c); Ses.tasKoy(); yolYenile(O.yol, true); }, 600 * (i + 1))));
      gosterZ.push(setTimeout(() => { if (!O || faz !== "goster") return; gosterKes = -1; hucreleriCiz(); yolYenile([], false); kazanma(r); }, 600 * (sira.length + 1)));
    });
  }

  // ---------- araçlar ----------
  function geriAl() { if (faz !== "oyun" || !O) return; audio(); const eski = O.yol.slice(), r = IK.geriAl(O); if (r) arayuzSonrasi(r, eski); }
  function temizleEt() { if (faz !== "oyun" || !O) return; audio(); const eski = O.yol.slice(), r = IK.temizle(O); if (r) arayuzSonrasi(r, eski); }
  function arayuzSonrasi(r, eski) {
    parmakKaldir(); hayaletKaldir(); Ses.tasKaldir(); hucreleriCiz(); yolYenile(eski, r.degisti); mesajYaz(""); hudGuncelle(); amacYaz();
    if (r.kazandi) kazanma(r);
  }
  function ipucuIste() {
    if (faz !== "oyun" || !O || O.bitti) return;
    audio();
    let r = null;
    if (O.ipucu < O.ipucuHak) r = IK.ipucuAl(O);
    else if (O.mod === "bolum" && !meta.misafir) {
      if (S.seker >= 2) { S.seker -= 2; kaydet(); O.ipucuHak++; r = IK.ipucuAl(O); mesajYaz(t("oyun.sekerEksi", { n: 2 }), "", 2); }
      else { mesajYaz(t("oyun.sekerYok"), "kotu", 2.4); return; }
    }
    if (!r) return;
    if (O.mod === "maraton" && M) M.ipucu = O.ipucuHak - O.ipucu;
    Ses.tik(); ic("ol", "ipucu", {});
    hucreler.forEach(e => e.classList.remove("ipucu")); const e = hucreler[r.c]; if (e) e.classList.add("ipucu");
    mesajYaz(t(r.tur === "koy" ? "oyun.ipucuKoy" : "oyun.ipucuKaldir"), "balon", 2.6);
    clearTimeout(ipucuZ); ipucuZ = setTimeout(() => hucreler.forEach(x => x.classList.remove("ipucu")), 2500);
    hudGuncelle();
  }
  function pusulaBas() {
    if (faz !== "oyun" || !O) return; audio(); Ses.tik();
    mesajYaz(t("oyun.pusulaAcik"), "balon", 3.5); pusulaBit = performance.now() + 1500; animIste(); setTimeout(() => ciz(), 1600);
  }

  // ---------- duraklat ----------
  function duraklatTemizle() { tahta.classList.remove("bulanik"); }
  function duraklat() {
    if (faz !== "oyun" || !O) return;
    faz = "duraklat"; Ses.askiya();
    panel("<h2>" + esc(t("duraklat.baslik")) + '</h2><button class="dugme" data-a="devamEt" type="button">' + esc(t("duraklat.devam")) + "</button>" +
      (O.mod === "bolum" && O.kalan === null && O.ipucu >= 3 && !meta.misafir ? '<button class="dugme ikinci" data-a="yolGoster" type="button">' + esc(t("sonuc.yolGoster")) + "</button>" : "") +
      '<button class="dugme ikinci" data-a="kosuMenu" type="button">' + esc(t("duraklat.menu")) + "</button>", '[data-a="devamEt"]');
  }
  function devamEt() { if (faz !== "duraklat") return; panelKapat(); faz = "oyun"; sonT = performance.now(); Ses.baslat(); }

  // ---------- maraton ----------
  function maratonSonraki() {
    const b = O.bolum, par = b.par, tas = O.tas.length;
    let bonus = 8 + 3 * par + (tas <= par ? 5 : 0); if (b.asama === 3) bonus = Math.ceil(bonus / 2);
    M.banka = Math.min(90, (O.kalan || 0) + bonus);
    M.puan += IK.puanHesapla({ yildiz: O.yildiz, kalan: O.kalan || 0, ilkDeneme: true, seri: 0, tekSefer: false }); M.cozulen++; M.ipucu = O.ipucuHak - O.ipucu; M.n++;
    if (!ic("faz")) {}
    basla({ mod: "maraton" });
  }
  function maratonBitir() {
    const yeni = M.cozulen > S.enMaraton; S.ist.maraton++; S.ist.oyun++; if (M.cozulen > S.enMaraton) S.enMaraton = M.cozulen; S.rekor = Math.max(S.rekor, M.puan); kaydet();
    ic("ol", "oyun", { miktar: 1 }); ic("yenile");
    const yak = !yeni && S.enMaraton - M.cozulen > 0 && S.enMaraton - M.cozulen <= 3 ? '<p>' + esc(t("sonuc.maratonYakin", { n: S.enMaraton - M.cozulen })) + "</p>" : "";
    ic("bekle", false); okap.classList.add("gizli");
    panel("<h2>" + esc(t("sonuc.maratonBitti")) + "</h2>" + (yeni && M.cozulen > 0 ? '<div class="rozet-s">' + esc(t("sonuc.yeniRekor")) + "</div>" : "") + '<ul class="liste">' + "<li><span>" + esc(t("sonuc.cozulen")) + "</span><b>" + M.cozulen + "</b></li><li><span>" + esc(t("sonuc.puan")) + "</span><b>" + M.puan + "</b></li></ul>" + yak +
      '<button class="dugme" data-a="maraton" type="button">' + esc(t("sonuc.yenidenOyna")) + '</button><button class="dugme ikinci" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button>", '[data-a="maraton"]');
    M = null; faz = "sonuc"; ekranDuzeni();
  }

  // ---------- giriş ----------
  function menuyeDon() { gosterNo++; gosterIptal(); clearTimeout(mesajZ); M = null; ic("kapat"); menuAc(); }
  function altKur() {
    katman.addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b) return; audio(); Ses.tik(); const a = b.dataset.a;
      if (a === "oyna") bolumAc(S.max, {});
      else if (a === "gunluk") ic("ac", "gunluk");
      else if (a === "maraton") { M = null; basla({ mod: "maraton", yeni: true }); }
      else if (a === "nasil") { if (window.IKOG) IKOG.nasil(0, () => menuAc()); }
      else if (a === "demo") { if (window.IKOG) IKOG.demo(() => menuAc()); }
      else if (a === "ayar") ayarPaneli();
      else if (a === "ayarTamam") menuAc();
      else if (a === "ses") { sesYaz(!S.ay.ses); ic("cekAyarla", "ses", !!S.ay.ses); ayarPaneli(); }
      else if (a === "tit") { S.ay.tit = S.ay.tit ? 0 : 1; kaydet(); if (S.ay.tit) titre(30); ayarPaneli(); }
      else if (a === "sure") { S.ay.sure = S.ay.sure ? 0 : 1; kaydet(); ayarPaneli(); }
      else if (a === "dilSec") { if (IKDil.ayarla(b.dataset.v)) { guncelleMetinler(); ic("dilDegisti"); ayarPaneli(); } }
      else if (a === "erisim") ic("ac", "ayarlar");
      else if (a === "devamEt") devamEt();
      else if (a === "kosuMenu") menuyeDon();
      else if (a === "anladim") anladim();
      else if (a === "menuyeDon") menuyeDon();
      else if (a === "sonraki") bolumAc(Math.min(120, O.bolum.no + 1), { ardisik: true });
      else if (a === "tekrar") tekrarBaslat();
      else if (a === "dahaAz") dahaAzDene();
      else if (a === "yolGoster") yolGosterBaslat();
      else if (a === "paylasGun") ic("paylasGunluk", meta.ayar.gunluk);
      else if (a === "gonder") ic("paylasBolum", O.bolum.no);
    });
    serit.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return; audio();
      if (b.id === "b-sonraki") {
        if (O && O.bitti === "kazandi") {
          if (yuru && !yuru.bitti) yuruAtla();
          if (meta.sn && meta.sn.tamPanel) sonucPaneli(); else if (O.bolum.no < 120) bolumAc(O.bolum.no + 1, { ardisik: true }); else sonucPaneli();
        }
      } else if (b.id === "b-ayrinti") { if (yuru && !yuru.bitti) yuruAtla(); sonucPaneli(); }
    });
    // tahta: TEK tetik kuralı (pointerdown + klavye); click yok sayılır
    let bas = null;
    tahta.addEventListener("pointerdown", e => {
      const h = e.target.closest(".h"); if (!h || !e.isPrimary || e.button !== 0) return;
      document.body.classList.remove("klavye");
      const c = +h.dataset.c;
      if (kap.classList.contains("kayar")) { bas = { c, x: e.clientX, y: e.clientY }; return; }
      e.preventDefault(); tetik(c);
    });
    tahta.addEventListener("pointerup", e => {
      if (!bas) return; const b = bas; bas = null;
      const h = document.elementFromPoint(e.clientX, e.clientY), hh = h && h.closest && h.closest(".h");
      if (hh && +hh.dataset.c === b.c && Math.hypot(e.clientX - b.x, e.clientY - b.y) < 10) tetik(b.c);
    });
    tahta.addEventListener("pointercancel", () => { bas = null; });
    tahta.addEventListener("click", e => { if (e.target.closest(".h")) e.preventDefault(); });
    tahta.addEventListener("keydown", e => {
      const h = e.target.closest && e.target.closest(".h"); if (!h) return;
      const c = +h.dataset.c, H = O && O.bolum.H;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) tetik(c); }
      else if (H && /^Arrow/.test(e.key)) {
        let x = c % H.w, y = Math.floor(c / H.w);
        if (e.key === "ArrowLeft") x--; else if (e.key === "ArrowRight") x++; else if (e.key === "ArrowUp") y--; else y++;
        if (x >= 0 && x < H.w && y >= 0 && y < H.h) { const n = y * H.w + x; hucreler.forEach(q => { q.tabIndex = -1; }); hucreler[n].tabIndex = 0; hucreler[n].focus(); odakC = n; }
        e.preventDefault();
      }
    });
    $("b-geri").addEventListener("click", geriAl); $("b-temizle").addEventListener("click", temizleEt); $("b-ipucu").addEventListener("click", ipucuIste); $("b-pusula").addEventListener("click", pusulaBas);
    $("b-dur").addEventListener("click", () => { audio(); duraklat(); });
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (ckAcik()) return;
      if (panelAcik()) { if (k === "Tab") odakTuzagi(e); else if ((k === "n" || k === "N") && faz === "sonuc") { const b = katman.querySelector('[data-a="sonraki"], [data-a="dahaAz"], [data-a="tekrar"], [data-a="maraton"]'); if (b) b.click(); } return; }
      if (faz === "oyun") {
        document.body.classList.add("klavye");
        if (k === "z" || k === "Z" || k === "Backspace") { geriAl(); e.preventDefault(); }
        else if (k === "c" || k === "C" || k === "r" || k === "R") temizleEt();
        else if (k === "h" || k === "H") ipucuIste();
        else if (k === "p" || k === "P" || k === "Escape") duraklat();
      } else if (faz === "yuru" && (k === "n" || k === "N" || k === "Enter") && !serit.classList.contains("gizli")) { const b = $("b-sonraki"); if (b && document.activeElement !== b) { b.click(); e.preventDefault(); } }
    });
    katman.addEventListener("keydown", e => {
      if (e.key === "Tab") odakTuzagi(e);
      else if (e.key === "Escape") { if (faz === "duraklat") { devamEt(); e.stopPropagation(); } else if (faz === "menu" && katman.querySelector('[data-a="ayarTamam"]')) { menuAc(); e.stopPropagation(); } }
    });
    document.addEventListener("pointerdown", () => document.body.classList.remove("klavye"), true);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { if (faz === "oyun") duraklat(); Ses.askiya(); } });
  }
  function tetik(c) {
    const now = performance.now();
    if (c === sonDokunHucre && now - sonDokunT < 80) return;
    sonDokunHucre = c; sonDokunT = now; hucreDokun(c);
  }
  function odakTuzagi(e) {
    const p = katman.firstChild; if (!p) return;
    const l = [...p.querySelectorAll("button, a[href]")].filter(x => !x.disabled && x.getClientRects().length); if (!l.length) return;
    const a = l.indexOf(document.activeElement);
    if (e.shiftKey && a <= 0) { l[l.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && (a < 0 || a === l.length - 1)) { l[0].focus(); e.preventDefault(); }
  }

  // ---------- çekirdek giriş noktaları ----------
  function bolumAc(no, o) {
    o = o || {};
    const n = Math.floor(Number(no));
    if (!Number.isFinite(n) || n < 1 || n > IK.TOPLAM_BOLUM) return;
    ic("kapat"); audio();
    if (n > S.max) {
      if (o.kaynak === "baglanti") { basla({ mod: "bolum", no: n, misafir: true }); return; }
      S.max = Math.min(IK.TOPLAM_BOLUM, n); kaydet();
    }
    basla({ mod: "bolum", no: n, tekrar: !!o.tekrar });
  }
  function gunlukBaslat(b) {
    if (!b || !b.anahtar) return;
    ic("kapat"); audio();
    basla({ mod: "gunluk", no: b.no, tohum: b.tohum, gunluk: b.anahtar, gecmis: !!b.gecmis });
  }
  function boot() {
    IKDil.baslat(); guncelleMetinler(); ekranDuzeni();
    menuAc();
    try { const b = ic("gunlukBilgi"); if (b && b.tohum != null) { onUretKur({ mod: "gunluk", gunluk: b.anahtar, tohum: b.tohum, no: b.no }); onUretPlan(); } } catch (e) {}
  }

  altKur();
  const IKIC = {
    S: () => S, kaydet, t, esc, dil: () => IKDil.kod(), basla, bolumAc, gunlukBaslat, sesCal, audio, ayarDegisti, sesYaz, kayit: () => S, menu: menuAc, boot,
    SFX: Ses, panel, panelKapat, panelAcik, renkKoru, azHareket, titre, guncelleMetinler, ayarPaneli, faz: () => faz, glif,
    susDegisti: tak => { const l = Object.keys(tak || {}).map(y => tak[y] && tak[y].emoji).filter(Boolean); $("ust-baslik").dataset.sus = l.join(" "); },
    ogrBitti: () => { S.gorulen.ogr = 1; kaydet(); },
    demoFaz: b => { faz = b ? "demo" : "menu"; document.body.classList.toggle("demoda", !!b); ekranDuzeni(); if (b) { okap.classList.add("gizli"); ic("bekle", true); } else ic("bekle", false); },
    _test: {
      O: () => O, durum: () => ({ faz, mod: O && O.mod, tas: O && O.tas.length, kalan: O && O.kalan, bitti: O && O.bitti, hb, sik: ["sik1", "sik2", "sik3"].filter(c => sahne.classList.contains(c)) }),
      cozum: () => (O ? O.bolum.cozum : []), dokun: c => hucreDokun(c), sureAyarla: sn => { if (O && O.kalan !== null) { O.kalan = sn; hudGuncelle(); } },
      bitir: () => { if (O) { O.kalan = 0; O.bitti = "sure"; sureDoldu(); } }, kare, sayac: () => ({ raf: rafId ? 1 : 0 })
    }
  };
  window.IKIC = IKIC;
})();

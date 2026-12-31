"use strict";
// Sıcak İz · arayüz, ses ve akış. Oyun kuralları mantik.js içindedir (saf, testli); yerleşim ciz.js.
// Çekirdek bağlantısı cekim.js, öğretici + örnek oynama ogretici.js. Dışa açılan tek nesne: window.SIIC.
// Mantık durumu (T) dokunuş ANINDA güncellenir; animasyon yalnız görseldir ve yeni dokunuşta son karesine atlar ("hızlı bitir").
(function () {
  const SI = window.SI, Ciz = window.SICiz, KEY = SI.KAYIT_ANAHTAR;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
  const bit = (m, v) => (m >>> v) & 1;

  // ---------- kayıt (yüklerken YAZILMAZ; bozuk ham metin ilk kaydetmede -bozuk anahtarına saklanır; iki sekme birleştirilir) ----------
  let depo; try { depo = window.localStorage; depo.getItem("x"); } catch (e) { const d = {}; depo = { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); } }; }
  let kayitVardi = false; try { kayitVardi = depo.getItem(KEY) != null; } catch (e) {}
  const yuklenen = SI.kayitOku(depo, KEY);
  let S = yuklenen.kayit, bozukHam = yuklenen.bozuk;
  function kaydet() {
    try {
      if (bozukHam != null) { if (depo.getItem(KEY + "-bozuk") == null) depo.setItem(KEY + "-bozuk", bozukHam); bozukHam = null; }
      else if (depo.getItem(KEY) != null) { const o = SI.kayitOku(depo, KEY); if (o.bozuk == null) S = SI.kayitBirlestir(S, o.kayit); else if (depo.getItem(KEY + "-bozuk") == null) depo.setItem(KEY + "-bozuk", o.bozuk); }   // başka sekmenin ilerlemesi ezilmez; sonradan bozulan depo da yedeklenir
      depo.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  }
  window.addEventListener("storage", e => {
    if (e.key !== KEY || e.newValue == null) return;
    const o = SI.kayitOku(depo, KEY); if (o.bozuk != null) return;
    S = SI.kayitBirlestir(S, o.kayit);
    if (faz === "menu" && katman.querySelector('[data-a="oyna"]')) menuAc();
  });

  // ---------- dil ----------
  SIDil.baslat();
  const t = (k, p) => SIDil.t(k, p);
  const kok = document.documentElement;

  // ---------- erişilebilirlik / hareket ----------
  const cls = c => kok.classList.contains(c);
  const renkKoru = () => cls("ck-renk-koru");
  const azHareket = () => cls("ck-az-hareket") || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const ic = (f, ...a) => { try { return typeof SIIC[f] === "function" ? SIIC[f](...a) : undefined; } catch (e) { return undefined; } };   // çekirdek köprüsü (cekim.js ekler)

  // ---------- ses (WebAudio sentezi; harici dosya yok) ----------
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
      const a = this.ac, o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (gec || 0);
      o.type = tip || "square"; o.frequency.setValueAtTime(f, t0); if (kay) o.frequency.exponentialRampToValueAtTime(Math.max(20, kay), t0 + d);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .12, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
      o.connect(g); g.connect(this.mg); o.start(t0); o.stop(t0 + d + .02);
    },
    tik() { this.ton(880, .04, "square", .05); },
    ping(d) { const f = 880 * Math.pow(2, -Math.min(d, 6) * 3 / 12); this.ton(f, .2, "triangle", .16); this.ton(f * 2, .08, "sine", .05); },   // yakın = tiz
    dalga(k) { this.ton(1320, .03, "square", .045 * Math.pow(.7, k - 1)); },
    supur(i) { this.ton([784, 659, 587, 523, 440, 392, 330, 294][Math.min(7, i)], .05, "square", .035); },
    tek() { this.ton(659, .09, "triangle", .11); this.ton(880, .14, "triangle", .11, .09); },
    keskin() { [1047, 1319, 1568].forEach((f, i) => this.ton(f, .08, "square", .07, i * .06)); },
    bulundu() { [523, 659, 784, 1047].forEach((f, i) => this.ton(f, .14, "square", .08, i * .08)); },
    hizli() { this.bulundu(); [1568, 2093].forEach((f, i) => this.ton(f, .16, "sine", .07, .34 + i * .09)); },
    tekAtis() { [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => this.ton(f, .16, "square", .08, i * .09)); },
    kayip() { [392, 311, 233].forEach((f, i) => this.ton(f, .2, "triangle", .13, i * .15)); },
    kilit() { this.ton(200, .09, "square", .08); }
  };
  function audio() { Ses.izin = true; Ses.baslat(); }
  function sesCal(tur) {
    if (!Ses.izin) return; Ses.baslat();
    if (tur === "hata") Ses.kayip(); else if (tur === "kazan" || tur === "sandik") Ses.bulundu(); else Ses.tik();
  }
  function titre(p) {
    if (!S.ay.tit || azHareket() || typeof navigator === "undefined" || !navigator.vibrate) return;
    try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; navigator.vibrate(p); } catch (e) {}
  }

  // ---------- durum ----------
  // faz: menu · oyun · dur · balon · sonuc · demo · gunoz (bitmiş günün salt okunur ekranı)
  let faz = "menu", mod = null, tn = null, T = null, meta = null, yer = null, G = null, kosu = null, gun = null, sonSonuc = null;
  let animZ = [], animAktif = false, animSonra = [], gecis = null, dgEl = [], bas = null, oncekiOdak = null;
  let girisT = 0, sureT = 0, sureB = null, balonZ = 0, davetZ = 0, davetZ2 = [], seritZ = 0, kutlaZ = 0, ucanSira = 0, cekParcacik = null;
  const tahta = $("tahta"), tahtaKap = $("tahta-kap"), katman = $("katman"), kap = $("oyun-kap"), mesaj = $("geri-bildirim"), hud = $("hud"), araclar = $("araclar"), balonEl = $("ipucu");
  const sureAl = () => sureT + (sureB != null ? (performance.now() - sureB) / 1000 : 0);
  const sureDur = () => { sureT = sureAl(); sureB = null; };
  const sureSur = () => { if (sureB == null) sureB = performance.now(); };
  const temizMi = () => !T.kirik || (mod === "bolum" && !!meta && meta.no <= 3);   // ilk 3 bölümde şansa kalan dokunuş yıldız düşürmez (öğrenme)
  const bitti = () => !!T && (T.durum === "kazandi" || T.durum === "kaybetti");
  const gorunur = () => !!T && (!T.gece || bitti());   // gece ağında tur bitene dek aday kümesinden türeyen HİÇBİR şey gösterilmez
  const bugun = () => ic("bugun") || SI.tarihAnahtar(new Date());

  // ---------- yerleşim: --vh (iOS adres çubuğu), kısa / yan düzen ----------
  const gorunurYuk = () => Math.round((window.visualViewport && window.visualViewport.height) || window.innerHeight);
  function duzenUygula() {
    const h = gorunurYuk(), w = window.innerWidth, yanal = w > h * 1.15 && h < 520, kisa = h < 520;
    kok.style.setProperty("--vh", h + "px");
    document.body.classList.toggle("kisa", kisa); document.body.classList.toggle("yanal", yanal);
    const ek = $("ust-ek");
    if (kisa) { if (hud.parentNode !== ek) ek.appendChild(hud); if (araclar.parentNode !== ek) ek.appendChild(araclar); }
    else { if (hud.parentNode === ek) $("sahne").insertBefore(hud, $("alan")); if (araclar.parentNode === ek) kap.insertBefore(araclar, $("gun-alt")); }
  }
  function yenidenYerlestir() {
    duzenUygula();
    if (tn && T && faz !== "menu" && faz !== "demo") {
      if (altAyrildi && (faz === "sonuc" || faz === "balon") && katman.firstChild) { const p = katman.firstChild; altBirak(); meta.yatay = null; altAyir(p); }   // alt panel açıkken döndürme: eksen ve boşluk yeniden seçilir
      else { tahtaKur(); if (G && G.bitis) bitisCizimi(true); }
    }
    baslikGuncelle();
  }
  window.addEventListener("resize", yenidenYerlestir); window.addEventListener("orientationchange", yenidenYerlestir);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", yenidenYerlestir);

  // ---------- metinler ----------
  function guncelleMetinler() {
    kok.lang = SIDil.kod(); kok.dir = SIDil.rtl() ? "rtl" : "ltr";
    document.title = t("ad");
    $("b-ana").setAttribute("aria-label", t("ana")); $("b-ana").title = t("ana"); $("b-ana-ad").textContent = t("ana");
    $("b-dur").setAttribute("aria-label", t("dur")); $("b-dur").title = t("dur");
    $("b-ipucu-ad").textContent = t("oyun.ipucu"); $("b-ipucu").title = t("oyun.ipucuAlt"); $("b-ipucu").setAttribute("aria-label", t("oyun.ipucu"));
    $("b-isaret-ad").textContent = t("oyun.isaretKipi"); $("b-isaret").title = t("oyun.isaretAlt"); $("b-isaret").setAttribute("aria-label", t("oyun.isaretKipi"));
    $("b-onay-ad").textContent = t("oyun.onayla"); $("b-onay").setAttribute("aria-label", t("oyun.onayla"));
    tahta.setAttribute("aria-label", t("oyun.tahta"));
    baslikGuncelle();
    if (T && faz !== "menu" && faz !== "demo") { hudKur(); dugumHepsi(); }
  }
  function etiketler() {   // başlığın yanındaki küçük tür etiketi
    if (!tn || mod !== "bolum") return "";
    const p = tn.profil || {};
    return tn.gece ? " · 🌙" : tn.cesni === "iz" ? " · 👣" : tn.cesni === "gecit" ? " · 🔒" : p.tur === "uzun" ? " · 〰️" : "";
  }
  function baslikGuncelle() {
    let b = t("baslik");
    if (T && faz !== "menu" && faz !== "demo") b = mod === "gunluk" ? t("oyun.gunEtiket") : mod === "serbest" ? t("oyun.serbestEtiket") + " · " + t("oyun.agNo", { n: kosu ? kosu.i + 1 : 1 }) : t("bolumAd", { n: meta.no }) + etiketler();
    const e = $("ust-baslik"); e.textContent = b; e.style.fontSize = ""; e.style.letterSpacing = "";
    for (let f = parseFloat(getComputedStyle(e).fontSize) || 16, n = 0; e.clientWidth > 0 && e.scrollWidth > e.clientWidth && f > 9 && n < 12; n++) { f -= 1; e.style.fontSize = f + "px"; if (f < 13) e.style.letterSpacing = "0"; }
  }

  // ---------- HUD (aşamalı açılır) ----------
  const adayGizli = () => mod === "bolum" && S.max < 4 && !(G && G.adayAcik);
  function hudKur() {
    if (!T) { hud.innerHTML = ""; return; }
    const p = [], kutu = (id, et, ik, ek) => '<div class="hb ' + (ek || "") + '" id="hb-' + id + '" data-ik="' + ik + '"><small>' + esc(et) + '</small><b id="v-' + id + '"></b></div>';
    p.push(kutu("hak", t("hud.hak"), "", "hak"));
    if (mod === "bolum" && !T.gece && faz !== "gunoz") p.push(kutu("yildiz", t("hud.yildiz"), "", "yildiz"));
    if (!T.gece) p.push(kutu("aday", t("hud.aday"), "◎", adayGizli() ? "gizli" : ""));
    if (mod !== "bolum" || S.gorulen.kavram.dar) p.push(kutu("hedef", t("hud.hedef"), "🎯"));
    if (mod === "gunluk") p.push(kutu("durak", "📅", "📅"));
    if (mod === "serbest") { p.push(kutu("puan", t("hud.puan"), "")); p.push(kutu("yedek", t("hud.yedek"), "", "yedek")); }
    hud.classList.toggle("yogun", p.length >= 5); hud.innerHTML = p.join(""); hudGuncelle();
  }
  function hudGuncelle() {
    if (!T) return;
    const yaz = (id, v, etiket) => { const e = $("v-" + id); if (!e) return; if (e.textContent !== String(v)) e.textContent = v; if (etiket) e.parentNode.setAttribute("aria-label", etiket); };
    yaz("hak", "●".repeat(Math.max(0, T.kalan)) + "○".repeat(Math.max(0, T.hak - T.kalan)), t("hud.hak") + " " + t("hakNo", { a: T.kalan, b: T.hak }));
    if (!T.gece) {
      const y = bitti() ? SI.yildizHesapla({ kazandi: T.durum === "kazandi", dokunus: T.acik.length, D: T.D, temiz: temizMi(), ipucu: T.ipucu }) : (temizMi() && !T.ipucu && T.acik.length < T.D ? 3 : SI.yildizOnizle(T)); yaz("yildiz", "★".repeat(y) + "☆".repeat(3 - y), t("hud.yildiz") + " " + y);
      yaz("aday", SI.bitSay(G.gorAday));
      const a = $("hb-aday"); if (a && a.classList.contains("gizli") && !adayGizli()) { a.classList.remove("gizli"); a.classList.add("parla"); }
    }
    yaz("hedef", T.D);
    if (gun) yaz("durak", (gun.durak + 1) + "/3", t("hud.durak", { a: gun.durak + 1, b: 3 }));
    if (kosu) {
      yaz("puan", kosu.puan + (kosu.iz > 0 ? " ×" + SI.carpan(kosu.iz).toFixed(1) : ""));
      yaz("yedek", "🧭".repeat(Math.max(0, kosu.yedek)) || "0", t("hud.yedek") + " " + kosu.yedek);
      const y = $("hb-yedek"); if (y) y.classList.toggle("son", kosu.yedek === 1);
    }
  }

  // ---------- tahta ----------
  const acikD = v => { if (!T) return -1; if (v === T.on) return T.U[v][T.hazine]; for (const a of T.acik) if (a.v === v) return a.d; return -1; };
  const derece = v => { let s = 0; tn.ag.kenar.forEach(k => { if (k[0] === v || k[1] === v) s++; }); return s; };
  function tahtaKur() {
    if (!tn || !T) return;
    const gen = tahtaKap.clientWidth, yuk = tahtaKap.clientHeight; if (gen < 60 || yuk < 60) return;
    if (meta.yatay == null) meta.yatay = gen > yuk * 1.15;   // eksen tur başında kilitlenir: cihaz dönse de ağ tanınmaz hale gelmez
    yer = Ciz.yerlesim(tn.ag, gen, yuk, { yatay: meta.yatay, kompakt: altAyrildi && (faz === "sonuc" || faz === "balon"), pay: altAyrildi && (faz === "sonuc" || faz === "balon") ? 26 : undefined });   // alt panel açıkken tahta kaydırılmaz, küçülerek sığar
    tahtaKap.classList.toggle("kaydir", yer.sigdi === "kaydir"); tahta.classList.toggle("kom", !!yer.kompakt);
    tahta.style.height = yer.yuk + "px";
    let h = '<svg id="ag-svg" width="' + gen + '" height="' + yer.yuk + '" viewBox="0 0 ' + gen + " " + yer.yuk + '" aria-hidden="true" focusable="false"><g id="k-kenar">';
    tn.ag.kenar.forEach(k => { h += '<path d="' + Ciz.kenarYolu(yer, k[0], k[1]) + '"/>'; });
    h += '</g><g id="k-halka"></g><g id="k-iz"></g><g id="k-efekt"></g><g id="k-adim"></g></svg>';
    const b = yer.hedef, r2 = Math.round(yer.r * 2);
    for (let v = 0; v < T.n; v++) {
      const p = yer.dug[v];
      h += '<button type="button" class="dg" data-v="' + v + '" style="left:' + (p.x - b / 2).toFixed(1) + "px;top:" + (p.y - b / 2).toFixed(1) + "px;width:" + b + "px;height:" + b + "px;--r:" + r2 + 'px"><span class="dd"><b></b></span><i class="rz" aria-hidden="true"></i></button>';
    }
    tahta.innerHTML = h;
    dgEl = [...tahta.querySelectorAll(".dg")];
    dugumHepsi(); halkaCiz();
  }
  function dugumGuncelle(v) {
    const el = dgEl[v]; if (!el || !T) return;
    const d = acikD(v), son = bitti(), gor = gorunur(), c = ["dg"], kilit = SI.kilitliMi(T, v), etiket = [t("oyun.dugum", { n: v + 1 }), t("oyun.komsu", { n: derece(v) })];
    let yazi = "", desen = "";
    if (d >= 0) {
      c.push("acik", Ciz.uzaklikSinif(d)); if (v === T.on) c.push("on");
      yazi = String(d); etiket.push(t("oyun.uzaklik", { n: d }));
      if (renkKoru()) desen = Ciz.desenSvg(d);
    } else {
      if (gor) { if (bit(G.gorAday, v)) { c.push("aday"); if (!son) etiket.push(t("oyun.durumAday")); } else { c.push("soluk"); if (!son) etiket.push(t("oyun.durumElendi")); } }
      if (kilit && !son) { c.push("kilit"); yazi = "🔒"; etiket.push(t("oyun.durumKilitli")); }
      else if (!bit(T.izin, v) && !son) { c.push("kilit-acik"); yazi = "🔓"; }
      if (bit(G.isaret, v) && !son) { c.push("isaret"); yazi = "✕"; etiket.push(t("oyun.durumIsaret")); }
      if (G.gercek && son) { const u = T.U[v][T.hazine]; c.push("gercek", Ciz.uzaklikSinif(u)); yazi = String(u); }
    }
    if (son && v === T.hazine) { c.push("hazine"); yazi = "💎"; etiket.push(t("oyun.durumHazine")); if (T.durum === "kaybetti") c.push("kacti"); }
    if (gor && !son && !animAktif && SI.bitSay(T.aday) === 1 && bit(T.aday, v) && d < 0) c.push("tek");
    if (G.secili === v) c.push("secili");
    if (G.ipucu === v || G.parmak === v) c.push("ipucu");
    if (G.basili === v) c.push("basili");
    if (G.halkalar.indexOf(v) >= 0) c.push("halka", "h" + G.halkalar.indexOf(v));
    if (son && G.kirik === v) c.push("kirik");
    if (son && G.yanip && bit(T.aday, v) && d < 0 && v !== T.hazine) c.push("yanip");
    el.className = c.join(" ");
    const bEl = el.firstChild.firstChild; if (bEl.textContent !== yazi) bEl.textContent = yazi;
    const eski = el.firstChild.querySelector(".desen"); if (eski) eski.remove();
    if (desen) el.firstChild.insertAdjacentHTML("beforeend", desen);
    el.lastChild.textContent = son && G.oneri === v ? "🧭" : G.parmak === v ? "👆" : "";
    el.setAttribute("aria-label", etiket.join(", "));
  }
  function dugumHepsi() { if (!T) return; for (let v = 0; v < T.n; v++) dugumGuncelle(v); }
  const svgG = id => tahta.querySelector("#" + id);
  function halkaCiz() {   // açılmış düğümün kalıcı eş uzaklık halkası (en çok 2)
    const g = svgG("k-halka"); if (!g || !yer) return;
    let h = "";
    G.halkalar.forEach((v, i) => {
      const d = acikD(v); if (d < 0) return;
      h += '<circle class="hm h' + i + '" cx="' + yer.dug[v].x + '" cy="' + yer.dug[v].y + '" r="' + (yer.r + 4) + '"/>';
      SI.halka(T.U, v, d).forEach(u => { h += '<circle class="hk h' + i + '" cx="' + yer.dug[u].x + '" cy="' + yer.dug[u].y + '" r="' + (yer.r + 7 + i * 4) + '"/>'; });
    });
    g.innerHTML = h;
  }
  function halkaDegis(v) {
    const i = G.halkalar.indexOf(v);
    if (i >= 0) G.halkalar.splice(i, 1); else { G.halkalar.push(v); if (G.halkalar.length > 2) G.halkalar.shift(); }
    Ses.tik(); halkaCiz(); dugumHepsi();
    if (G.halkalar.indexOf(v) >= 0) mesajYaz(t("oyun.halkaAcik") + ": " + t("oyun.adim", { n: acikD(v) }));
  }
  function efektHalka(v, k, son) {   // dalga: v'ye k adım uzaktaki katman parlar
    const g = svgG("k-efekt"); if (!g) return;
    let h = "";
    SI.halka(T.U, v, k).forEach(u => { h += '<circle class="dalga' + (son ? " son" : "") + '" cx="' + yer.dug[u].x + '" cy="' + yer.dug[u].y + '" r="' + (yer.r + 6) + '"/>'; });
    g.insertAdjacentHTML("beforeend", h);
  }
  function adimRakam(v, k) {   // ilk 3 bölüm: dalga, yol üstünde 1-2-3 diye sayar (uzaklık = yoldan adım)
    const g = svgG("k-adim"); if (!g) return;
    const kom = SI.komsular(tn.ag); let h = "";
    SI.halka(T.U, v, k).forEach(u => {
      const o = kom[u].find(x => T.U[v][x] === k - 1); if (o == null) return;
      const a = yer.dug[u], b = yer.dug[o];
      h += '<path class="adim-yol" d="M' + b.x + " " + b.y + "L" + a.x + " " + a.y + '"/><text class="adim-no" x="' + ((a.x + b.x) / 2).toFixed(1) + '" y="' + ((a.y + b.y) / 2 + 5).toFixed(1) + '">' + k + "</text>";
    });
    g.insertAdjacentHTML("beforeend", h);
  }
  const efektTemizle = () => { ["k-efekt", "k-adim"].forEach(id => { const g = svgG(id); if (g) g.innerHTML = ""; }); };
  function patlat(v, adet, renk) {   // küçük parçacık patlaması
    if (azHareket() || !yer) return;
    const p = yer.dug[v]; let h = "";
    for (let i = 0; i < adet; i++) { const a = (i / adet) * 6.283 + (i % 2) * .4, u = 26 + (i * 37 % 30); h += '<i class="pc" style="left:' + p.x + "px;top:" + p.y + "px;--dx:" + (Math.cos(a) * u).toFixed(0) + "px;--dy:" + (Math.sin(a) * u).toFixed(0) + "px;background:" + renk + '"></i>'; }
    tahta.insertAdjacentHTML("beforeend", h);
    setTimeout(() => tahta.querySelectorAll(".pc").forEach(e => e.remove()), 700);
  }
  function mesajYaz(m, sinif, okuEk) {
    mesaj.className = sinif || ""; mesaj.innerHTML = esc(m || "") + (okuEk ? '<span class="sr">. ' + esc(okuEk) + "</span>" : ""); mesaj.style.fontSize = "";
    let f = parseFloat(getComputedStyle(mesaj).fontSize) || 14;   // tek satır: sığmazsa yazı 12 pt'e dek küçülür (kesilmesin)
    for (let n = 0; mesaj.clientWidth > 0 && mesaj.scrollWidth > mesaj.clientWidth + 1 && f > 12 && n < 4; n++) { f -= 1; mesaj.style.fontSize = f + "px"; }
  }
  function ucan(m, sinif) {   // "Keskin!", "Sıcak!", "Tek atış!"
    const e = document.createElement("div"); e.className = "ucan " + (sinif || ""); e.textContent = m; e.style.setProperty("--sira", String(ucanSira++ % 3)); $("alan").appendChild(e);
    setTimeout(() => { e.remove(); ucanSira = Math.max(0, ucanSira - 1); }, azHareket() ? 1400 : 1200);
  }
  function balon(id, p, sn) {   // bağlamsal balon: bir kez
    if (S.gorulen.balon[id] || (meta && meta.misafir)) return false;
    S.gorulen.balon[id] = 1; kaydet(); balonGoster(t("balon." + id, p), sn); return true;
  }
  function balonGoster(m, sn) { balonEl.textContent = m; balonEl.classList.remove("gizli"); clearTimeout(balonZ); balonZ = setTimeout(balonKapat, (sn || 5) * 1000); }
  function balonKapat() { clearTimeout(balonZ); balonEl.classList.add("gizli"); }

  // ---------- animasyon zamanlayıcıları ----------
  function zaman(f, ms) { const z = setTimeout(() => { animZ = animZ.filter(x => x !== z); f(); }, ms); animZ.push(z); }
  function animSon() {
    animZ.forEach(clearTimeout); animZ = []; animAktif = false;
    if (T && G) { G.gorAday = T.aday; efektTemizle(); dugumHepsi(); hudGuncelle(); }
    if (faz === "oyun") sureSur();
    const l = animSonra; animSonra = []; l.forEach(f => { try { f(); } catch (e) {} });
  }
  function hizliBitir() { if (animAktif) animSon(); }
  function davetDur() { clearInterval(davetZ); davetZ = 0; davetZ2.forEach(clearTimeout); davetZ2 = []; }
  function davetBaslat() {   // boş tahta daveti: düğümler soldan sağa hafifçe parlar
    davetDur(); if (azHareket()) return;
    const gecis = () => {
      if (faz !== "oyun" || !T || T.acik.length || !yer) return;
      const sira = dgEl.map((e, v) => v).sort((a, b) => yer.dug[a].x - yer.dug[b].x);
      sira.forEach((v, i) => davetZ2.push(setTimeout(() => { const e = dgEl[v]; if (!e || T.acik.length) return; e.classList.add("davet"); setTimeout(() => e.classList.remove("davet"), 320); }, i * (600 / sira.length))));
    };
    davetZ2.push(setTimeout(gecis, 2000)); davetZ = setInterval(gecis, 6000);
  }

  // ---------- paneller (modal) ----------
  function panel(html, odak, sinif) {
    if (!(sinif === "alt" && (faz === "sonuc" || faz === "balon"))) altBirak();
    if (!katman.classList.contains("acik")) oncekiOdak = document.activeElement;
    katman.className = "acik" + (sinif ? " " + sinif : "");
    katman.innerHTML = '<div class="panel" role="dialog" aria-modal="true">' + html + "</div>";
    const p = katman.firstChild, b = p.querySelector("h1, h2"); if (b) { if (!b.id) b.id = "p-baslik"; p.setAttribute("aria-labelledby", b.id); }
    const f = (odak && p.querySelector(odak)) || p.querySelector("button, a[href]"); if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    p.scrollTop = 0;
    if (sinif === "alt" && (faz === "sonuc" || faz === "balon")) altAyir(p);
    return p;
  }
  // sonuç paneli tahtayı örtmesin: panel yüksekliği (yan düzende genişliği) kadar yer ayrılır, tahta kalan alana yeniden yerleşir; hazine görünür kalır
  let altAyrildi = false;
  function altAyir(p) {
    if (!kap || !tn || !T) return;
    const yan = document.body.classList.contains("yanal");
    if (yan) kap.style.paddingInlineEnd = (Math.ceil(p.getBoundingClientRect().width) + 10) + "px";
    else kap.style.paddingBottom = (Math.ceil(p.getBoundingClientRect().height) + 12 + 4) + "px";
    altAyrildi = true; katman.classList.add("ayri");
    tahtaKur(); if (G && G.bitis) bitisCizimi(true);
    if (yer && yer.sigdi === "kaydir" && yer.dug[T.hazine]) { const hy = yer.dug[T.hazine].y; tahtaKap.scrollTop = Math.max(0, hy - tahtaKap.clientHeight / 2); }
  }
  function altBirak() { if (!altAyrildi) return; altAyrildi = false; katman.classList.remove("ayri"); kap.style.paddingBottom = ""; kap.style.paddingInlineEnd = ""; }
  function panelKapat() {
    altBirak(); katman.className = ""; katman.innerHTML = "";
    const o = oncekiOdak; oncekiOdak = null; if (o && o.isConnected && o.focus) { try { o.focus({ preventScroll: true }); } catch (e) {} }
  }
  const panelAcik = () => katman.classList.contains("acik");

  // ---------- ekran düzeni ----------
  function ekranDuzeni() {
    const menu = faz === "menu";
    document.body.classList.toggle("menude", menu || faz === "demo");
    document.body.classList.toggle("oyunda", !menu && faz !== "demo");
    document.body.classList.toggle("gunoz", faz === "gunoz");
    document.body.classList.toggle("sonucta", faz === "sonuc");
    document.body.classList.toggle("gece", !!T && T.gece && !menu && faz !== "demo");
    $("b-dur").style.visibility = faz === "oyun" || faz === "dur" || faz === "balon" ? "visible" : "hidden";
    baslikGuncelle();
  }

  // ---------- menü ----------
  function ozetSatiri() {
    const i = SI.istatistik(S), p = [t("menu.ilerleme", { a: i.bolum, b: SI.TOPLAM_BOLUM })];
    if (i.pusula) p.push("🧭 " + t("menu.pusula", { a: i.pusula, b: SI.TOPLAM_BOLUM }));
    if (S.rekor) p.push(t("menu.rekor", { n: S.rekor }));
    if (S.enParSeri) p.push(t("menu.enHedefSeri", { n: S.enParSeri }));
    return p.map(esc).join(" · ");
  }
  function gunSatiri() {   // menüdeki günlük satırı (çekirdek yoksa gizli)
    if (typeof SIIC.bugun !== "function") return "";
    const k = bugun(), g = S.gun[k]; let m = t("menu.gunluk");
    if (g && g.s === "a" && g.dr.length) m = t("menu.gunlukSuruyor", { n: g.dr.length });
    else if (g && g.s === "k") m = t("menu.gunlukCozuldu", { a: g.dr.reduce((s, d) => s + d.t.length, 0), b: g.dr.reduce((s, d) => s + d.D, 0) }) + (g.ss ? " · " + t("menu.seriYok") : "");
    else if (g && g.s === "y") m = t("menu.gunlukBitti", { n: g.dr.length });
    return '<button class="dugme ikinci kucuk gunsatir' + (g && g.s !== "a" ? " bitmis" : "") + '" data-a="gunluk" type="button"><span>📅 ' + esc(m) + "</span></button>";
  }
  function menuAc() {
    turTemizle(); faz = "menu"; T = null; tn = null; gun = null; kosu = null; mod = null;
    kap.classList.add("gizli"); ic("bekle", false); ekranDuzeni(); hud.innerHTML = "";
    const ilk = S.max <= 1 && !Object.keys(S.y).length;
    panel('<div class="mk" id="mk-yer"></div><h1>' + esc(t("baslik")) + "</h1>" +
      '<button class="dugme" data-a="oyna" type="button"><span>▶ ' + esc(ilk ? t("menu.oyna") : t("menu.devam", { n: S.max })) + "</span></button>" +
      gunSatiri() +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="serbest" type="button" title="' + esc(t("menu.serbestAlt")) + '"><span>♾️ ' + esc(t("menu.serbest")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="nasil" type="button"><span>❓ ' + esc(t("menu.nasil")) + "</span></button></div>" +
      '<div class="sira2"><button class="dugme ikinci kucuk" data-a="demo" type="button"><span>🎬 ' + esc(t("menu.demo")) + "</span></button>" +
      '<button class="dugme ikinci kucuk" data-a="ayar" type="button"><span>⚙️ ' + esc(t("menu.ayarlar")) + "</span></button></div>" +
      '<div class="ck-satir" id="ck-yer"></div><p class="alt ozet">' + ozetSatiri() + "</p>", '[data-a="oyna"]');
    ic("menuEk", $("ck-yer"), $("mk-yer"));
  }

  // ---------- ayarlar ----------
  function ayarPaneli() {
    const vib = typeof navigator !== "undefined" && !!navigator.vibrate;
    const satir = (a, ad, v) => '<div class="satir"><span>' + esc(ad) + '</span><button class="dugme ikinci kucuk" data-a="' + a + '" type="button" role="switch" aria-checked="' + (v ? "true" : "false") + '">' + esc(v ? t("ay.acik") : t("ay.kapali")) + "</button></div>";
    const diller = Object.keys(DIL_ADLARI).map(k => '<button class="dugme ikinci kucuk' + (k === SIDil.kod() ? " secili" : "") + '" data-a="dilSec" data-v="' + k + '" type="button" lang="' + k + '"' + (k === SIDil.kod() ? ' aria-current="true"' : "") + ">" + esc(DIL_ADLARI[k]) + "</button>").join("");
    panel("<h2>" + esc(t("ay.baslik")) + "</h2>" + satir("ses", t("ay.ses"), S.ay.ses) + (vib ? satir("tit", t("ay.tit"), S.ay.tit) : "") + satir("onay", t("ay.onay"), S.ay.onay) +
      '<h2 class="k">' + esc(t("ay.dil")) + '</h2><div class="diller">' + diller + "</div>" +
      '<button class="dugme ikinci" data-a="erisim" type="button">♿ ' + esc(t("ay.erisim")) + '</button><button class="dugme" data-a="menuyeDon" type="button">' + esc(t("tamam")) + "</button>", '[data-a="menuyeDon"]');
  }
  function sesYaz(b) { S.ay.ses = b ? 1 : 0; kaydet(); }
  function ayarDegisti(ad, deger) {   // çekirdek ayarı → oyunun kendi ayarı
    if (ad === "ses") { if (!!deger !== !!S.ay.ses) sesYaz(!!deger); }
    else if (T && faz !== "menu" && faz !== "demo") { dugumHepsi(); }
  }

  // ---------- tur ----------
  function turTemizle() {
    animZ.forEach(clearTimeout); animZ = []; animAktif = false; animSonra = [];
    if (gecis) { clearTimeout(gecis.z); gecis = null; }
    clearTimeout(kutlaZ); clearInterval(seritZ); seritZ = 0; davetDur(); balonKapat(); basBirak();
    if (cekParcacik) { try { cekParcacik.dur(); } catch (e) {} cekParcacik = null; } tahtaKap.querySelectorAll(".ck-parcacik").forEach(e => e.remove());
    tahta.classList.remove("sars"); $("gun-serit").classList.add("gizli"); $("gun-alt").classList.add("gizli"); $("gun-alt").innerHTML = "";
  }
  function turHazirla(saltOku) {
    turTemizle(); OGdur();
    G = { gorAday: T.aday, halkalar: [], isaret: 0, isaretKipi: false, secili: -1, ipucu: -1, basili: -1, parmak: -1, oneri: -1, kirik: -1, bitis: false, gercek: false, yanip: false, adayAcik: false };
    panelKapat(); faz = saltOku ? "gunoz" : "oyun"; sonSonuc = null; girisT = performance.now() + 320;
    kap.classList.remove("gizli"); ekranDuzeni(); duzenUygula(); hudKur(); mesajYaz("");
    tahtaKur(); araclarGuncelle();
    sureT = 0; sureB = saltOku ? null : performance.now();
    if (!saltOku) { ic("bekle", true); davetBaslat(); if (document.hidden) duraklat(); }
  }
  function araclarGuncelle() {
    const oyun = faz === "oyun" && !!T && !bitti(), ipVar = mod === "bolum";
    const bi = $("b-ipucu"), n = T && ipVar ? 1 - T.ipucu : 0;
    bi.classList.toggle("gizli", !ipVar || faz === "gunoz"); bi.disabled = !oyun || n <= 0; $("b-ipucu-n").textContent = ipVar ? "×" + Math.max(0, n) : "";
    const bx = $("b-isaret"); bx.classList.toggle("gizli", !(T && T.gece) || faz === "gunoz"); bx.disabled = !oyun; bx.setAttribute("aria-pressed", G && G.isaretKipi ? "true" : "false"); bx.classList.toggle("basik", !!(G && G.isaretKipi));
    const bo = $("b-onay"); bo.classList.toggle("gizli", !(G && G.secili >= 0)); bo.disabled = !oyun;
    araclar.classList.toggle("bos", faz === "gunoz");
  }
  function bolumBasla(no, misafir) {
    const b = SI.bolum(no); if (!b) { menuAc(); return; }
    mod = "bolum"; gun = null; kosu = null;
    const deneme = misafir ? 0 : (S.dn[no] || 0);
    tn = Object.assign({}, b, { hazine: SI.hazineSec(b.anahtar, b.ag.n, deneme, b.on >= 0 ? (1 << b.on) : 0) });   // bölüm yeniden oynanınca hazine yer değiştirir
    T = SI.turYeni(tn);
    meta = { no, misafir: !!misafir, sayilir: !misafir && deneme === 0, yatay: null };
    turHazirla();
    if (misafir || faz !== "oyun") return;
    if (!kavramGoster()) {
      if (no === 1 && !S.gorulen.balon.b1) { const e = SI.ilkEnIyi(T).dugum; if (e >= 0) { G.parmak = e; dugumGuncelle(e); } balon("b1", null, 8); }
      else if (no === 3) balon("b4", null, 6);
      if (kartBekle && faz === "oyun") { kartBekle = false; ic("bekle", false); kartTetik(); ic("bekle", true); }
    } else if (kartBekle && faz === "oyun") { kartBekle = false; ic("bekle", false); kartTetik(); ic("bekle", true); }
  }
  const KAVRAM_SIMGE = { dar: "🎯", iz: "👣", uzun: "〰️", gece: "🌙", gecit: "🔒" };
  function kavramGoster() {   // "yeni kavram" kartı: ilgili ilk bölümün başında, bir kez
    const p = tn.profil || {}, l = [tn.cesni !== "yok" ? tn.cesni : null, p.tur === "uzun" ? "uzun" : null, tn.pay === 0 ? "dar" : null].filter(Boolean);
    const id = l.find(x => !S.gorulen.kavram[x]); if (!id) return false;
    S.gorulen.kavram[id] = 1; kaydet();
    sureDur(); faz = "balon"; davetDur(); meta.kavram = id;
    panel('<div class="kavram-ik" aria-hidden="true">' + KAVRAM_SIMGE[id] + "</div><h2>" + esc(t("oyun." + id + "Etiket")) + "</h2><p>" + esc(t("yeni." + id, { n: tn.hak })) + '</p><button class="dugme" data-a="anladim" type="button">' + esc(t("yeni.anladim")) + "</button>", '[data-a="anladim"]', "alt");
    return true;
  }
  function ilkDokunus() {
    davetDur(); balonKapat();
    if (G.parmak >= 0) { const e = G.parmak; G.parmak = -1; dugumGuncelle(e); }
    if (mod === "bolum" && !meta.misafir) { S.dn[meta.no] = Math.min(9999, (S.dn[meta.no] || 0) + 1); S.gorulen.ogr = 1; kaydet(); }   // sayaç ilk dokunuşta artar: bilgi alıp yeniden başlatmak hazineyi değiştirir
    else if (!meta.misafir && !S.gorulen.ogr) { S.gorulen.ogr = 1; kaydet(); }
  }
  function onayGerek() { return !!S.ay.onay || (T.kalan === 1 && (mod === "gunluk" || tn.pay === 0)); }   // son hak onayı aday sayısına bakmaz (gece sızıntısı olmasın)
  function isaretle(v) {
    if (!T || !T.gece || bitti() || acikD(v) >= 0) return;
    G.isaret = (G.isaret ^ (1 << v)) >>> 0; Ses.tik(); dugumGuncelle(v);
  }
  function dugumEtkin(v, ptr) {
    if (!T || faz !== "oyun" || !(v >= 0 && v < T.n)) return;
    hizliBitir();
    if (acikD(v) >= 0) { G.secili = -1; halkaDegis(v); araclarGuncelle(); return; }
    if (G.isaretKipi && T.gece) { isaretle(v); return; }
    if (SI.kilitliMi(T, v)) { Ses.kilit(); mesajYaz(t("oyun.kilitli"), "uyari"); const e = dgEl[v]; if (e && !azHareket()) { e.classList.remove("salla"); void e.offsetWidth; e.classList.add("salla"); } return; }
    if (onayGerek()) {
      if (G.secili !== v) {
        const eski = G.secili; G.secili = v; G.seciliT = performance.now(); if (eski >= 0) dugumGuncelle(eski); dugumGuncelle(v); Ses.tik();
        mesajYaz(T.kalan === 1 ? t("oyun.sonHak") : t("oyun.onayIstem"), "uyari"); araclarGuncelle(); return;
      }
      if (ptr && performance.now() - (G.seciliT || 0) < 350) return;   // aynı düğüme çok hızlı ikinci dokunuş (yanlışlıkla çift dokunma) onay sayılmaz
    }
    ac(v);
  }
  function ac(v) {
    const ilk = T.acik.length === 0, kilitAcik = !bit(T.izin, v);
    if (ilk) ilkDokunus();
    const sn = sureAl(), r = SI.dokun(T, v); if (!r.gecerli) return;
    sureDur(); meta.sn = sn;
    G.secili = -1; G.ipucu = -1; G.isaret = (G.isaret & ~(1 << v)) >>> 0;
    const gor = !T.gece || !!r.bitti;   // gece: gerçek değerler r.gizli'dedir; arayüz tur bitene dek bakmaz
    if (mod === "gunluk") gunKayitDokunus(v, r);
    Ses.ping(r.d); titre(12);
    if (r.d > 0) mesajYaz(t("oyun.adim", { n: r.d }) + (gor && !r.bitti ? " · " + t("oyun.adayKaldi", { n: r.adaySayisi }) : ""), Ciz.uzaklikSinif(r.d), t("oyun.hakKaldi", { n: T.kalan }));
    else mesajYaz(kilitAcik ? t("oyun.kilitAcildi") : t("sonuc.bulundu"), "u0");
    if (gor && r.elenen && r.elenen.length) G.adayAcik = true;
    if (r.bitti) { faz = "sonuc"; turSonucIsle(r, ilk); animSonra.push(bitisGoster); }
    else {
      if (gor && r.keskin) { ucan(t("oyun.keskin"), "iyi"); Ses.keskin(); titre(20); }
      else if (ilk && T.n >= 12 && r.d === 1) ucan(t("oyun.sicak"), "sicak");
      if (gor) animSonra.push(() => {
        if (SI.bitSay(T.aday) === 1) { Ses.tek(); titre(20); mesajYaz(t("oyun.tekAday"), "u0"); if (SI.kilitliMi(T, SI.bitler(T.aday)[0]) === false && !bit(T.izin, SI.bitler(T.aday)[0])) ucan(t("oyun.kilitAcildi"), "iyi"); }
        if (mod === "bolum" && !meta.misafir) { if (ilk) balon("b2"); else if (SI.bitSay(T.aday) === 2) balon("b3"); }
      });
    }
    // görsel sıra (toplam ≤ 800 ms; az harekette tek kare)
    animAktif = true; dugumGuncelle(v); hudGuncelle(); araclarGuncelle(); halkaCiz();
    const el = dgEl[v]; if (el) { el.classList.add("pat"); }
    patlat(v, r.d === 0 ? 14 : 6, r.d === 0 ? "#fbbf24" : "#a5f3fc");
    if (azHareket()) { if (r.d > 0) efektHalka(v, r.d, true); zaman(animSon, 140); return; }
    const ar = r.d > 0 ? Math.min(70, 300 / r.d) : 0, adimli = mod === "bolum" && meta.no <= 3;
    for (let k = 1; k <= r.d; k++) zaman(() => { efektHalka(v, k, k === r.d); Ses.dalga(k); if (adimli) adimRakam(v, k); }, 100 + (k - 1) * ar);
    let t1 = 100 + r.d * ar;
    if (gor && r.elenen && r.elenen.length) {
      const l = r.elenen, sa = Math.min(35, 350 / l.length), sesAdim = Math.max(1, Math.ceil(l.length / 8));
      l.forEach((h, i) => zaman(() => { G.gorAday = (G.gorAday & ~(1 << h)) >>> 0; dugumGuncelle(h); hudGuncelle(); if (i % sesAdim === 0) Ses.supur(Math.floor(i / sesAdim)); }, t1 + i * sa));
      t1 += l.length * sa;
    }
    zaman(animSon, r.bitti === "kazandi" ? Math.min(t1 + 40, 420) : t1 + (adimli ? 500 : 40));   // kazanç: panel hızla gelir, kutlama arkada sürer
  }
  function ipucuAl() {
    if (faz !== "oyun" || !T || mod !== "bolum" || T.ipucu >= 1) { if (T && faz === "oyun" && mod === "bolum") mesajYaz(t("oyun.ipucuYok"), "uyari"); return; }
    hizliBitir();
    const v = SI.ipucu(T); if (v < 0) return;
    T.ipucu++; G.ipucu = v; Ses.tik(); dugumGuncelle(v); hudGuncelle(); araclarGuncelle(); mesajYaz(t("oyun.ipucuAlt"), "uyari");
    if (!meta.misafir) ic("ol", "ipucu", {});
    try { dgEl[v].focus({ preventScroll: true }); } catch (e) {}
  }

  // ---------- tur sonu: kayıt + çekirdek (dokunuş anında, animasyonu beklemeden) ----------
  const KART_SIRA = [["uzaklik", 11], ["halka", 13], ["bolme", 15], ["eleme", 18], ["ucgen", 31]];   // ders kartları ilk 10 bölümde otomatik çıkmaz ("Bilgi köşesi"nden hep açılır)
  let kartBekle = false;
  function kartTetik() {
    try {
      const d = ic("durum"), gor = (d && d.kart) || {}, en = S.bitti120 ? SI.TOPLAM_BOLUM : S.max - 1;
      for (const [id, esik] of KART_SIRA) if (en >= esik && !gor[id]) { ic("ol", "mekanik", { id }); break; }
    } catch (e) {}
  }
  function turSonucIsle(r, ilkDok) {
    const kaz = T.durum === "kazandi", dk = T.acik.length, temiz = temizMi(), yaz = !(meta && meta.misafir), sn = Math.round(meta.sn || 0);
    const o = sonSonuc = { kaz, dk, temiz, kirik: !!T.kirik, y: SI.yildizHesapla({ kazandi: kaz, dokunus: dk, D: T.D, temiz, ipucu: T.ipucu }), hizli: kaz && dk < T.D, tekAtis: kaz && dk === 1, yeniY: false, pusula: false, yeniPusula: false, bolgeSonu: false, yakin: r.yakin, yeniRekor: false, tam: false };
    const sayilir = mod !== "bolum" || meta.sayilir;   // sömürü kapısı: sayaçlar yalnız bölümün ilk oynanışında, günlükte ve serbestte artar
    if (yaz) {
      S.ist.tur++; S.ist.dokunus += dk; if (kaz) S.ist.bulundu++; else S.ist.kayip++;
      if (sayilir) { if (o.hizli) S.ist.parAlti++; if (o.tekAtis) S.ist.tekAtis++; S.ist.keskin += T.keskin; }
    }
    if (mod === "bolum") {
      const no = meta.no;
      if (yaz && kaz) {
        const eski = S.y[no] || 0; if (o.y > eski) { S.y[no] = o.y; o.yeniY = true; }
        if (no === S.max && no < SI.TOPLAM_BOLUM) S.max = no + 1;
        if (no >= SI.TOPLAM_BOLUM) S.bitti120 = true;
        if (o.hizli && temiz && !T.ipucu) { o.pusula = true; if (!S.ap[no]) { S.ap[no] = 1; o.yeniPusula = true; } }
        o.bolgeSonu = eski === 0 && no % SI.BOLGE_BOY === 0;
      }
      if (yaz) kaydet();
      if (kaz) { const e = { no, yildiz: o.y, ipucu: T.ipucu, hamle: dk, sure: sn }; if (!yaz) e.misafir = true; ic("ol", "bolumBitti", e); }
      else if (yaz) ic("ol", "tekrar", {});
    } else if (mod === "serbest") {
      kosu = SI.serbestSonuc(kosu, { kazandi: kaz, dokunus: dk, D: T.D, sn: meta.sn || 0 });
      S.enIz = Math.max(S.enIz, kosu.enIz || 0);
      if (kaz && kosu.cozulen % 5 === 0) { S.altin = Math.min(1e7, (S.altin || 0) + 2); o.araOdul = 2; }
      if (kosu.bitti) { S.ist.serbestKosu++; if (kosu.puan > S.rekor) { S.rekor = kosu.puan; o.yeniRekor = true; } S.enAg = Math.max(S.enAg, kosu.cozulen); }
      kaydet();
      if (kosu.bitti) ic("ol", "serbestKosu", {});
    } else if (mod === "gunluk") gunDurakBitti(o);
    if (yaz) {
      if (sayilir) {   // bulundu / dar / gece rozet sayaçları da yalnız ilk oynanışta, günlükte ve serbestte artar
        if (kaz) { ic("ol", "bulundu", {}); if (T.hak === T.D) ic("ol", "dar", {}); if (T.gece) ic("ol", "gece", {}); } if (o.hizli) ic("ol", "parAlti", {}); if (o.tekAtis) ic("ol", "tekAtis", {}); if (T.keskin) ic("ol", "keskin", { miktar: T.keskin }); }
      if (kaz && mod === "bolum") kartBekle = true;   // bilgi kartı sonraki bölümün başında gösterilir (sonuç panelindeki düğmelerin üstüne binmesin)
    }
    ic("yenile");
  }
  function yolIz() {   // altın iz: dokunuşlar sırasıyla hazineye bağlanır; kayıpta son dokunuştan hazineye kesik çizgi
    const g = svgG("k-iz"); if (!g || !yer) return;
    const kaz = T.durum === "kazandi", l = (T.on >= 0 ? [T.on] : []).concat(T.acik.map(a => a.v));
    let yol = [];
    if (kaz) { for (let i = 1; i < l.length; i++) { const p = SI.yolBul(tn.ag, l[i - 1], l[i]); yol = yol.length ? yol.concat(p.slice(1)) : p; } }
    else if (l.length) yol = SI.yolBul(tn.ag, l[l.length - 1], T.hazine);
    if (yol.length < 2) { g.innerHTML = ""; return; }
    const boy = Math.ceil(Ciz.yolBoy(yer, yol)) + 4;
    g.innerHTML = '<path class="iz ' + (kaz ? "altin" : "kacak") + (azHareket() || G.izHazir ? " hazir" : "") + '" d="' + Ciz.yolCizgi(yer, yol) + '"' + (kaz ? ' style="stroke-dasharray:' + boy + ";stroke-dashoffset:" + (azHareket() || G.izHazir ? 0 : boy) + '"' : "") + "/>";
    if (kaz && !azHareket() && !G.izHazir) { const p = g.firstChild; void p.getBoundingClientRect(); p.style.strokeDashoffset = "0"; }
    G.izHazir = true;
  }
  function bitisCizimi(yeniden) {
    if (!T || !bitti()) return;
    G.bitis = true; G.gorAday = T.aday;
    const kr = SI.kirilma(T), ilk = T.acik.length ? SI.ilkEnIyi(T) : null;
    G.kirik = kr ? kr.v : -1;
    G.oneri = kr ? kr.oneri : (ilk && !ilk.oyuncuIyi ? ilk.dugum : -1);   // ikisi birden çizilmez
    if (!yeniden) G.izHazir = false;
    dugumHepsi(); halkaCiz(); yolIz();
  }
  function bitisGoster() {
    if (!T || !sonSonuc) return;
    const o = sonSonuc, kaz = o.kaz, tamKutla = kaz && (o.yeniY || o.yeniPusula || o.tekAtis || o.bolgeSonu || (mod === "gunluk" && gun && gun.bitti));
    o.tam = tamKutla;
    bitisCizimi(false); araclarGuncelle(); baslikGuncelle(); hudGuncelle();
    if (kaz) {
      if (o.tekAtis) { Ses.tekAtis(); titre([40, 40, 40, 40, 80]); ucan(t("oyun.tekAtis"), "altin"); }
      else if (o.hizli) { Ses.hizli(); titre([30, 40, 30]); }
      else { Ses.bulundu(); titre(40); }
      patlat(T.hazine, tamKutla ? 22 : 12, "#fbbf24");
      if (T.gece && T.keskin) ucan(t("oyun.keskin"), "iyi");   // gece ağında bildirim tur sonuna ertelenir
      if (tamKutla && !azHareket()) {
        G.gercek = true; dugumHepsi(); kutlaZ = setTimeout(() => { if (G) { G.gercek = false; dugumHepsi(); } }, 900);
        try { cekParcacik = Cekicilik.parcacik(tahtaKap, { tur: "isik", adet: 26 }); setTimeout(() => { if (cekParcacik) { try { cekParcacik.dur(); } catch (e) {} } tahtaKap.querySelectorAll(".ck-parcacik").forEach(e => e.remove()); }, 2200); } catch (e) {}
      }
    } else {
      Ses.kayip(); titre([80, 50, 80]);
      if (!azHareket()) { tahta.classList.remove("sars"); void tahta.offsetWidth; tahta.classList.add("sars"); G.yanip = true; dugumHepsi(); }
      if (o.yakin) mesajYaz(t("yakin." + o.yakin), "uyari");
    }
    if (mod === "bolum") gecisKur(() => sonucPaneliBolum(), 150);
    else if (mod === "serbest") {
      if (o.araOdul) ucan(t("oyun.araOdul", { n: o.araOdul }), "altin");
      if (kosu.bitti) gecisKur(() => sonucPaneliSerbest(), kaz ? 700 : 900);
      else { if (kosu.yedek === 1) ucan(t("oyun.sonYedek"), "sicak"); gecisKur(() => serbestAgAc(), kaz ? 700 : 900); }
    } else if (mod === "gunluk") {
      if (gun.bitti) gecisKur(() => gunSonucPaneli(), kaz ? 500 : 700);
      else gecisKur(() => gunDurakBaslat(gun.durak + 1, false), 700);
    }
  }
  function gecisKur(f, ms) { if (gecis) clearTimeout(gecis.z); const g = { f, z: 0 }; g.z = setTimeout(() => { if (gecis === g) { gecis = null; f(); } }, ms); gecis = g; }
  function kutlamaAtla() {   // herhangi bir dokunuş/tuş kutlamayı son karesine atlatır
    if (animAktif) { hizliBitir(); return true; }
    if (gecis) { const g = gecis; clearTimeout(g.z); gecis = null; g.f(); return true; }
    return false;
  }
  const yildizHtml = y => '<div class="yildizlar" role="img" aria-label="' + esc(t("sonuc.yildiz") + ": " + y + "/3") + '">' + [0, 1, 2].map(i => '<i class="' + (i < y ? "ac" : "") + '" style="animation-delay:' + (sonSonuc && sonSonuc.tam ? i * .18 : 0) + 's">★</i>').join("") + "</div>";
  const diziHtml = (l, kayip) => '<span class="dizi" dir="ltr">' + l.map(d => '<b class="rb ' + Ciz.uzaklikSinif(d) + '">' + d + "</b>").join("") + (kayip ? '<b class="rb yok">✗</b>' : "") + "</span>";
  function kirilmaCumle(kr) { if (kr.oneriEnBuyuk === 0) return t("sonuc.kirilmaTek", { a: kr.adim }); return kr.senEnBuyuk > kr.oneriEnBuyuk ? t("sonuc.kirilma", { a: kr.adim, b: kr.oneriEnBuyuk, c: kr.senEnBuyuk }) : t("sonuc.kirilmaKisa", { a: kr.adim }); }
  function bolgeIlerleme(no) {   // ince bölge ilerleme çubuğu: "Sahil Patikası 4/20"
    const b = Math.min(5, Math.floor((no - 1) / SI.BOLGE_BOY)), i = no - b * SI.BOLGE_BOY, a = sinirla(i, 1, SI.BOLGE_BOY);
    return '<div class="ilr" role="img" aria-label="' + esc(t("cek.bolge." + b) + " " + t("hakNo", { a, b: SI.BOLGE_BOY })) + '"><span>' + esc(t("cek.bolge." + b) + " " + t("hakNo", { a, b: SI.BOLGE_BOY })) + '</span><i dir="ltr"><b style="width:' + Math.round(a * 100 / SI.BOLGE_BOY) + '%"></b></i></div>';
  }
  function sonucPaneliBolum() {
    const o = sonSonuc, kaz = o.kaz, kr = SI.kirilma(T), no = meta.no; let h = "", bt = "";
    h += "<h2>" + esc(kaz ? (o.tekAtis ? t("oyun.tekAtis") : t("sonuc.bulundu")) : t("sonuc.kayip")) + "</h2>";
    if (kaz) h += yildizHtml(o.y);
    if (o.pusula) h += '<div class="damga">🧭 ' + esc(t("sonuc.pusula")) + "</div>";
    h += '<div class="ozet-sira">' + diziHtml(T.acik.map(a => a.d), !kaz) + "<span>" + esc(t("sonuc.dokunus")) + " <b>" + o.dk + "</b> · " + esc(t("sonuc.hedef")) + " <b>" + T.D + "</b></span></div>";
    let cumle = "";
    if (kr && !(kaz && o.temiz)) cumle = (kaz ? t("sonuc.sansli") + " " : "") + kirilmaCumle(kr);
    else if (kaz) { const ilk = SI.ilkEnIyi(T); cumle = (o.hizli ? t("sonuc.hizli") : t("sonuc.tam")) + " " + (ilk.oyuncuIyi ? t("sonuc.enIyiSendin") : "🧭 " + t("sonuc.enIyiIlk")); }
    if (cumle) h += '<p class="cumle">' + esc(cumle) + "</p>";
    if (kaz && T.ipucu > 0 && o.y === 2 && o.dk <= T.D) h += '<p class="cumle">💡 ' + esc(t("sonuc.ipucuNot")) + "</p>";
    // yakın-ıska cümlesi üstteki geri bildirim satırında zaten var; panelde tekrarlanmaz
    if (kaz) h += bolgeIlerleme(no);
    if (!meta.misafir && !S.gorulen.balon.b5) { S.gorulen.balon.b5 = 1; kaydet(); h += '<p class="not">💡 ' + esc(t("balon.b5", { n: T.D })) + "</p>"; }
    const sonrakiVar = kaz && !meta.misafir && no < SI.TOPLAM_BOLUM;
    if (sonrakiVar) bt += '<button class="dugme tam" data-a="sonraki" type="button"><span>' + esc(t("sonuc.sonraki") + " · " + t("bolumAd", { n: no + 1 })) + ' <span class="ok" aria-hidden="true">▶</span></span></button>';
    bt += '<button class="dugme ' + (sonrakiVar ? "ikinci kucuk" : "") + '" data-a="tekrarTur" type="button">↻ ' + esc(kaz ? t("sonuc.yenidenOyna") : t("sonuc.tekrar")) + "</button>";
    faz = "sonuc"; ekranDuzeni(); gecisKur(() => ic("bekle", false), 1500);   // önce yıldızlar görünsün, çekirdek bildirimleri sonra
    panel(h + '<div class="sira2">' + bt + '<button class="dugme ikinci kucuk" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button></div>", meta.misafir && kaz ? '[data-a="menuyeDon"]' : ".dugme", "alt");
  }

  // ---------- serbest iz ----------
  function serbestBasla() {
    mod = "serbest"; gun = null; meta = { no: 0, misafir: false, sayilir: true, yatay: null };
    kosu = { bas: Date.now() >>> 0, taban: sinirla(Math.max(S.enAg * 3, Math.min(6, S.max)), 1, 60), i: 0, puan: 0, iz: 0, yedek: 3, cozulen: 0, enIz: 0 };   // tek rastgelelik kaynağı: koşunun başlangıç tohumu
    serbestAgAc();
  }
  function serbestAgAc() {
    tn = SI.serbestAg(kosu.bas, kosu.i, kosu.taban); T = SI.turYeni(tn); meta.yatay = null; meta.sn = 0;
    turHazirla();
  }
  function sonucPaneliSerbest() {
    const o = sonSonuc, sat = (a, v) => "<li><span>" + esc(a) + "</span><b>" + esc(v) + "</b></li>";
    faz = "sonuc"; ekranDuzeni(); ic("bekle", false);
    panel("<h2>" + esc(t("sonuc.serbestBitti")) + "</h2>" + (o.yeniRekor ? '<div class="damga">' + esc(t("sonuc.yeniRekor")) + "</div>" : "") +
      '<ul class="liste">' + sat(t("sonuc.puan"), kosu.puan) + sat(t("sonuc.cozulenAg"), kosu.cozulen) + sat(t("sonuc.enIz"), kosu.enIz || 0) + "</ul>" +
      '<div class="sira2"><button class="dugme" data-a="serbest" type="button">↻ ' + esc(t("sonuc.yenidenOyna")) + '</button><button class="dugme ikinci" data-a="oyna" type="button">' + esc(t("sonuc.bolumeGit", { n: S.max })) + '</button></div><button class="mini-atla" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button>", ".dugme", "alt");
  }

  // ---------- günün izi (3 durak; günde tek deneme; kayıt oyunun kendi kaydında) ----------
  function gunlukBaslat(b) {
    if (!b || !b.anahtar) return;
    ic("kapat"); audio();
    const k = b.anahtar, tanim = SI.gunluk(k, b.haftaGunu); let kayit = S.gun[k], yenilendi = false;
    mod = "gunluk"; kosu = null; meta = { no: b.no || 1, misafir: false, sayilir: true, yatay: null };
    gun = { k, tanim, bilgi: b, gecmis: !!b.gecmis, durak: 0, bitti: false, sure: 0, kirik: null };
    if (kayit && kayit.s !== "a") { gunOzetAc(SI.gunDogrula(kayit, tanim)); return; }
    if (kayit && kayit.dr.length && !SI.gunDogrula(kayit, tanim)) {   // üretici değişmiş / kayıt bozulmuş: eski kayıt silinmez, yeni tek deneme
      const eski = Object.assign({}, kayit); delete eski.onceki;   // yalnız bir düzey saklanır: iç içe büyüme yok
      S.gun[k] = { u: SI.URETIC_SURUM, s: "a", y: 0, dr: [], onceki: eski }; kaydet(); kayit = S.gun[k]; yenilendi = true;
    }
    let i = 0, devam = false;
    if (kayit && kayit.dr.length) { i = kayit.dr.length - 1; devam = true; if (SI.durakKazandi(kayit.dr[i])) { i++; devam = false; } }
    if (i > 2) { gunOzetAc(true); return; }
    gunDurakBaslat(i, devam);
    if (yenilendi) ucan(t("oyun.izYenilendi"), "sicak");
    balon("b6", null, 7);
  }
  function gunDurakBaslat(i, devam) {
    gun.durak = i; tn = Object.assign({}, gun.tanim.duraklar[i]); T = SI.turYeni(tn); meta.yatay = null; meta.sn = 0;
    if (devam) SI.yeniden(T, S.gun[gun.k].dr[i].t);
    turHazirla();
  }
  function gunKayitDokunus(v, r) {
    let g = S.gun[gun.k]; if (!g) g = S.gun[gun.k] = { u: SI.URETIC_SURUM, s: "a", y: 0, dr: [] };
    if (!g.dr[gun.durak]) g.dr[gun.durak] = { t: [], d: [], a: [], h: tn.hazine, D: tn.D, hak: tn.hak, n: tn.ag.n };
    const e = g.dr[gun.durak]; e.t.push(v); e.d.push(r.d); e.a.push(SI.bitSay(T.aday)); if (T.kirik) e.k = 1;
    if (r.bitti) {
      const kaz = r.bitti === "kazandi"; gun.sure += meta.sn || 0;
      if (T.kirik && !gun.kirik) gun.kirik = Object.assign({ durak: gun.durak }, T.kirik);
      if (!kaz || gun.durak >= 2) { gun.bitti = true; g.s = kaz ? "k" : "y"; g.y = kaz ? SI.gunYildiz(g.dr) : 0; }
    }
    kaydet();
  }
  function gunDurakBitti(o) {
    if (!gun.bitti) return;
    const k = gun.k, g = S.gun[k], kaz = g.s === "k";
    if (kaz) {
      ic("ol", "bolumBitti", { no: gun.bilgi.no || 1, yildiz: g.y, ipucu: 0, hamle: g.dr.reduce((s, d) => s + d.t.length, 0), sure: Math.round(gun.sure), gunluk: k });   // yalnız kazanınca: çekirdek her sonucu "çözüldü" sayar
      if (!gun.gecmis && typeof SIIC.gunlukSonuc === "function" && ic("gunlukSonuc", k) == null) S.gun[k].ss = 1;   // seriye sayılmadı (ör. tur gece yarısını aştı)
    } else ic("ol", "gunlukKayip", {});
    S.enParSeri = Math.max(S.enParSeri, SI.parSerisi(S.gun, bugun()));
    kaydet();
  }
  function gunDiziHtml(g) {
    let h = '<ol class="gun-dizi">';
    for (let i = 0; i < 3; i++) { const d = g.dr[i]; h += "<li><i>" + (i + 1) + "</i>" + (d && d.d.length ? diziHtml(d.d, !SI.durakKazandi(d) && d.d.length >= d.hak) + '<small dir="ltr">' + (d.n > 0 ? [d.n] : []).concat(d.a.slice(0, Math.max(0, d.d.length - 1))).join("→") + "</small>" : '<span class="dizi bos">' + esc(t("gun.oynanmadi")) + "</span>") + "</li>"; }
    return h + "</ol>";
  }
  const gunToplam = g => ({ dk: g.dr.reduce((s, d) => s + d.t.length, 0), hedef: gun.tanim.duraklar.reduce((s, d) => s + d.D, 0) });
  function gunDugmeler(birincil) {
    return '<div class="sira2"><button class="dugme ikinci" data-a="gunPaylas" type="button">📤 ' + esc(t("sonuc.paylas")) + '</button><button class="dugme" data-a="serbest" type="button">♾️ ' + esc(birincil) + "</button></div>";
  }
  function gunSonucPaneli() {
    const g = S.gun[gun.k], kaz = g.s === "k", top = gunToplam(g); let h = "";
    h += "<h2>" + esc(kaz ? t("sonuc.gunTamam") : t("sonuc.gunKayip")) + "</h2>" + (kaz ? yildizHtml(g.y) : "") + gunDiziHtml(g);
    h += '<div class="ozet-sira"><span>' + esc(t("sonuc.dokunus")) + " <b>" + (kaz ? top.dk : "✗") + "</b> · " + esc(t("sonuc.hedef")) + " <b>" + top.hedef + "</b></span></div>";
    if (gun.kirik) h += '<p class="cumle">' + esc(t("gun.durak", { n: gun.kirik.durak + 1 }) + ": " + kirilmaCumle(gun.kirik)) + "</p>";
    if (g.ss) h += '<p class="not">' + esc(t("menu.seriYok")) + "</p>";
    faz = "sonuc"; ekranDuzeni(); ic("bekle", false);
    panel(h + gunDugmeler(t("sonuc.serbestSurdur")) + '<div class="sira2"><button class="dugme ikinci kucuk" data-a="oyna" type="button">' + esc(t("sonuc.bolumeGit", { n: S.max })) + '</button><button class="dugme ikinci kucuk" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button></div>", '[data-a="serbest"]', "alt");
  }
  function kalanSure() { const s = new Date(), y = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 1), dk = Math.max(0, Math.ceil((y - s) / 60000)); return Math.floor(dk / 60) + ":" + (dk % 60 < 10 ? "0" : "") + (dk % 60); }
  function seritYaz() {
    const g = S.gun[gun.k]; if (!g) return;
    $("gun-serit").textContent = (gun.gecmis || gun.k !== bugun() ? t("gun.gecmisOynandi") : t("gun.kullanildi", { s: kalanSure() })) + (g.ss ? " · " + t("menu.seriYok") : "");
  }
  function gunOzetAc(uyumlu) {   // bitmiş gün: yeni tur açılmaz, salt okunur ekran
    const g = S.gun[gun.k];
    if (!uyumlu) {   // kayıt bugünkü üreticiyle çelişiyor: ağ çizilmez, yalnız kayıttan özet
      turTemizle(); faz = "menu"; T = null; tn = null; kap.classList.add("gizli"); ekranDuzeni();
      panel("<h2>📅 " + esc(t("gun.ozet")) + '</h2><p class="alt">' + esc(gun.k) + "</p>" + (g.s === "k" ? yildizHtml(g.y) : "") + gunDiziHtml(g) + gunDugmeler(t("sonuc.serbestIsin")) + '<button class="mini-atla" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button>", '[data-a="serbest"]');
      return;
    }
    let i = g.dr.length - 1; while (i > 0 && !g.dr[i].t.length) i--;
    gunOzetDurak(Math.max(0, i));
  }
  function gunOzetDurak(i) {
    const g = S.gun[gun.k];
    gun.durak = i; tn = Object.assign({}, gun.tanim.duraklar[i]); T = SI.turYeni(tn); meta.yatay = null;
    SI.yeniden(T, g.dr[i].t);
    turHazirla(true); ic("bekle", false);
    const sr = $("gun-serit"); sr.classList.remove("gizli"); seritYaz(); seritZ = setInterval(seritYaz, 30000);
    const alt = $("gun-alt"); alt.classList.remove("gizli");
    alt.innerHTML = '<div class="sekmeler" role="tablist" dir="ltr">' + [0, 1, 2].map(j => { const var_ = g.dr[j] && g.dr[j].t.length; return '<button type="button" role="tab" class="sekme' + (j === i ? " secili" : "") + '" data-a="gunSekme" data-v="' + j + '" aria-selected="' + (j === i) + '"' + (var_ ? "" : " disabled") + ' aria-label="' + esc(t("gun.durak", { n: j + 1 }) + (var_ ? "" : ": " + t("gun.oynanmadi"))) + '">' + (var_ ? j + 1 : "🔒") + "</button>"; }).join("") + "</div>" + gunDugmeler(t("sonuc.serbestIsin")) + '<button class="mini-atla" data-a="menuyeDon" type="button">' + esc(t("sonuc.menu")) + "</button>";
    tahtaKur();   // şerit ve alt düğmeler yer kapladı: yeniden ölç
    if (bitti()) { G.izHazir = true; bitisCizimi(true); }
    mesajYaz(t("gun.durak", { n: i + 1 }) + " · " + T.acik.map(a => a.d).join("-"));
  }
  function gunPaylas() {
    const g = gun && S.gun[gun.k]; if (!g) return;
    let seri = 0; try { const s = ic("seri"); seri = s && s.uzunluk || 0; } catch (e) {}
    const m = SI.paylasimMetni(g, gun.k, t("ad"), seri);
    if (ic("paylas", m, { gun: gun.k }) === undefined) { try { navigator.clipboard.writeText(m); } catch (e) {} }
  }

  // ---------- duraklat ----------
  function duraklat() {
    if (faz !== "oyun" || !T) return;
    hizliBitir(); sureDur(); faz = "dur"; Ses.askiya(); basBirak();
    const kisaIpucu = mod === "bolum" && T.ipucu < 1 && document.body.classList.contains("kisa") && T.gece;
    panel("<h2>" + esc(t("duraklat.baslik")) + '</h2><button class="dugme" data-a="devamEt" type="button">' + esc(t("duraklat.devam")) + "</button>" +
      (kisaIpucu ? '<button class="dugme ikinci" data-a="durIpucu" type="button">💡 ' + esc(t("oyun.ipucu")) + "</button>" : "") +
      (mod !== "gunluk" ? '<button class="dugme ikinci" data-a="yeniden" type="button">' + esc(t("duraklat.yeniden")) + "</button>" : "") +
      '<button class="dugme ikinci" data-a="kosuMenu" type="button">' + esc(t("duraklat.menu")) + "</button>", '[data-a="devamEt"]');
  }
  function devamEt() {
    if (faz !== "dur" && faz !== "balon") return;
    const kavram = faz === "balon" && meta ? meta.kavram : null;
    panelKapat(); faz = "oyun"; Ses.baslat(); sureSur(); ekranDuzeni();
    if (kavram && tn && T) tahtaKur();
    if (kavram) { meta.kavram = null; if (kavram === "dar") hudKur(); if (kavram === "gece") ic("ol", "mekanik", { id: "gece" }); davetBaslat(); }
  }
  function yenidenBaslat() {
    if (mod === "bolum" && meta) bolumBasla(meta.no, meta.misafir);
    else if (mod === "serbest") serbestBasla();
  }

  // ---------- giriş ----------
  function dugumBul(e) {
    if (!yer) return -1;
    const k = tahta.getBoundingClientRect(), en = Ciz.enYakin(yer, { x: e.clientX - k.left, y: e.clientY - k.top });   // en yakın düğüm kuralı: hedefler çakışsa da tek düğüm
    return en.dugum >= 0 && en.uzaklik <= Math.max(yer.vurus, yer.hedef / 2) ? en.dugum : -1;
  }
  function basBirak() { if (!bas) return; clearTimeout(bas.z); const v = bas.v; bas = null; if (G && G.basili === v) { G.basili = -1; dugumGuncelle(v); } }
  function altKur() {
    katman.addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b) return; audio(); Ses.tik(); const a = b.dataset.a;
      if (a === "oyna") bolumAc(S.max, {});
      else if (a === "serbest") serbestBasla();
      else if (a === "gunluk") { const gb = ic("gunlukBilgi", bugun()); if (gb && gb.anahtar) gunlukBaslat(gb); else if (ic("ac", "gunluk") === undefined) menuAc(); }   // düğme doğrudan oynatır; çekirdeğin günlük sayfası yalnız karoda
      else if (a === "nasil") { if (window.SIOG) SIOG.nasil(0, () => menuAc()); }
      else if (a === "demo") { if (window.SIOG) SIOG.demo(() => menuAc()); }
      else if (a === "ayar") ayarPaneli();
      else if (a === "menuyeDon") menuAc();
      else if (a === "ses") { sesYaz(!S.ay.ses); ic("cekAyarla", "ses", !!S.ay.ses); ayarPaneli(); }
      else if (a === "tit") { S.ay.tit = S.ay.tit ? 0 : 1; kaydet(); if (S.ay.tit) titre(30); ayarPaneli(); }
      else if (a === "onay") { S.ay.onay = S.ay.onay ? 0 : 1; kaydet(); ayarPaneli(); }
      else if (a === "dilSec") { if (SIDil.ayarla(b.dataset.v)) { guncelleMetinler(); ic("dilDegisti"); ayarPaneli(); } }
      else if (a === "erisim") ic("ac", "ayarlar");
      else if (a === "devamEt" || a === "anladim") devamEt();
      else if (a === "durIpucu") { devamEt(); ipucuAl(); }
      else if (a === "yeniden" || a === "tekrarTur") yenidenBaslat();
      else if (a === "kosuMenu") { ic("bekle", false); menuAc(); }
      else if (a === "sonraki") bolumAc(meta.no + 1, {});
      else if (a === "gunPaylas") gunPaylas();
    });
    $("gun-alt").addEventListener("click", e => {
      const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; audio(); Ses.tik(); const a = b.dataset.a;
      if (a === "gunSekme") gunOzetDurak(+b.dataset.v); else if (a === "gunPaylas") gunPaylas(); else if (a === "serbest") serbestBasla(); else if (a === "menuyeDon") menuAc();
    });
    // dokunuş pointerup'ta işlenir: basılıyken düğüm büyür; parmak uzağa kayarsa iptal (hak yemez)
    tahta.addEventListener("pointerdown", e => {
      if (e.button > 0) return;
      audio(); document.body.classList.remove("klavye");
      if (faz === "sonuc") { kutlamaAtla(); return; }
      if (faz !== "oyun" || !T || performance.now() < girisT) return;   // yeni turun ilk 320 ms'sinde gelen dokunuş (çift dokunuş) hak yemez
      const v = dugumBul(e); if (v < 0) return;
      basBirak();
      bas = { v, x: e.clientX, y: e.clientY, id: e.pointerId, z: 0 };
      G.basili = v; dugumGuncelle(v);
      if (T.gece) bas.z = setTimeout(() => { if (bas && bas.v === v) { basBirak(); isaretle(v); titre(15); } }, 450);   // uzun basış: ✕ işaret (o basışın dokunuşu iptal)
    });
    window.addEventListener("pointermove", e => {
      if (!bas || e.pointerId !== bas.id || !yer) return;
      const k = tahta.getBoundingClientRect(), p = yer.dug[bas.v];
      if (Math.hypot(e.clientX - k.left - p.x, e.clientY - k.top - p.y) > yer.vurus + 8) basBirak();
      else if (Math.hypot(e.clientX - bas.x, e.clientY - bas.y) > 10) clearTimeout(bas.z);
    });
    window.addEventListener("pointerup", e => { if (!bas || e.pointerId !== bas.id) return; const v = bas.v; basBirak(); dugumEtkin(v, true); });
    window.addEventListener("pointercancel", () => basBirak());
    tahta.addEventListener("click", e => {   // klavye / ekran okuyucu (fare ve dokunma pointerup ile işlendi)
      if (e.detail !== 0) return; const b = e.target.closest(".dg"); if (!b) return; audio();
      if (faz === "sonuc") { kutlamaAtla(); return; }
      dugumEtkin(+b.dataset.v);
    });
    tahta.addEventListener("contextmenu", e => { e.preventDefault(); if (faz === "oyun" && T && T.gece) { const v = dugumBul(e); if (v >= 0) isaretle(v); } });
    $("b-ipucu").addEventListener("click", () => { audio(); ipucuAl(); });
    $("b-isaret").addEventListener("click", () => { audio(); if (!T || !T.gece || faz !== "oyun") return; G.isaretKipi = !G.isaretKipi; Ses.tik(); araclarGuncelle(); mesajYaz(G.isaretKipi ? t("oyun.isaretAlt") : ""); });
    $("b-onay").addEventListener("click", () => { audio(); if (faz === "oyun" && G && G.secili >= 0) { hizliBitir(); const v = G.secili; ac(v); araclarGuncelle(); } });
    $("b-dur").addEventListener("click", () => { audio(); if (faz === "oyun") duraklat(); else if (faz === "dur") devamEt(); });
    $("b-ana").addEventListener("click", e => { if (faz !== "menu") { e.preventDefault(); audio(); OGdur(); ic("bekle", false); menuAc(); } });   // 🏠 oyundayken menüye, menüdeyken ana sayfaya
    document.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      if (k === "Tab") document.body.classList.add("klavye");
      if (panelAcik()) {
        if (k === "Tab") odakTuzagi(e);
        else if ((k === "r" || k === "R") && faz === "sonuc" && mod !== "gunluk") { yenidenBaslat(); e.preventDefault(); }
        return;
      }
      if (faz === "sonuc") { if (k === "Enter" || k === " ") { if (kutlamaAtla()) e.preventDefault(); } return; }
      if (faz !== "oyun" || !T) return;
      const yon = { ArrowRight: "sag", ArrowLeft: "sol", ArrowUp: "ust", ArrowDown: "alt" }[k];
      if (yon) {
        document.body.classList.add("klavye");
        const ae = document.activeElement, cur = ae && ae.classList && ae.classList.contains("dg") ? +ae.dataset.v : -1;
        const n = cur < 0 ? (G.ipucu >= 0 ? G.ipucu : 0) : Ciz.yonKomsu(yer, cur, yon);
        if (n >= 0 && dgEl[n]) dgEl[n].focus(); e.preventDefault();
      }
      else if (k === "h" || k === "H") { audio(); ipucuAl(); }
      else if (k === "x" || k === "X") { const ae = document.activeElement; if (T.gece && ae && ae.classList && ae.classList.contains("dg")) isaretle(+ae.dataset.v); }
      else if ((k === "r" || k === "R") && mod === "bolum") { yenidenBaslat(); }
      else if (k === "p" || k === "P" || k === "Escape") { duraklat(); e.preventDefault(); }
    });
    katman.addEventListener("keydown", e => {
      if (e.key === "Tab") odakTuzagi(e);
      else if (e.key === "Escape") { if (faz === "dur") { devamEt(); e.stopPropagation(); } else if (faz === "menu" && katman.querySelector('[data-a="menuyeDon"]')) { menuAc(); e.stopPropagation(); } }
    });
    document.addEventListener("pointerdown", () => document.body.classList.remove("klavye"), true);
    document.addEventListener("visibilitychange", () => { if (document.hidden) { if (faz === "oyun") duraklat(); Ses.askiya(); } });
  }
  function odakTuzagi(e) {
    const p = katman.firstChild; if (!p) return;
    const l = [...p.querySelectorAll("button, a[href]")].filter(x => !x.disabled && x.getClientRects().length); if (!l.length) return;
    const a = l.indexOf(document.activeElement);
    if (e.shiftKey && a <= 0) { l[l.length - 1].focus(); e.preventDefault(); }
    else if (!e.shiftKey && (a < 0 || a === l.length - 1)) { l[0].focus(); e.preventDefault(); }
  }
  function OGdur() { try { if (window.SIOG && SIOG.dur) SIOG.dur(); } catch (e) {} }

  // ---------- çekirdek giriş noktaları ----------
  // Çekirdeğin o.misafir bayrağı yok sayılır: no ≤ max → normal tur (eski bölüm bağlantısı ezberlenebilir "deneme 0" hazinesini vermez).
  function bolumAc(no, o) {
    o = o || {};
    const n = Math.floor(Number(no));
    if (!Number.isFinite(n) || n < 1 || n !== Number(no)) { menuAc(); return; }
    ic("kapat"); audio();
    if (n <= S.max && n <= SI.TOPLAM_BOLUM) { bolumBasla(n, false); return; }
    if (o.kaynak === "baglanti") { bolumBasla(n, true); return; }
    bolumBasla(Math.min(S.max, SI.TOPLAM_BOLUM), false);
  }
  function boot() {
    SIDil.baslat(); guncelleMetinler(); duzenUygula(); ekranDuzeni();
    const linkli = /[?&](bolum|gun)=/.test(location.search);
    const ilk = (!kayitVardi || (S.gorulen.ogr === 0 && S.max === 1 && !Object.keys(S.dn).length && !Object.keys(S.gun).length && !S.ist.tur)) && !linkli;
    if (ilk) bolumBasla(1, false);   // ilk açılış: okuma yok, doğrudan bölüm 1 (ilk dokunuş ≈ 3. saniye)
    else menuAc();
  }

  altKur();
  const SIIC = {
    S: () => S, kaydet, t, esc, dil: () => SIDil.kod(), bolumAc, gunlukBaslat, serbestBasla, sesCal, audio, ayarDegisti, sesYaz, kayit: () => S, menu: menuAc, boot,
    SFX: Ses, panel, panelKapat, panelAcik, renkKoru, azHareket, titre, guncelleMetinler, ayarPaneli, faz: () => faz,
    susDegisti: tak => { const l = Object.keys(tak || {}).map(y => tak[y] && tak[y].emoji).filter(Boolean); $("ust-baslik").dataset.sus = l.join(" "); },
    ogrBitti: () => { S.gorulen.ogr = 1; kaydet(); },
    demoFaz: b => { faz = b ? "demo" : "menu"; document.body.classList.toggle("demoda", !!b); if (b) { turTemizle(); T = null; tn = null; kap.classList.add("gizli"); hud.innerHTML = ""; ic("bekle", true); } else ic("bekle", false); ekranDuzeni(); },
  };
  const _TEST = {
      durum: () => ({ faz, mod, no: meta && meta.no, misafir: meta && meta.misafir, kalan: T && T.kalan, hak: T && T.hak, D: T && T.D, durum: T && T.durum, aday: T && SI.bitSay(T.aday), acik: T ? T.acik.map(a => [a.v, a.d]) : [], anim: animAktif, durak: gun && gun.durak, kosu: kosu && Object.assign({}, kosu), yatay: meta && meta.yatay, sigdi: yer && yer.sigdi }),
      T: () => T, tn: () => tn, yer: () => yer, G: () => G,
      hazine: () => (T ? T.hazine : -1), ipucuDugum: () => (T ? SI.ipucu(T) : -1),
      dokun: v => dugumEtkin(v), hizliBitir, kutlamaAtla
  };
  // _test yalnız test sayfasında açılır (window.__SI_TEST ya da ?test): üretimde konsoldan hazine yeri okunamaz / oyun oynanamaz
  if (window.__SI_TEST || /[?&]test(=|&|$)/.test(location.search)) SIIC._test = _TEST;
  window.SIIC = SIIC;
})();

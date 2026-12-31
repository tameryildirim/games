"use strict";
// Uykucu · çekicilik bağlantısı (Aşama 1–2): bölge haritası, yıldız sandığı, albüm, rozetler; Ay Rüyası (günün bulmacası), arkadaş bölümü, süsler.
// Ortak çekirdek (cekicilik.js) burada Uykucu'ya bağlanır. Bu dosya game.js'ten ÖNCE yüklenir ama yalnız işlev tanımlar;
// kurulum game.js başlangıcında, gunHazirla()'dan sonra uykucuCekim.kur() ile yapılır.
// Kayıt kuralı: yeni veriler yalnız çekirdeğin anahtarına (uykucu-cekim-v1) yazılır. uykucu-v1'e bu dosyadan tek yazım,
// ödül canının oyunun kendi canEkle() + kaydet() işlevleriyle eklenmesidir. Örnek oynanışta (demo) hiçbir şey yapılmaz.

const uykucuCekim = (() => {
  const C = () => (typeof Cekicilik !== "undefined" ? Cekicilik : null);
  let hazir = false;

  // ------------------------------------------------------------ bildirimler (çekirdek otomatikBildir:false ile kurulur)
  // Aynı anda gelen albüm parçaları (2+) ve rozetler (3+) tek bildirimde toplanır: ilk günün bitişinde 10+ parça,
  // eski oyuncunun ilk açılışında 6 rozet gelir; ardışık 3 sn'lik bildirim seli olmasın.
  // Büyük kazanımlar (bölge sonu, set) çekirdeğin kutlama penceresiyle, kalanlar tek tek.
  const TOPLA = { oge: { en: 2, simge: "📔", anahtar: "cek.yeniParcalar" }, rozet: { en: 3, simge: "🏅", anahtar: "cek.yeniRozetler" } };
  let toplu = null;
  const ertele = [], modalAcikMi = () => !!document.querySelector('.ck-kok [aria-modal="true"]');
  function bildirGoster(kaz) {
    if (!Array.isArray(kaz) || !kaz.length) return kaz;
    if (toplu) { toplu.push(...kaz); return kaz; }
    // açık ya da açılacak bir pencere (bilgi kartı, kutlama) varken kısa bildirimler beklemeye alınır: kartın cevaplarını örtmesin, pencere kapanınca gösterilir
    if (kaz.some(g => g && g.buyuk) || modalAcikMi()) {
      const bekle = kaz.filter(g => g && !g.buyuk);
      if (bekle.length) { ertele.push(...bekle); kaz = kaz.filter(g => g && g.buyuk); if (!kaz.length) return kaz; }
    }
    if (typeof sesRozet === "function" && kayit.ses && !demo) { const tr = new Set(kaz.filter(Boolean).map(g => g.tur)); if (tr.has("rozet")) sesRozet(); else if (tr.has("oge")) sesAlbumParca(); }   // yeni sesler (Aşama 4)
    const K = C(), grup = {}, yapildi = {};
    kaz.forEach(g => { if (g && !g.buyuk && TOPLA[g.tur]) (grup[g.tur] = grup[g.tur] || []).push(g); });
    kaz.forEach(g => {
      if (!g) return;
      if (g.buyuk) { K.kutla(g); return; }
      const tp = TOPLA[g.tur], l = grup[g.tur];
      if (tp && l.length >= tp.en) {
        if (yapildi[g.tur]) return;
        yapildi[g.tur] = true;
        const adlar = l.map(x => x.metin).filter(Boolean), ay = DIL === "ar" ? "، " : DIL === "zh" || DIL === "ja" ? "、" : ", ";   // dilin kendi virgülü
        K.bildir({ tur: g.tur, simge: tp.simge, baslik: t(tp.anahtar, { n: l.length }), metin: adlar.slice(0, 3).join(ay) + (adlar.length > 3 ? ay + "…" : "") });
        return;
      }
      K.bildir(g);
    });
    return kaz;
  }
  function topluBasla() { if (!toplu) toplu = []; }
  function topluBitir() { const l = toplu; toplu = null; if (l) bildirGoster(l); }
  const olayVer = (ad, veri) => bildirGoster(C().olay(ad, veri)) || [];
  const parcaVer = id => bildirGoster(C().albumVer(id));
  // ------------------------------------------------------------ eğitim katmanı (Aşama 3): bilgi kartları, beceri puanı, öğretmen ekranı eki
  // [id, mekanik, simge, beceri, doğru seçenek sırası]; metinler dil/egitim.js "kart.<ad>.<alan>"
  const KART_TANIM = [
    ["yastik", "yastik", "🛏️", "planlama", 1], ["tektas", "tektas", "🐭", "mantik", 0], ["mobilya", "mobilya", "🧺", "planlama", 0],
    ["sifre", "sifre", "🔐", "mantik", 2], ["yun", "yun", "🧶", "uzamsal", 0], ["kutular", "kutular", "📦", "oruntu", 1],
    ["golge", "golge", "🔦", "uzamsal", 2], ["kanepe", "kanepe", "🛋️", "oruntu", 0], ["yercekimi", "yercekimi", "🙃", "uzamsal", 1],
    ["balik", "balik", "🐟", "uzamsal", 0], ["uyku", "uyanis", "😴", "sabir", 1], ["kedi", "sev", "🐈", "sabir", 1], ["ay", "ay", "🌙", "oruntu", 1],
  ];
  const BECERI_SIRA = ["mantik", "planlama", "uzamsal", "oruntu", "sabir"];
  const BECERI_AGIRLIK = {   // mantık, planlama, uzamsal, örüntü, sabır (tasarım § 3.3)
    yastik: [1, 2, 0, 1, 0], tektas: [2, 1, 1, 0, 0], mobilya: [0, 2, 2, 0, 0], sifre: [3, 0, 0, 1, 0], yun: [1, 0, 2, 0, 0],
    kutular: [0, 1, 0, 2, 0], golge: [0, 0, 2, 0, 0], kanepe: [0, 0, 0, 1, 1], yercekimi: [0, 0, 1, 1, 0], balik: [0, 0, 1, 0, 1],
  };
  function bilgiKartlariTanim() {
    return KART_TANIM.map(([ad, mekanik, simge, beceri, dogru]) => {
      const a = "kart." + ad + ".", opt = [a + "s1", a + "s2", a + "s3"];
      return { id: "kart-" + ad, mekanik, simge, beceri,
        baslik: () => t(a + "baslik"), metin: () => t(a + "metin"), hayat: () => t(a + "hayat"),
        soru: { metin: () => t(a + "soru"), secenekler: opt.map(k => () => t(k)), dogru } };
    });
  }
  // Çekirdek bölüm bitince puanı sorar; "bolumBitti" verisinde rüya türü yok, bu yüzden son rüya burada tutulur.
  let sonRuya = null;
  function sonRuyaYaz(r, m, y, ek) {
    sonRuya = { tur: r.tur, hamle: m.hamle || 0, enAz: Number.isFinite(m.enAz) ? m.enAz : null, yildiz: y, ipucu: r.ipucu ? 1 : 0, gunluk: !!r.gunluk };
    if (ek) Object.assign(sonRuya, ek);
  }
  function beceriPuani(ad, v) {
    if (ad === "tekrar") return { sabir: 1 };
    if (ad === "kartDogru") return v && v.beceri ? { [v.beceri]: 3 } : {};
    if (ad !== "bolumBitti" || !v || v.misafir || !sonRuya) return {};
    const w = BECERI_AGIRLIK[sonRuya.tur];
    if (!w) return {};
    const p = {}, k = 1 + (v.yildiz || 0);
    BECERI_SIRA.forEach((b, i) => { if (w[i]) p[b] = w[i] * k; });
    if (sonRuya.ipucu === 0 || v.ipucu === 0) p.sabir = (p.sabir || 0) + 2;
    if (MANTIK_RUYALAR.includes(sonRuya.tur)) {
      if (sonRuya.tur === "sifre") { if (sonRuya.hamle > 0 && sonRuya.hamle <= 5) p.mantik = (p.mantik || 0) + 2; }
      else if (sonRuya.enAz != null && sonRuya.hamle > 0 && sonRuya.hamle <= sonRuya.enAz) p.planlama = (p.planlama || 0) + 2;
    }
    if (sonRuya.gunluk) Object.keys(p).forEach(b => { p[b] *= 1.5; });
    Object.keys(p).forEach(b => { p[b] = Math.min(8, Math.round(p[b] * 10) / 10); });
    return p;
  }
  // Oda ziyareti başına en çok BİR kart: ilgili mekaniğin ilk karşılaşmasından sonra, oda sakinken (pencere yok) 1,2 sn sonra.
  let kartSayaci = 0, kartVerildi = false;
  function bekleyenKart() {
    const d = C().durum() || {}, gorulen = d.kart || {}, sira = [], ekle = id => { if (!gorulen["kart-" + id] && !sira.includes(id)) sira.push(id); };
    Object.keys(kayit.gunler || {}).sort().forEach(a => { const g = kayit.gunler[a]; (g.r || []).forEach((x, i) => { if (x && x.y > 0 && g.t && g.t[i]) ekle(g.t[i]); }); });
    const gunlerBitti = Object.keys(kayit.gunler || {}).some(a => kayit.gunler[a].b);
    if (gunlerBitti) ekle("uyanis");
    if (d.gunluk && Object.keys(d.gunluk).length) ekle("ay");
    if (((d.sayac && d.sayac.sev) || 0) >= 5) ekle("sev");
    const KMAP = { uyanis: "uyku", sev: "kedi" };
    return sira.map(m => KMAP[m] || m).filter(id => KART_TANIM.some(k => k[0] === id) && !gorulen["kart-" + id]);
  }
  function kartIlerle(dt) {
    if (kartVerildi) return;
    const sakin = durum === "oda" && !document.hidden && !document.querySelector('.ck-kok [aria-modal="true"]') && !(typeof ayarAcikMi === "function" && ayarAcikMi()) && !dilListeAcikMi() && !document.querySelector(".ck-toast");   // görünen bildirim bitene kadar kart açılmaz (cevapları örtmesin)
    if (!sakin) { kartSayaci = 0; return; }
    if ((kartSayaci += dt) < 1.2) return;
    kartVerildi = true;
    const l = bekleyenKart();
    if (l.length) { const k = KART_TANIM.find(x => x[0] === l[0]); olayVer("mekanik", { id: k[1] }); }
  }
  // Öğretmen ekranına Uykucu eki (çekirdekte ogretmenEk kancası yok: Ek A-8): içerik açılınca "son 14 gün", rüya türleri, tartışma sorusu
  function ogretmenEki(govde) {
    if (!govde || govde.querySelector(".uy-ek") || !govde.querySelector(".ck-bolum-kutu")) return;
    const d = C().durum() || {}, s = d.sayac || {}, kutular = govde.querySelectorAll(".ck-bolum-kutu"), son = kutular[kutular.length - 1];
    const el = (e, c, ...ch) => { const x = document.createElement(e); if (c) x.className = c; ch.forEach(y => x.append(y)); return x; };
    const sayi = {}, uc = {};
    Object.keys(kayit.gunler || {}).forEach(a => (kayit.gunler[a].r || []).forEach((x, i) => { const tur = kayit.gunler[a].t && kayit.gunler[a].t[i]; if (tur && x && x.y > 0) { sayi[tur] = (sayi[tur] || 0) + 1; if (x.y === 3) uc[tur] = (uc[tur] || 0) + 1; } }));
    const turler = Object.keys(sayi).filter(k => RUYALAR[k]).sort((a, b) => sayi[b] - sayi[a]);
    const kut1 = el("section", "ck-bolum-kutu uy-ek", el("h3", "", t("egt.ruyalar")));
    if (turler.length) {
      const ul = el("ul", "ck-cubuklar");
      turler.forEach(k => {
        const ad = t("r." + k + ".ad"), p = Math.round(100 * (uc[k] || 0) / sayi[k]);
        const yz = n => (DIL === "tr" ? "%" + n : n + "%");
        let met = t("egt.kez", { n: sayi[k] }) + " · ⭐⭐⭐ " + yz(p);
        if (MANTIK_RUYALAR.includes(k) && s["oyna_" + k] > 0) met += " · " + t("egt.enaz") + " " + yz(Math.round(100 * Math.min(1, (s["enAz_" + k] || 0) / s["oyna_" + k])));
        const li = el("li", "ck-cubuk-satir", el("span", "ck-cubuk-ad", ad), el("span", "ck-cubuk-deger", met));
        ul.append(li);
      });
      kut1.append(ul);
      const en = turler.find(k => KART_TANIM.some(x => x[0] === k)) || turler[0], kd = bilgiKartlariTanim().find(x => x.id === "kart-" + en);
      if (kd) kut1.append(el("p", "ck-not", "💬 " + t("egt.konus") + ": " + t("kart." + en + ".soru")));
    } else kut1.append(el("p", "ck-not", C().metin("yok")));
    const tek = (s.tekrar || 0) + (s.canKullan || 0);
    if (tek > 0) kut1.append(el("p", "ck-not", "🔁 " + t("egt.israr", { n: tek })));
    const kut2 = el("section", "ck-bolum-kutu uy-ek", el("h3", "", t("egt.son14")));
    const ul2 = el("ul", "uy-gunler"), bg = new Date(), gunlukAn = d.gunluk || {};
    for (let i = 13; i >= 0; i--) {
      const dt = new Date(bg.getFullYear(), bg.getMonth(), bg.getDate() - i), a = dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
      const defter = kayit.gunler && kayit.gunler[a] && kayit.gunler[a].b, ay = !!gunlukAn[a];
      const li = el("li", "uy-gun" + (defter ? " tamam" : ""), el("span", "uy-gun-no", String(dt.getDate())), el("span", "uy-gun-isaret", (defter ? "✓" : "·") + (ay ? "🌙" : "")));
      li.setAttribute("aria-label", a + ": " + (defter ? "✓" : "–") + (ay ? " 🌙" : ""));
      ul2.append(li);
    }
    kut2.append(ul2);
    son.before(kut1, kut2);
  }
  // Sağdan sola dillerde "Bölge 2 · 21–40": çekirdek metni tek parça kurar, orta çizgili aralık (nötr işaret) sayıların arasında ters
  // dizilip "40–21" okunur. Aralık yalnız kendi içinde soldan sağa izole edilir.
  function aralikSoldanSaga(el) {
    el.setAttribute("data-ltr", "1");
    const m = /^([\s\S]*?)(\d+\s*[–-]\s*\d+)\s*$/.exec(el.textContent);
    if (!m) return;
    const b = document.createElement("bdi"); b.dir = "ltr"; b.textContent = m[2];
    el.textContent = m[1]; el.append(b);
  }
  // "♿ Kolay görünüm ve molalar" sayfasında mola seçimi de olsun (çekirdekte yalnız öğretmen ekranında): çekirdeğin kendi sınıfları ve ayarla("mola")
  function molaSatiriEkle(govde) {
    const K = C(), el = (e, c, ...ch) => { const x = document.createElement(e); if (c) x.className = c; ch.forEach(y => x.append(y)); return x; };
    const grup = el("div", "ck-secim"); grup.setAttribute("role", "radiogroup"); grup.setAttribute("aria-label", K.metin("mola"));
    [0, 15, 20, 30, 45, 60].forEach(dk => {
      const b = el("button", "ck-secim-dugme", dk ? K.metin("dk", { n: dk }) : K.metin("kapali")); b.type = "button"; b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(K.ayar("mola") === dk));
      b.addEventListener("click", () => { K.ayarla("mola", dk); grup.querySelectorAll("button").forEach(x => x.setAttribute("aria-checked", String(x === b))); });
      grup.append(b);
    });
    const simge = el("span", "ck-anahtar-simge", "⏰"); simge.setAttribute("aria-hidden", "true");
    govde.append(el("div", "ck-mola-satir", simge, el("span", "ck-mola-ad", K.metin("mola")), grup));
  }
  let ogretmenIzleyici = null;
  function ogretmenIzle() {
    if (ogretmenIzleyici || typeof MutationObserver === "undefined") return;
    ogretmenIzleyici = new MutationObserver(() => {
      const g = document.querySelector(".ck-sayfa-govde.ck-govde-ogretmen"); if (g) { try { ogretmenEki(g); } catch (e) {} }
      if (document.documentElement.dir === "rtl") document.querySelectorAll(".ck-bolge-ad small:not([data-ltr])").forEach(aralikSoldanSaga);
      const ay = document.querySelector(".ck-sayfa-ayarlar .ck-sayfa-govde"); if (ay && !ay.querySelector(".ck-mola-satir")) { try { molaSatiriEkle(ay); } catch (e) {} }
    });
    ogretmenIzleyici.observe(document.body, { childList: true, subtree: true });
  }

  // ------------------------------------------------------------ bölge temaları (25; çekirdek 26–50'yi " II" ile yineler)
  // [simge, renk, zemin, imza] — ilk on temanın imzası o rüyanın kendi küçük resmidir
  const BOLGE = [
    ["🛋️", "#e79bb4", "#fde8ef", "kanepe"], ["🧶", "#d98ab0", "#fbe4ee", "yun"], ["🥛", "#8fb8e0", "#eef5ff", "kutular"],
    ["🛏️", "#a68fe0", "#efeaff", "yastik"], ["🐭", "#c9a27a", "#fbf1e4", "tektas"], ["🙃", "#6f6fc8", "#e9e8ff", "yercekimi"],
    ["🔦", "#5b4f8f", "#e8e4f5", "golge"], ["🐟", "#5fb6c9", "#e4f6f8", "balik"], ["🧺", "#d9a066", "#fcefe0", "mobilya"],
    ["🔐", "#9b7fd6", "#f1ebfd", "sifre"], ["☁️", "#9fc3e8", "#eef6fe", "pazar"], ["🌙", "#c9b46a", "#f8f3dc", "bahce"],
    ["🍪", "#d6a26b", "#fdf0e0", "kurabiye"], ["❄️", "#8fc0d9", "#eaf6fb", "kure"], ["🕰️", "#b08a5e", "#f6ecdf", "saat"],
    ["📚", "#c47a6a", "#fbe9e5", "kitap"], ["☕", "#c98fa8", "#fbe8f0", "fincan"], ["✨", "#8fbf6a", "#eef8e4", "atesbocegi"],
    ["⛵", "#7aa7d9", "#e9f2fc", "gemi"], ["🎵", "#8f7ab8", "#efe9f8", "magara"], ["🌈", "#e3a06f", "#fdf0e6", "kopru"],
    ["🏜️", "#d7b46a", "#fbf3df", "col"], ["🎈", "#e08aa0", "#fde9ee", "balon"], ["🌌", "#5fbfa8", "#e1f6f1", "aurora"],
    ["🏰", "#b9a7e8", "#f1ecfd", "sato"],
  ];
  let aktifBolge = 0;   // çekirdeğin bölge sonu tuvali için (sahne işlevine bölge numarası gelmiyor; gece = II. devre)

  // ------------------------------------------------------------ ilerleme (ana kayıttan salt okunur)
  // Saf işlev (test): biten günler + bugün, tarih sırasıyla. Eski planlarda (n yok) bölüm no = biten gün sırası × 5 + i + 1.
  function ilerlemeHesapla(gunler, bugunA) {
    const yildizlar = {}, yer = {}, nolar = {};
    let sira = 0;
    Object.keys(gunler).filter(a => gunler[a].b || a === bugunA).sort().forEach(a => {
      const g = gunler[a], taban = g.n ? g.n[0] - 1 : sira * 5;
      nolar[a] = [];
      for (let i = 0; i < 5; i++) {
        const n = g.n ? g.n[i] : taban + i + 1;
        nolar[a].push(n); yer[n] = { a, i };
        if (g.r[i].y > 0) yildizlar[n] = g.r[i].y;
      }
      if (g.b) sira++;
    });
    const bg = gunler[bugunA];
    let seviye = sira * 5 + 1;
    if (bg && !bg.b) { const s = bg.r.findIndex(x => x.y === 0); seviye = bg.n ? bg.n[s] : sira * 5 + s + 1; }
    return { seviye, yildizlar, yer, nolar };
  }
  let ilk = null;   // ilerleme önbelleği: kaydet() ya da gün değişince yeniden hesaplanır
  function il() { if (!ilk || ilk.a !== gunAnahtar) ilk = Object.assign({ a: gunAnahtar }, ilerlemeHesapla(kayit.gunler, gunAnahtar)); return ilk; }
  const ruyaNo = r => { const l = il().nolar[gunAnahtar]; return l ? l[r.i] : 0; };

  // Yıldız defteri (K-7): toplam = kurulum tabanı + sonradan kazanılan; yarım gün silinse de düşmez
  const defter = { taban: 0, artis: 0, hazir: false };
  function kayitYildizi() { let s = 0; for (const a in kayit.gunler) kayit.gunler[a].r.forEach(x => { s += x.y; }); return s; }
  const toplamYildiz = () => (defter.hazir ? defter.taban + defter.artis : kayitYildizi());
  function yildizEkle(n) { if (!(n > 0)) return; defter.artis += n; olayVer("yildiz", { miktar: n }); }
  function ilerleme() { const x = il(); return { seviye: x.seviye, yildizlar: x.yildizlar, toplamYildiz: toplamYildiz() }; }

  // ------------------------------------------------------------ ödül: tek tür, 🐾 can (tavan 9; artanı 2 ⭐'a döner)
  function odul(tur, miktar) {
    if (tur !== "can" || demo) return;
    const eklenen = canEkle(miktar), eksik = miktar - eklenen;
    kaydet();
    if (eksik > 0) {
      defter.artis += 2 * eksik;
      setTimeout(() => {   // çekirdeğin ödül işlemi bitsin, sonra say (iç içe olay olmasın)
        olayVer("yildiz", { miktar: 2 * eksik });
        C().bildir({ simge: "⭐", baslik: t("cek.canDolu"), metin: t("cek.canYildiz", { n: 2 * eksik }) });
      }, 0);
    }
  }
  // ------------------------------------------------------------ süsler (Aşama 2): 12 süs, 7 yuva, toplam 1850 ⭐ (tasarım § 2.5)
  // Baş, yüz ve boyun süsleri kedinin üstünde (ruya/arac.js susCiz), minder/lamba/duvar/raf odada (oda.js) çizilir.
  // Fiyat eğrisi: ilk süs ~10 günde (30 ⭐), en pahalısı ~4 ayda (350 ⭐); günde en çok 15 ⭐ kazanılır.
  const YUVA_LISTE = ["bas", "yuz", "boyun", "minder", "lamba", "duvar", "raf"].map(id => ({ id, ad: "yuva." + id, konum: id }));
  const SUS_LISTE = [
    ["kurdele", "bas", 30, "🎀"], ["uyku-basligi", "bas", 60, "🧢"], ["cicek-taci", "bas", 120, "🌸"], ["yildiz-taci", "bas", 250, "👑"],
    ["uyku-maskesi", "yuz", 90, "😴"], ["gozluk", "yuz", 150, "👓"], ["tasma", "boyun", 40, "🔔"], ["atki", "boyun", 80, "🧣"],
    ["bulut-minder", "minder", 200, "☁️"], ["ay-lambasi", "lamba", 180, "🌙"], ["yildiz-tavan", "duvar", 300, "✨"], ["akvaryum", "raf", 350, "🐠"],
  ].map(([id, yuva, fiyat, emoji]) => ({ id, yuva, fiyat, emoji, ad: "sus." + id, ciz: (c, w, h) => susResmi(c, w, h, id, yuva) }));
  // Dükkândaki küçük resim (44 px): kedi süsleri kedinin başında, oda süsleri kendi çizimiyle
  function susResmi(c, w, h, id, yuva) {
    const s = Math.min(w, h) / 44;
    c.save(); c.scale(s, s);
    yumusakDaire(c, 22, 24, 22, "214,196,255", .55);
    if (yuva === "bas" || yuva === "yuz" || yuva === "boyun") kediCiz(c, 18, (yuva === "boyun" ? 22 : 26) + 46, 1, "otur", { goz: true, susler: { [yuva]: id } });
    else if (yuva === "minder") { c.translate(22, 30); c.scale(.2, .2); c.translate(-200, -590); bulutMinderCiz(c, 1); }
    else if (yuva === "lamba") {
      yumusakDaire(c, 22, 18, 18, "255,226,170", .7);
      c.fillStyle = "#c9a27a"; c.fillRect(20.5, 26, 3, 10); yuvarlakYol(c, 14, 35, 16, 4, 2); c.fill();
      c.fillStyle = "#f8e3a0"; hilalYol(c, 21, 17, 11); c.fill();
    } else if (yuva === "duvar") {
      c.fillStyle = "#3b3a72"; yuvarlakYol(c, 5, 6, 34, 34, 8); c.fill();
      [[14, 15, 4.5], [29, 13, 3.5], [24, 27, 5], [12, 31, 3]].forEach(([x, y, r]) => { yumusakDaire(c, x, y, r * 2.6, "255,240,170", .4); c.fillStyle = "#fff3b8"; yildizYol(c, x, y, r, r * .46); c.fill(); });
    } else if (yuva === "raf") { c.translate(22, 25); c.scale(1.45, 1.45); c.translate(-339, -182); akvaryumCiz(c, 1, 0, true); }
    c.restore();
  }
  // Süs hakkı Aşama 1'de can olarak verildiyse (sayaç "susHakki_<id>"), Aşama 2'de süs bir kez geriye dönük verilir.
  // Ham kayıt kurulumdan ÖNCE yalnız okunur (fiyat 0 → çekirdeğin susTak'ı süsü açar); verme ilk oda ziyaretinde.
  let geriSusler = [];
  function geriSusHazirla() {
    geriSusler = [];
    try {
      const v = JSON.parse(localStorage.getItem("uykucu-cekim-v1") || "null"), sy = (v && v.sayac) || {}, acik = (v && v.sus && Array.isArray(v.sus.acik)) ? v.sus.acik : [];
      SUS_LISTE.forEach(s => { if ((sy["susHakki_" + s.id] || 0) > 0 && !acik.includes(s.id)) geriSusler.push(s.id); });
    } catch (e) { geriSusler = []; }
    return SUS_LISTE.map(s => (geriSusler.includes(s.id) ? Object.assign({}, s, { fiyat: 0 }) : s));
  }
  function geriSusVer() {
    const l = geriSusler; geriSusler = [];
    l.forEach(id => {
      const s = SUS_LISTE.find(x => x.id === id), once = C().susTakili(s.yuva);
      if (!C().susTak(id)) return;   // açar ve takar
      if (once && once.id !== id) C().susTak(once.id);   // yuvada başka süs takılıydı: o kalsın
      C().bildir({ tur: "sus", simge: s.emoji, baslik: C().metin("odul"), metin: t(s.ad) });
    });
  }
  function susOdul(id, yedek) {
    const d = C().durum(), acik = !!(d && d.sus && d.sus.acik.includes(id));
    if (!SUS_LISTE.some(s => s.id === id)) { setTimeout(() => olayVer("susHakki_" + id), 0); return { tur: "can", miktar: yedek }; }
    return acik ? { tur: "can", miktar: yedek } : { sus: id };
  }
  function bolgeOdulu(i) {
    const no = i + 1;
    if (no === 25) return susOdul("cicek-taci", 3);
    if (no === 50) return susOdul("yildiz-taci", 3);
    return { tur: "can", miktar: no % 5 === 0 ? 3 : 1 };
  }
  const ESIK = [10, 25, 45, 70, 100, 135, 175, 220, 270, 330];
  const SANDIK = { esikler: ESIK.slice(), odul: i => ({ tur: "can", miktar: i % 5 === 4 ? 2 : 1 }) };

  // ------------------------------------------------------------ çizim yardımcıları
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(",");
  const yaziTemiz = s => String(s).replace(/­/g, "");
  // dar albüm kutusunda uzun birleşik kelime ortadan bölünmesin: dilin hece haritasındaki (CEK_HECE) yumuşak tireli biçim kullanılır
  const hece = s => { const m = typeof CEK_HECE !== "undefined" && CEK_HECE[DIL]; return m ? String(s).replace(/[^\s ]+/g, k => m[k] || k) : s; };
  function tepe(c, w, h, taban, genlik, siklik, faz, renk) {
    c.fillStyle = renk; c.beginPath(); c.moveTo(0, h);
    for (let x = 0; x <= w + 4; x += Math.max(2, w / 40)) c.lineTo(x, taban - Math.sin(x / w * Math.PI * siklik + faz) * genlik - Math.sin(x / w * Math.PI * siklik * 2.3 + faz * 2) * genlik * .3);
    c.lineTo(w, h); c.closePath(); c.fill();
  }
  function hilal(c, x, y, r, renk, ort) { c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.fillStyle = ort; c.beginPath(); c.arc(x + r * .45, y - r * .3, r * .85, 0, 6.2832); c.fill(); }

  // Yumuşak bulut: yuvarlak uçlu taban + iki tümsek (ortak bulutYol düz tabanlı, kesik dikdörtgen gibi duruyordu). Yolu kurar, c.fill() çağıran yapar.
  function yumusakBulut(c, x, y, w, h) {
    const r = h * .35, g = Math.max(w, h * 1.4);
    c.beginPath();
    c.moveTo(x + r * 2, y + h * .65); c.arc(x + r, y + h * .65, r, 0, 6.2832);
    c.moveTo(x + g, y + h * .65); c.arc(x + g - r, y + h * .65, r, 0, 6.2832);
    c.rect(x + r, y + h * .3, g - 2 * r, h * .7);
    c.moveTo(x + g * .36 + h * .42, y + h * .42); c.arc(x + g * .36, y + h * .42, h * .42, 0, 6.2832);
    c.moveTo(x + g * .64 + h * .5, y + h * .3); c.arc(x + g * .64, y + h * .3, h * .5, 0, 6.2832);
  }

  // Bölge sahnesi: gök, suluboya lekeler, iki tepe, imza, uyuyan kedi işareti, kâğıt dokusu. (c, w, h) piksel kutusu.
  function bolgeSahne(c, w, h, zm, k, gece, o) {
    o = o || {};
    const [, renk, zemin, imza] = BOLGE[k], r = rastgele(metinTohum("bolge:" + k)), u = Math.min(w, h);
    c.save();
    if (o.kirp !== false) { yuvarlakYol(c, 0, 0, w, h, o.yaricap != null ? o.yaricap : u * .12); c.clip(); }
    const g = c.createLinearGradient(0, 0, 0, h);
    if (gece) { g.addColorStop(0, "#1f2155"); g.addColorStop(1, "#5b4b96"); } else { g.addColorStop(0, renkKaristir(zemin, "#ffffff", .3)); g.addColorStop(1, renkKaristir(zemin, renk, .3)); }
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const x = r() * w, y = r() * h * .7, rr = Math.max(w, h) * (.22 + r() * .28), a = gece ? .14 : .26;
      const lg = c.createRadialGradient(x, y, 0, x, y, rr); lg.addColorStop(0, "rgba(" + rgb(i % 2 ? renk : "#ffffff") + "," + a + ")"); lg.addColorStop(1, "rgba(" + rgb(i % 2 ? renk : "#ffffff") + ",0)");
      c.fillStyle = lg; c.fillRect(0, 0, w, h);
    }
    if (gece) {
      for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h * .62, s = .6 + r() * 1.3, f = r() * 6; c.fillStyle = "rgba(255,250,225," + (.45 + .4 * Math.sin(zm * 2 + f)) + ")"; c.beginPath(); c.arc(x, y, s * u / 150, 0, 6.2832); c.fill(); }
      hilal(c, w * .14, h * .2, u * .08, "#fff6d6", "#29296a");
    }
    // bulutlar (yalnız onlar ve ışıklar kıpırdar)
    if (u > 40) {
      c.fillStyle = gece ? "rgba(200,190,255,.18)" : "rgba(255,255,255,.75)";
      // tam ekranda (dikey) bulutlar başlık kutusunun altında durur
      (o.dikey || o.genis ? [[.16, .27, .3], [.6, .21, .24]] : [[.2, .16, .3], [.62, .1, .24]]).forEach(([bx, by, bw], j) => { const x = w * bx + Math.sin(zm * .5 + j * 2) * 4 * u / 150; yumusakBulut(c, x, h * by, w * bw, u * .14); c.fill(); });
    }
    const ort = gece ? "#2a2c66" : zemin;
    tepe(c, w, h, h * .74, h * .06, 2.2, k, renkKaristir(ort, renk, .35));
    tepe(c, w, h, h * .86, h * .05, 1.6, k * 1.7 + 1, renkKaristir(ort, renk, .55));
    // dikey: telefonda tam ekran (imza ortada); genis: yatay tam ekran (imza sağda, kedi solda; başlık kutusuna binmez)
    const S = o.genis ? u * .56 : o.dikey ? u * .62 : u * .78, cx = o.genis ? w * .62 : o.dikey ? w * .5 : w * .7, cy = o.genis ? h * .5 : o.dikey ? h * .44 : h * .5;
    c.save(); c.translate(cx, cy); c.scale(S / 100, S / 100);
    try { imzaCiz(c, imza, zm, gece, renk); } catch (e) {}
    c.restore();
    if (!o.kedisiz && u >= 60) kediCiz(c, w * .15, h * .92, u / 150 * .42, "uyku", { goz: false, t: zm });
    c.globalAlpha = .45; c.fillStyle = kagitDeseni(c); c.fillRect(0, 0, w, h);
    c.restore();
  }

  // İmzalar ±50 birimlik kutuda çizilir
  function imzaCiz(c, imza, zm, gece, renk) {
    if (RUYALAR[imza]) { c.scale(.9, .9); RUYALAR[imza].kucuk(c); return; }
    const isil = (x, y, rr, a) => yumusakDaire(c, x, y, rr, "255,236,160", a);
    switch (imza) {
      case "pazar": {
        c.fillStyle = "#ffffff"; bulutYol(c, -48, 4, 96, 36, false, 5); c.fill();
        c.strokeStyle = "#8a6fd1"; c.lineWidth = 3; c.beginPath(); c.moveTo(-34, -10); c.lineTo(-34, 14); c.moveTo(34, -10); c.lineTo(34, 14); c.stroke();
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#9fc3e8"; c.beginPath(); c.moveTo(-42 + i * 14, -26); c.lineTo(-28 + i * 14, -26); c.lineTo(-28 + i * 14, -12); c.arc(-35 + i * 14, -12, 7, 0, Math.PI); c.closePath(); c.fill(); }
        c.fillStyle = "#f2b81e"; yildizYol(c, -12, 8, 9, 4); c.fill(); hilal(c, 14, 8, 8, "#f6c76b", "#ffffff");
        break;
      }
      case "bahce": {
        hilal(c, 8, -30, 16, "#f6e7a6", gece ? "#3a3480" : "#f8f3dc");
        c.fillStyle = "#7fa86a"; [[-30, 30], [0, 34], [30, 30]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 20, 12, 0, Math.PI, 0); c.fill(); });
        [[-26, 10], [2, 4], [28, 12]].forEach(([x, y], j) => {
          isil(x, y, 16, .5 + .25 * Math.sin(zm * 2 + j));
          c.fillStyle = "#fffbe0"; for (let p = 0; p < 5; p++) { const a = p / 5 * 6.2832; c.beginPath(); c.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4, 0, 6.2832); c.fill(); }
          c.fillStyle = "#f2b81e"; c.beginPath(); c.arc(x, y, 3, 0, 6.2832); c.fill();
        });
        break;
      }
      case "kurabiye": {
        c.fillStyle = "#c48a52"; c.beginPath(); c.moveTo(-34, -6); c.lineTo(0, -34); c.lineTo(34, -6); c.closePath(); c.fill();
        c.fillStyle = "#e3b27a"; yuvarlakYol(c, -28, -8, 56, 44, 8); c.fill();
        c.fillStyle = "#6b4226"; [[-18, 2], [14, 6], [-6, 20], [20, 26], [-20, 28]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.6, 0, 6.2832); c.fill(); });
        c.fillStyle = "#8a5a36"; c.beginPath(); c.arc(0, 36, 9, Math.PI, 0); c.fill();
        c.fillStyle = "#b07c4a"; c.fillRect(14, -30, 9, 16);
        c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 3; i++) { const p = (zm * .4 + i / 3) % 1; c.beginPath(); c.arc(18 + Math.sin(p * 6) * 3, -34 - p * 22, 3 + p * 4, 0, 6.2832); c.fill(); }
        break;
      }
      case "kure": {
        c.fillStyle = "#b08a5e"; c.beginPath(); c.moveTo(-26, 30); c.lineTo(26, 30); c.lineTo(20, 44); c.lineTo(-20, 44); c.closePath(); c.fill();
        c.save(); c.beginPath(); c.arc(0, -4, 36, 0, 6.2832); c.clip();
        c.fillStyle = "rgba(220,240,255,.75)"; c.fillRect(-40, -44, 80, 80);
        c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(0, 28, 36, 10, 0, 0, 6.2832); c.fill();
        c.fillStyle = "#e79bb4"; c.fillRect(-10, 6, 20, 16); c.fillStyle = "#c47a6a"; c.beginPath(); c.moveTo(-14, 6); c.lineTo(0, -6); c.lineTo(14, 6); c.closePath(); c.fill();
        c.fillStyle = "#ffffff"; for (let i = 0; i < 12; i++) { const x = -30 + ((i * 23) % 60), y = -36 + ((i * 17 + zm * 8) % 64); c.beginPath(); c.arc(x, y, 1.8, 0, 6.2832); c.fill(); }
        c.restore();
        c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 3; c.beginPath(); c.arc(0, -4, 36, 0, 6.2832); c.stroke();
        c.strokeStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(-4, -8, 26, 3.6, 4.4); c.stroke();
        break;
      }
      case "saat": {
        c.fillStyle = "#d9b98c"; c.fillRect(-18, -30, 36, 76);
        c.fillStyle = "#b08a5e"; c.beginPath(); c.moveTo(-24, -30); c.lineTo(0, -52); c.lineTo(24, -30); c.closePath(); c.fill();
        c.fillStyle = "#fffaf2"; c.beginPath(); c.arc(0, -10, 13, 0, 6.2832); c.fill(); c.strokeStyle = "#6b5a8e"; c.lineWidth = 2; c.stroke();
        c.lineCap = "round"; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, -19); c.moveTo(0, -10); c.lineTo(6, -7); c.stroke();
        c.fillStyle = "#8a6a46"; c.beginPath(); c.arc(0, 36, 8, Math.PI, 0); c.fill();
        c.save(); c.translate(30, 22); c.rotate(zm * .6); c.fillStyle = "#c9a27a"; for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.fillRect(-3, -14, 6, 6); } c.beginPath(); c.arc(0, 0, 10, 0, 6.2832); c.fill(); c.fillStyle = "#f6ecdf"; c.beginPath(); c.arc(0, 0, 4, 0, 6.2832); c.fill(); c.restore();
        break;
      }
      case "kitap": {
        c.strokeStyle = "#a8695a"; c.lineWidth = 3; [-36, -16, 4].forEach(y => { c.beginPath(); c.moveTo(-46, y); c.lineTo(-14, y); c.stroke(); });
        ["#e79bb4", "#8fb8e0", "#f6c76b", "#a68fe0"].forEach((cl, i) => { c.fillStyle = cl; c.fillRect(-44 + i * 7, -52 + (i % 2) * 2, 5, 16); c.fillRect(-42 + i * 7, -32, 5, 16); });
        c.fillStyle = "#fffaf2"; c.beginPath(); c.moveTo(-34, 30); c.quadraticCurveTo(-14, 22, 0, 30); c.lineTo(0, 44); c.quadraticCurveTo(-14, 36, -34, 44); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(34, 30); c.quadraticCurveTo(14, 22, 0, 30); c.lineTo(0, 44); c.quadraticCurveTo(14, 36, 34, 44); c.closePath(); c.fill();
        c.strokeStyle = "#c47a6a"; c.lineWidth = 1.5; c.stroke();
        c.strokeStyle = "rgba(196,122,106,.8)"; c.lineWidth = 3; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(0, 28); c.bezierCurveTo(-6, 8, 24, 0, 18, -30); c.stroke(); c.setLineDash([]);
        c.fillStyle = "#f2b81e"; yildizYol(c, 18, -36, 7, 3); c.fill();
        break;
      }
      case "fincan": {
        c.fillStyle = "#f3d9e4"; c.beginPath(); c.ellipse(0, 36, 46, 9, 0, 0, 6.2832); c.fill();
        c.fillStyle = "#fffaf2"; c.beginPath(); c.moveTo(-38, -4); c.bezierCurveTo(-36, 36, 36, 36, 38, -4); c.closePath(); c.fill();
        c.strokeStyle = "#fffaf2"; c.lineWidth = 7; c.beginPath(); c.arc(42, 10, 10, -1.2, 1.4); c.stroke();
        c.fillStyle = "#c98fa8"; c.beginPath(); c.ellipse(0, -4, 38, 10, 0, 0, 6.2832); c.fill();
        c.fillStyle = "#9fc3e8"; c.beginPath(); c.ellipse(0, -4, 32, 7, 0, 0, 6.2832); c.fill();
        c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(Math.sin(zm) * 6, -4, 12, 2.5, 0, 0, 6.2832); c.stroke();
        c.fillStyle = "#ffffff"; c.fillRect(-46, 22, 9, 9); c.fillRect(-36, 26, 7, 7);
        break;
      }
      case "atesbocegi": {
        for (let i = 0; i < 9; i++) { const x = -40 + ((i * 29) % 80), y = -36 + ((i * 41) % 60) + Math.sin(zm + i) * 3, a = .45 + .4 * Math.sin(zm * 2.2 + i * 1.7); isil(x, y, 12, a * .8); c.fillStyle = "rgba(255,246,170," + a + ")"; c.beginPath(); c.arc(x, y, 2.6, 0, 6.2832); c.fill(); }
        break;
      }
      case "gemi": {
        c.strokeStyle = "#5b86c4"; c.lineWidth = 3; for (let j = 0; j < 2; j++) { c.beginPath(); for (let x = -48; x <= 48; x += 4) c.lineTo(x, 26 + j * 10 + Math.sin(x * .2 + zm * 1.5 + j) * 2.5); c.stroke(); }
        c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(-30, 10); c.lineTo(30, 10); c.lineTo(20, 24); c.lineTo(-20, 24); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(-4, 8); c.lineTo(-4, -34); c.lineTo(22, 8); c.closePath(); c.fill();
        c.strokeStyle = "rgba(90,110,160,.45)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-4, -34); c.lineTo(8, 8); c.moveTo(-30, 10); c.lineTo(0, 24); c.stroke();
        c.fillStyle = "#e79bb4"; [[6, -6, 3], [2, -12, 1.6], [7, -13, 1.6], [11, -10, 1.6]].forEach(([x, y, rr]) => { c.beginPath(); c.arc(x, y, rr, 0, 6.2832); c.fill(); });
        break;
      }
      case "magara": {
        c.fillStyle = "#4a3f6a"; c.beginPath(); c.moveTo(-48, 44); c.quadraticCurveTo(-46, -40, 0, -44); c.quadraticCurveTo(46, -40, 48, 44); c.closePath(); c.fill();
        c.fillStyle = "#2f2650"; c.beginPath(); c.moveTo(-30, 44); c.quadraticCurveTo(-28, -18, 0, -22); c.quadraticCurveTo(28, -18, 30, 44); c.closePath(); c.fill();
        [[-18, 44, 16, "#c9b0f2"], [0, 44, 22, "#a68fe0"], [16, 44, 14, "#d9c6ff"]].forEach(([x, y, hh, cl]) => { c.fillStyle = cl; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x, y - hh); c.lineTo(x + 6, y); c.closePath(); c.fill(); });
        for (let i = 0; i < 3; i++) { const p = (zm * .35 + i / 3) % 1; c.strokeStyle = "rgba(255,226,170," + (1 - p) * .7 + ")"; c.lineWidth = 2; c.beginPath(); c.arc(0, 10, 8 + p * 26, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
        break;
      }
      case "kopru": {
        ["#e88a8a", "#f2a65e", "#f2c94c", "#8fbf6a", "#7aa7d9", "#a68fe0"].forEach((cl, i) => { c.strokeStyle = cl; c.lineWidth = 5; c.beginPath(); c.arc(0, 36, 44 - i * 5, Math.PI, 0); c.stroke(); });
        c.fillStyle = "#ffffff"; bulutYol(c, -56, 22, 30, 20, false, 2); c.fill(); bulutYol(c, 26, 22, 30, 20, false, 7); c.fill();
        break;
      }
      case "col": {
        c.fillStyle = "#e8c98a"; c.beginPath(); c.ellipse(-20, 44, 44, 18, 0, Math.PI, 0); c.fill();
        c.fillStyle = "#d7b46a"; c.beginPath(); c.ellipse(26, 46, 36, 16, 0, Math.PI, 0); c.fill();
        for (let i = 0; i < 8; i++) { const a = .4 + .5 * Math.sin(zm * 2 + i); c.fillStyle = "rgba(255,250,210," + a + ")"; yildizYol(c, -40 + i * 11, 22 + (i % 3) * 6, 2.6, 1, 4, 0); c.fill(); }
        c.fillStyle = "#ffffff"; bulutYol(c, -26, -38, 52, 30, false, 9); c.fill();
        c.strokeStyle = "#6b5a8e"; c.lineWidth = 1.8; c.beginPath(); c.arc(-8, -18, 4, .2, Math.PI - .2); c.moveTo(12, -18); c.arc(8, -18, 4, .2, Math.PI - .2); c.stroke();
        break;
      }
      case "balon": {
        c.strokeStyle = "#5b86c4"; c.lineWidth = 2.5; c.beginPath(); for (let x = -48; x <= 48; x += 4) c.lineTo(x, 42 + Math.sin(x * .25 + zm) * 2); c.stroke();
        const yuk = Math.sin(zm * 1.2) * 2;
        c.strokeStyle = "rgba(90,70,100,.5)"; c.lineWidth = 1; [[-16, -30], [0, -40], [16, -30]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x * .5, 6 + yuk); c.lineTo(x, y + 9 + yuk); c.stroke(); });
        [[-16, -30, "#e08aa0"], [0, -40, "#f2c94c"], [16, -30, "#7aa7d9"]].forEach(([x, y, cl]) => { c.fillStyle = cl; c.beginPath(); c.ellipse(x, y + yuk, 8, 10, 0, 0, 6.2832); c.fill(); });
        c.fillStyle = "#b07c4a"; c.beginPath(); c.moveTo(-24, 10 + yuk); c.lineTo(24, 10 + yuk); c.lineTo(6, 24 + yuk); c.lineTo(-6, 24 + yuk); c.closePath(); c.fill();
        c.fillStyle = "#8fbf6a"; c.beginPath(); c.ellipse(0, 9 + yuk, 26, 7, 0, 0, 6.2832); c.fill();
        break;
      }
      case "aurora": {
        ["95,191,168", "143,200,240", "185,167,232"].forEach((cl, j) => {
          c.fillStyle = "rgba(" + cl + ",.45)"; c.beginPath();
          for (let x = -50; x <= 50; x += 5) c.lineTo(x, -30 + j * 9 + Math.sin(x * .07 + zm * .8 + j) * 8);
          for (let x = 50; x >= -50; x -= 5) c.lineTo(x, -14 + j * 9 + Math.sin(x * .07 + zm * .8 + j + .6) * 8);
          c.closePath(); c.fill();
        });
        c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(-50, 44); c.lineTo(-24, 14); c.lineTo(-6, 30); c.lineTo(16, 8); c.lineTo(50, 44); c.closePath(); c.fill();
        break;
      }
      case "sato": {
        hilal(c, -4, 18, 30, "#f6e7a6", gece ? "#3a3480" : "#f1ecfd");
        c.fillStyle = "#fffaf2"; c.fillRect(-14, -24, 28, 30); c.fillRect(-26, -14, 10, 22); c.fillRect(16, -14, 10, 22);
        c.fillStyle = "#b9a7e8"; [[-21, -14, 8], [21, -14, 8], [0, -24, 11]].forEach(([x, y, rr]) => { c.beginPath(); c.moveTo(x - rr, y); c.lineTo(x, y - rr * 1.8); c.lineTo(x + rr, y); c.closePath(); c.fill(); });
        c.strokeStyle = "#6b5a8e"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -44); c.lineTo(0, -54); c.stroke();
        c.fillStyle = "#e79bb4"; c.beginPath(); c.moveTo(0, -54); c.lineTo(10 + Math.sin(zm * 3) * 2, -51); c.lineTo(0, -48); c.closePath(); c.fill();
        c.fillStyle = "#6b5a8e"; c.beginPath(); c.arc(0, 6, 5, Math.PI, 0); c.fill();
        break;
      }
    }
  }

  // ------------------------------------------------------------ albüm: 6 set, 63 öğe (hepsi tuvalde çizilir)
  const MEKANIK = ["yun", "yercekimi", "golge", "kutular", "kanepe", "balik", "yastik", "tektas", "mobilya", "sifre"];
  const ILK_OGE = { yercekimi: ["poz-yuru"], kanepe: ["poz-zipla"], golge: ["poz-golge"], mobilya: ["poz-sepet"], tektas: ["dost-fare"], balik: ["dost-turuncu"], sifre: ["dost-bulut"], yun: ["dost-yumak"] };
  const UC_OGE = tur => ["pul-" + tur].concat({ yercekimi: ["poz-ters"], golge: ["dost-utangac"], balik: ["dost-mavi"] }[tur] || []);
  const HG_RENK = ["#e79bb4", "#f2a65e", "#e9b93c", "#8fbf6a", "#7aa7d9", "#a68fe0", "#c98fa8"];
  const haftaGunu = a => ((anahtarTarih(a).getDay() + 6) % 7) + 1;   // 1 = Pazartesi … 7 = Pazar
  function haftaAdi(k, bicim) {
    try { const s = new Date(2024, 0, k).toLocaleDateString(DIL_YEREL[DIL] || DIL, { weekday: bicim }); return s.charAt(0).toLocaleUpperCase(DIL_YEREL[DIL] || DIL) + s.slice(1); }
    catch (e) { return String(k); }
  }

  function pulCiz(c, w, h, tur) {
    const tn = RUYALAR[tur]; if (!tn) return;
    const x0 = w * .12, y0 = h * .06, x1 = w * .88, y1 = h * .94, d = w * .045;
    c.beginPath(); c.moveTo(x0, y0);
    [.2, .4, .6, .8].forEach(f => { const x = x0 + (x1 - x0) * f; c.lineTo(x - d, y0); c.arc(x, y0, d, Math.PI, 0, true); });
    c.lineTo(x1, y0);
    [1 / 3, 2 / 3].forEach(f => { const y = y0 + (y1 - y0) * f; c.lineTo(x1, y - d); c.arc(x1, y, d, -Math.PI / 2, Math.PI / 2, true); });
    c.lineTo(x1, y1);
    [.8, .6, .4, .2].forEach(f => { const x = x0 + (x1 - x0) * f; c.lineTo(x + d, y1); c.arc(x, y1, d, 0, Math.PI, true); });
    c.lineTo(x0, y1);
    [2 / 3, 1 / 3].forEach(f => { const y = y0 + (y1 - y0) * f; c.lineTo(x0, y + d); c.arc(x0, y, d, Math.PI / 2, -Math.PI / 2, true); });
    c.closePath();
    c.fillStyle = "#fff8ec"; c.fill(); c.strokeStyle = "rgba(180,140,120,.45)"; c.lineWidth = 1; c.stroke();
    c.strokeStyle = "rgba(138,111,209,.4)"; c.strokeRect(w * .2, h * .13, w * .6, h * .62);
    kucukCerceve(c, w / 2, h * .44, w * .27, tn.kucukRenk[0], tn.kucukRenk[1], k => tn.kucuk(k));
    for (let i = 0; i < 3; i++) { c.fillStyle = "#f2b81e"; yildizYol(c, w / 2 + (i - 1) * w * .14, h * .83, w * .055, w * .024); c.fill(); }
  }
  function kpCiz(c, w, h, k) {
    const x = w * .06, y = h * .14, cw = w * .88, ch = h * .72;
    c.fillStyle = "rgba(43,35,80,.18)"; yuvarlakYol(c, x + 1, y + 2, cw, ch, w * .06); c.fill();
    c.fillStyle = "#fffaf2"; yuvarlakYol(c, x, y, cw, ch, w * .06); c.fill();
    c.save(); c.translate(x + w * .05, y + h * .05); bolgeSahne(c, cw - w * .1, ch * .62, 0, k, false, { kedisiz: true, yaricap: w * .04 }); c.restore();
    c.strokeStyle = "rgba(138,111,209,.45)"; c.lineWidth = Math.max(1, w * .025);
    [.84, .92].forEach((f, i) => { c.beginPath(); c.moveTo(x + w * .08, y + ch * f); c.lineTo(x + cw * (i ? .5 : .62), y + ch * f); c.stroke(); });
    const px = w * .66, py = h * .05, ps = w * .25;
    c.fillStyle = "#ffffff"; c.fillRect(px, py, ps, ps * 1.1); c.strokeStyle = BOLGE[k][1]; c.lineWidth = Math.max(1, w * .02); c.setLineDash([2, 2]); c.strokeRect(px, py, ps, ps * 1.1); c.setLineDash([]);
    c.fillStyle = BOLGE[k][1]; const ox = px + ps / 2, oy = py + ps * .62, s = ps / 22;
    c.beginPath(); c.ellipse(ox, oy, 4.2 * s, 3.4 * s, 0, 0, 6.2832); c.fill();
    [[-4, -4.5], [-1.4, -6.4], [1.4, -6.4], [4, -4.5]].forEach(([dx, dy]) => { c.beginPath(); c.arc(ox + dx * s, oy + dy * s, 1.5 * s, 0, 6.2832); c.fill(); });
  }
  function zemin(c, w, h) { const g = c.createRadialGradient(w / 2, h * .5, w * .05, w / 2, h * .55, w * .46); g.addColorStop(0, "#fbf6ff"); g.addColorStop(1, "#e7dcf8"); c.fillStyle = g; c.beginPath(); c.arc(w / 2, h * .54, w * .44, 0, 6.2832); c.fill(); }
  function pozCiz(c, w, h, poz) {
    zemin(c, w, h);
    const s = w / 96;
    if (poz === "uyku") kediCiz(c, w * .47, h * .78, s, "uyku", { goz: false });
    else if (poz === "ger") kediCiz(c, w / 2, h * .84, s * .9, "ger", { ger: 1, goz: false });
    else if (poz === "otur") kediCiz(c, w / 2, h * .86, s * .9, "otur", { goz: true });
    else if (poz === "yuru") kediCiz(c, w * .45, h * .82, s, "yuru", { goz: true });
    else if (poz === "ters") { c.fillStyle = "rgba(138,111,209,.35)"; c.fillRect(w * .14, h * .16, w * .72, h * .04); kediCiz(c, w * .45, h * .2, s, "yuru", { ters: true, goz: true }); }
    else if (poz === "zipla") kediCiz(c, w * .45, h * .78, s, "zipla", { goz: true });
    else if (poz === "golge") kediCiz(c, w / 2, h * .86, s * .9, "otur", { siluet: "#3b3366" });
    else if (poz === "sepet") {
      c.fillStyle = "#b9824f"; c.beginPath(); c.ellipse(w / 2, h * .62, w * .32, h * .08, 0, 0, 6.2832); c.fill();
      kediCiz(c, w * .47, h * .68, s * .8, "uyku", { goz: false });
      c.fillStyle = "#d9a066"; c.beginPath(); c.moveTo(w * .18, h * .62); c.lineTo(w * .82, h * .62); c.lineTo(w * .74, h * .86); c.lineTo(w * .26, h * .86); c.closePath(); c.fill();
      c.strokeStyle = "rgba(120,72,30,.45)"; c.lineWidth = Math.max(1, w * .02);
      for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(w * (.18 + i * .107), h * .62); c.lineTo(w * (.26 + i * .08), h * .86); c.stroke(); }
      c.beginPath(); c.moveTo(w * .22, h * .74); c.lineTo(w * .78, h * .74); c.stroke();
    }
  }
  function dostCiz(c, w, h, id) {
    zemin(c, w, h);
    if (id === "fare") fareCiz(c, w / 2, h * .62, w / 40, 0);
    else if (id === "utangac") { c.fillStyle = "#3b3366"; c.beginPath(); c.ellipse(w / 2, h * .74, w * .3, h * .12, 0, 0, 6.2832); c.fill(); fareCiz(c, w / 2, h * .72, w / 40, 0, .45); }
    else if (id === "turuncu") balikCiz(c, w * .56, h / 2, w / 46, 1, 0);
    else if (id === "mavi") balikCiz(c, w * .56, h / 2, w / 46, 1, 0, "#7fb2e8", "#bcd8f6");
    else if (id === "bulut") {
      kediCiz(c, w * .42, h * .86, w / 110, "otur", { renk: KEDI_RENKLER[3], goz: true });
      c.fillStyle = "#f4a6b8"; c.beginPath(); c.arc(w * .76, h * .76, w * .1, 0, 6.2832); c.fill();
      c.strokeStyle = "#c96f88"; c.lineWidth = Math.max(1, w * .02); c.beginPath(); c.arc(w * .76, h * .76, w * .06, .3, 2.6); c.stroke();
    } else if (id === "yumak") {
      const x = w / 2, y = h * .5, r = w * .26;
      c.strokeStyle = "#d9748f"; c.lineWidth = Math.max(1.2, w * .03); c.beginPath(); c.moveTo(x + r * .8, y + r * .5); c.quadraticCurveTo(x + r * 1.4, y + r * 1.1, x + r * .9, y + r * 1.5); c.stroke();
      c.fillStyle = "#f4a6b8"; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
      c.beginPath(); c.arc(x - r * .2, y + r * .1, r * .75, -1.1, 1.3); c.stroke();
      c.beginPath(); c.arc(x + r * .25, y - r * .1, r * .7, 1.9, 4.3); c.stroke();
      c.beginPath(); c.arc(x, y - r * .6, r * .9, .6, 2.5); c.stroke();
    } else if (id === "ay") {
      const x = w * .52, y = h * .56, r = w * .26;
      c.strokeStyle = "rgba(107,90,142,.6)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x, h * .06); c.lineTo(x, y - r); c.stroke();
      c.fillStyle = "#f6dd8a"; c.beginPath(); c.arc(x, y, r, Math.PI * .35, Math.PI * 1.65, false); c.arc(x + r * .55, y - r * .1, r * .82, Math.PI * 1.45, Math.PI * .55, true); c.closePath(); c.fill();
      c.strokeStyle = "#6b5a8e"; c.lineWidth = Math.max(1, w * .022); c.beginPath(); c.arc(x - r * .45, y - r * .1, r * .16, .2, Math.PI - .2); c.stroke();
      c.beginPath(); c.arc(x - r * .4, y + r * .3, r * .18, .3, Math.PI - .5); c.stroke();
      c.fillStyle = "rgba(240,140,160,.55)"; c.beginPath(); c.arc(x - r * .68, y + r * .15, r * .1, 0, 6.2832); c.fill();
    } else if (id === "ates") {
      const x = w / 2, y = h * .52;
      yumusakDaire(c, x, y + h * .1, w * .36, "255,236,140", .8);
      c.fillStyle = "rgba(220,235,255,.8)"; c.beginPath(); c.ellipse(x - w * .1, y - h * .1, w * .12, w * .07, -.6, 0, 6.2832); c.ellipse(x + w * .1, y - h * .1, w * .12, w * .07, .6, 0, 6.2832); c.fill();
      c.fillStyle = "#4b3a5e"; c.beginPath(); c.ellipse(x, y, w * .07, w * .12, 0, 0, 6.2832); c.fill();
      c.fillStyle = "#fff3a0"; c.beginPath(); c.arc(x, y + w * .13, w * .07, 0, 6.2832); c.fill();
    }
  }
  function penCiz(c, w, h, tur) { c.save(); const s = w / 150; c.scale(s, s); pencereCiz(c, 9, 12, 132, 118, 0, { tur, saat: 12 }); c.restore(); }
  function hgCiz(c, w, h, k) {
    const x = w * .16, y = h * .1, lw = w * .68, lh = h * .8, renk = HG_RENK[k - 1];
    c.fillStyle = "rgba(43,35,80,.16)"; yuvarlakYol(c, x + 1, y + 2, lw, lh, w * .08); c.fill();
    c.save(); c.fillStyle = "#fffaf2"; yuvarlakYol(c, x, y, lw, lh, w * .08); c.fill(); c.clip();
    c.fillStyle = renk; c.fillRect(x, y, lw, lh * .27); c.restore();
    c.fillStyle = "#ffffff"; c.textAlign = "center"; c.textBaseline = "middle"; c.direction = DIL === "ar" ? "rtl" : "ltr";
    const ad = haftaAdi(k, "short"); let b = Math.round(h * .15); do { c.font = "800 " + b + "px " + YAZI; } while (c.measureText(ad).width > lw * .9 && --b > 6);
    c.fillText(ad, w / 2, y + lh * .14); c.textBaseline = "alphabetic";
    const mx = w / 2, my = y + lh * .56, mr = w * .12, p = k / 7;
    c.fillStyle = "#f2c94c"; c.beginPath(); c.arc(mx, my, mr, 0, 6.2832); c.fill();
    if (p < 1) { c.fillStyle = "#fffaf2"; c.beginPath(); c.arc(mx - mr * 2 * p, my, mr * 1.02, 0, 6.2832); c.fill(); }
    for (let i = 0; i < 5; i++) { c.fillStyle = renk; c.beginPath(); c.arc(mx + (i - 2) * w * .1, y + lh * .86, w * .028, 0, 6.2832); c.fill(); }
  }

  function setler() {
    return [
      { id: "pul", simge: "📮", ad: "set.pul", odul: () => susOdul("gozluk", 2),
        ogeler: MEKANIK.map(tur => ({ id: "pul-" + tur, emoji: "📮", ad: () => t("album.pul", { ad: hece(t("r." + tur + ".ad")) }), ciz: (c, w, h) => pulCiz(c, w, h, tur) })) },
      { id: "yer", simge: "🗺️", ad: "set.yer", odul: () => susOdul("yildiz-tavan", 2),
        ogeler: BOLGE.map((b, k) => ({ id: "kp-" + (k + 1), emoji: b[0], ad: () => hece(t("bolge." + (k + 1))), ciz: (c, w, h) => kpCiz(c, w, h, k) })) },
      { id: "poz", simge: "🐈", ad: "set.poz", odul: () => susOdul("bulut-minder", 2),
        ogeler: ["uyku", "ger", "otur", "yuru", "ters", "zipla", "golge", "sepet"].map(p => ({ id: "poz-" + p, emoji: "🐈", ad: () => hece(t("album.poz-" + p)), ciz: (c, w, h) => pozCiz(c, w, h, p) })) },
      { id: "dost", simge: "🐭", ad: "set.dost", odul: () => susOdul("akvaryum", 2),
        ogeler: ["fare", "utangac", "turuncu", "mavi", "bulut", "yumak", "ay", "ates"].map(d => ({ id: "dost-" + d, emoji: "🐭", ad: () => hece(t("album.dost-" + d)), ciz: (c, w, h) => dostCiz(c, w, h, d) })) },
      { id: "pencere", simge: "🌤️", ad: "set.pencere", odul: () => susOdul("atki", 2),
        ogeler: ["acik", "bulut", "yagmur", "sis", "kar"].map(h => ({ id: "pen-" + h, emoji: "🌤️", ad: () => hece(t("album.pen-" + h)), ciz: (c, w, hh) => penCiz(c, w, hh, h) })) },
      { id: "hafta", simge: "📅", ad: "set.hafta", odul: () => susOdul("ay-lambasi", 2),
        ogeler: [1, 2, 3, 4, 5, 6, 7].map(k => ({ id: "hg-" + k, emoji: "📅", ad: () => hece(haftaAdi(k, "long")), ciz: (c, w, h) => hgCiz(c, w, h, k) })) },
    ];
  }

  // ------------------------------------------------------------ rozetler (25; çekirdeğin varsayılanları kapalı)
  const bitenGunSay = () => Object.keys(kayit.gunler).filter(a => kayit.gunler[a].b).length;
  const kusursuzSay = d => Math.max((d && d.sayac && d.sayac.kusursuzGun) || 0, Object.keys(kayit.gunler).filter(a => kayit.gunler[a].o).length);
  function rozetler() {
    const R = (id, simge, x) => Object.assign({ id, simge, ad: "rozet." + id + ".ad", aciklama: "rozet." + id + ".acik" }, x);
    const adli = (id, tur) => () => t("rozet." + id + ".acik", { ad: t("r." + tur + ".ad") });
    return [
      R("ilk-ruya", "🌱", { sayac: "bolum", hedef: 1 }),
      R("gunaydin", "☀️", { kosul: () => bitenGunSay() >= 1, ilerleme: () => [Math.min(bitenGunSay(), 1), 1] }),
      R("on-sayfa", "📓", { kosul: () => bitenGunSay() >= 10, ilerleme: () => [Math.min(bitenGunSay(), 10), 10] }),
      R("yuz-ruya", "🌠", { sayac: "seviye", hedef: 100 }),
      R("gezgin", "🗺️", { sayac: "bolge", hedef: 5 }),
      R("ay-satosu", "🏰", { sayac: "seviye", hedef: 1000 }),
      R("kusursuz-gun", "✨", { kosul: d => kusursuzSay(d) >= 1, ilerleme: d => [Math.min(kusursuzSay(d), 1), 1] }),
      R("yildiz-avcisi", "⭐", { sayac: "ucYildiz", hedef: 30 }),
      R("kule-ustasi", "🛏️", { sayac: "enAz_yastik", hedef: 5, aciklama: adli("kule-ustasi", "yastik") }),
      R("sifre-dedektifi", "🔍", { sayac: "sifre5", hedef: 1, aciklama: adli("sifre-dedektifi", "sifre") }),
      R("tek-fare", "🐭", { sayac: "enAz_tektas", hedef: 5, aciklama: adli("tek-fare", "tektas") }),
      R("yol-acici", "🧺", { sayac: "enAz_mobilya", hedef: 5, aciklama: adli("yol-acici", "mobilya") }),
      R("kendi-basima", "🧠", { sayac: "ipucusuz", hedef: 20 }),
      R("parlak-fikir", "💎", { sayac: "ipucusuz", hedef: 100 }),
      R("uc-gece", "🔥", { sayac: "seri", hedef: 3 }),
      R("bir-hafta", "🌛", { sayac: "seri", hedef: 7 }),
      R("dolunay", "🌕", { sayac: "seri", hedef: 30 }),
      R("ay-ruyasi", "🌙", { sayac: "gunluk", hedef: 1 }),
      R("ay-takvimi", "📅", { sayac: "gunluk", hedef: 20 }),
      R("cmt-baykusu", "🦉", { sayac: "cmt3", hedef: 1 }),
      R("merakli-kedi", "💡", { sayac: "kart", hedef: 5 }),
      R("bilge-kedi", "🎓", { sayac: "kart", hedef: 13 }),
      R("mantik-yildizi", "🧩", { kosul: d => ((d.beceri && d.beceri.mantik) || 0) >= 300, ilerleme: d => [Math.min((d.beceri && d.beceri.mantik) || 0, 300), 300] }),
      R("sevgi-dolu", "💗", { sayac: "sev", hedef: 30 }),
      R("ruya-postacisi", "🤝", { sayac: "misafir", hedef: 1 }),
    ];
  }

  // ------------------------------------------------------------ maskot (oyuncunun kedisi; zengin ifadeler Aşama 4'te)
  function maskotCiz(c, w, h, d) {
    const zm = d.t || 0, az = d.azHareket, su = d.susler || {}, ifd = d.ifade || "bekle", g = d.ifadeT == null ? 9 : d.ifadeT;
    const ms = d.mevsim || {}, kutla = ifd === "kutla";
    // rüya halesi: yumuşak lila ışık + sekiz saniyelik turda dönen üç küçük yıldız (rüyadaki hâli olduğunu söyler; azaltılmış harekette durağan)
    yumusakDaire(c, w / 2, h * .54, w * .52, "200,180,255", .42);
    if (!kutla) for (let i = 0; i < 3; i++) {
      const a = (az ? .4 : zm * .785) + i * 2.094, x = w / 2 + Math.cos(a) * w * .4, y = h * .5 + Math.sin(a) * h * .3;
      c.fillStyle = "rgba(255,222,120," + (az ? .8 : .55 + .35 * Math.sin(zm * 3 + i * 2)) + ")"; yildizYol(c, x, y, w * .032, w * .014); c.fill();
    }
    if (susId(su.minder) === "bulut-minder") { c.save(); c.translate(w / 2, h * .885); c.scale(w / 330, w / 330); c.translate(-200, -594); bulutMinderCiz(c, 1); c.restore(); }   // süs: bulut minder
    else { c.fillStyle = "rgba(255,248,240,.8)"; c.beginPath(); c.ellipse(w / 2, h * .88, w * .3, h * .06, 0, 0, 6.2832); c.fill(); }
    // ifade eşlemesi (tasarım § 4.1.2): bekle → oturur, göz kırpar, kulak oynar, 12 sn'de bir esner · uzgun → 0,8 sn sonra kendiliğinden mutlu
    const o = { goz: true, t: zm, susler: su, ifadeGecen: az ? 0 : g, ifade: null };
    if (ifd === "uzgun") o.ifade = (g > .8 || az) && !az ? "mutlu" : "uzgun";
    else if (ifd !== "bekle") o.ifade = ifd;
    else if (!az) {
      const ph = zm % 12, kp = zm % 5;
      if (ph > 10.5 && ph < 11.4) o.esneme = Math.sin((ph - 10.5) / .9 * Math.PI);
      if (kp > 3.9 && kp < 4.05) o.kulakSeg = Math.sin((kp - 3.9) / .15 * Math.PI);
    }
    kediCiz(c, w / 2, h * .88, w / 104, "otur", o);
    // kış: atkı yoksa boyunda ince kırağı parıltısı; yılbaşında kulak ucunda küçük kar tanesi
    if (ms.ad === "kis" && !susId(su.boyun) && !az) {
      c.save(); c.translate(w / 2, h * .88); c.scale(w / 104, w / 104);
      for (let i = 0; i < 3; i++) { c.fillStyle = "rgba(255,255,255," + (.4 + .4 * Math.sin(zm * 2.5 + i * 2)) + ")"; yildizYol(c, -5 + i * 8, -30 - (i % 2) * 2, 2.2, .8, 4); c.fill(); }
      c.restore();
    }
    if (ms.yilbasi) {
      c.save(); c.translate(w / 2 + w * .15, h * .88 - w * .66); c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = Math.max(1, w * .012); c.lineCap = "round";
      const r = w * .028; for (let i = 0; i < 3; i++) { const a = i * 1.0472; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(-Math.cos(a) * r, -Math.sin(a) * r); c.stroke(); }
      c.restore();
    }
    if (kutla) for (let i = 0; i < 4; i++) { const a = zm * 2 + i * 1.6; c.fillStyle = "rgba(242,184,30," + (.55 + .4 * Math.sin(a)) + ")"; yildizYol(c, w * (.14 + (i % 2) * .72), h * (.16 + (i >> 1) * .22), w * .045, w * .02); c.fill(); }
  }
  function sesCal(tur) {
    if (!kayit.ses) return;
    sesBaslat();
    if (tur === "dokun") ton(1200, .03, "sine", .02);
    else if (tur === "ac") { ton(660, .12, "sine", .04); ton(880, .16, "sine", .035, .08); }
    else if (tur === "kazan") sesKazan();
    else if (tur === "hata") ton(300, .08, "triangle", .03);
    else if (tur === "sandik") { ton(130, .18, "triangle", .05); [523.3, 659.3, 784, 1046.5].forEach((f, i) => ton(f, .38, "sine", .05, .14 + i * .1)); titre([15, 30, 15]); }
    else if (tur === "tik") ton(1568, .02, "sine", .02);
  }

  // ------------------------------------------------------------ kurulum
  function kur() {
    if (hazir || !C() || demo) return;
    const tabanAday = kayitYildizi();
    SANDIK.esikler = ESIK.map(x => x + tabanAday);   // ilk kurulumda sandık sayımı tabandan başlar (Ek A-6 geçici çözüm)
    const susler = geriSusHazirla();
    C().kur({
      oyun: "uykucu", ad: () => t("ui.baslik"), simge: "🌙", anaKayit: KAYIT,
      dil: () => DIL, t: (k, v) => t(k, v),
      // "🐾 +1" tek başına neyin ödülü olduğunu söylemiyordu: simgenin yanına dilin "can" sözcüğü (üstteki 🐾 sayısı = can)
      ilerleme, odul, odulTurleri: { can: { simge: "🐾", ad: { tr: "can", en: "lives", de: "Leben", fr: "vies", it: "vite", es: "vidas", pt: "vidas", nl: "levens", pl: "życia", ru: "жизни", zh: "条命", ja: "ライフ", ko: "목숨", ar: "أرواح", hi: "जान", id: "nyawa" } } },
      bolumAc, toplamBolum: 1000, albumAraligi: 1000, sandikAlbum: true, sandik: SANDIK,
      bolgeler: BOLGE.map(([simge, renk, zemin], k) => ({ ad: "bolge." + (k + 1), simge, renk, zemin, sahne: (c, w, h, zm) => bolgeSahne(c, w, h, zm, k, aktifBolge >= 25), odul: bolgeOdulu })),
      album: { setler: setler() }, rozetler: rozetler(), varsayilanRozetler: false,
      susler, yuvalar: YUVA_LISTE, susDegisti: l => { KEDI_SUSLER = l; if (hazir && !demo) sesSusTak(); },
      gunlukBaslat,   // Ay Rüyası (günün bulmacası)
      maskot: { ad: () => kediAdi(), ciz: maskotCiz },
      sesAyari: { oku: () => kayit.ses, yaz: b => sesAyarla(b) }, sesCal,
      bilgiKartlari: bilgiKartlariTanim(), beceriler: BECERI_SIRA, beceriPuani,
      ayarDegisti: (ad) => { if (typeof erisimYenile === "function") erisimYenile(); },
      otomatikBildir: false,   // bildirimler bildirGoster() ile: albüm parçaları tek bildirimde toplanır
      // baglanti açık (Aşama 2): ?bolum=N arkadaş bölümü (misafir), ?gun=YYYY-AA-GG günün bulmacası; sorgu adresten silinir
    });
    hazir = true;
    // Tek ad: çekirdeğin "Günün bulmacası" başlığı (sheet, öğretmen kutucuğu) her dilde oyunun "Ay Rüyası" adıyla anılır.
    // Çekirdek dosyası değişmez; metin tablosundaki "gunun" anahtarı dile göre canlı okunur (dil değişince kendiliğinden güncellenir).
    try { const mt = C()._test && C()._test.metinler && C()._test.metinler(); if (mt) Object.keys(mt).forEach(k => {
      Object.defineProperty(mt[k], "gunun", { configurable: true, enumerable: true, get: () => t("cek.ayRuyasi") });
      // ♿ düğmesi "Kolay görünüm ve molalar" der, sayfa başlığı da öyle olsun (çekirdekte "Ayarlar")
      Object.defineProperty(mt[k], "ayarlar", { configurable: true, enumerable: true, get: () => t("cek.kolayGorunum").replace(/^♿\uFE0F?\s*/, "") });
    }); } catch (e) {}
    // Geçersiz ?bolum= / ?gun= değeri çekirdekte yok sayılır ama adreste kalır; çekirdeğin geçerli bağlantıyı işlemesinden (setTimeout 0) sonra temizlenir.
    setTimeout(() => { try { const p = new URLSearchParams(location.search); if (p.has("bolum") || p.has("gun")) { p.delete("bolum"); p.delete("gun"); const q = p.toString(); history.replaceState(history.state, "", location.pathname + (q ? "?" + q : "") + location.hash); } } catch (e) {} }, 60);
    KEDI_SUSLER = C().susTakililar();
    if (typeof erisimYenile === "function") erisimYenile();
    ogretmenIzle();
    C().bekle(true);   // girişte bildirim yağmuru olmasın: ilk oda ziyaretinde bırakılır
    const d = C().durum(), s = (d && d.sayac) || {}, tabanYaz = s.yildizTaban == null;
    if (!s.molaVarsayilan && C().ayar("mola") === 0) { C().ayarla("mola", 20); olayVer("molaVarsayilan"); }   // mola hatirlaticisi varsayilan 20 dk (ebeveyn kapatabilir)
    ayDaha = (s.ayGoruldu || 0) > 0;   // ay daha önce göründüyse iniş animasyonu ve tanıtım yok
    if (tabanYaz) Object.assign(defter, { taban: tabanAday, artis: 0, hazir: true });
    else {
      Object.assign(defter, { taban: s.yildizTaban, artis: s.yildiz || 0, hazir: true });
      SANDIK.esikler = ESIK.map(x => x + defter.taban);
    }
    // İlk denetim (taban kaydı, geriye dönük rozetler, hazır sandık) ilk oda ziyaretinde yapılır: bildirim metinleri
    // o anki dilde kurulur (girişte dil değiştirilirse eski dilde kalmaz). Odadan önce olay gelmez.
    ilkDenetim = () => { if (tabanYaz) olayVer("yildizTaban", { miktar: tabanAday }); bildirGoster(C().yenile()); geriSusVer(); };
    const yer = document.getElementById("oda-alt"), sonra = document.getElementById("b-sandik-oda");
    if (yer && !document.querySelector(".cek-harita")) yer.insertBefore(C().dugme("merkez", { sinif: "yuvarlak cek-harita" }), sonra);
    durumTazele(); tuvalDugmeleri();
    window.addEventListener("resize", tuvalDugmeleri);
  }

  // ------------------------------------------------------------ haritadan bölüm açma (§ 1.2.6) ve arkadaş bağlantısı (§ 2.4)
  function bolumAc(no, o) {
    if (demo || !gun) return;
    const x = il();
    if (o && o.kaynak === "baglanti") {   // ?bolum=N: sıradaki bölümse olağan oyun, değilse misafir (ilerleme değişmez)
      if (no === x.seviye && siradakiRuya() >= 0 && tarihAnahtar() === gunTarih(gunAnahtar)) { ruyaAc(siradakiRuya()); return; }
      misafirAc(no); return;
    }
    if (no === x.seviye) { const s = siradakiRuya(); if (s >= 0) ruyaAc(s); else ipucuGoster(t("cek.yarin"), 3); return; }
    if (no > x.seviye) return;
    const y = x.yer[no];
    if (y && y.a === gunAnahtar) { ruyaAc(y.i); return; }
    if (y) { const g = kayit.gunler[y.a]; ruyaAc(y.i, { tur: g.t[y.i], tohum: ruyaTohumu(y.a, y.i, g), z: g.z ? g.z[y.i] : .4, ani: y.a, kart: true, no }); return; }
    // planı kalmamış eski bölüm: numaradan türetilen anı rüyası
    const r = rastgele(metinTohum("uykucu:ani:" + no));
    ruyaAc((no - 1) % 5, { tur: MEKANIK[Math.floor(r() * MEKANIK.length)], tohum: metinTohum("uykucu:ani:" + no), z: .4, ani: "", kart: true, no });
  }
  // Rüya Defteri'nde bir resme dokunuldu (tasarım § 1.1.7, K-8): bugünse olağan tekrar, eski günse anı rüyası (kayda yazmaz)
  function defterAc(a, i) {
    if (demo || !gun) return false;
    const g = kayit.gunler[a];
    if (!g || !g.t || !g.t[i] || !RUYALAR[g.t[i]]) return false;
    if (a === gunAnahtar) { ruyaAc(i); return true; }
    const n = il().nolar[a];
    ruyaAc(i, { tur: g.t[i], tohum: ruyaTohumu(a, i, g), z: g.z ? g.z[i] : .4, ani: a, kart: true, no: n ? n[i] : 0 });
    return true;
  }
  // Arkadaştan gelen bölüm (misafir): N'nin her cihazda aynı rüyası (ruya/arac.js kanonik). Kayda yazılmaz; sonuç yalnız
  // çekirdeğin misafir sayacına gider. Geçersiz N çekirdekte elenir (baglantiAyristir: 1–100000, yalnız rakam).
  function misafirAc(no) {
    const n = Math.floor(Number(no));
    if (!(n >= 1 && n <= 100000)) return;
    const k = kanonik(n);
    if (!RUYALAR[k.tur]) return;
    ruyaAc(-1, { tur: k.tur, tohum: k.tohum, z: k.z, k: k.k, misafir: n });
  }
  // 🤝 Arkadaşına gönder: ?bolum=N bağlantısı paylaşılır (yoksa panoya, "Kopyalandı")
  function bolumGonder(no) { if (demo || !hazir || !(no > 0)) return; sesBaslat(); C().bolumPaylas(no); }

  // ------------------------------------------------------------ Ay Rüyası: günün bulmacası (tasarım § 2.1)
  // Herkese aynı gün aynı rüya: mekanik ve zorluk ruya/arac.js ayRuyasi(), yerleşim çekirdeğin tarih tohumundan (b.tohum).
  function gunlukBaslat(b) {
    if (demo || !gun || !b || !b.anahtar) return;
    const a = ayRuyasi(b.anahtar);
    if (!RUYALAR[a.tur]) return;
    sesBaslat();
    ruyaAc(-1, { tur: a.tur, tohum: b.tohum, z: a.z, gunluk: b.anahtar });
  }
  // Ay Rüyası bitti (kayda yazılmaz): çekirdek seriyi ve sonucu kaydeder. Döner: { seriYeni } — seri koptuktan sonra yeniden başladı
  function gunlukBitti(r, y) {
    topluBasla();
    try {
      const m = r.modul, d = C().durum(), onceVar = !!(d && d.gunluk && Object.keys(d.gunluk).length), onceSeri = C().seri().uzunluk;
      sonRuyaYaz(r, m, y);
      const kaz = olayVer("bolumBitti", { gunluk: r.gunluk, yildiz: y, ipucu: r.ipucu ? 1 : 0, hamle: m.hamle || 0, sure: Math.max(0, Math.round(m.sure - r.kalan)) });
      const sr = C().seri(), yeniKayit = (kaz || []).some(k => k && (k.tur === "gunluk" || k.tur === "seri"));
      if (y === 3 && ayRuyasi(r.gunluk).haftaGunu === 6) olayVer("cmt3");   // 🦉 Cumartesi baykuşu
      parcaVer("dost-ay");
      const seriYeni = yeniKayit && onceVar && onceSeri === 0 && sr.uzunluk === 1;
      if (seriYeni) (kaz || []).forEach(k => { if (k && k.tur === "gunluk") k.metin = t("cek.seriYeni"); });   // bildirimde de: yeni seri başlıyor
      if (yeniKayit && sr.uzunluk > onceSeri && sr.uzunluk >= 2 && kayit.ses) setTimeout(sesSeri, 500);   // seri uzadı: yumuşak "vuuş"
      durumTazele();
      return { seriYeni };
    } finally { topluBitir(); bekleBirak(1100); }
  }
  function misafirBitti(r, y) {
    const m = r.modul;
    sonRuya = null;
    olayVer("bolumBitti", { no: r.misafir, misafir: true, yildiz: y, ipucu: r.ipucu ? 1 : 0, hamle: m.hamle || 0, sure: Math.max(0, Math.round(m.sure - r.kalan)) });
    bekleBirak(1100);
  }
  const gunlukSonuc = k => (hazir ? C().gunlukSonuc(k) : null);
  const seri = () => (hazir ? C().seri() : null);
  // Paylaşım metni tasarım § 2.1.4 biçiminde: son 7 gün ✅ / ▫️ (renge dayanmaz); çekirdeğin 🟩/⬜ takvimi yerine konur.
  function gunlukPaylas(k) {
    if (demo || !hazir) return; sesBaslat();
    const a = C().baglantiUret({ gun: k && /^\d{4}-\d\d-\d\d$/.test(k) ? k : C().bugun() });
    C().paylas(C().paylasimMetni(k).replace(/🟩/g, "✅").replace(/⬜/g, "▫️"), a);
  }

  // Odada asılı kâğıt ay: ilk rüya bitince iner (tanıtım bir kez), çözülmemişse altın ve gözleri açık, çözülünce gümüş ve uykulu.
  // Dokununca hafifçe sallanır ve çekirdeğin günlük ekranı açılır (takvim, seri, ▶ Oyna).
  const AY_YER = { x: 236, y: 128, r: 22 };
  let ayGorunur = false, ayDaha = false, ayCoz = false, aySeri = 0, ayInis = 1, aySal = 0, ayTanitim = -1;
  function ayDurumu() {
    if (!hazir) return;
    const once = ayBekliyor();
    // ilk görünüş yalnız odada ve ilk denetimden sonra (girişte olay gelmez)
    if (!ayGorunur && toplamYildiz() > 0 && (ayDaha || (durum === "oda" && !ilkDenetim))) {
      ayGorunur = true;
      if (!ayDaha) { ayDaha = true; ayInis = document.documentElement.classList.contains("ck-az-hareket") ? 1 : 0; ayTanitim = 0; olayVer("ayGoruldu"); }
    }
    try { ayCoz = !!C().gunlukSonuc(); aySeri = C().seri().uzunluk; } catch (e) {}
    const b = document.getElementById("b-ay");
    if (b) { goster("b-ay", ayGorunur); b.setAttribute("aria-label", yaziTemiz(t(ayCoz ? "cek.ayCozuldu" : "cek.ayCozulmedi"))); }
    if (ayBekliyor() !== once && durum === "oda" && gun) odaArayuz();   // birincil düğme 🌙 Ay Rüyası ↔ 📤 Paylaş
  }
  // tanıtım: oda açıkken ve başka bir ipucu yokken bir kez "Asılı aya dokun…"
  function ayTanitimGoster(dt) {
    if (ayTanitim < 0 || durum !== "oda" || demo) return;
    const ip = document.getElementById("ipucu");
    if (ip && !ip.classList.contains("gizli")) return;
    if (document.querySelector('.ck-kok [aria-modal="true"]')) return;
    if ((ayTanitim += dt) < 1.4) return;
    ayTanitim = -1;
    ipucuGoster("🌙 " + t("cek.ayYeni"), 4.5);
  }
  const ayBekliyor = () => hazir && ayGorunur && !ayCoz && !demo;
  function ayAc() { if (demo || !hazir) return; sesCal("ac"); C().ac("gunluk"); }
  function ayDokun() {
    if (demo || !hazir || !ayGorunur) return;
    sesBaslat();
    sesAyCinla();   // uzun cam çınlaması
    if (!C().azHareket()) aySal = 1;
    titre(6);
    C().ac("gunluk");
  }
  function ustCubukAlti() {   // Ã¼st Ã§ubuÄŸun alt kenarÄ±, dÃ¼nya koordinatÄ±nda (game.js: ofsY, olcek)
    const el = document.getElementById("ust");
    if (!el || el.classList.contains("gizli")) return -1e9;
    return (el.getBoundingClientRect().bottom - ofsY) / olcek;
  }
  function ayCiz(c, zm) {
    if (!hazir || !ayGorunur || demo) return;
    const az = C().azHareket(), { x, r } = AY_YER, e = 1 - Math.pow(1 - Math.min(1, ayInis), 3);
    const y = AY_YER.y - (1 - e) * 150, ust = Math.min(Math.max(GORUNUR.y0, ustCubukAlti()), y - r - 40) - 2;   // ip Ã¼st Ã§ubuÄŸun (baÅŸlÄ±k, can, dÃ¼ÄŸmeler) arkasÄ±ndan deÄŸil altÄ±ndan baÅŸlar
    const aci = (az ? 0 : Math.sin(zm * 1.5708) * .052) + aySal * .14 * Math.sin(zm * 7);
    const renk = ayCoz ? "#dfe3f0" : "#f6dd8a", kenar = ayCoz ? "#a9b0c8" : "#d9a53a";
    c.save();
    c.translate(x, ust); c.rotate(aci); c.translate(-x, -ust);
    c.strokeStyle = "rgba(255,250,240,.55)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, ust); c.lineTo(x, y - r + 1); c.stroke();
    yumusakDaire(c, x, y, r * 2.1, ayCoz ? "210,218,245" : "255,226,140", ayCoz ? .28 : .42);
    c.beginPath(); c.arc(x, y, r, Math.PI * .35, Math.PI * 1.65, false); c.arc(x + r * .55, y - r * .1, r * .82, Math.PI * 1.45, Math.PI * .55, true); c.closePath();
    c.fillStyle = renk; c.fill(); c.strokeStyle = kenar; c.lineWidth = 1.2; c.stroke();
    // yüz: göz (açık nokta / kapalı yay), yanak
    c.strokeStyle = "#6b5a8e"; c.fillStyle = "#6b5a8e"; c.lineWidth = 1.8; c.lineCap = "round";
    if (ayCoz) { c.beginPath(); c.arc(x - r * .5, y - r * .12, r * .15, .2, Math.PI - .2); c.stroke(); }
    else { c.beginPath(); c.arc(x - r * .5, y - r * .14, r * .1, 0, 6.2832); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x - r * .53, y - r * .18, r * .035, 0, 6.2832); c.fill(); }
    c.beginPath(); c.arc(x - r * .46, y + r * .3, r * .16, .3, Math.PI - .6); c.stroke();
    c.fillStyle = "rgba(240,140,160,.55)"; c.beginPath(); c.arc(x - r * .72, y + r * .14, r * .1, 0, 6.2832); c.fill();
    if (ayCoz) {   // ✓ rozet ve uyku "z"si
      c.fillStyle = "#8fbf6a"; c.beginPath(); c.arc(x + r * .35, y + r * .62, 6.5, 0, 6.2832); c.fill();
      c.strokeStyle = "#ffffff"; c.lineWidth = 1.9; c.beginPath(); c.moveTo(x + r * .35 - 3, y + r * .62); c.lineTo(x + r * .35 - .6, y + r * .62 + 2.4); c.lineTo(x + r * .35 + 3.2, y + r * .62 - 2.4); c.stroke();
      c.fillStyle = "rgba(255,255,255,.85)"; c.font = "800 11px " + YAZI; c.textAlign = "center"; c.fillText("z", x + r * .2, y - r * .7 - (az ? 0 : Math.sin(zm * 1.2) * 2));
    } else {   // üç küçük yıldız parıldar
      [[x + r * .9, y - r * .75, 3.6, 0], [x + r * 1.15, y + r * .1, 2.8, 2], [x - r * 1.05, y - r * .9, 3, 4]].forEach(([sx, sy, sr, f]) => {
        c.fillStyle = "rgba(255,226,140," + (az ? .9 : .55 + .4 * Math.sin(zm * 2.4 + f)) + ")"; yildizYol(c, sx, sy, sr, sr * .45); c.fill();
      });
    }
    c.restore();
    if (aySeri > 0 && e >= 1) {   // 🔥 seri etiketi (ayın altında)
      const yz = "🔥" + aySeri;
      c.font = "800 12px " + YAZI; c.textAlign = "center"; c.textBaseline = "middle";
      const gw = c.measureText(yz).width + 12;
      c.fillStyle = "rgba(43,35,80,.6)"; yuvarlakYol(c, x - gw / 2, y + r + 6, gw, 17, 8.5); c.fill();
      c.fillStyle = "#fff3dc"; c.fillText(yz, x, y + r + 15); c.textBaseline = "alphabetic";
    }
  }

  // ------------------------------------------------------------ oyun olayları
  let bekleNesil = 0, bekleyenBolge = null, sahne = null, ilkDenetim = null;
  const yeniBolgeGoruldu = new Set();
  function bekleBirak(gec) { const n = ++bekleNesil; const f = () => { if (n === bekleNesil && !sahne) C().bekle(false); }; if (gec) setTimeout(f, gec); else f(); }
  function ruyaBasladi() { bekleNesil++; C().bekle(true); }
  function ruyaAcildi(r) {
    ruyaBasladi();   // rüya açılır açılmaz kutlamalar bekler (önceki çıkıştan kalan zamanlayıcı da iptal olur); odaya dönünce gösterilir
    kpVer();
    if (!r.gun || r.tekrar) return;
    const n = ruyaNo(r);
    if (n > 1 && (n - 1) % 20 === 0 && !yeniBolgeGoruldu.has(n)) {
      yeniBolgeGoruldu.add(n);
      const b = C().bolgeBilgi((n - 1) / 20);
      C().bildir({ simge: b.simge, baslik: t("cek.yeniBolge"), metin: b.ad });
    }
  }
  // Bugünün rüyası kayda yazıldıktan sonra (sonucGoster). Döner: { bolge } bölge sonu ise.
  function bitti(r, y, onceY, ilkKez) {
    topluBasla();
    try { return bittiIc(r, y, onceY, ilkKez); } finally { topluBitir(); }
  }
  function bittiIc(r, y, onceY, ilkKez) {
    const tur = r.tur, m = r.modul, g = r.gun, al = parcaVer;
    yildizEkle(Math.max(0, y - onceY));
    if (y === 3 && onceY < 3) UC_OGE(tur).forEach(al);
    if (!ilkKez) { bekleBirak(1100); durumTazele(); return {}; }
    sonRuyaYaz(r, m, y);
    const kaz = olayVer("bolumBitti", { no: ruyaNo(r), yildiz: y, ipucu: r.ipucu ? 1 : 0, hamle: m.hamle || 0, sure: Math.max(0, Math.round(m.sure - r.kalan)) });
    olayVer("oyna_" + tur);
    if (y === 3) olayVer("uc_" + tur);
    if (!r.ipucu) olayVer("ipucusuz_" + tur);
    if (MANTIK_RUYALAR.includes(tur) && Number.isFinite(m.enAz) && m.hamle > 0 && m.hamle <= m.enAz) olayVer("enAz_" + tur);
    if (tur === "sifre" && m.hamle > 0 && m.hamle <= 5) olayVer("sifre5");
    if (g.b) { olayVer("gunTamam"); if (g.o) olayVer("kusursuzGun"); }
    al("poz-uyku"); (ILK_OGE[tur] || []).forEach(al);
    if (g.b) { al("poz-ger"); al("hg-" + haftaGunu(gunAnahtar)); }
    const b = (kaz || []).find(k => k.tur === "bolge");
    durumTazele();
    if (b) { aktifBolge = b.i; bekleyenBolge = b.i; return { bolge: b.i }; }
    bekleBirak(1100);
    return {};
  }
  function aniBitti() { olayVer("aniRuya"); bekleBirak(1100); }
  function olay(ad) { olayVer(ad); }
  function sev() {
    olayVer("sev");
    if (gun && gun.b && kediPozu().poz === "otur") parcaVer("poz-otur");
    if (kayit.ses && KEDI_SUSLER && susId(KEDI_SUSLER.boyun) === "tasma") { ton(1568, .08, "sine", .025, .05); ton(2093, .1, "sine", .018, .12); }   // çıngırak
  }
  // bölge sonu kartpostalı (sahne atlansa da verilir)
  function kpVer() {
    if (bekleyenBolge == null) return;
    const k = bekleyenBolge % 25; bekleyenBolge = null;
    parcaVer("kp-" + (k + 1));
    if (k === 17) parcaVer("dost-ates");
  }
  let geriListe = null, odaSure = 0, odaHava = "", odaSinif = null;
  function geriyeDonukListe() {
    const l = new Set();
    Object.keys(kayit.gunler).sort().forEach(a => {
      const g = kayit.gunler[a];
      g.r.forEach((x, i) => { if (x.y > 0) { l.add("poz-uyku"); (ILK_OGE[g.t[i]] || []).forEach(id => l.add(id)); if (x.y === 3) UC_OGE(g.t[i]).forEach(id => l.add(id)); } });
      if (g.b) { l.add("poz-ger"); l.add("hg-" + haftaGunu(a)); }
    });
    const sahip = new Set(); C().album().setler.forEach(s => s.sahip.forEach(id => sahip.add(id)));
    return [...l].filter(id => !sahip.has(id));
  }
  function odaya() {
    if (sahne) return;
    topluBasla();
    if (ilkDenetim) { const f = ilkDenetim; ilkDenetim = null; f(); }
    kpVer();
    if (!geriListe) geriListe = geriyeDonukListe();
    geriListe.splice(0, 3).forEach(parcaVer);   // eski oyuncuya geçmişten hak ettiği parçalar: ziyaret başına en çok 3 (tek bildirim)
    topluBitir();
    bekleBirak();
    odaSure = 0; kartVerildi = false; kartSayaci = 0; durumTazele(); tuvalDugmeleri();
  }

  // ------------------------------------------------------------ oda: oyuncak sandık + tuval üstü görünmez düğmeler
  let sandikHazir = false, tazeleZaman = 0;
  function durumTazele() { try { sandikHazir = C().sandik().acilmamis.length > 0; } catch (e) { sandikHazir = false; } tazeleZaman = 0; ayDurumu(); }
  const SANDIK_YER = { x: 346, y: 556 }, CERCEVE_YER = { x: 313, y: 177 };
  function sandikCiz(c, zm) {
    if (!hazir) return;
    const { x, y } = SANDIK_YER, az = C().azHareket(), hz = sandikHazir;
    const faz = zm % 3, aci = hz ? (az ? .07 : (faz < .6 ? Math.sin(faz / .6 * Math.PI) * .1 : 0)) : 0;
    c.save();
    c.fillStyle = "rgba(30,20,50,.22)"; c.beginPath(); c.ellipse(x, y + 17, 32, 6, 0, 0, 6.2832); c.fill();
    const g = c.createLinearGradient(0, y - 12, 0, y + 16); g.addColorStop(0, hz ? "#c99268" : "#a98a74"); g.addColorStop(1, hz ? "#9a6a44" : "#86705f");
    c.fillStyle = g; yuvarlakYol(c, x - 28, y - 12, 56, 28, 5); c.fill();
    c.strokeStyle = "rgba(80,50,30,.35)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - 26, y + 2); c.lineTo(x + 26, y + 2); c.stroke();
    if (hz && aci > .02) yumusakDaire(c, x, y - 13, 26, "255,214,110", .55);
    c.save(); c.translate(x + 28, y - 12); c.rotate(-aci); c.translate(-(x + 28), -(y - 12));
    const lg = c.createLinearGradient(0, y - 30, 0, y - 12); lg.addColorStop(0, hz ? "#d9a67c" : "#b39a86"); lg.addColorStop(1, hz ? "#b07a52" : "#957d6b");
    c.fillStyle = lg; c.beginPath(); c.moveTo(x - 28, y - 12); c.bezierCurveTo(x - 28, y - 32, x + 28, y - 32, x + 28, y - 12); c.closePath(); c.fill();
    c.fillStyle = hz ? "#f6c76b" : "#cdb48a";
    [[x - 28, y - 12, 1], [x + 28, y - 12, -1]].forEach(([cx, cy, d]) => { c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + d * 8, cy); c.lineTo(cx, cy - 8); c.closePath(); c.fill(); });
    c.restore();
    c.fillStyle = hz ? "#f6c76b" : "#cdb48a";
    [[x - 28, y + 16, 1, -1], [x + 28, y + 16, -1, -1]].forEach(([cx, cy, d, e]) => { c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + d * 8, cy); c.lineTo(cx, cy + e * 8); c.closePath(); c.fill(); });
    c.fillRect(x - 4, y - 14, 8, 9);
    c.fillStyle = hz ? "rgba(255,236,190,.9)" : "rgba(230,215,195,.7)";
    c.beginPath(); c.ellipse(x, y + 8, 4.2, 3.4, 0, 0, 6.2832); c.fill();
    [[-4, -4.5], [-1.4, -6.4], [1.4, -6.4], [4, -4.5]].forEach(([dx, dy]) => { c.beginPath(); c.arc(x + dx, y + 8 + dy, 1.5, 0, 6.2832); c.fill(); });
    if (typeof mevsimDurumu === "function" && mevsimDurumu().yilbasi) {   // yılbaşı: sandığa kırmızı kurdele
      c.fillStyle = "#d9534f"; c.fillRect(x - 15, y - 12, 5, 28); c.fillRect(x - 28, y + 3, 56, 4);
      c.save(); c.translate(x - 12.5, y - 13);
      [-1, 1].forEach(d => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(d * 5, -6, d * 8, -3); c.quadraticCurveTo(d * 7, 2, 0, 0); c.fill(); });
      c.fillStyle = "#f07a72"; c.beginPath(); c.arc(0, 0, 2, 0, 6.2832); c.fill(); c.restore();
    }
    c.restore();
  }
  function sandikIsik(c, zm) {   // gece karartmasından sonra: ışık sızıntısı ve "!" balonu
    if (!hazir || !sandikHazir) return;
    const { x, y } = SANDIK_YER, az = C().azHareket(), bob = az ? 0 : Math.sin(zm * 3) * 2;
    c.save(); c.globalCompositeOperation = "lighter"; yumusakDaire(c, x, y - 10, 46, "255,214,110", az ? .18 : .14 + .1 * Math.sin(zm * 2)); c.restore();
    c.fillStyle = "#fffaf2"; c.beginPath(); c.arc(x + 20, y - 40 + bob, 10, 0, 6.2832); c.fill();
    c.beginPath(); c.moveTo(x + 13, y - 34 + bob); c.lineTo(x + 10, y - 26 + bob); c.lineTo(x + 18, y - 31 + bob); c.closePath(); c.fill();
    c.fillStyle = "#c9503a"; c.font = "900 15px " + YAZI; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("!", x + 20, y - 39 + bob); c.textBaseline = "alphabetic";
  }
  function odaDokun(p) {
    if (!hazir) return null;
    if (Math.abs(p.x - SANDIK_YER.x) < 34 && Math.abs(p.y - (SANDIK_YER.y - 6)) < 28) return { tur: "sandik" };
    if (Math.abs(p.x - CERCEVE_YER.x) < 22 && Math.abs(p.y - CERCEVE_YER.y) < 24) return { tur: "cerceve" };
    if (ayGorunur && Math.abs(p.x - AY_YER.x) < 26 && Math.abs(p.y - AY_YER.y) < AY_YER.r + 8) return { tur: "ay" };
    return null;
  }
  function sandikDokun() {
    if (demo || !hazir) return;
    sesBaslat(); titre(8);
    C().ac("sandik");   // hazırsa sandık penceresi, değilse harita (sandık şeridi kalan yıldızı gösterir)
  }
  function tuvalDugmeleri() {
    const yerlestir = (id, p, w, h) => {
      const e = document.getElementById(id); if (!e) return;
      const sw = Math.max(48, w * olcek), sh = Math.max(48, h * olcek), sx = ofsX + p.x * olcek, sy = ofsY + p.y * olcek;
      e.style.left = Math.round(sx - sw / 2) + "px"; e.style.top = Math.round(sy - sh / 2) + "px"; e.style.width = Math.round(sw) + "px"; e.style.height = Math.round(sh) + "px";
    };
    yerlestir("b-sandik-oda", { x: SANDIK_YER.x, y: SANDIK_YER.y - 6 }, 60, 46);
    yerlestir("b-cerceve", CERCEVE_YER, 34, 38);
    yerlestir("b-ay", AY_YER, 52, 60);
  }

  // ------------------------------------------------------------ bölge sonu sahnesi (tam ekran, 2,5 sn; azaltılmış harekette durağan 1,2 sn)
  function bolgeSahnesi(i) {
    if (sahne || demo) return;
    const az = C().azHareket(), k = i % 25;
    aktifBolge = i;
    sahne = { i, k, zm: 0, sure: az ? 1.2 : (k === 24 ? 4 : 2.5), az, gece: i >= 25, ad: yaziTemiz(C().bolgeBilgi(i).ad), yildiz: [] };
    const r = rastgele(metinTohum("sahne:" + i));
    for (let j = 0; j < 46; j++) sahne.yildiz.push({ x: r(), y: r(), v: .35 + r() * .5, s: .6 + r() * .9, f: r() * 6 });
    ["kart", "alt", "ust", "bilgi", "ipucu"].forEach(id => goster(id, false));
    sesBaslat(); sesKazan();
    [0, 2, 4].forEach((d, j) => ton(PENTA[(k * 3 + d) % 6 + 2] * 2, .45, "sine", .04, .8 + j * .16));
    titre([20, 40, 20]);
  }
  function sahneBitir() {
    if (!sahne) return;
    sahne = null;
    goster("alt", true); goster("ust", true);
    kpVer();
    kartGoster("sonuc", Object.assign({}, kartVeri, { bolgeSonu: null, animYok: true }));
    bekleBirak();
  }
  function ilerle(dt) {
    if (!hazir) return;
    // bildirimlerin yeri (style.css): odada alt çubuğun üstünde, rüyada ve kartta üst çubuğun altında
    const odada = durum === "oda";
    if (odada !== odaSinif) { odaSinif = odada; document.body.classList.toggle("cek-odada", odada); }
    if (sahne) { sahne.zm += dt; if (sahne.zm >= sahne.sure) sahneBitir(); return; }
    if (ertele.length && !modalAcikMi()) bildirGoster(ertele.splice(0));   // pencere kapandı: bekleyen bildirimler
    if ((tazeleZaman += dt) > .6) durumTazele();
    if (ayInis < 1 && durum === "oda") ayInis = Math.min(1, ayInis + dt / 1.4);   // ayın inişi
    if (aySal > 0) aySal = aySal < .02 ? 0 : aySal * Math.exp(-dt * 1.6);   // dokununca sönümlü sallanma
    ayTanitimGoster(dt);
    kartIlerle(dt);
    // Penceremden: oda o havayla en az 2 sn görününce
    const acik = durum === "oda" && !document.hidden && !document.querySelector('.ck-kok [aria-modal="true"]') && !(typeof ayarAcikMi === "function" && ayarAcikMi()) && !dilListeAcikMi();
    if (acik && HAVA.tur) {
      if (HAVA.tur !== odaHava) { odaHava = HAVA.tur; odaSure = 0; }
      odaSure += dt;
      if (odaSure >= 2 && odaSure - dt < 2) parcaVer("pen-" + HAVA.tur);
    } else odaSure = 0;
  }
  function ciz(c) {
    if (!sahne) return;
    const s = sahne, g = GORUNUR, w = g.x1 - g.x0, h = g.y1 - g.y0, zm = s.az ? 1.6 : s.zm;
    const a = s.az ? 1 : Math.min(1, s.zm / .3, (s.sure - s.zm) / .3 + .15);
    c.save(); c.translate(g.x0, g.y0); c.globalAlpha = Math.max(0, Math.min(1, a));
    const genis = w > h * .9;   // yatay ekran (masaüstü): imza sağda, kedi solda
    bolgeSahne(c, w, h, zm, s.k, s.gece, { dikey: !genis, genis, kirp: false, kedisiz: true });
    // yıldız yağmuru (Ters Gökyüzü'nde yukarı yağar)
    const yukari = s.k === 5;
    s.yildiz.forEach(y => { let yy = (y.y + zm * y.v * .5) % 1; if (yukari) yy = 1 - yy; c.fillStyle = "rgba(255,214,110," + (.55 + .4 * Math.sin(zm * 3 + y.f)) + ")"; yildizYol(c, y.x * w, yy * h * .8, 6 * y.s, 2.6 * y.s, 5, zm + y.f); c.fill(); });
    // kedi: soldan zıplayarak gelir, ortada oturur
    const p = s.az ? 1 : Math.min(1, zm / 1.3), e = 1 - Math.pow(1 - p, 3), ks = genis ? h / 300 * .72 : Math.min(w, h) / 300 * 1.5;
    const kx = lerp(-40, w * (genis ? .3 : .5), e), hop = s.az ? 0 : Math.abs(Math.sin(p * Math.PI * 3)) * 46 * (1 - p), ky = h * .84 - hop;
    c.fillStyle = "rgba(30,20,50,.22)"; c.beginPath(); c.ellipse(kx, h * .84 + 2, 40 * ks, 7 * ks, 0, 0, 6.2832); c.fill();
    kediCiz(c, kx, ky, ks, p < 1 && hop > 4 ? "zipla" : "otur", { goz: true, t: zm, yon: 1 });
    if (s.k === 24 && p >= 1) { c.fillStyle = "#f6c76b"; const tx = kx + 4 * ks, ty = ky - 66 * ks; c.beginPath(); c.moveTo(tx - 16 * ks, ty + 8 * ks); [-16, -8, 0, 8, 16].forEach((dx, j) => c.lineTo(tx + dx * ks, ty + (j % 2 ? 0 : -12) * ks)); c.lineTo(tx + 16 * ks, ty + 8 * ks); c.closePath(); c.fill(); }
    if (s.k === 3) { c.fillStyle = "#fffaf2"; yuvarlakYol(c, w * .62, h * .66, w * .3, 30, 8); c.fill(); c.fillStyle = "#6b5a8e"; c.font = "800 15px " + YAZI; c.textAlign = "center"; c.fillText("7 → 15 → 31", w * .77, h * .66 + 20); }
    // başlık
    c.direction = DIL === "ar" ? "rtl" : "ltr"; c.textAlign = "center";
    const ust = h * .12;
    const bw = Math.min(w * .84, 560);   // başlık kutusu geniş ekranda uzayıp gitmesin
    c.fillStyle = "rgba(43,35,80,.55)"; yuvarlakYol(c, (w - bw) / 2, ust - 30, bw, 74, 22); c.fill();
    c.fillStyle = "#ffe7b5"; sigdirYaz(c, yaziTemiz(C().metin("bolgeTamam")), w / 2, ust - 4, "800", 17, bw * .93);
    c.fillStyle = "#fff6ea"; sigdirYaz(c, BOLGE[s.k][0] + " " + s.ad, w / 2, ust + 28, "900", 26, bw * .93);
    c.restore();
  }
  function dokun() { if (sahne) { sahneBitir(); return true; } return false; }

  // ------------------------------------------------------------ sonuç kartı ilerleme şeridi: "🗺️ Yün Ormanı 12/20 · 🎁 4 ⭐ kaldı"
  function serit(r) {
    if (!hazir || !r || !r.gun) return null;
    const n = ruyaNo(r); if (!n) return null;
    const b = C().bolgeBilgi(Math.floor((n - 1) / 20)), s = C().sandik();
    return ["🗺️ " + b.ad + " " + b.biten + "/20", s.acilmamis.length ? "🎁 " + C().metin("sandikHazir") : t("cek.kalan", { n: s.sonraki.kalan })];
  }
  function albumOzet() { if (!hazir) return null; const a = C().album(); return a.sahip + "/" + a.toplam; }
  function dilDegisti() { if (hazir) { C().dilDegisti(); durumTazele(); } }

  return {
    kur, ilerlemeHesapla, ilerleme, kayitDegisti: () => { ilk = null; }, toplamYildiz,
    ruyaBasladi, ruyaAcildi, bitti, aniBitti, olay, sev, odaya, sandikDokun, odaDokun, sandikCiz, sandikIsik,
    bolgeSahnesi, ilerle, ciz, dokun, serit, albumOzet, dilDegisti, tuvalDugmeleri, defterAc,
    hazir: () => hazir, sahneAcik: () => !!sahne, bolgeSahne, BOLGE,
    // Aşama 2: Ay Rüyası, arkadaş bölümü, süsler
    ruyaNo, gunlukBaslat, gunlukBitti, misafirBitti, misafirAc, gunlukSonuc, seri, gunlukPaylas, bolumGonder,
    ayBekliyor, ayAc, ayDokun, ayCiz, SUS_LISTE, YUVA_LISTE,
    // Aşama 3: eğitim katmanı
    beceriPuani, bilgiKartlariTanim, bekleyenKart, ogretmenEki, KART_TANIM,
  };
})();

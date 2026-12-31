"use strict";
// Gece Treni · çekicilik Aşama 3: eğitim katmanı (bilgi kartları, beceri puanları, öğretmen ekranı ekleri) ve erişilebilirlik yardımcıları.
// cekim.js'ten ÖNCE yüklenir: GT_EGITIM (bilgiKartlari, beceriler, beceriPuani) cekim.js'teki KUR_AYAR'a katılır.
// Yazdığı yerler: kart ve beceri çekirdeğin anahtarına (gece-treni-cekim-v1); "gerçek hava" ve küçük bayraklar ek anahtara
// (gece-treni-ek-v1). Ana kayda (gece-treni-v1) HİÇBİR ŞEY yazmaz. Örnek oynanışta (demo) hiçbir şey tetiklenmez.
// Metinler dil/cekim-metin3.js'te (16 dil).

// ================================================================ bilgi kartları (TASARIM 3.1)
const KART_SIMGE = { temel: "🎫", konum: "🚃", masa: "🍽️", uzak: "😴", yalniz: "💺", kalp: "💞", sagSolIleriGeri: "🧭", sessiz: "🤫",
  eleme: "🔍", caprazAyniTaraf: "↘️", koridorKarsi: "👋", onundeArkasinda: "🔼", olumsuz: "🚫", tablo: "📋" };
const KART_BECERI = { temel: "mantik", konum: "uzamsal", masa: "uzamsal", uzak: "empati", yalniz: "planlama", kalp: "empati", sagSolIleriGeri: "uzamsal",
  sessiz: "sabir", eleme: "mantik", caprazAyniTaraf: "uzamsal", koridorKarsi: "uzamsal", onundeArkasinda: "oruntu", olumsuz: "mantik", tablo: "planlama" };
// Yolcu adları yer tutucuyla (isim ülkesine göre): {hakan}, {riza}, {defne}
const kartM = (id, i) => t("c3.k." + id + "." + i, { hakan: adi("hakan"), riza: adi("riza"), defne: adi("defne") });
const GT_KARTLAR = KART_SIRA.map(id => ({
  id, mekanik: id, simge: KART_SIMGE[id], beceri: KART_BECERI[id],
  baslik: () => kartM(id, 0), metin: () => kartM(id, 1), hayat: () => kartM(id, 2),
  soru: { metin: () => kartM(id, 3), secenekler: [0, 1, 2].map(i => () => kartM(id, 4 + i)), dogru: KART_DOGRU[id] },
}));

// ================================================================ beceriler (TASARIM 3.2): çekirdeğin beşi + 💞 empati
const GT_BECERILER = ["mantik", "planlama", "uzamsal", "oruntu", "sabir", { id: "empati", ad: () => t("c3.empati"), simge: "💞" }];
const UZAMSAL_GRUP = { sag: "sagSol", sol: "sagSol", ileri: "ileriGeri", geri: "ileriGeri", karsi: "karsi", capraz: "capraz", ayniTaraf: "ayniTaraf",
  koridorKarsi: "koridorKarsi", onunde: "sira", arkasinda: "sira" };
// Saf hesap: bölüm sonu özeti → puanlar. Birim testi bununla yapılır (window.gtBeceriHesapla).
function gtBeceriHesapla(v) {
  v = v || {};
  const p = {}, e = (k, n) => { if (n > 0) p[k] = (p[k] || 0) + n; };
  e("mantik", 1 + Math.max(0, Math.min(3, Number(v.yildiz) || 0)));          // bölüm bitti: 1 + yıldız
  if (v.sessiz) e("planlama", 2);                                               // sessiz vagon bitti
  if (v.ilkKalkis) { e("mantik", 1); e("planlama", 1); }                        // ilk 🔔 Kalkış'ta kalktı
  if (!v.ipucu) { e("planlama", 1); e("sabir", 2); }                            // ipucusuz bitti
  if ((Number(v.sure) || 0) >= 90) e("sabir", 1);                               // süre ≥ 90 sn ve bitirdi
  if (v.tekrar) e("sabir", 1);                                                  // başarısız denemeden sonra vazgeçmeden bitirdi
  e("uzamsal", Math.min(3, Number(v.uzamsalTur) || 0));                         // uzamsal istek türleri, her tür +1 (en çok 3)
  if ((Number(v.siraIstek) || 0) >= 2) e("oruntu", 2);                          // ≥ 2 önünde/arkasında: sıralama zinciri
  if (v.caprazSaglandi) e("oruntu", 1);                                         // çapraz / aynı taraf sağlandı
  if (v.olumsuz) e("mantik", 1);                                                // olumsuz istekli vagon
  if (v.yalniz) e("planlama", 1);                                               // "yanı boş olsun" istekli vagon
  e("empati", Math.min(2, Number(v.uzakSaglandi) || 0));                        // horlayan / bebek / telefon: uzak masa sağlandı
  if (v.kalpYanYana) e("empati", 2);                                            // ♥ çifti yan yana
  return p;
}
// Varış anında oyunun durumundan özet (game.js değişkenleri: bolum, yer, kalkisDeneme, seferHata, ipucuAlindi)
function gtBolumOzeti(o) {
  const turler = new Set(), dolu = doluKoltuklar();
  let sira = 0, capraz = false, olumsuz = false, yalniz = false, uzak = 0;
  bolum.yolcular.forEach(y => bolum.istekler[y].forEach(i => {
    if (UZAMSAL_GRUP[i.tur]) turler.add(UZAMSAL_GRUP[i.tur]);
    if (i.tur === "onunde" || i.tur === "arkasinda") sira++;
    if ((i.tur === "capraz" || i.tur === "ayniTaraf") && yer[y] != null && ISTEK[i.tur].kontrol(y, i, yer, dolu)) capraz = true;
    if (i.tur === "yanindaDegil" || i.tur === "karsiDegil") olumsuz = true;
    if (i.tur === "yalniz") yalniz = true;
    if (i.tur === "uzak" && i.hedef) {
      const k = KARAKTERLER[i.hedef] || {};
      if ((k.horlar || k.bebek || i.hedef === "murat") && yer[y] != null && ISTEK.uzak.kontrol(y, i, yer, dolu)) uzak++;
    }
  }));
  const h = bolum.hikaye;
  return { yildiz: o.yildiz, ipucu: o.ipucu, sure: o.sure, sessiz: !!bolum.sessiz,
    ilkKalkis: !!bolum.sessiz && kalkisDeneme === 1 && !ipucuAlindi,
    tekrar: bolum.sessiz ? kalkisDeneme > 1 : seferHata > 0,
    uzamsalTur: turler.size, siraIstek: sira, caprazSaglandi: capraz, olumsuz, yalniz, uzakSaglandi: uzak,
    kalpYanYana: !!h && yer[h.a] != null && yer[h.b] != null && yanYana(yer[h.a], yer[h.b]) };
}
// Çekirdek beceriPuani verildiğinde varsayılan hesabını kullanmaz: tablo eksiksiz burada.
// bolumBitti verisi çekirdekte yalnız {no, yildiz, ipucu, hamle, sure} taşır; ayrıntı gtBeceriBaglam'dan gelir (cekimVaris kurar).
let gtBeceriBaglam = null;
function gtBeceriPuani(olay, veri) {
  veri = veri || {};
  if (olay === "kartDogru") return veri.beceri ? { [veri.beceri]: 3 } : {};
  if (olay === "gtHikayeOkundu") return { empati: 1 };
  if (olay === "bolumBitti" || olay === "gtTekrarBitti") return gtBeceriHesapla(gtBeceriBaglam || veri);
  return {};
}
// Tekrar kipi: aynı bölüm aynı gün bir kez puan (ek kayıtta yalnız bugünün listesi tutulur)
function gtTekrarPuanVerilsin(no) {
  let g = ""; try { g = CK.bugun(); } catch (e) { g = new Date().toDateString(); }
  const b = ekVeri.beceriGun && ekVeri.beceriGun.g === g && Array.isArray(ekVeri.beceriGun.l) ? ekVeri.beceriGun : { g, l: [] };
  if (b.l.includes(no)) return false;
  b.l = b.l.concat(no).slice(-300); ekVeri.beceriGun = b; ekKaydet();
  return true;
}
const GT_EGITIM = { bilgiKartlari: GT_KARTLAR, beceriler: GT_BECERILER, beceriPuani: gtBeceriPuani };

// ================================================================ kartların tetiklenmesi (yalnız gerçek oyunda; demo değil)
function gtKartGorulen() { let d = null; try { d = CK.durum(); } catch (e) {} const k = (d && d.kart) || {}; return id => !!k[id]; }
const turVar = (...turler) => bolum.yolcular.some(y => bolum.istekler[y].some(i => turler.includes(i.tur)));
// Bölüm başında: bu vagonda geçen ve kartı henüz görülmemiş mekanikler (11, 21, 41, 61, 81, 111. bölümlerin tanıtımı).
// Eleme kartı: sessiz kartından sonraki ilk sessiz vagonda (yeni oyuncuda 22. bölüm). Tablo: ilk 10+ yolculu vagonda.
// Bir vagonun başında en çok 1 kart (günlük/misafirde 2): kartlar ardı ardına üst üste binmesin; eski kayıtla gelen oyuncu kartları birkaç bölüme yayılarak görür.
function gtBaslangicKartlari() {
  if (demo || !bolum) return [];
  const gor = gtKartGorulen(), l = [];
  MEKANIK.forEach(m => {
    if (gor(m)) return;
    if (m === "sessiz" ? !!bolum.sessiz : bolum.yolcular.some(y => bolum.istekler[y].some(i => TUR_MEKANIK[i.tur] === m))) l.push(m);
  });
  if (bolum.sessiz && gor("sessiz") && !gor("eleme")) l.push("eleme");
  if (bolum.yolcular.length >= 10 && !gor("tablo")) l.push("tablo");
  return l.slice(0, kip === "gunluk" || kip === "misafir" ? 2 : 1);
}
// Bölüm sonunda (varış kartı kapanınca): temel mekaniklerin ilk geçtiği bölüm. Bir varışta en çok bir kart.
function gtVarisKarti() {
  if (demo || !bolum) return null;
  const gor = gtKartGorulen();
  const adaylar = [
    ["temel", true],
    ["kalp", !!bolum.hikaye],
    ["konum", turVar("cam", "koridor")],
    ["masa", turVar("karsi", "masa")],
    ["uzak", turVar("uzak")],
    ["yalniz", turVar("yalniz")],
  ];
  const a = adaylar.find(([id, kosul]) => kosul && !gor(id));
  return a ? a[0] : null;
}
function gtKartAc(id) { try { const kaz = CK.olay("mekanik", { id }); if (kaz && kaz.length && typeof kazanimGoster === "function") kazanimGoster(kaz); } catch (e) {} }
// Sessiz vagonda ikinci başarısız 🔔 Kalkış'tan sonra Pamuk "Kafanda bir tablo kur" kartını önerir (bir kez)
function gtTabloOner() { if (!demo && !gtKartGorulen()("tablo")) gtKartAc("tablo"); }
// Hikâyenin bütün replikleri görünene kadar varış kartında kaldı: 💞 +1 (kampanyada, hikâye adımı oynandığında)
let gtHikayeZaman = null;
function gtHikayeIzle(n) {
  clearTimeout(gtHikayeZaman);
  if (demo) return;
  gtHikayeZaman = setTimeout(() => {
    if (demo || $("varis").classList.contains("gizli")) return;
    try { const kaz = CK.olay("gtHikayeOkundu"); if (kaz && kaz.length && typeof kazanimGoster === "function") kazanimGoster(kaz); } catch (e) {}
  }, (0.4 + n * 0.9 + 1.4) * 1000);
}
function gtHikayeIptal() { clearTimeout(gtHikayeZaman); }

// ================================================================ kart penceresine küçük eklemeler (çekirdek dosyası değişmez)
// Doğru cevapta "+3 🧩 Mantık" ödül rozeti (puan yalnız ilk doğru cevapta verilir; rozet de yalnız o zaman çıkar).
function gtKartIdBul(p) {
  const b = p.querySelector("h2"); if (!b) return null;
  const metin = b.textContent.trim();
  return KART_SIRA.find(id => metin === (KART_SIMGE[id] + " " + kartM(id, 0)).trim()) || null;
}
function gtKartPenceresiEkle(p) {
  if (p.classList.contains("gt-hazir")) return;
  p.classList.add("gt-hazir");
  const id = gtKartIdBul(p); if (!id) return;
  p.dataset.gtKart = id;
  let onceDogru = true;
  p.addEventListener("click", e => {   // yakalama evresi: çekirdek işlemeden önce kartın durumu
    const b = e.target.closest && e.target.closest(".ck-secenek"); if (!b) return;
    let d = null; try { d = CK.durum(); } catch (x) {}
    onceDogru = !!(d && d.kart && d.kart[id] && d.kart[id].d);
  }, true);
  p.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest(".ck-secenek");
    if (!b || !b.classList.contains("ck-dogru") || onceDogru || p.querySelector(".gt-kart-odul")) return;
    const bc = (CK.beceriler() || []).find(x => x.id === KART_BECERI[id]);
    const r = document.createElement("span"); r.className = "gt-kart-odul";
    r.textContent = "+3 " + (bc ? bc.simge + " " + bc.ad : "");
    const geri = p.querySelector(".ck-geri"); if (geri) { geri.append(" ", r); }
  });
}

// ================================================================ öğretmen / veli ekranı ekleri (TASARIM 3.3, Ek A: çekirdekte ogretmenEk kancası yok)
function gtAnahtar(simge, ad, acik, degis) {
  const b = document.createElement("button"); b.type = "button"; b.className = "ck-anahtar"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(!!acik));
  b.innerHTML = `<span class="ck-anahtar-simge" aria-hidden="true"></span><span class="ck-anahtar-ad"></span><span class="ck-anahtar-yuva" aria-hidden="true"><span class="ck-anahtar-top"></span></span>`;
  b.querySelector(".ck-anahtar-simge").textContent = simge; b.querySelector(".ck-anahtar-ad").textContent = ad;
  b.addEventListener("click", e => { e.stopPropagation(); const y = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(y)); CK.sesCal("dokun"); degis(y); });
  return b;
}
function gtOgretmenEkle(g) {
  if (g.querySelector(".ck-kapi") || g.querySelector(".gt-ogretmen")) return;
  const kutular = g.querySelectorAll(".ck-bolum-kutu"); if (!kutular.length) return;
  let d = null; try { d = CK.durum(); } catch (e) {}
  const kart = (d && d.kart) || {}, say = (d && d.sayac) || {};
  const s = document.createElement("section"); s.className = "ck-bolum-kutu gt-ogretmen";
  const h3 = document.createElement("h3"); h3.textContent = "🚂 " + t("ui.baslik"); s.appendChild(h3);
  // öğrenilen kavramlar: 👁 görüldü · ✓ sorusu doğru · ○ henüz görülmedi (renk tek başına bilgi taşımaz)
  const h4 = document.createElement("h4"); h4.className = "gt-og-alt"; h4.textContent = t("c3.kavramlar") + " · " + KART_SIRA.filter(id => kart[id]).length + "/" + KART_SIRA.length; s.appendChild(h4);
  const ul = document.createElement("ul"); ul.className = "gt-kavramlar";
  KART_SIRA.forEach(id => {
    const k = kart[id], dogru = !!(k && k.d), li = document.createElement("li");
    li.className = "gt-kavram" + (dogru ? " gt-dogru" : k ? "" : " gt-henuz");
    const durum = dogru ? "✓" : k ? "👁" : "○", durumAd = dogru ? t("c3.dogruldu") : k ? t("c3.goruldu") : t("c3.henuz");
    li.innerHTML = `<span class="gt-kavram-durum" role="img"></span><span class="gt-kavram-metin"><b></b><small></small></span>`;
    const ds = li.querySelector(".gt-kavram-durum"); ds.textContent = durum; ds.setAttribute("aria-label", durumAd); ds.title = durumAd;
    li.querySelector("b").textContent = KART_SIMGE[id] + " " + kartM(id, 0);
    li.querySelector("small").textContent = kartM(id, 7);
    ul.appendChild(li);
  });
  s.appendChild(ul);
  const tl = document.createElement("p"); tl.className = "gt-og-lejant"; tl.textContent = "✓ " + t("c3.dogruldu") + " · 👁 " + t("c3.goruldu") + " · ○ " + t("c3.henuz"); s.appendChild(tl);
  // sessiz vagonda ilk denemede kalkış oranı ve hikâyeler
  const sv = say.gtSessiz || 0, si = Math.min(sv, say.gtSessizIlk || 0);
  let yuzde = Math.round(100 * si / Math.max(1, sv)) + "%"; try { yuzde = new Intl.NumberFormat(DIL + "-u-nu-latn", { style: "percent" }).format(si / Math.max(1, sv)); } catch (e) {}
  const oran = sv ? si + "/" + sv + " · " + yuzde : "–";
  const satir = (simge, ad, deger) => { const p = document.createElement("p"); p.className = "gt-og-satir"; p.innerHTML = `<span aria-hidden="true"></span><span class="gt-og-ad"></span><b></b>`; p.children[0].textContent = simge; p.children[1].textContent = ad; p.children[2].textContent = deger; return p; };
  s.appendChild(satir("🤫", t("c3.sessizOran"), oran));
  s.appendChild(satir("💞", t("c3.hikayeler"), hikayeTamamSayi() + "/" + HIKAYELER.length));
  // İnternetten gerçek hava durumu (varsayılan açık; ek anahtara yazılır)
  const hk = document.createElement("div"); hk.className = "ck-ayarlar gt-og-ayar";
  hk.appendChild(gtAnahtar("🌦️", t("c3.gercekHava"), gtGercekHava(), y => { ekVeri.gercekHava = !!y; ekKaydet(); }));
  s.appendChild(hk);
  const not = document.createElement("p"); not.className = "ck-not gt-og-not"; not.textContent = t("c3.gercekHavaNot"); s.appendChild(not);
  // Yolcu adlarını çocuklar seçsin → oyunun Ayarlar kartı, "Ben seçeyim" seçili
  const ib = document.createElement("button"); ib.type = "button"; ib.className = "ck-dugme ck-ikincil ck-genis gt-og-isim"; ib.textContent = "✏️ " + t("c3.isimSec");
  ib.addEventListener("click", e => { e.stopPropagation(); CK.sesCal("dokun"); CK.kapat(); gtIsimSecAc(); });
  s.appendChild(ib);
  const son = kutular[kutular.length - 1];   // çekirdeğin "Ayarlar" kutusundan önce
  son.before(s);
  const giz = document.createElement("p"); giz.className = "gt-gizlilik"; giz.textContent = "🔒 " + t("c3.gizlilik");
  g.appendChild(giz);
}
function gtIsimSecAc() {
  if (typeof ayarlarAc !== "function") return;
  ayarlarAc();
  const r = document.querySelector('#ayarlar input[name="ay-mod"][value="ozel"]');
  if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
  const g = document.querySelector("#ay-liste input"); if (g) g.focus({ preventScroll: true });
}

// ================================================================ gerçek hava anahtarı (TASARIM 3.5)
const gtGercekHava = () => ekVeri.gercekHava !== false;
// ================================================================ oyunun ⚙️ Ayarlar kartına: 🔠 Görünüm (erişilebilirlik) ve 🎓 Öğretmen ekranı
(function () {
  const kart = document.querySelector("#ayarlar .ayar-kart"); if (!kart) return;
  const ek = document.createElement("div"); ek.className = "ay-ek";
  ek.innerHTML = `<button type="button" class="ikincil" id="ay-gorunum"></button><button type="button" class="ikincil" id="ay-ogretmen"></button>`;
  const h2 = kart.querySelector("h2"); if (h2) h2.after(ek); else kart.prepend(ek);
  const ac = ekran => { try { CK.sesCal("dokun"); } catch (e) {} document.getElementById("ayarlar").classList.add("gizli"); cekirdekAc(ekran); };
  ek.querySelector("#ay-gorunum").onclick = () => ac("ayarlar");
  ek.querySelector("#ay-ogretmen").onclick = () => ac("ogretmen");
  window.gtAyarEkYaz = () => {
    ek.querySelector("#ay-gorunum").textContent = "🔠 " + t("c3.gorunum");
    ek.querySelector("#ay-ogretmen").textContent = "🎓 " + CK.metin("ogretmen");
  };
  const asil = window.ayarlarAc;
  window.ayarlarAc = () => { asil(); window.gtAyarEkYaz(); };
})();

// ================================================================ erişilebilirlik: ayar değişince yeniden ölç (büyük yazı)
(function () {
  const kok = document.documentElement;
  let onceki = kok.className;
  new MutationObserver(() => {
    const simdi = kok.className; if (simdi === onceki) return;
    const deg = a => kok.classList.contains(a) !== (" " + onceki + " ").includes(" " + a + " ");
    onceki = simdi;
    if (deg("ck-buyuk-yazi") || deg("ck-renk-koru") || deg("ck-yuksek-karsitlik")) { if (bolum) { ciz(); olcekle(); } }
    if (deg("ck-az-hareket")) { const v = document.getElementById("vagon"); if (v) v.style.transform = ""; }
  }).observe(kok, { attributes: true, attributeFilter: ["class"] });
})();
// Tuval yazıları için ölçek (büyük yazı açıkken bilgi taşıyan tuval yazıları büyür)
const gtTuvalYazi = () => { try { return CK.ayar("buyukYazi") ? 1.2 : 1; } catch (e) { return 1; } };

window.gtBeceriHesapla = gtBeceriHesapla;

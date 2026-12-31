"use strict";
// Eğitim · Örnek oynanış
// Önceden yazılmış kısa bir mesaiyi, ekranda bir parmak imleci ve altyazılarla gerçek oyunun içinde oynatır.
// Süre ve sabır donar, hava hep güneşli; oyuncunun kaydına, defterine ve hikâyelerine hiçbir şey yazmaz.

(function () {
  // Elle hazırlanmış tahta (hücre no = satır × 5 + sütun):
  //   26+27 susam → simit · 21+22 simit → açma · 17+22 açma → poğaça tepsisi
  const TAHTA = { 26: 1, 27: 1, 21: 2, 22: 2, 17: 3, 2: 1, 6: 2, 9: 1, 11: 1, 13: 3, 15: 1, 29: 2 };

  // Senaryo adımları: yazi · bekle(s) · tasi(a → hucre | musteri) · gelsin(slot) · musteriBekle(slot) · varis
  const SENARYO = [
    { tur: "yazi", k: "d.0" },
    { tur: "bekle", s: 2.2 },
    { tur: "yazi", k: "d.1" },
    { tur: "tasi", a: 26, hucre: 27 },
    { tur: "yazi", k: "d.2" },
    { tur: "bekle", s: 2.0 },
    { tur: "musteriBekle", slot: 0 },
    { tur: "yazi", k: "d.3" },
    { tur: "bekle", s: 1.0 },
    { tur: "tasi", a: 27, musteri: 0 },
    { tur: "yazi", k: "d.4" },
    { tur: "gelsin", slot: 2 },
    { tur: "bekle", s: 2.0 },
    { tur: "yazi", k: "d.5" },
    { tur: "tasi", a: 21, hucre: 22 },
    { tur: "bekle", s: .6 },
    { tur: "yazi", k: "d.6" },
    { tur: "tasi", a: 17, hucre: 22 },
    { tur: "musteriBekle", slot: 2 },
    { tur: "yazi", k: "d.7" },
    { tur: "bekle", s: 1.6 },
    { tur: "tasi", a: 22, musteri: 2 },
    { tur: "bekle", s: 1.0 },
    { tur: "yazi", k: "d.8" },
    { tur: "bekle", s: 2.6 },
    { tur: "varis" },
  ];

  const yazi = document.getElementById("egitim-yazi");
  const el = document.getElementById("el-imleci");
  const HIZ = 480;   // piksel / sn
  let adim = 0, sure = 0, evre = null, imlec = { x: 0, y: 0 }, calisiyor = false, sonYazi = null;

  function yaziGoster(k) {
    sonYazi = k; yazi.textContent = t(k); yazi.classList.remove("gizli");
    yazi.classList.remove("yeni"); void yazi.offsetWidth; yazi.classList.add("yeni");
  }
  function imlecKoy() { el.style.left = imlec.x + "px"; el.style.top = imlec.y + "px"; }
  function merkez(e) { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  // imleci hedefe doğru sabit hızla götür; vardıysa true
  function yuru(h, dt, carpan = 1) {
    const dx = h.x - imlec.x, dy = h.y - imlec.y, d = Math.hypot(dx, dy), a = HIZ * carpan * dt;
    if (d <= a) { imlec.x = h.x; imlec.y = h.y; imlecKoy(); return true; }
    imlec.x += dx / d * a; imlec.y += dy / d * a; imlecKoy(); return false;
  }
  // imlecin (sayfa) konumunu tuval koordinatına çevir: sürüklenen ürünü tuval çizer
  function tutGuncelle() { const r = tuval.getBoundingClientRect(); tut.x = imlec.x - r.left; tut.y = imlec.y - r.top; }
  const sonraki = () => { adim++; sure = 0; evre = null; };

  function nevin(x) {
    const D = MUDAVIMLER.nevin, m = yeniMusteri(2, 4, D.gorunus, "nevin", D.sabir);
    m.x = x; m.soz = t("s.nevin.0");
    return m;
  }

  function guncelle(dt) {
    if (!calisiyor) return;
    const a = SENARYO[adim];
    if (!a) return;
    sure += dt;
    switch (a.tur) {
      case "yazi": yaziGoster(a.k); sonraki(); break;
      case "bekle": if (sure >= a.s) sonraki(); break;
      case "gelsin": musteriler[a.slot] = nevin(-90); sonraki(); break;
      case "musteriBekle": { const m = musteriler[a.slot]; if (!m || m.durum === "bekle") sonraki(); break; }
      case "tasi": {
        if (!evre) evre = { ad: "git", t: 0 };
        if (evre.ad === "git") {
          if (!tahta[a.a]) { sonraki(); break; }
          if (yuru(hucreEkran(a.a), dt)) { evre.ad = "tut"; evre.t = 0; el.classList.add("bas"); }
        } else if (evre.ad === "tut") {
          evre.t += dt;
          if (evre.t > .3) { tut = { i: a.a, x: 0, y: 0, x0: 0, y0: 0, surukle: true }; tutGuncelle(); ton(620, .05, "triangle", .03); evre.ad = "surukle"; }
        } else if (evre.ad === "surukle") {
          const h = a.musteri != null ? musteriEkran(a.musteri) : hucreEkran(a.hucre);
          if (!h) { tut = null; el.classList.remove("bas"); sonraki(); break; }
          const vardi = yuru(h, dt, .7); tutGuncelle();
          if (vardi) { evre.ad = "birak"; evre.t = 0; }
        } else if (evre.ad === "birak") {
          evre.t += dt;
          if (evre.t > .2) {
            tut = null; el.classList.remove("bas");
            birakUygula(a.a, a.musteri != null ? { musteri: a.musteri } : { hucre: a.hucre });
            evre.ad = "son"; evre.t = 0;
          }
        } else if ((evre.t += dt) > .55) sonraki();
        break;
      }
      case "varis": {
        if (!evre) { evre = { ad: "bekle", t: 0 }; ozetAc(true); yaziGoster("d.son"); }
        evre.t += dt;
        const b = document.getElementById("b-sonraki");
        if (evre.ad === "bekle" && evre.t > 6) { evre.ad = "git"; b.scrollIntoView({ block: "nearest" }); }
        if (evre.ad === "git" && yuru(merkez(b), dt)) { evre.ad = "bas"; evre.t = 0; el.classList.add("bas"); }
        if (evre.ad === "bas" && evre.t > .35) window.ornekOynanisKapat();
        break;
      }
    }
  }

  // Örnek mesainin özeti: Nevin'in hikâyesinin ilk adımı (kayda yazılmadan)
  function ozetAc(anim) {
    const M = mesai || {};
    const s = { no: 0, mahalle: "balat", musteri: M.musteri || 2, kazanc: M.kazanc || 0, bahsis: M.bahsis || 0, kalp: M.kalp || 3, kacan: 0,
      yildiz: [true, true, true], hedef: { musteri: 2, para: 10 }, cay: 0, seriCay: false, yeniMahalle: null,
      hikaye: { id: "nevin", adim: 0 }, soz: null, mudavimGitti: null, rekor: false, yorum: null };
    ozetGoster(s, anim);
    $("ozet-ust").textContent = t("ui.ornekMesai") + " · " + t("m.balat.baslik");
    const not = document.createElement("div"); not.className = "soz-satir replik"; not.style.animationDelay = anim ? "5.8s" : "0s";
    not.textContent = t("ui.ornekNot"); $("ozet-hikaye").appendChild(not);
    $("b-sonraki").textContent = t("ui.kendin");
    document.body.classList.add("demo-son");
  }

  const nesne = {
    guncelle,
    ozetYenile() { ozetAc(false); },
    dilYenile() { if (sonYazi) yazi.textContent = t(sonYazi); },
  };

  window.ornekOynanisBaslat = function () {
    adim = 0; sure = 0; evre = null; sonYazi = null;
    demo = nesne;
    document.body.classList.add("demo");
    ["giris", "hazir", "ozet", "mola", "defter", "dil-liste"].forEach(id => $(id).classList.add("gizli"));
    mahalle = "balat";
    mesai = { ilk: false, kalan: MESAI_SURE, top: MESAI_SURE, gecen: 0, kazanc: 0, bahsis: 0, musteri: 0, kalp: 0, kacan: 0, hata: 0, seri: 0, seriOdul: false,
      cayKullanildi: false, firin: 99, sonrakiMusteri: 99, sonOn: false, sonSaniye: 99, mudavim: null, mudavimSonuc: null, yeniTanis: [], servisIpucu: true };
    tahta = new Array(30).fill(null);
    Object.entries(TAHTA).forEach(([i, s]) => tahta[+i] = { s, pop: 0, dus: 0 });
    const ilk = yeniMusteri(0, 2, rastgeleGorunus(rastgele(42)), null, 1); ilk.x = -60;
    musteriler = [ilk, null, null]; gidenler = []; secili = -1; tut = null; efektler = []; ipucuVurgu = null; cayAnim = 0; sozGizle();
    durum = "oyun";
    havaIstek++;   // yolda olan gerçek hava cevabı örneği bozmasın
    havaUygula({ tur: "acik", gunduz: true, derece: null, gercek: false, yer: "Balat" });
    ustYaz(); hudYaz(); cayGoster(); arkaYenile();
    sesVapur(.1);
    const r = tuval.getBoundingClientRect();
    imlec = { x: r.left + r.width * .82, y: r.top + r.height * .45 };
    imlecKoy(); el.classList.remove("gizli"); el.classList.remove("bas");
    calisiyor = true;
  };

  window.ornekOynanisKapat = function () {
    calisiyor = false; demo = null; tut = null; sonYazi = null;
    document.body.classList.remove("demo", "demo-son");
    el.classList.add("gizli"); el.classList.remove("bas"); yazi.classList.add("gizli");
    $("ozet").classList.add("gizli"); $("b-sonraki").textContent = t("ui.sonrakiMesai");
    girisSahne();
    havaAyarla(MAHALLELER[mahalle].hava);
  };

  window.ornekOynanisIleri = dt => guncelle(dt);   // test için: senaryoyu ileri sar
  document.getElementById("b-ornek").onclick = () => { sesBaslat(); window.ornekOynanisBaslat(); };
  document.getElementById("b-ornek-gec").onclick = () => window.ornekOynanisKapat();
})();

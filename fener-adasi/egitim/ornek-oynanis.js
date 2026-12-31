"use strict";
// Fener Adası · Örnek oynanış
// Gerçek oyun motorunda kısa, elle çizilmiş bir bölümü bir el imleci ve altyazılarla kendi kendine oynatır.
// Kayda (ilerleme, ada, yağ, yıldız) hiçbir şey yazmaz: gemilerin bıraktığı hediyeler geçici demoEk listesine düşer.

(function () {
  // 5×6 örnek bölüm: fener doğuya bakar; iki dönen ayna, bir kaya, iki gemi (hedef: 2 dokunuş)
  const HARITA = [
    ".....",
    "S./#.",
    ".....",
    "..S..",
    ">.\\..",
    ".....",
  ];
  // Senaryo adımları — yazi: altyazı · bekle: s saniye · dokun: el imleci i hücresine gider ve dokunur
  // kazan: bütün gemiler aydınlanana dek bekle · kart: kutlama bitip kart açılana dek bekle
  const SENARYO = [
    { tur: "yazi", metin: "d.0" }, { tur: "bekle", s: 2.4 },
    { tur: "yazi", metin: "d.1" }, { tur: "bekle", s: 2.8 },
    { tur: "yazi", metin: "d.2" }, { tur: "dokun", i: 22 }, { tur: "bekle", s: 1.5 },
    { tur: "yazi", metin: "d.3" }, { tur: "bekle", s: 2.2 },
    { tur: "yazi", metin: "d.4" }, { tur: "dokun", i: 7 },
    { tur: "kazan" },
    { tur: "yazi", metin: "d.5" }, { tur: "bekle", s: 2.3 },
    { tur: "yazi", metin: "d.6" }, { tur: "kart" },
  ];
  const SON_SURE = 8;   // kart açıldıktan sonra kendiliğinden girişe dönüş (sn)

  const $ = id => document.getElementById(id);
  const yazi = $("egitim-yazi"), imlec = $("el-imleci");
  let adim = 0, sure = 0, yaziAnahtar = "", el = null, kartAcik = false, sonSure = 0, kapandi = false;

  function yaziGoster(a) {
    yaziAnahtar = a;
    yazi.textContent = t(a);
    yazi.classList.remove("gizli", "yeni"); void yazi.offsetWidth; yazi.classList.add("yeni");
  }
  function sonraki() { adim++; sure = 0; el.evre = ""; }

  // el imleci: hedefe yumuşakça süzülür (ekran koordinatı), parmak ucu tam (x, y) noktasında
  function imlecGit(hx, hy, dt, hiz) {
    const dx = hx - el.x, dy = hy - el.y, d = Math.hypot(dx, dy), a = Math.min(d, Math.max(90, d * hiz) * dt);
    if (d > .5) { el.x += dx / d * a; el.y += dy / d * a; }
    return d <= 1.5;
  }
  function imlecCiz() {
    if (el.gor <= .01) { imlec.classList.add("gizli"); return; }
    imlec.classList.remove("gizli");
    imlec.style.left = el.x + "px"; imlec.style.top = el.y + "px"; imlec.style.opacity = el.gor.toFixed(2);
    imlec.classList.toggle("bas", el.bas);
  }

  const nesne = {
    guncelle(dt) {
      if (kapandi) return;
      sure += dt;
      const a = SENARYO[adim];
      if (kartAcik) {
        // kart açık: biraz okuma süresi, sonra el "Kendin oyna"yı gösterir (basmaz); dokunulmazsa girişe dön
        sonSure += dt;
        const b = $("b-sonraki").getBoundingClientRect();
        if (sonSure > 2.6 && b.width) { el.gor = Math.min(1, el.gor + dt * 3); imlecGit(b.left + b.width * .5, b.top + b.height * .55, dt, 3); el.bas = false; }
        imlecCiz();
        if (sonSure >= SON_SURE) bitir(false);
        return;
      }
      if (!a) { imlecCiz(); return; }
      switch (a.tur) {
        case "yazi": yaziGoster(a.metin); sonraki(); break;
        case "bekle": el.gor = Math.max(0, el.gor - dt * 2); if (sure >= a.s) sonraki(); break;
        case "dokun": {
          const m = hucreEkran(a.i);
          el.gor = Math.min(1, el.gor + dt * 3);
          if (!el.evre) el.evre = "git";
          if (el.evre === "git") { if (imlecGit(m.x, m.y, dt, 3.2) && sure > .9) { el.evre = "bas"; sure = 0; } }
          else if (el.evre === "bas") {
            el.x = m.x; el.y = m.y; el.bas = true;
            if (sure > .28 && !el.dokundu) { el.dokundu = true; dokun(a.i); }
            if (sure > .5) { el.bas = false; el.dokundu = false; sonraki(); }
          }
          break;
        }
        case "kazan": el.gor = Math.max(0, el.gor - dt * 2); if (bitti) sonraki(); break;
        case "kart": el.gor = Math.max(0, el.gor - dt * 2); break;   // varis() çağrılınca kart açılır
      }
      imlecCiz();
    },
    // kutlama bitti: oyunun kazanma kartını örnek bölüme göre doldur
    varis() {
      kartAcik = true; sonSure = 0;
      yazi.classList.add("gizli"); yaziAnahtar = "";
      kartCiz(); kartUyarla();
      $("kazandi").classList.remove("gizli");
    },
    dilYenile() {
      if (yaziAnahtar && !yazi.classList.contains("gizli")) yazi.textContent = t(yaziAnahtar);
      if (kartAcik) kartUyarla();
    },
  };
  // kartCiz'in yazdığı oyun kartının üzerine örnek bölüm metinleri
  function kartUyarla() {
    $("kazandi-baslik").textContent = t("ui.ornekVaris");
    $("kazandi-hamle").textContent = t("ui.ornekNot");
    const y = $("kazandi-yag"); y.textContent = t("d.son"); y.classList.remove("gizli");
    $("b-mektup").classList.add("gizli");
    $("b-kart-paylas").classList.add("gizli");
    $("b-sonraki").textContent = t("ui.kendin");
  }

  // oyna = true → doğrudan oyuna başla ("Kendin oyna"); değilse giriş ekranına dön
  function bitir(oyna) {
    if (kapandi) return;
    kapandi = true;
    window.ornekOynanisKapat(oyna);
  }

  window.ornekOynanisBaslat = function () {
    sesBaslat();
    adim = 0; sure = 0; yaziAnahtar = ""; kartAcik = false; sonSure = 0; kapandi = false;
    el = { x: innerWidth * .82, y: innerHeight * .8, gor: 0, bas: false, evre: "", dokundu: false };
    ["giris", "album", "mektup", "dil-liste", "kazandi"].forEach(k => $(k).classList.add("gizli"));
    document.body.classList.add("demo");
    demo = nesne; demoEk = [];
    bolumBaslat(0, haritaOku(HARITA, 0));
  };

  window.ornekOynanisKapat = function (oyna) {
    if (!demo) return;
    kapandi = true;
    demo = null; demoEk = [];
    document.body.classList.remove("demo");
    yazi.classList.add("gizli"); imlec.classList.add("gizli"); imlec.classList.remove("bas");
    $("kazandi").classList.add("gizli"); $("b-kart-paylas").classList.remove("gizli");
    $("b-sonraki").textContent = t("ui.sonraki");
    if (oyna) {
      // kayıttaki bölümden gerçek oyuna geç (öğretici balonlar burada gösterilir)
      $("giris").classList.add("gizli");
      bolumBaslat(kayit.seviye);
    } else {
      $("giris").classList.remove("gizli");
      bolum = bolumUret(kayit.seviye); bolumBaslat(kayit.seviye, bolum);   // girişin arkasında hazır dursun
    }
    girisGuncelle();
  };

  $("b-ornek").onclick = () => window.ornekOynanisBaslat();
  $("b-ornek-gec").onclick = () => bitir(false);
})();

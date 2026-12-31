"use strict";
// Eğitim · Örnek oynanış
// Önceden yazılmış bir seferi, ekranda bir parmak imleci ve altyazılarla gerçek oyunun içinde oynatır.
// Oyuncunun ilerlemesine, defterine ve hikâyelerine hiçbir şey yazmaz.

(function () {
  // Elle tasarlanmış örnek vagon (8 koltuk):
  //   sıra 0:  0  1 | 2  3      sol masa: 0 1 4 5
  //   sıra 1:  4  5 | 6  7      sağ masa: 2 3 6 7
  function ornekBolum() {
    const hikaye = HIKAYELER.find(h => h.id === "selim-defne");
    return {
      no: 0, koltukSayi: 8, siraSayi: 2, hikaye,
      yolcular: ["elif", "hakan", "riza", "defne", "selim"],
      istekler: {
        elif: [{ tur: "cam" }],
        hakan: [{ tur: "uzak", hedef: "riza" }],
        riza: [{ tur: "koridor" }],
        defne: [{ tur: "cam" }],
        selim: [{ tur: "karsi", hedef: "riza" }],
      },
      cozum: { elif: 0, hakan: 1, riza: 2, defne: 7, selim: 6 },
    };
  }

  // Senaryo adımları:
  //  yazi · bekle(s) · dokun(yolcu) · tasi(yolcu, koltuk) · varis (kart açılınca bekle ve devam et)
  const SENARYO = [
    { tur: "yazi", k: "d.0" },
    { tur: "bekle", s: 1.8 },
    { tur: "yazi", k: "d.1" },
    { tur: "dokun", yolcu: "elif" },
    { tur: "bekle", s: 1.6 },
    { tur: "yazi", k: "d.2" },
    { tur: "tasi", yolcu: "elif", koltuk: 0 },
    { tur: "yazi", k: "d.3" },
    { tur: "bekle", s: 1.4 },
    { tur: "yazi", k: "d.4" },
    { tur: "tasi", yolcu: "hakan", koltuk: 1 },
    { tur: "yazi", k: "d.5" },
    { tur: "tasi", yolcu: "riza", koltuk: 5 },
    { tur: "yazi", k: "d.6" },
    { tur: "dokun", yolcu: "hakan" },
    { tur: "bekle", s: 2.0 },
    { tur: "yazi", k: "d.7" },
    { tur: "tasi", yolcu: "riza", koltuk: 2 },
    { tur: "yazi", k: "d.8" },
    { tur: "bekle", s: 1.3 },
    { tur: "yazi", k: "d.9" },
    { tur: "tasi", yolcu: "defne", koltuk: 7 },
    { tur: "yazi", k: "d.10" },
    { tur: "tasi", yolcu: "selim", koltuk: 6 },
    { tur: "yazi", k: "d.11" },
    { tur: "varis" },
  ];

  const yazi = document.getElementById("egitim-yazi");
  const el = document.getElementById("el-imleci");
  const HIZ = 520;   // piksel / sn
  let adim = 0, sure = 0, durum = null, imlec = { x: 0, y: 0 }, hayalet = null, varisAcik = false, calisiyor = false, son = 0;

  function yaziGoster(m) {
    yazi.textContent = m; yazi.classList.remove("gizli");
    yazi.classList.remove("yeni"); void yazi.offsetWidth; yazi.classList.add("yeni");
  }
  function imlecKoy() { el.style.left = imlec.x + "px"; el.style.top = imlec.y + "px"; }
  function merkez(e) { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function yolcuElBul(y) { return document.querySelector(`.yolcu[data-yolcu="${y}"]`); }
  function koltukElBul(s) { return document.querySelector(`.koltuk[data-koltuk="${s}"]`); }
  // imleci hedefe doğru sabit hızla götür; vardıysa true
  function yuru(h, dt, carpan = 1) {
    const dx = h.x - imlec.x, dy = h.y - imlec.y, d = Math.hypot(dx, dy), a = HIZ * carpan * dt;
    if (d <= a) { imlec.x = h.x; imlec.y = h.y; imlecKoy(); return true; }
    imlec.x += dx / d * a; imlec.y += dy / d * a; imlecKoy(); return false;
  }
  const sonraki = () => { adim++; sure = 0; durum = null; };

  function kare(t) {
    if (!calisiyor) return;
    const dt = Math.min(.05, (t - son) / 1000); son = t;
    guncelle(dt);
    requestAnimationFrame(kare);
  }

  function guncelle(dt) {
    const a = SENARYO[adim];
    if (!a) return;
    sure += dt;
    switch (a.tur) {
      case "yazi": yaziGoster(t(a.k)); sonraki(); break;
      case "bekle": if (sure >= a.s) sonraki(); break;
      case "dokun": {
        if (!durum) durum = { evre: "git", t: 0 };
        const e = yolcuElBul(a.yolcu); if (!e) { sonraki(); break; }
        if (durum.evre === "git") { if (yuru(merkez(e), dt)) { durum.evre = "bas"; durum.t = 0; el.classList.add("bas"); } }
        else { durum.t += dt; if (durum.t > .3) { el.classList.remove("bas"); secili = a.yolcu; ciz(); ton(700, .06, "triangle", .04); sonraki(); } }
        break;
      }
      case "tasi": {
        if (!durum) durum = { evre: "git", t: 0 };
        if (durum.evre === "git") {
          const e = yolcuElBul(a.yolcu); if (!e) { sonraki(); break; }
          if (yuru(merkez(e), dt)) { durum.evre = "tut"; durum.t = 0; el.classList.add("bas"); }
        } else if (durum.evre === "tut") {
          durum.t += dt;
          if (durum.t > .3) {
            hayalet = yolcuEl(a.yolcu); hayalet.classList.add("surukle"); document.body.appendChild(hayalet);
            secili = a.yolcu; bilgiCiz();
            durum.evre = "surukle";
          }
        } else if (durum.evre === "surukle") {
          const k = koltukElBul(a.koltuk);
          const vardi = yuru(merkez(k), dt, .75);
          hayalet.style.left = imlec.x + "px"; hayalet.style.top = imlec.y + "px";
          document.querySelectorAll(".hedef").forEach(x => x.classList.remove("hedef"));
          const altta = document.elementFromPoint(imlec.x, imlec.y);
          const kh = altta && altta.closest(".koltuk"); if (kh) kh.classList.add("hedef");
          if (vardi) { durum.evre = "birak"; durum.t = 0; }
        } else if (durum.evre === "birak") {
          durum.t += dt;
          if (durum.t > .2) {
            document.querySelectorAll(".hedef").forEach(x => x.classList.remove("hedef"));
            hayalet.remove(); hayalet = null; el.classList.remove("bas");
            birak(a.yolcu, koltukElBul(a.koltuk));
            durum.evre = "bekle"; durum.t = 0;
          }
        } else if (durum.t += dt, durum.t > .6) sonraki();
        break;
      }
      case "varis": {
        if (!durum) durum = { evre: "bekle", t: 0 };
        if (!varisAcik) break;
        durum.t += dt;
        const b = document.getElementById("b-devam");
        if (durum.evre === "bekle" && durum.t > 6) durum.evre = "git";
        if (durum.evre === "git" && yuru(merkez(b), dt)) { durum.evre = "bas"; durum.t = 0; el.classList.add("bas"); }
        if (durum.evre === "bas" && durum.t > .35) { window.ornekOynanisKapat(); }
        break;
      }
    }
  }

  const nesne = {
    // oyun varış kartını açmak istediğinde çağrılır: hikâyenin ilk sahnesini kayda yazmadan göster
    varis() {
      const h = HIKAYELER.find(x => x.id === "selim-defne");
      $("varis-ust").textContent = t("ui.ornekVaris");
      $("varis-ad").textContent = "Gebze";
      const kutu = $("varis-hikaye");
      kutu.innerHTML = `<div class="hikaye-baslik">💞 ${t(`h.${h.id}.baslik`)} · 1/${h.adimlar.length}</div>`;
      h.adimlar[0].forEach(([kim], i) => {
        const k = KARAKTERLER[kim];
        const d = document.createElement("div"); d.className = "replik"; d.style.animationDelay = (0.25 + i * 0.7) + "s";
        d.innerHTML = `<span class="yuz">${portreHtml(kim, "normal")}</span><div class="balon"><b>${t(`k.${kim}.ad`)}</b>${t(`h.${h.id}.0.${i}`)}</div>`;
        kutu.appendChild(d);
      });
      const not = document.createElement("div"); not.className = "soz replik"; not.style.animationDelay = "2.6s";
      not.textContent = t("ui.ornekNot"); kutu.appendChild(not);
      $("b-devam").textContent = t("ui.kendin");
      $("varis").classList.remove("gizli");
      yaziGoster(t("d.son"));
      varisAcik = true;
    },
  };

  window.ornekOynanisBaslat = function () {
    adim = 0; sure = 0; durum = null; varisAcik = false;
    demo = nesne;
    document.body.classList.add("demo");
    $("giris").classList.add("gizli");
    bolumBaslat(0, ornekBolum());
    const r = document.getElementById("uygulama").getBoundingClientRect();
    imlec = { x: r.left + r.width * .8, y: r.top + r.height * .45 };
    imlecKoy(); el.classList.remove("gizli");
    calisiyor = true; son = performance.now(); requestAnimationFrame(kare);
  };

  window.ornekOynanisKapat = function () {
    calisiyor = false; demo = null;
    if (hayalet) { hayalet.remove(); hayalet = null; }
    document.body.classList.remove("demo");
    el.classList.add("gizli"); el.classList.remove("bas"); yazi.classList.add("gizli");
    $("varis").classList.add("gizli"); $("varis-ust").textContent = t("ui.sonraki"); $("b-devam").textContent = t("ui.devam");
    hizHedef = 1;
    bolum = bolumUret(kayit.seviye); yer = {}; secili = null; bitti = false; ciz(); olcekle();
    $("giris").classList.remove("gizli");
  };

  window.ornekOynanisIleri = dt => guncelle(dt);   // test için: senaryoyu ileri sar
  document.getElementById("b-ornek").onclick = () => { sesBaslat(); window.ornekOynanisBaslat(); };
  document.getElementById("b-ornek-gec").onclick = () => window.ornekOynanisKapat();
})();

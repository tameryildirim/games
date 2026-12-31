(function () {
  var kok = document.documentElement, td = document.getElementById("temaDugme");
  function tema(t) { kok.dataset.tema = t; if (td) td.textContent = t === "koyu" ? "☀️" : "🌙"; }
  tema(kok.dataset.tema === "koyu" ? "koyu" : "acik");
  if (td) td.addEventListener("click", function () {
    var t = kok.dataset.tema === "koyu" ? "acik" : "koyu"; tema(t);
    try { localStorage.setItem("zb-tema", t); } catch (e) {}
  });

  /* çerez tercihi */
  function cerez(ad) { var m = document.cookie.match("(?:^|; )" + ad + "=([^;]*)"); return m ? m[1] : null; }
  var bant = document.getElementById("cerezBandi");
  function gonder(yol, veri) {
    return fetch(yol, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(veri), keepalive: true, credentials: "same-origin" });
  }
  function ekranBilgisi() {
    if (cerez("zb_onay") !== "1") return;
    var zd = ""; try { zd = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    gonder("/api/ekran", { g: screen.width, y: screen.height, zd: zd });
  }
  if (bant) {
    if (cerez("zb_onay") === null) bant.classList.add("acik");
    bant.addEventListener("click", function (e) {
      var b = e.target.closest("[data-onay]"); if (!b) return;
      var kabul = b.dataset.onay === "1";
      gonder("/api/onay", { kabul: kabul }).then(function () { bant.classList.remove("acik"); if (kabul) { fetch(location.href, { credentials: "same-origin" }); setTimeout(ekranBilgisi, 400); } });
    });
    var ca = document.getElementById("cerezAyar");
    if (ca) ca.addEventListener("click", function (e) { e.preventDefault(); bant.classList.add("acik"); });
  }
  ekranBilgisi();

  /* seviye sekmeleri + beceri süzgeci */
  var sekmeler = document.getElementById("sekmeler");
  if (!sekmeler) return;
  var seviye = "basit", beceri = "hepsi";
  var kartlar = [].slice.call(document.querySelectorAll("#izgara [data-seviye]"));
  var notlar = {
    basit: "<b>Basit seviye:</b> ortaokul ve lise öğrencileri için. Kısa bölümler, anlaşılır kurallar, yavaş yükselen zorluk. İlk kez oynayanlar için ideal.",
    orta: "<b>Orta seviye:</b> basit oyunları bitirenler için. Daha uzun düşünmeyi, birden fazla kuralı bir arada tutmayı gerektirir.",
    gelismis: "<b>Gelişmiş seviye:</b> daha kapsamlı ve derin oyunlar. Uzun soluklu stratejiler, zengin sistemler ve ciddi zihin egzersizi."
  };
  function ciz() {
    var oyunVar = 0, gorunen = 0;
    kartlar.forEach(function (k) {
      var s = k.dataset.seviye;
      if (k.classList.contains("yakinda")) { k.classList.toggle("gizle", s !== seviye || (document.querySelector('#izgara .kart[data-seviye="' + seviye + '"]:not(.yakinda)') !== null)); return; }
      var uygun = s === seviye;
      if (uygun) oyunVar++;
      var goster = uygun && (beceri === "hepsi" || (k.dataset.beceri || "").split(" ").indexOf(beceri) > -1);
      if (goster) gorunen++;
      k.classList.toggle("gizle", !goster);
    });
    var bos = document.getElementById("bosSonuc");
    if (bos) bos.classList.toggle("gizle", !(oyunVar > 0 && gorunen === 0));
    document.getElementById("filtre").style.display = oyunVar ? "flex" : "none";
    document.getElementById("seviyeNot").innerHTML = notlar[seviye];
  }
  function sec(s, odak) {
    seviye = s; beceri = "hepsi";
    [].forEach.call(sekmeler.querySelectorAll(".sekme"), function (b) { var a = b.dataset.seviye === s; b.setAttribute("aria-selected", a); b.tabIndex = a ? 0 : -1; if (a && odak) b.focus(); });
    [].forEach.call(document.querySelectorAll(".fil"), function (b) { b.setAttribute("aria-pressed", b.dataset.b === "hepsi"); });
    ciz();
  }
  sekmeler.addEventListener("click", function (e) { var b = e.target.closest(".sekme"); if (b) sec(b.dataset.seviye); });
  sekmeler.addEventListener("keydown", function (e) {
    var sira = ["basit", "orta", "gelismis"], i = sira.indexOf(seviye);
    if (e.key === "ArrowRight") sec(sira[(i + 1) % 3], true);
    if (e.key === "ArrowLeft") sec(sira[(i + 2) % 3], true);
  });
  document.getElementById("filtre").addEventListener("click", function (e) {
    var b = e.target.closest(".fil"); if (!b) return; beceri = b.dataset.b;
    [].forEach.call(document.querySelectorAll(".fil"), function (x) { x.setAttribute("aria-pressed", x === b); }); ciz();
  });
  var h = location.hash.replace("#", "");
  sec(h === "seviye-orta" ? "orta" : h === "seviye-gelismis" ? "gelismis" : "basit");
})();

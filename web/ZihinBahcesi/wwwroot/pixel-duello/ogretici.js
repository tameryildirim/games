"use strict";
// Pixel Düello · öğretici: adım adım "Nasıl oynanır?" ekranı, her bulmaca türü için otomatik oynayan örnek oynanış (parmak imleci,
// altyazı, Atla / Tekrar izle), ilk açılışta bir kez öneri ve ilk turda bağlama duyarlı kısa balonlar.
// Oyuncunun kaydına yalnız "görüldü" işaretleri (S.gor) yazılır; örnek oynanış gerçek bulmaca motoru (DBULMACA) üzerinde çalışır.
(function () {
  const D = window.DUELLO;
  if (!D) return;
  const B = D.B, S = () => D.S(), t = (k, v) => D.t(k, v), esc = D.esc, $ = id => document.getElementById(id);
  const TIPLER = ["sayi", "esles", "dizi", "sira"];
  const IPTAL = { iptal: true };
  let nesil = 0, hiz = 1;
  const bekle = ms => new Promise(r => setTimeout(r, Math.max(1, ms / hiz)));
  const dilTur = tip => t("t_" + tip);
  const seedOf = tip => 7000 + TIPLER.indexOf(tip) * 131;

  // ---------------------------------------------------------------- Nasıl oynanır? (7 sayfa)
  const SAYFA = ["amac", "sayi", "esles", "dizi", "sira", "mod", "hata"];
  let sayfa = 0;

  function gorselTahta(tip) {   // gerçek tahta çizimi, hazır bir durumda (öğretici resmi)
    const p = B.uret(tip, seedOf(tip), 0), s = B.yeni(p);
    if (tip === "sayi") { const a = p.adimlar[0], c = a.cozum || []; s.secili = c.slice(0, Math.max(0, c.length - 1)); }
    else if (tip === "esles") { const gor = {}; let i1 = 0, i2 = 1; p.deste.forEach((d, i) => { if (gor[d] === undefined) gor[d] = i; else if (!i2 || i2 === 1) { i1 = gor[d]; i2 = i; } }); s.acik = [i1, i2]; }
    else if (tip === "sira") { s.sonraki = 3; }
    return `<div class="tahta tut-tahta" aria-hidden="true"><div class="ic">${D.tahtaHtml(0, p, s)}</div></div>`;
  }
  function gorselAmac() {
    return `<div class="tut-vs" aria-hidden="true"><span class="a1">🔵 ${esc(t("sen"))}</span><b>⚔</b><span class="a2">🟠 ${esc(t("rakip"))}</span></div>` +
      `<div class="tut-hp" aria-hidden="true"><i style="--w:100%"></i><i class="r" style="--w:45%"></i></div>`;
  }
  function sayfaHtml() {
    const id = SAYFA[sayfa], son = sayfa === SAYFA.length - 1, ilk = sayfa === 0;
    let govde = "";
    if (id === "amac") govde = `<h2>${esc(t("tut_b1"))}</h2>${gorselAmac()}<p>${esc(t("tut_t1"))}</p>`;
    else if (TIPLER.indexOf(id) >= 0) {
      const n = TIPLER.indexOf(id) + 2;
      govde = `<h2>${esc(dilTur(id))}</h2>${gorselTahta(id)}<p>${esc(t("tut_t" + n))}</p>` +
        `<button class="dugme ikinci" type="button" data-t="izle" data-tip="${id}">${esc(t("tut_izle"))}</button>`;
    } else if (id === "mod") govde = `<h2>${esc(t("tut_b6"))}</h2><ul class="tut-liste"><li>⚔ ${esc(t("tm_bot"))}</li><li>👥 ${esc(t("tm_iki"))}</li><li>📅 ${esc(t("tm_gun"))}</li><li>🔗 ${esc(t("tm_mey"))}</li></ul>`;
    else govde = `<h2>${esc(t("tut_b7"))}</h2><ul class="tut-liste hata">${[1, 2, 3, 4].map(i => `<li>⚠ ${esc(t("th" + i))}</li>`).join("")}</ul>`;
    const noktalar = SAYFA.map((x, i) => `<i class="${i === sayfa ? "on" : ""}"></i>`).join("");
    return `<div class="tut" role="group" aria-label="${esc(t("nasil"))}"><div class="tut-ust"><span>${esc(t("tut_adim", { a: sayfa + 1, b: SAYFA.length }))}</span><div class="tut-nokta" aria-hidden="true">${noktalar}</div></div>${govde}` +
      `<div class="cift tut-gezin"><button class="dugme ikinci" type="button" data-t="geri"${ilk ? " disabled" : ""}>← ${esc(t("tut_geri"))}</button>` +
      (son ? `<button class="dugme" type="button" data-t="bitti" data-odak>✔ ${esc(t("tut_bitir"))}</button>` : `<button class="dugme" type="button" data-t="ileri" data-odak>${esc(t("tut_ileri"))} →</button>`) + `</div></div>`;
  }
  function sayfaCiz() {
    D.panel(sayfaHtml(), "menu");
    const kat = $("katman");
    kat.querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => {
      const a = b.dataset.t;
      if (a === "ileri") { sayfa = Math.min(SAYFA.length - 1, sayfa + 1); sayfaCiz(); }
      else if (a === "geri") { sayfa = Math.max(0, sayfa - 1); sayfaCiz(); }
      else if (a === "bitti") { D.menu(); }
      else if (a === "izle") demoSira([b.dataset.tip], () => sayfaCiz());
    }));
  }
  function ac(s) { sayfa = Math.max(0, Math.min(SAYFA.length - 1, s | 0)); sayfaCiz(); }

  // ---------------------------------------------------------------- örnek oynanış
  function demoHtml(tip) {
    return `<div class="demo"><div class="demo-ust"><span>${esc(t("tut_demo"))}</span><b>${esc(dilTur(tip))}</b></div>` +
      `<div class="tahta demoT"><div class="ic" id="dm-ic"></div></div><div class="demo-yazi" id="dm-yazi" role="status" aria-live="polite"></div>` +
      `<span class="parmak" id="dm-el" aria-hidden="true">👆</span>` +
      `<div class="cift demo-dugme"><button class="dugme ikinci" type="button" data-d="atla" data-odak>${esc(t("tut_atla"))}</button><button class="dugme ikinci" type="button" data-d="tekrar" hidden>${esc(t("tut_tekrar"))}</button></div></div>`;
  }
  // Tek bir örnek oynanış. Doğal bitişte { bitti: true, p, s, dokunma } ile çözülür; Atla'ya basılırsa { atlandi: true }.
  // secenek.kapaninca(): oynanış bittikten sonra kullanıcı düğmeye basınca (ya da otomatik: bekleyip) bir kez çağrılır.
  async function demoCal(tip, secenek) {
    secenek = secenek || {};
    const benim = ++nesil;
    if (secenek.hiz) hiz = secenek.hiz;
    D.panel(demoHtml(tip), "menu");
    const kat = $("katman"), ic = $("dm-ic"), yazi = $("dm-yazi"), el = $("dm-el"), kap = kat.querySelector(".demo");
    const p = B.uret(tip, seedOf(tip), 0), s = B.yeni(p), hamleler = B.coz(p);
    let tamamlandi = false, kapandi = false, dokunSay = 0, coz;
    const sonuc = new Promise(r => { coz = r; });
    const kontrol = () => { if (benim !== nesil) throw IPTAL; };
    const ciz = () => { ic.innerHTML = D.tahtaHtml(0, p, s); };
    const yaz = k => { yazi.textContent = t(k); yazi.classList.remove("yeni"); void yazi.offsetWidth; yazi.classList.add("yeni"); };
    const atlaBtn = kat.querySelector('[data-d="atla"]'), tekrarBtn = kat.querySelector('[data-d="tekrar"]');
    const kapat = () => { if (kapandi) return; kapandi = true; if (secenek.kapaninca) secenek.kapaninca(); };
    atlaBtn.addEventListener("click", () => { nesil++; if (!tamamlandi) { tamamlandi = true; coz({ atlandi: true }); } kapat(); });
    tekrarBtn.addEventListener("click", () => { nesil++; demoCal(tip, secenek); });
    const imlec = (ox, oy) => { el.style.transform = `translate(${Math.round(ox)}px, ${Math.round(oy)}px)`; };
    const hedefKonum = b => { const r = b.getBoundingClientRect(), c = kap.getBoundingClientRect(); return [r.left - c.left + r.width * .5 - 12, r.top - c.top + r.height * .5 + 8]; };
    async function dokun(i, hizli) {
      kontrol();
      const b = ic.querySelector('[data-i="' + i + '"]'); if (!b) return { ev: "yok" };
      const [x, y] = hedefKonum(b); imlec(x, y);
      await bekle(hizli ? 330 : 560); kontrol();
      el.classList.add("bas"); await bekle(130); kontrol();
      const r = B.hamle(p, s, { i }); dokunSay++;
      try { const sf = D.SFX; (r.ev === "hata" || r.ev === "yanlis" ? sf.hata : r.ev === "bitti" ? sf.zafer : r.ev === "adim" || r.ev === "esle" ? sf.ok : sf.tik)(); } catch (e) { /* ses yok */ }
      ciz(); el.classList.remove("bas");
      await bekle(hizli ? 140 : 260); kontrol();
      return r;
    }
    try {
      ciz(); imlec(kap.clientWidth * .5, kap.clientHeight * .6);
      if (tip === "sayi") {
        yaz("d_sayi1"); await bekle(1500);
        let adim = 0;
        for (const m of hamleler) { const r = await dokun(m.i); if (r.ev === "adim") { adim++; if (adim === 1) { yaz("d_sayi2"); await bekle(1100); } } if (r.ev === "bitti") break; }
        yaz("d_sayi3");
      } else if (tip === "esles") {
        yaz("d_esles1"); await bekle(1300);
        let b = 1; for (let i = 0; i < p.deste.length; i++) if (p.deste[i] !== p.deste[0]) { b = i; break; }
        await dokun(0); const r = await dokun(b);
        if (r.ev === "yanlis") { yaz("d_esles2"); await bekle(1700); kontrol(); B.hamle(p, s, { t: "kapat" }); ciz(); await bekle(500); }
        yaz("d_esles3");
        for (const m of hamleler) { const r2 = await dokun(m.i, true); if (r2.ev === "bitti") break; }
        yaz("d_esles4");
      } else if (tip === "dizi") {
        yaz("d_dizi1"); await bekle(2200);
        let n = 0;
        for (const m of hamleler) { if (n === 0) yaz("d_dizi2"); await bekle(900); kontrol(); const r = await dokun(m.i); n++; if (r.ev === "bitti") break; }
        yaz("d_dizi3");
      } else {
        yaz("d_sira1"); await bekle(1500);
        let n = 0;
        for (const m of hamleler) { const r = await dokun(m.i, true); n++; if (n === 2) yaz("d_sira2"); if (r.ev === "bitti") break; }
        yaz("d_sira3");
      }
      kontrol();
      el.classList.add("gizli"); ic.classList.add("tamam");
      atlaBtn.textContent = t("tut_bitir"); tekrarBtn.hidden = false;
      tamamlandi = true; coz({ bitti: true, p, s, dokunma: dokunSay });
      if (secenek.otomatik) { await bekle(1800); kontrol(); kapat(); }
    } catch (e) {
      if (e !== IPTAL) throw e;
    }
    return sonuc;
  }
  // Birkaç türü art arda oynatır (ilk açılış: dördü); her biri Atla ile geçilebilir. Bitince sonra() çağrılır.
  async function demoSira(liste, sonra) {
    const tek = liste.length === 1;
    for (const tip of liste) {
      await new Promise(res => { demoCal(tip, { otomatik: !tek, kapaninca: res }); });
    }
    if (sonra) sonra();
  }

  // ---------------------------------------------------------------- ilk açılış önerisi
  function ilkSor() {
    const s = S(); if (s.gor.tut) return;
    s.gor.tut = true; D.kaydet();
    D.panel(`<h2>👋 ${esc(t("ilk_b"))}</h2><p>${esc(t("ilk_t"))}</p>` +
      `<button class="dugme" type="button" data-t="evet" data-odak>▶ ${esc(t("ilk_evet"))}</button><button class="dugme ikinci" type="button" data-t="sonra">${esc(t("ilk_sonra"))}</button>`, "menu");
    const kat = $("katman");
    kat.querySelector('[data-t="evet"]').addEventListener("click", () => demoSira(TIPLER.slice(), () => D.menu()));
    kat.querySelector('[data-t="sonra"]').addEventListener("click", () => D.menu());
  }

  // ---------------------------------------------------------------- bağlama duyarlı balonlar (ilk turda, her tür için bir kez)
  let balonT = null;
  function balonYaz(metin, sinif, ms) {
    const alan = $("alan"); if (!alan) return;
    let b = $("balon"); if (!b) { b = document.createElement("div"); b.id = "balon"; b.setAttribute("role", "status"); alan.appendChild(b); }
    b.className = "balon " + (sinif || ""); b.textContent = metin; b.hidden = false;
    clearTimeout(balonT); balonT = setTimeout(() => { b.hidden = true; }, ms);
  }
  function balon(tip) {
    const s = S(); if (s.gor[tip] || D.faz() === "menu") return;
    s.gor[tip] = true; D.kaydet();
    balonYaz(t("bl_" + tip), "", 5200);
  }
  function kilitBalon() {
    const s = S(); if (s.gor.kilit) return;
    s.gor.kilit = true; D.kaydet();
    balonYaz(t("bl_kilit"), "ust", 3800);
  }
  function balonKapat() { clearTimeout(balonT); const b = $("balon"); if (b) b.hidden = true; }

  document.addEventListener("keydown", e => { if (e.key === "Escape") { const a = document.querySelector('#katman [data-d="atla"]'); if (a) a.click(); } });

  window.PDOgretici = { ac, ilkSor, demoCal, demoSira, balon, kilitBalon, balonKapat, SAYFA, TIPLER, hiz: v => { hiz = v > 0 ? v : 1; } };
})();

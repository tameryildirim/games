"use strict";
// Dedektif Zinciri · eğitim: «Nasıl oynanır?» (resimli, 7 sayfa), otomatik örnek oynanış (demo) ve ilk vakadaki öğretici balonlar.
// Demo gerçek arayüzü kullanır (parmak imleci düğmelere gerçekten dokunur) ama oyuncunun kaydına HİÇBİR ŞEY yazmaz.
const dzEgitim = (() => {
  let H = null;   // game.js bağlamı
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const dg = (...y) => DZK.dget(H.lang(), ...y);
  const el = id => document.getElementById(id);
  let hiz = 1;   // testlerde küçültülür (demo gerçekten bitiyor mu?)
  let calisiyor = null;   // { iptal: bool }
  const uyku = ms => new Promise(r => setTimeout(r, Math.max(0, ms * hiz)));

  // ---------------------------------------------------------------- Nasıl oynanır?
  function resim(i) {
    const ad = dg("demo", "adlar") || ["Ayla", "Berk", "Cem", "Deniz"], T = H.t;
    switch (i) {
      case 0: return '<div class="nh-r nh-zincir" aria-hidden="true"><i>🕵️</i><i>🔎</i><i>🔗</i><i>🔥</i></div>';
      case 1: return '<div class="nh-r nh-sek" aria-hidden="true"><span>🗣️ ' + esc(T("sekmeIfade")) + "</span><span>🧾 " + esc(T("sekmeDelil")) + "</span><span>📒 " + esc(T("sekmeDefter")) + "</span></div>";
      case 2: return '<div class="nh-r nh-sup" aria-hidden="true">' + [["Ayla", "m1"], ["Berk", "m2"], ["Cem", ""], ["Deniz", ""]].map((a, k) => '<b class="' + a[1] + '" style="animation-delay:' + (k * .35) + 's">' + esc(ad[k] || a[0]) + (a[1] === "m1" ? "<small>" + esc(T("yalanci").replace("?", "")) + " 🔒</small>" : a[1] === "m2" ? "<small>" + esc(T("durust").replace("?", "")) + " ✓</small>" : "") + "</b>").join("") + "</div>";
      case 3: {
        const sa = ["21:00", "21:30", "22:00"], g = [["A", "C", "B"], ["B", "A", "C"], ["C", "B", "A"]];
        let h = '<div class="nh-r nh-tab" aria-hidden="true"><table><tr><th></th>' + sa.map(s => "<th>" + s + "</th>").join("") + "</tr>";
        for (let i = 0; i < 3; i++) { h += "<tr><th>" + esc(ad[i]) + "</th>"; for (let j = 0; j < 3; j++) h += '<td class="' + (i === 2 && j === 1 ? "suc" : (i === 0 && j === 0) || (i === 1 && j === 1) || (i === 0 && j === 1) ? "ev" : "") + '">' + g[i][j] + "</td>"; h += "</tr>"; }
        return h + "</table></div>";
      }
      case 4: { const c = dg("C"); return '<div class="nh-r nh-zam" aria-hidden="true"><b>' + esc(ad[1]) + "</b><i>☎ " + esc(c.etkP) + '</i><b class="suc">' + esc(ad[2]) + "</b><i>☠ " + esc(c.etkD) + "</i><b>" + esc(ad[0]) + "</b></div>"; }
      case 5: return '<div class="nh-r nh-yil" aria-hidden="true"><span>★</span><span>★</span><span>☆</span><em>💡 🧩 🏅 🎁 🗺️</em></div>';
      default: return '<div class="nh-r nh-hata" aria-hidden="true">⚠️ ❓ 🔁</div>';
    }
  }
  function nhPanel(i) {
    const sy = dg("nh", "s"), n = sy.length; i = Math.max(0, Math.min(n - 1, i | 0));
    const T = (k, o) => H.t(k, o), ek = DIL[H.lang()] && DIL[H.lang()].nh ? DIL[H.lang()].nh : DIL.en.nh, sayfa = (ek.sayfa || DIL.en.nh.sayfa).replace("{a}", i + 1).replace("{b}", n);
    let nokta = ""; for (let k = 0; k < n; k++) nokta += '<i class="' + (k === i ? "ak" : "") + '"></i>';
    H.panel('<h2>❓ ' + esc(ek.baslik || DIL.en.nh.baslik) + '</h2><div class="nh-ust"><span>' + esc(sy[i].b) + "</span><small>" + esc(sayfa) + '</small></div>' + resim(i) + '<p class="nh-m">' + sy[i].m + '</p><div class="nh-nokta">' + nokta + '</div>' +
      '<div class="btnler nh-btn"><div class="nh-gez">' + (i > 0 ? '<button class="dugme" data-a="nh-git" data-i="' + (i - 1) + '">◀ ' + esc(ek.onceki || DIL.en.nh.onceki) + "</button>" : "<span></span>") +
      (i < n - 1 ? '<button class="dugme birincil" data-a="nh-git" data-i="' + (i + 1) + '">' + esc(ek.sonraki || DIL.en.nh.sonraki) + " ▶</button>" : '<button class="dugme birincil" data-a="kapat">' + esc(ek.tamam || DIL.en.nh.tamam) + "</button>") + '</div><button class="dugme" data-a="demo">' + esc(ek.izle || DIL.en.nh.izle) + "</button></div>");
    void T;
  }

  // ---------------------------------------------------------------- ilk açılış önerisi
  function oner() {
    const o = dg("demo", "oner") || DIL.en.demo.oner;
    H.panel("<h2>" + esc(H.t("ilkAcilis")) + "</h2><p><b>" + esc(o.b) + "</b></p><p>" + esc(o.m) + '</p><div class="btnler"><button class="dugme birincil" data-a="demo">' + esc(o.izle) + '</button><button class="dugme" data-a="nh-git" data-i="0">❓ ' + esc(H.t("nasil")) + '</button><button class="dugme" data-a="demo-atla-oner">' + esc(o.atla) + "</button></div>");
  }

  // ---------------------------------------------------------------- demo
  function demoVaka() {
    const ad = dg("demo", "adlar") || ["Ayla", "Berk", "Cem", "Deniz"], r = DZM.rng(4242), sup = DZM.gorunum(r, 4, ad);
    return { id: 7777, g: "A", n: 4, c: 0, yer: "liman", kural: { t: "R1", k: 0 }, sup, ev: [], tohum: 1, sayi: { st: 4, ev: 0 },
      st: [{ sp: 0, p: { k: "L", a: 1 }, v: 0 }, { sp: 1, p: { k: "N", a: 1 }, v: 0 }, { sp: 2, p: { k: "H", a: 3 }, v: 0 }, { sp: 3, p: { k: "E", a: 0, b: 2 }, v: 0 }] };
  }
  function demoMeta() {
    const d = dg("demo"), [kad, kim] = String(d.kurban).split("|");
    return { baslik: d.baslik.replace(/^[^:]*:\s*/, ""), kurban: kad, kurbanKim: kim || "", roller: d.roller, itiraf: d.itiraf, kanca: d.kanca };
  }
  function imlecKur() {
    ["demo-kalkan", "demo-alt", "demo-imlec"].forEach(id => { const e = el(id); if (e) e.remove(); });
    const k = document.createElement("div"); k.id = "demo-kalkan"; document.body.appendChild(k);
    const a = document.createElement("div"); a.id = "demo-alt"; a.setAttribute("role", "status"); a.setAttribute("aria-live", "polite");
    a.innerHTML = '<div class="demo-rozet">▶ ' + esc(dg("demo", "izliyor")) + '</div><div class="demo-metin" id="demo-metin"></div><div class="demo-cubuk"><i id="demo-cubuk"></i></div><button type="button" class="dugme kucuk" id="demo-atla">' + esc(dg("demo", "atla")) + "</button>";
    document.body.appendChild(a);
    const m = document.createElement("div"); m.id = "demo-imlec"; m.setAttribute("aria-hidden", "true"); m.textContent = "👆"; document.body.appendChild(m);
    el("demo-atla").onclick = () => demoBitir(true);
  }
  function demoTemizle() { document.body.classList.remove("demo-acik"); ["demo-kalkan", "demo-alt", "demo-imlec"].forEach(id => { const e = el(id); if (e) e.remove(); }); document.querySelectorAll(".demo-vur").forEach(e => e.classList.remove("demo-vur")); }
  function metin(i, n) {
    const m = el("demo-metin"); if (m) m.textContent = dg("demo", "d")[i];
    const c = el("demo-cubuk"); if (c) c.style.width = Math.round((i + 1) / n * 100) + "%";
  }
  async function git(sel, tikSay) {
    const o = calisiyor; if (!o || o.iptal) return false;
    const e = document.querySelector(sel); if (!e) return true;
    e.scrollIntoView({ block: "center", behavior: "auto" });
    const im = el("demo-imlec"); if (!im) return false;
    const r = e.getBoundingClientRect();
    im.style.left = Math.round(r.left + r.width / 2 - 8) + "px"; im.style.top = Math.round(r.top + r.height / 2 - 4) + "px";
    await uyku(850); if (o.iptal) return false;
    for (let k = 0; k < (tikSay || 1); k++) {
      im.classList.add("tik"); await uyku(160);
      const q = document.querySelector(sel); if (q) q.click();
      await uyku(260); im.classList.remove("tik"); if (o.iptal) return false;
    }
    return true;
  }
  const vurgu = sel => { document.querySelectorAll(".demo-vur").forEach(e => e.classList.remove("demo-vur")); const e = sel && document.querySelector(sel); if (e) e.classList.add("demo-vur"); };
  async function demoBaslat() {
    if (calisiyor) return;
    H.menuyeDon(); H.panelKapat();
    const cs = demoVaka(), meta = demoMeta();
    H.demoAc(cs, meta);
    imlecKur(); document.body.classList.add("demo-acik");
    const o = { iptal: false }; calisiyor = o;
    const d = dg("demo", "d"), n = d.length, oku = i => Math.max(2200, d[i].length * 55);
    const adim = [
      [0, null, null], [1, ".kural", null], [2, "[data-a=sup][data-i='0']", 1], [3, "[data-a=sup][data-i='1']", 1], [4, "[data-a=sup][data-i='3']", 1], [5, ".konu", null],
      [6, "[data-a=sup][data-i='1']", 1, "[data-a=isaret][data-i='1']", 2], [7, null, null], [8, "[data-a=sup][data-i='0']", 1, "[data-a=isaret][data-i='0']", 1], [9, "[data-a=sup][data-i='3']", 1],
      [10, "[data-a=sup][data-i='0']", 1, "[data-a=sucla]", 1], [11, "[data-a=onay]", 1], [12, null, null]
    ];
    try {
      for (const a of adim) {
        if (o.iptal) return;
        metin(a[0], n); vurgu(a[0] === 1 ? ".kural" : a[0] === 5 ? ".konu" : null);
        if (a[1] && a[0] !== 1 && a[0] !== 5) { if (!(await git(a[1], a[2]))) return; if (a[3] && !(await git(a[3], a[4]))) return; }
        await uyku(oku(a[0])); vurgu(null);
      }
    } finally { if (calisiyor === o && !o.iptal) { const v = H.V(); window.DZ_DEMO_SON = v ? { m: v.m.slice(), bitti: v.bitti, yanlis: v.yanlis, secilen: v.sec } : null; calisiyor = null; demoSon(); } }
  }
  function demoBitir(atla) {
    if (calisiyor) calisiyor.iptal = true; calisiyor = null;
    demoTemizle(); H.demoKapat(); H.S().demoGor = true; H.kaydet();
    if (atla) H.menuyeDon(); else demoSon();
  }
  function demoSon() {
    demoTemizle(); H.demoKapat(); H.S().demoGor = true; H.kaydet(); H.menuyeDon();
    const b = dg("demo");
    H.panel("<h2>✅ " + esc(b.baslik) + '</h2><p>' + esc(b.d[b.d.length - 1]) + '</p><div class="btnler"><button class="dugme birincil" data-a="kapat">' + esc(b.bitir) + '</button><button class="dugme" data-a="demo">' + esc(b.tekrar) + '</button><button class="dugme" data-a="nh-git" data-i="0">❓ ' + esc(H.t("nasil")) + "</button></div>");
    window.DZ_DEMO_BITTI = (window.DZ_DEMO_BITTI || 0) + 1;
  }

  // ---------------------------------------------------------------- ilk vakada bağlama duyarlı balonlar
  let balon = null;
  function balonlar() {
    const S = H.S(); if (S.balonGor || calisiyor) return;
    const adim = [[".kural", "kural"], [".supheliler", "sup"], [".sekmeler", "sek"], [".konu .isr", "isaret"], [".eylem .birincil", "sucla"], [".eylem .dugme", "ip"]];
    let i = 0, bekleme = 0;
    const sor = setInterval(() => { if (!H.V() || H.V().tip === "demo") { clearInterval(sor); return; } if (H.katmanGizli() || ++bekleme > 150) { clearInterval(sor); if (bekleme <= 150) goster(); } }, 400);
    function kapa(son) { if (balon) { balon.remove(); balon = null; } document.querySelectorAll(".bal-vur").forEach(e => e.classList.remove("bal-vur")); if (son) { S.balonGor = true; H.kaydet(); if (H.balonSon) H.balonSon(); } }
    function goster() {
      if (!H.V() || H.V().tip === "demo") { kapa(false); return; }
      while (i < adim.length && !document.querySelector(adim[i][0])) i++;
      if (i >= adim.length) { kapa(true); return; }
      const hedef = document.querySelector(adim[i][0]); kapa(false);
      hedef.classList.add("bal-vur"); hedef.scrollIntoView({ block: "center", behavior: "auto" });
      const b = document.createElement("div"); b.className = "balon"; b.setAttribute("role", "status");
      const son = i === adim.length - 1;
      b.innerHTML = "<p>" + esc(dg("bal", adim[i][1])) + '</p><div class="bal-s"><small>' + (i + 1) + "/" + adim.length + '</small><button type="button" class="dugme kucuk" data-b="gec">' + esc(dg("bal", son ? "tamam" : "sonraki")) + "</button></div>";
      document.body.appendChild(b); balon = b;
      const r = hedef.getBoundingClientRect(), bh = b.offsetHeight, bw = b.offsetWidth;
      let y = r.bottom + 10; if (y + bh > innerHeight - 8) y = Math.max(8, r.top - bh - 10);
      b.style.top = Math.round(y) + "px"; b.style.left = Math.round(Math.max(8, Math.min(innerWidth - bw - 8, r.left + r.width / 2 - bw / 2))) + "px";
      b.querySelector("[data-b=gec]").onclick = () => { i++; if (i >= adim.length) kapa(true); else goster(); };
    }
  }
  const balonKapat = () => { if (balon) { balon.remove(); balon = null; } document.querySelectorAll(".bal-vur").forEach(e => e.classList.remove("bal-vur")); };

  // ---------------------------------------------------------------- tıklama köprüsü
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-a]"); if (!b || !H || calisiyor && e.isTrusted) return;
    const a = b.dataset.a;
    if (a === "nh-git") nhPanel(+b.dataset.i);
    else if (a === "demo") demoBaslat();
    else if (a === "demo-atla-oner") { H.S().demoGor = true; H.S().nasilGor = true; H.kaydet(); H.panelKapat(); }
  });
  function kur(h) { H = h; }
  return { kur, nhPanel, oner, demoBaslat, demoBitir, balonlar, balonKapat, hizAyarla: x => { hiz = x; }, calisiyor: () => !!calisiyor, demoVaka, demoMeta };
})();

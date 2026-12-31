"use strict";
// Varil Dağı · "Nasıl oynanır?" — 9 sayfa, her sayfada oyunun gerçek piksel çizimleriyle canlı küçük sahne (dış görsel yok).
// Metinler dil/<kod>.js içindeki yardim dizisinde (16 dil). Sahneler saf canvas: test için VDYardim.sahneler.
function VDYardim(api) {
  const { t, ta, $, R, yaz, TEMA } = api;
  const SW = 224, SH = 96, ZY = 88, MY = 52, UY = 18;
  let anim = 0, sayfaNo = 0;

  // ---- çizim yardımcıları ----
  function arka(c, T) {
    const g = c.createLinearGradient(0, 0, 0, SH); T.gok.forEach((k, j) => g.addColorStop(j / (T.gok.length - 1), k));
    c.fillStyle = g; c.fillRect(0, 0, SW, SH);
    c.fillStyle = T.bina; for (let k = 0; k < 9; k++) { const bh = 18 + (k * 13) % 30; c.fillRect(k * 26 + 4, SH - bh, 12, bh); }
    c.fillStyle = T.pencere; for (let k = 0; k < 9; k++) c.fillRect(k * 26 + 8, SH - 14 - (k * 7) % 18, 2, 2);
  }
  function kiris(c, y, x0, x1, T, tip) {
    const k = tip === "buz" ? ["#eafcff", "#7ac8e8", "#3a7ca0"] : T.kiris;
    R(c, x0, y, x1 - x0, 3, k[0]); R(c, x0, y + 3, x1 - x0, 2, k[2]);
    for (let x = x0 + 4; x < x1 - 3; x += 12) R(c, x, y + 1, 3, 1, k[1]);
  }
  function merdiven(c, x, y0, y1, T, kirik) {
    R(c, x - 3, y0, 1, y1 - y0, T.merd[0]); R(c, x + 3, y0, 1, y1 - y0, T.merd[0]);
    for (let y = y0 + 3; y < y1; y += 5) R(c, x - 3, y, 7, 1, T.merd[1]);
    if (kirik) { const m = Math.round((y0 + y1) / 2); R(c, x - 4, m - 6, 9, 12, T.gok[3]); R(c, x - 3, m - 6, 1, 4, T.merd[0]); R(c, x + 3, m + 2, 1, 4, T.merd[0]); R(c, x - 2, m - 1, 5, 1, "#e0403a"); R(c, x, m - 3, 1, 5, "#e0403a"); }
  }
  const FP = (o) => Object.assign({ x: 0, y: 0, face: 1, step: 0, climb: null, hammer: 0, dead: false, dt: 0, inv: 0, f: 0, vx: 0, vy: 0 }, o);
  const FL = (T, o) => Object.assign({ boss: { x: 30, y: UY }, tema: T, spawnT: 2, atis: 0, floors: [{ dir: 1, flat: true, y0: ZY }], F: 1, kedi: { x: 190, y: UY }, ikinci: null, skor: 0 }, o);
  const kahraman = (c, T, tm, p) => api.gecici(FL(T), FP(p), tm, () => api.kahramanCiz(c));
  const rollV = (x, y, d, tm) => ({ x, y, rot: tm * 7 * d, dir: d, f: 0 });
  const YILDIZ = ["00100", "00100", "01110", "11111", "01110", "11011", "10001"];
  function yildizCiz(c, x, y, k, renk) { YILDIZ.forEach((s, j) => { for (let i = 0; i < 5; i++) if (s[i] === "1") R(c, x + i * k, y + j * k, k, k, renk); }); }
  const dongusu = (tm, p) => tm % p;

  // ---- sahneler: (canvas, zaman sn) ----
  const SAHNELER = [
    (c, tm) => {   // 0 amaç
      const T = TEMA[0]; arka(c, T);
      kiris(c, ZY, 0, SW, T); kiris(c, MY, 0, 190, T); kiris(c, UY, 40, 190, T);
      merdiven(c, 176, MY, ZY, T); merdiven(c, 58, UY, MY, T);
      const bx = dongusu(tm * 38, 150) + 50;
      api.varilCiz(c, rollV(bx, MY, 1, tm));
      const p = dongusu(tm * 20, 150);
      kahraman(c, T, tm, { x: 12 + p, y: ZY, step: tm * 3 });
      api.gecici(FL(T, { boss: { x: 78, y: UY }, spawnT: 2, atis: 0, kedi: { x: 160, y: UY } }), FP(), tm, () => { api.patronCiz(c); api.kediCiz(c); });
    },
    (c, tm) => {   // 1 kontroller: yürür, zıplar
      const T = TEMA[0]; arka(c, T); kiris(c, ZY, 0, SW, T);
      const faz = dongusu(tm, 4), x = 112 + Math.sin(tm * 1.6) * 60, f = Math.cos(tm * 1.6) > 0 ? 1 : -1;
      const havada = faz > 2.6 && faz < 3.3, h = havada ? Math.max(0, 135 * (faz - 2.6) - 215 * (faz - 2.6) ** 2) * .5 : 0;
      kahraman(c, T, tm, { x, y: ZY - h, face: f, step: tm * 3, f: havada ? -1 : 0 });
      const ok = (x0, d, act) => { R(c, x0, 8, 26, 20, act ? "#ffd23f" : "#2a1a5c"); R(c, x0, 8, 26, 2, "#5a45a0"); const k = act ? "#1b1042" : "#fff"; for (let j = 0; j < 7; j++) { const w = j < 4 ? j + 1 : 7 - j; if (d === 0) R(c, x0 + 8 + (4 - w), 13 + j, w * 2 - 1 + 1, 1, k); else if (d === 1) R(c, x0 + 8, 13 + j, w * 2, 1, k); else R(c, x0 + 13 - w, 13 + j, w * 2 - 1 + 1, 1, k); } };
      const sol = Math.cos(tm * 1.6) < 0, sag = !sol;
      ok(12, 0, sol && !havada); ok(42, 1, sag && !havada); ok(SW - 40, 2, havada);
    },
    (c, tm) => {   // 2 fıçıyı aş
      const T = TEMA[0]; arka(c, T); kiris(c, ZY, 0, SW, T);
      const u = dongusu(tm, 6.2), bx = -10 + 44 * u, s = u - 2.45;
      const h = s > 0 && s < .63 ? Math.max(0, 135 * s - 215 * s * s) : 0;
      if (u < 5.5) api.varilCiz(c, rollV(bx, ZY, 1, tm));
      if (u > 3.3 && u < 5.5) yaz(c, "100", 112, ZY - 52 - (u - 3.3) * 6, "#ffffff");
      kahraman(c, T, tm, { x: 112, y: ZY - h * .9, f: h > 0 ? -1 : 0 });
    },
    (c, tm) => {   // 3 merdivenler
      const T = TEMA[0]; arka(c, T); kiris(c, ZY, 0, SW, T); kiris(c, MY, 0, 190, T);
      merdiven(c, 100, MY, ZY, T); merdiven(c, 150, MY, ZY, T, true);
      const u = dongusu(tm, 4.4), y = u < 1 ? ZY : u < 3.4 ? ZY - (ZY - MY) * (u - 1) / 2.4 : MY;
      const tir = u >= 1 && u < 3.4;
      kahraman(c, T, tm, { x: u < 3.4 ? 100 : 100 + (u - 3.4) * 20, y, climb: tir ? {} : null, step: tm * 2, f: tir ? -1 : 0 });
      R(c, 96, 22, 9, 2, "#ffd23f"); R(c, 99, 18, 3, 4, "#ffd23f");   // ▲ ipucu
    },
    (c, tm) => {   // 4 çekiç
      const T = TEMA[0]; arka(c, T); kiris(c, ZY, 0, SW, T);
      const u = dongusu(tm, 4.4), bx = 200 - u * 44, kir = bx <= 100;
      api.gecici(FL(T), FP(), tm, () => api.cekicOgeCiz(c, { x: 30, y: ZY }));
      if (!kir) api.varilCiz(c, rollV(bx, ZY, -1, tm));
      else { for (let i = 0; i < 8; i++) { const a = i * .8, d = (u - 1.4) * 40; R(c, Math.round(100 + Math.cos(a) * d), Math.round(ZY - 8 + Math.sin(a) * d - 8 * (u - 1.4)), 2, 2, "#c48a4a"); } if (u < 2.6) yaz(c, "300", 96, ZY - 34 - (u - 1.4) * 8, "#ffffff"); }
      kahraman(c, T, tm, { x: 84, y: ZY, hammer: 5, face: 1, step: tm * 3 });
    },
    (c, tm) => {   // 5 alevler
      const T = TEMA[1]; arka(c, T); kiris(c, ZY, 0, SW, T); kiris(c, MY, 0, 190, T); merdiven(c, 110, MY, ZY, T);
      const u = dongusu(tm, 6), a1 = { x: 30 + Math.abs(Math.sin(tm * .8)) * 60, y: MY, ani: tm };
      const yy = u < 2 ? ZY : u < 4 ? ZY - (ZY - MY) * (u - 2) / 2 : MY;
      api.gecici(FL(T), FP(), tm, () => { api.atesCiz(c, a1); api.atesCiz(c, { x: u < 2 ? 160 - u * 25 : 110, y: yy, ani: tm }); });
      const faz = dongusu(tm, 3), h = faz > 1.7 && faz < 2.33 ? Math.max(0, 135 * (faz - 1.7) - 215 * (faz - 1.7) ** 2) * .9 : 0;
      kahraman(c, T, tm, { x: 190, y: ZY - h, f: h > 0 ? -1 : 0, face: -1 });
      yaz(c, "300", 196, 8, "#ffd23f");
    },
    (c, tm) => {   // 6 zemin: konveyör + buz
      const T = TEMA[2], B = TEMA[8]; arka(c, T);
      kiris(c, MY, 0, SW, T); kiris(c, ZY, 0, SW, B, "buz");
      const o = Math.floor(tm * 10) % 8;
      for (let x = 6; x < SW - 6; x += 8) R(c, x + o - 8 < 4 ? x + o : x + o - 8, MY + 1, 2, 1, "#ffd23f");
      const ux = 40 + dongusu(tm * 12, 120);
      kahraman(c, T, tm, { x: ux, y: MY, step: 0 });
      const u = dongusu(tm, 4), v = u < 1.2 ? 60 * (1 - u / 1.2) ** 2 : 0, kx = u < 1.2 ? 40 + (60 * 1.2 / 3) * (1 - (1 - u / 1.2) ** 3) : 40 + 24;
      kahraman(c, B, tm, { x: kx, y: ZY, step: tm * 3 });
      R(c, 150, ZY - 8, 3, 3, "#fff"); R(c, 166, ZY - 14, 3, 3, "#bfefff"); R(c, 186, ZY - 6, 3, 3, "#fff");
    },
    (c, tm) => {   // 7 yeni tehlikeler: boşluk + zıplayan fıçı + ikinci atıcı
      const T = TEMA[4]; arka(c, T);
      kiris(c, ZY, 0, 96, T); kiris(c, ZY, 120, SW, T);
      const faz = dongusu(tm, 4), u = faz > 1 && faz < 1.8 ? (faz - 1) / .8 : faz <= 1 ? 0 : 1;
      const x = faz <= 1 ? 60 + faz * 26 : 86 + u * 44, h = faz > 1 && faz < 1.8 ? Math.sin(u * Math.PI) * 26 : 0;
      kahraman(c, T, tm, { x: faz > 2.2 ? 130 + (faz - 2.2) * 8 : x, y: ZY - h, f: h > 0 ? -1 : 0, step: tm * 3 });
      kiris(c, MY, 40, 190, T);
      api.gecici(FL(T, { floors: [{ dir: 1, flat: true, y0: MY }], ikinci: { f: 0, x: 60, dir: 1, T: dongusu(tm, 2) < .5 ? .3 : 1, atis: 0 } }), FP(), tm, () => api.yavruCiz(c));
      const hop = dongusu(tm, 1.1), bx = 190 - dongusu(tm * 30, 130);
      api.varilCiz(c, rollV(bx, MY - Math.abs(Math.sin(hop / 1.1 * Math.PI)) * 18, -1, tm));
    },
    (c, tm) => {   // 8 yıldızlar ve puan
      const T = TEMA[9]; arka(c, T);
      const n = Math.min(3, Math.floor(dongusu(tm, 5) / 1.0));
      for (let i = 0; i < 3; i++) { const on = i < n, k = on ? 4 : 4; yildizCiz(c, 62 + i * 40, 22 - (on && dongusu(tm, 1) < .2 ? 3 : 0), k, on ? "#ffd23f" : "#4a3b7c"); }
      yaz(c, "300", 100, 62, "#ffffff"); yaz(c, "+500", 98, 74, "#5ad1ff");
      api.gecici(FL(T, { kedi: { x: 40, y: 88 } }), FP(), tm, () => api.kediCiz(c));
      kahraman(c, T, tm, { x: 184, y: 88, step: tm * 3 });
    },
  ];

  function ac(no) {
    const yd = ta("yardim"); sayfaNo = Math.max(0, Math.min(yd.length - 1, no | 0));
    const [baslik, metin] = yd[sayfaNo], son = sayfaNo === yd.length - 1;
    const tus = sayfaNo === 1 ? `<div class="tuslar" aria-hidden="true"><kbd>◀</kbd><kbd>▶</kbd><kbd>▲</kbd><kbd>▼</kbd><kbd class="gen">${t("zipla")}</kbd><kbd>WASD</kbd><kbd>␣</kbd><kbd>P</kbd></div>` : "";
    const noktalar = yd.map((_, i) => `<i class="${i === sayfaNo ? "ak" : ""}"></i>`).join("");
    api.paneliGoster(`<div class="panel yardim"><canvas id="y-sahne" width="${SW}" height="${SH}" aria-hidden="true"></canvas>
      <h2>${sayfaNo + 1}/${yd.length} · ${baslik}</h2><p class="yd-metin">${metin}</p>${tus}<div class="noktalar" aria-hidden="true">${noktalar}</div>
      <div class="ikili"><button class="pb ikinci" id="y-geri" type="button" ${sayfaNo === 0 ? "disabled" : ""}>${t("geri")}</button>
      ${son ? `<button class="pb" id="y-ileri" type="button">${t("demo")}</button>` : `<button class="pb" id="y-ileri" type="button">${t("ileri")}</button>`}</div>
      <button class="pb ikinci" id="y-kapat" type="button">${t("kapat")}</button></div>`);
    $("y-geri").onclick = () => ac(sayfaNo - 1);
    $("y-ileri").onclick = () => (son ? api.ornek().baslat() : ac(sayfaNo + 1));
    $("y-kapat").onclick = () => { cancelAnimationFrame(anim); api.menu(); };
    const cv = $("y-sahne"), c = cv.getContext("2d"); c.imageSmoothingEnabled = false;
    cancelAnimationFrame(anim);
    const t0 = performance.now(), azH = !!(api.ckx() && api.ckx().azHareket && api.ckx().azHareket());
    const dongu = () => { if (!document.body.contains(cv)) return; SAHNELER[sayfaNo](c, azH ? 1.3 : (performance.now() - t0) / 1000); anim = requestAnimationFrame(dongu); };
    dongu();
  }
  return { ac, SAHNELER, sayfaSayisi: () => ta("yardim").length };
}

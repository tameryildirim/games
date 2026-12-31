"use strict";
// Kök · Karakterler ve dokunma geri bildirimi (TASARIM-CEKICILIK § 4.1, § 4.2, § 4.7 — çekicilik aşama 4).
// Filiz'in yüzü ve on hâli, su ceplerinin yüzleri, oyunda konuşan Kıvrım (balon, öğretici, örnek oynanış altyazısı, bölge sonu),
// toplanan şeylerin sayaçlara uçuşu, tohuma/köke dokunma halkası ve boşa dokununca köke yön gösteren ok.
// Yalnız görünüm ve ses: kayda (kok-kayit-v1, kok-cekim-v1) hiçbir şey yazmaz. game.js çizerken çağırır; bu dosya yüklenmezse oyun
// eski çizimlerle sürer. Azaltılmış harekette (ER.az) zıplama, sarsıntı, uçuş ve göz kırpma yok; ifadeler durağan görünür.
window.KokKarakter = (function () {
  const KZ = window.KokCizim, TAM = Math.PI * 2;
  const az = () => !!ER.az;
  const ki = (a, b, k) => a + (b - a) * k;

  // ------------------------------------------------------------------ Filiz (§ 4.1.1)
  // İfadeler: bekle · kararli (kök uzarken) · tas (taşa çarptı) · su (suya ulaştı) · sakli (saklı su buldu) · endise (≤ 5 sn) ·
  // yagmur (yağmur hakkı) · uzgun (kurudu) · kutla (kazandı). Kısa olaylar süre dolunca sürekli hâle döner.
  // hata: kesişme, kilitli cep, bütçe ya da dal hakkı bitti → "eyvah" yüzü ve kısa baş sallama (yanlışlık cezası yok, yalnız tepki)
  const OLAY_SURE = { tas: 0.65, su: 1.1, sakli: 0.95, yagmur: 1.8, hata: 0.8 };
  const F = { olay: null, olayAn: -9, ifade: "bekle", ifadeAn: 0, kirpAn: -9, kirpSonra: 2.5, bak: null, bakAn: -9 };
  function filizOlay(tur) { F.olay = tur; F.olayAn = zaman; }
  function filizIfade() {
    if (F.olay && zaman - F.olayAn < (OLAY_SURE[F.olay] || 1)) return F.olay;
    F.olay = null;
    if (durum === "buyume" && buyume.agac) return buyume.agac.oz.kuru ? "uzgun" : "kutla";
    if (durum === "oyun" && bolum) {
      if (bolum.sure && sureBasladi && kalanSure <= 5) return "endise";
      if (aktifDal && !engellendi) return "kararli";
    }
    return "bekle";
  }
  // gözbebeği yönü: kök uzarken ucuna, parmak yakınsa parmağa (en çok 1 birim)
  function bakis() {
    let h = null;
    if (aktifDal && aktifDal.noktalar.length > 1) h = aktifDal.noktalar.at(-1);
    else if (F.bak && zaman - F.bakAn < 2.5) h = F.bak;
    if (!h) return [0, 0];
    const dx = h.x - TOHUM.x, dy = h.y - (TOHUM.y - 4), d = Math.hypot(dx, dy);
    if (d < 4 || d > 220) return [0, 0];
    return [dx / d, dy / d];
  }
  const FILIZ_OLC = 1.22;   // yüz okunsun diye tohum biraz büyük çizilir (oyun kuralı değişmez: kök tohumun ortasından başlar)

  function goz(c, x, y, r, ko) {
    c.fillStyle = ko ? "#000" : "#24160c"; c.beginPath(); c.arc(x, y, r, 0, TAM); c.fill();
    c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(x - r * 0.32, y - r * 0.36, r * 0.36, 0, TAM); c.fill();
  }
  function kalp(c, x, y, r, a) {
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(r / 6, r / 6);
    c.fillStyle = "#ff6f8e"; c.strokeStyle = "rgba(90,20,36,.6)"; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-8, -1, -5, -8, 0, -3.5); c.bezierCurveTo(5, -8, 8, -1, 0, 5); c.fill(); c.stroke();
    c.restore();
  }
  function damla(c, x, y, r, renk) {
    c.fillStyle = renk; c.beginPath(); c.moveTo(x, y - r * 1.6); c.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x + r * 0.9, y + r * 0.35);
    c.arc(x, y + r * 0.35, r * 0.9, 0, Math.PI); c.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.6); c.fill();
  }

  // filiz yaprakları ("saç"): nefes alır, sevinçte zıplar, yağmurda açılır, kururken düşer
  function yapraklar(c, ifade, ia) {
    const a = az(), nef = a ? 1 : 1 + 0.06 * Math.sin(hareketZaman * TAM / 1.6);
    let sag = -0.4, sol = 0.5, dy = 0;
    if (ifade === "su" && !a) dy = -Math.abs(Math.sin((zaman - F.olayAn) * TAM)) * 3;
    else if (ifade === "yagmur") { sag -= 0.4; sol += 0.4; }
    else if (ifade === "kutla") { sag -= 0.5; sol += 0.5; dy = a ? 0 : -Math.abs(Math.sin(zaman * 5)) * 1.5; }
    else if (ifade === "uzgun") { const k = a ? 1 : Math.min(1, ia / 0.6); sag += 1.05 * k; sol -= 1.0 * k; }
    else if (ifade === "endise" && !a) { sag += Math.sin(zaman * 18) * 0.05; sol -= Math.sin(zaman * 18) * 0.05; }
    const sarkik = ifade === "uzgun";
    c.save(); c.translate(0, dy);
    c.strokeStyle = sarkik ? "#8aa35a" : "#7fbf5a"; c.lineWidth = 3; c.lineCap = "round";
    c.beginPath(); c.moveTo(0, -10); c.quadraticCurveTo(-4, -20, sarkik ? 0 : 2, sarkik ? -24 : -26); c.stroke();
    c.fillStyle = sarkik ? "#a8c46e" : "#8fd06a";
    c.save(); c.translate(sarkik ? 0 : 2, sarkik ? -24 : -26); c.rotate(sag + 0.4); c.scale(nef, nef); c.beginPath(); c.ellipse(5.4, -1.2, 7, 3.5, -0.4, 0, TAM); c.fill(); c.restore();
    c.save(); c.translate(-0.8, -21.5); c.rotate(sol - 0.5); c.scale(nef, nef); c.beginPath(); c.ellipse(-3.4, -2.2, 6, 3, 0.5, 0, TAM); c.fill(); c.restore();
    c.restore();
  }

  // yüz: tohumun üst yarısında; yanaklar pembe; yüksek karşıtlıkta gözler tam siyah
  function yuz(c, ifade, ia) {
    const a = az(), ko = !!ER.kontrast, ex = 3.6, ey = -3.2, r = 2.05;
    const [bx, by] = ifade === "bekle" || ifade === "kararli" || ifade === "endise" ? bakis() : [0, 0];
    const sx = ifade === "yagmur" ? 0 : bx, sy = ifade === "yagmur" ? -0.9 : ifade === "uzgun" ? 0.8 : by;
    // göz kırpma: 3–5 sn'de bir, 120 ms
    if (!a && zaman >= F.kirpSonra) { F.kirpAn = zaman; F.kirpSonra = zaman + 3 + Math.random() * 2; }
    const kirp = !a && zaman - F.kirpAn < 0.12;
    const ink = ko ? "#000" : "#24160c";
    c.lineCap = "round"; c.lineJoin = "round";
    // yanaklar
    c.fillStyle = ifade === "kutla" || ifade === "su" ? "rgba(255,130,150,.62)" : "rgba(255,140,150,.45)";
    c.beginPath(); c.ellipse(-6.1, 1.2, 1.9, 1.15, 0, 0, TAM); c.fill(); c.beginPath(); c.ellipse(6.3, 1.4, 1.9, 1.15, 0, 0, TAM); c.fill();
    c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 1.25;
    const ark = (x, y, ra, a0, a1) => { c.beginPath(); c.arc(x, y, ra, a0, a1); c.stroke(); };
    if (ifade === "su" || ifade === "kutla") {                    // ^^
      [-ex, ex].forEach(x => ark(x, ey + 1, 1.9, Math.PI + 0.35, -0.35));
    } else if (ifade === "tas") {                                   // > <
      c.lineWidth = 1.2; c.beginPath();
      c.moveTo(-ex - 1.5, ey - 1.6); c.lineTo(-ex + 1.3, ey); c.lineTo(-ex - 1.5, ey + 1.6);
      c.moveTo(ex + 1.5, ey - 1.6); c.lineTo(ex - 1.3, ey); c.lineTo(ex + 1.5, ey + 1.6); c.stroke();
    } else if (ifade === "sakli") {                                 // kocaman gözler
      [-ex, ex].forEach(x => { c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(x, ey, 2.7, 0, TAM); c.fill(); c.lineWidth = 0.7; c.strokeStyle = ink; c.stroke(); goz(c, x, ey + 0.2, 1.55, ko); });
    } else if (ifade === "hata") {                                  // eyvah: yuvarlak gözler aşağı-yana bakar, kaşlar kalkık
      [-ex, ex].forEach(x => { c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(x, ey, 2.35, 0, TAM); c.fill(); c.lineWidth = 0.7; c.strokeStyle = ink; c.stroke(); goz(c, x + 0.7, ey + 0.7, 1.2, ko); });
      c.lineWidth = 1.05; c.strokeStyle = ink;
      c.beginPath(); c.moveTo(-ex - 2.4, ey - 3.2); c.lineTo(-ex + 1.5, ey - 4.6); c.moveTo(ex + 2.4, ey - 3.2); c.lineTo(ex - 1.5, ey - 4.6); c.stroke();
    } else if (kirp) {
      [-ex, ex].forEach(x => { c.beginPath(); c.moveTo(x - 1.7, ey + 0.3); c.lineTo(x + 1.7, ey + 0.3); c.stroke(); });
    } else if (ifade === "kararli") {                               // kısık, kararlı gözler
      [-ex, ex].forEach((x, i) => {
        c.fillStyle = ink; c.beginPath(); c.ellipse(x + sx * 0.6, ey + 0.5, r, r * 0.62, 0, 0, Math.PI); c.fill();
        c.beginPath(); c.moveTo(x - 2.4, ey - (i ? 1.0 : 2.0)); c.lineTo(x + 2.4, ey - (i ? 2.0 : 1.0)); c.lineWidth = 1.1; c.stroke();
      });
    } else {
      [-ex, ex].forEach(x => goz(c, x + sx, ey + sy, ifade === "uzgun" ? 1.85 : r, ko));
      if (ifade === "endise" || ifade === "uzgun") {                // kaşlar yukarı (iç uçlar kalkık)
        c.lineWidth = 1.05;
        c.beginPath(); c.moveTo(-ex - 2.3, ey - 3.0); c.lineTo(-ex + 1.6, ey - 4.3); c.moveTo(ex + 2.3, ey - 3.0); c.lineTo(ex - 1.6, ey - 4.3); c.stroke();
      }
    }
    // ağız
    c.strokeStyle = ink; c.lineWidth = 1.2;
    if (ifade === "su" || ifade === "kutla" || ifade === "yagmur") {
      c.fillStyle = "#7a2a2a"; c.beginPath(); c.arc(0.2, 1.1, 2.5, 0.05, Math.PI - 0.05); c.closePath(); c.fill();
      c.fillStyle = "#ff8fa0"; c.beginPath(); c.ellipse(0.2, 2.9, 1.3, 0.7, 0, 0, TAM); c.fill();
    } else if (ifade === "sakli" || ifade === "tas") {
      c.fillStyle = "#5a1e1e"; c.beginPath(); c.ellipse(0.2, 2.4, ifade === "tas" ? 1.3 : 1.25, ifade === "tas" ? 1.0 : 1.7, 0, 0, TAM); c.fill();
    } else if (ifade === "hata") {                                    // dişlerini sıkan küçük yamuk ağız
      c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(0.3, 2.5, 2.3, 1.05, -0.08, 0, TAM); c.fill(); c.lineWidth = 0.9; c.stroke();
      c.beginPath(); c.moveTo(-1.9, 2.55); c.lineTo(2.5, 2.35); c.stroke();
    } else if (ifade === "uzgun") {
      ark(0.2, 4.2, 2.1, Math.PI + 0.45, -0.45);
    } else if (ifade === "endise") {
      c.beginPath(); c.moveTo(-2, 2.3); c.quadraticCurveTo(-1, 1.3, 0, 2.3); c.quadraticCurveTo(1, 3.3, 2, 2.3); c.stroke();
    } else if (ifade === "kararli") {
      c.beginPath(); c.moveTo(-1.8, 1.9); c.lineTo(1.4, 1.9); c.stroke();
      c.fillStyle = "#ff8fa0"; c.beginPath(); c.arc(1.5, 2.2, 0.95, 0, Math.PI); c.fill();   // dil ucu
    } else {
      ark(0.2, 0.4, 2.2, 0.3, Math.PI - 0.3);
    }
    // ter damlası (endişe) ve gözyaşı (kuruma)
    if (ifade === "endise") { const k = a ? 0.3 : (zaman * 0.9) % 1; c.globalAlpha = 1 - k * 0.6; damla(c, 7.6, -6 + k * 9, 1.1, ko ? "#cfeeff" : "#9fd8ff"); c.globalAlpha = 1; }
    if (ifade === "hata") damla(c, -8.2, -5.6, 1.05, ko ? "#cfeeff" : "#9fd8ff");   // alında tek ter damlası (durur)
    if (ifade === "uzgun") { const k = a ? 0.4 : (zaman * 0.7) % 1; c.globalAlpha = 1 - k * 0.5; damla(c, -ex - 0.4, ey + 2.6 + k * 5, 0.9, ko ? "#cfeeff" : "#9fd8ff"); c.globalAlpha = 1; }
  }

  // tohumCiz (game.js) çağırır: c tohum merkezine taşınmış hâldedir. sus(): şapka, atkı, fener (aynı dönüşümde, Filiz'le birlikte zıplar)
  function filiz(c, govde, sus) {
    const ifade = filizIfade(), a = az();
    if (ifade !== F.ifade) { F.ifade = ifade; F.ifadeAn = zaman; }
    const ia = zaman - F.ifadeAn, oa = zaman - F.olayAn;
    let dx = 0, dy = 0, sc = 1, rot = 0;
    if (!a) {
      if (ifade === "kutla") dy = -Math.abs(Math.sin(zaman * 5)) * 3.5;                                   // gövdenin dibinde zıplar
      else if (ifade === "tas" && oa < 0.25) dx = Math.sin(oa * 62) * 2.2 * (1 - oa / 0.25);           // 250 ms sarsıntı
      else if (ifade === "hata" && oa < 0.45) rot = Math.sin(oa * 34) * 0.09 * (1 - oa / 0.45);        // kısa "eyvah" baş sallama
      else if (ifade === "kararli") rot = Math.sin(zaman * 6) * 0.0175;                                 // ±1°
      else if (ifade === "sakli") sc = 1 + 0.12 * Math.sin(Math.min(1, oa / 0.3) * Math.PI);             // 300 ms 1 → 1,12 → 1
      else if (ifade === "su") dy = -Math.abs(Math.sin(oa * TAM)) * 2;
      else if (ifade === "uzgun") dy = Math.min(1, ia / 0.6) * 1.2;
    }
    c.save(); c.translate(dx, dy); c.rotate(rot); c.scale(FILIZ_OLC * sc, FILIZ_OLC * sc);
    c.fillStyle = govde; c.beginPath(); c.ellipse(0, 0, 9, 12, 0.2, 0, TAM); c.fill();
    if (ER.kontrast) { c.strokeStyle = "#f2e6d2"; c.lineWidth = 1.2; c.stroke(); }
    c.fillStyle = "rgba(255,230,180,.4)"; c.beginPath(); c.ellipse(-3.6, -6.5, 2.6, 3.4, 0.2, 0, TAM); c.fill();
    const filizVar = durum !== "buyume" || (buyume.agac && buyume.agac.oz.kuru && buyume.t < 0.35);
    if (filizVar) yapraklar(c, ifade, ia);
    yuz(c, ifade, ia);
    if (sus) sus();
    // suya ulaşınca iki kalp, saklı su bulununca parıltı
    if (ifade === "su") { const k = Math.min(1, oa / OLAY_SURE.su); [[-8, -26, 0], [9, -31, 0.15]].forEach(([x, y, g]) => { const kk = Math.max(0, Math.min(1, (k - g) / 0.85)); if (kk > 0) kalp(c, x, y - (a ? 0 : kk * 12), 3.6, 1 - kk * 0.8); }); }
    if (ifade === "sakli" && KZ) { const k = Math.min(1, oa / OLAY_SURE.sakli); [[-11, -14], [12, -18], [10, 6]].forEach(([x, y], i) => KZ.piril(c, x, y, 3.2 * Math.sin(Math.min(1, k * 1.4 + i * 0.1) * Math.PI), 0.95)); }
    c.restore();
  }

  // ------------------------------------------------------------------ Su cepleri (§ 4.1.2): uyanır, susar, sevinir, uyur, esner, şaşırır
  let uclar = [], uclarAn = -1;
  function uclariAl() {
    if (uclarAn === zaman) return uclar;
    uclarAn = zaman; uclar = [];
    for (const d of dallar) if (d.noktalar.length > 1) uclar.push(d.noktalar.at(-1));
    return uclar;
  }
  function suYuz(c, s) {
    if (!(s.r > 0) || durum === "giris") return;
    const a = az(), ko = !!ER.kontrast, r = s.r;
    const kilit = !!(bolum.tur && bolum.tur.sirali && s.sira && kilitliMi(s));
    if (s._kilit && !kilit && !s.ulasildi) s._esne = zaman;   // sırası geldi: uyanır ve esner
    s._kilit = kilit;
    if (s.ulasildi && !s._ul) s._zip = zaman;
    s._ul = s.ulasildi;
    if (s.gizli && s.goruldu && !s._gor) s._sas = zaman;
    s._gor = !!(s.gizli && s.goruldu);
    let yakin = false;
    for (const u of uclariAl()) if (Math.hypot(u.x - s.x, u.y - s.y) < 70 + r) { yakin = true; break; }
    s._uyan = ki(s._uyan || 0, yakin || s.ulasildi ? 1 : 0, a ? 1 : 0.12);
    const zip = 0;   // sıçrama suCiz (game.js) içinde bütün cebe uygulanır
    const gx = r * 0.3, gr = Math.max(1.5, r * 0.085);
    const gy = s.sira ? -r * 0.66 : ko ? -r * 0.55 : -r * 0.12, agizY = gy + r * 0.3;
    const agizVar = !s.sira && !ko;
    const ink = ko ? "#000" : "#0b2c47";
    c.save(); c.translate(s.x, s.y + zip); c.lineCap = "round"; c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = Math.max(1.2, r * 0.065);
    const kapaliGoz = () => [-gx, gx].forEach(x => { c.beginPath(); c.arc(x, gy - gr * 0.4, gr * 1.1, 0.25, Math.PI - 0.25); c.stroke(); });
    const acikGoz = (k) => [-gx, gx].forEach(x => { c.beginPath(); c.arc(x, gy, gr * k, 0, TAM); c.fill(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc(x - gr * 0.35 * k, gy - gr * 0.4 * k, gr * 0.38 * k, 0, TAM); c.fill(); c.fillStyle = ink; });
    const sas = s._sas && zaman - s._sas < 1.3, esne = s._esne && zaman - s._esne < 1.0;
    if (s.ulasildi) {                                                  // ^^ sevinç
      [-gx, gx].forEach(x => { c.beginPath(); c.arc(x, gy + gr * 0.6, gr * 1.15, Math.PI + 0.35, -0.35); c.stroke(); });
      if (agizVar) { c.beginPath(); c.arc(0, agizY - r * 0.06, r * 0.13, 0.15, Math.PI - 0.15); c.closePath(); c.fill(); }
    } else if (kilit) {                                                // uyuyor: kapalı gözler + "z"
      kapaliGoz();
      const f = a ? 0.4 : (zaman * 0.6 + s.faz) % 1;
      c.globalAlpha = a ? 0.9 : Math.sin(f * Math.PI); c.fillStyle = ko ? "#fff" : "#eaf6ff"; c.strokeStyle = "rgba(8,26,44,.8)"; c.lineWidth = 2.4;
      c.font = `800 ${Math.round(r * 0.42)}px system-ui`; c.textAlign = "center"; c.textBaseline = "middle";
      const zx = -r * 0.62 - f * r * 0.15, zy = -r * 0.62 - f * r * 0.5; c.strokeText("z", zx, zy); c.fillText("z", zx, zy); c.globalAlpha = 1;
    } else if (sas) {                                                  // saklı su bulundu: şaşkın + parıltı
      [-gx, gx].forEach(x => { c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x, gy, gr * 1.7, 0, TAM); c.fill(); c.fillStyle = ink; c.beginPath(); c.arc(x, gy + gr * 0.15, gr * 0.95, 0, TAM); c.fill(); });
      if (agizVar) { c.beginPath(); c.ellipse(0, agizY + r * 0.04, r * 0.09, r * 0.13, 0, 0, TAM); c.fill(); }
      if (KZ) { const k = (zaman - s._sas) / 1.3; [[-0.9, -0.8], [0.95, -0.55], [0.75, 0.85]].forEach(([x, y], i) => KZ.piril(c, x * r, y * r, r * 0.2 * Math.sin(Math.min(1, k * 1.3 + i * 0.12) * Math.PI), 0.95)); }
    } else if (esne) {                                                 // esner
      const k = (zaman - s._esne) / 1.0;
      if (k < 0.7) kapaliGoz(); else acikGoz(1);
      if (agizVar) { const h = r * 0.2 * Math.sin(Math.min(1, k / 0.7) * Math.PI); c.beginPath(); c.ellipse(0, agizY + r * 0.05, r * 0.12, Math.max(0.6, h), 0, 0, TAM); c.fill(); }
    } else if (s._uyan > 0.5) {                                        // uyandı, susadı: "o" ağız
      acikGoz(Math.min(1, s._uyan * 1.2));
      if (agizVar) { c.beginPath(); c.ellipse(0, agizY + r * 0.03, r * 0.085, r * 0.11 * s._uyan, 0, 0, TAM); c.fill(); }
    } else {                                                           // dinleniyor
      kapaliGoz();
      if (agizVar) { c.beginPath(); c.arc(0, agizY - r * 0.05, r * 0.09, 0.3, Math.PI - 0.3); c.stroke(); }
    }
    c.restore();
  }

  // ------------------------------------------------------------------ dokunma geri bildirimi (§ 4.7) — dünya koordinatlarında
  const efekt = [];
  function dokun(p) {
    efekt.push({ tur: "halka", x: p.x, y: p.y, an: zaman }); if (efekt.length > 8) efekt.shift();
    if (!demo) titre(8);   // kök başlangıcı: 8 ms titreşim
    kapat();   // kök çizilirken Kıvrım konuşmaz
  }
  function yonGoster(p) {
    let en = null, ed = Infinity;
    for (const n of tumNoktalar()) { const d = Math.hypot(n.x - p.x, n.y - p.y); if (d < ed) { ed = d; en = n; } }
    if (!en || ed < 8) return;
    efekt.push({ tur: "yon", x: p.x, y: p.y, tx: en.x, ty: en.y, an: zaman }); if (efekt.length > 8) efekt.shift();
  }
  function efektCiz(c) {
    const a = az();
    for (let i = efekt.length - 1; i >= 0; i--) {
      const e = efekt[i], omur = e.tur === "halka" ? 0.32 : 0.75, k = (zaman - e.an) / omur;
      if (k >= 1 || k < 0) { efekt.splice(i, 1); continue; }
      c.save();
      if (e.tur === "halka") {
        const r = a ? 18 : 6 + 12 * (1 - (1 - k) * (1 - k));
        c.strokeStyle = `rgba(255,244,210,${(1 - k) * 0.95})`; c.lineWidth = 2.6; c.beginPath(); c.arc(e.x, e.y, r, 0, TAM); c.stroke();
      } else {
        const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
        const boy = Math.min(38, d - 6), il = a ? 0 : Math.min(1, k * 3) * 6, al = k < 0.7 ? 1 : (1 - k) / 0.3;
        const bx = e.x + ux * (6 + il), by = e.y + uy * (6 + il), ex = bx + ux * boy, ey = by + uy * boy;
        c.globalAlpha = al; c.lineCap = "round"; c.lineJoin = "round";
        c.strokeStyle = "rgba(36,18,6,.7)"; c.lineWidth = 5; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke();
        c.strokeStyle = "#fff1c0"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
        c.fillStyle = "#fff1c0"; c.strokeStyle = "rgba(36,18,6,.7)"; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(ex + ux * 7, ey + uy * 7); c.lineTo(ex - uy * 5, ey + ux * 5); c.lineTo(ex + uy * 5, ey - ux * 5); c.closePath(); c.fill(); c.stroke();
        if (KZ) KZ.piril(c, ex + ux * 10, ey + uy * 10, 4 * Math.sin(Math.min(1, k * 1.6) * Math.PI), 0.9);
      }
      c.restore();
    }
  }

  // ------------------------------------------------------------------ uçuşlar (§ 4.1.3–4.1.4): "+n kök", "+4 sn", ◆ sayaçlarına uçar
  let ucanSay = 0;
  function vur(hedef, sinif) {
    hedef.classList.remove("kok-vur", "kok-vur-yesil"); void hedef.offsetWidth;
    hedef.classList.add("kok-vur"); if (sinif === "yesil") hedef.classList.add("kok-vur-yesil");
    clearTimeout(hedef._kokVur); hedef._kokVur = setTimeout(() => hedef.classList.remove("kok-vur", "kok-vur-yesil"), 480);
  }
  function uc(metin, x, y, hedefId, sinif) {
    const hedef = $(hedefId); if (!hedef || !hedef.getClientRects().length) return false;
    if (az() || demo || ucanSay >= 6 || typeof hedef.animate !== "function") { vur(hedef, sinif); return false; }
    const r = tuval.getBoundingClientRect(), sx = r.left + ofsX + x * olcek, sy = r.top + ofsY + (y - buyume.kamera) * olcek;
    const hr = hedef.getBoundingClientRect(), dx = hr.left + hr.width / 2 - sx, dy = hr.top + hr.height / 2 - sy;
    const e = document.createElement("span"); e.className = "kok-ucan" + (sinif ? " " + sinif : ""); e.textContent = metin; e.setAttribute("aria-hidden", "true");
    e.style.left = Math.round(sx) + "px"; e.style.top = Math.round(sy) + "px";
    $("sahne").appendChild(e); ucanSay++;
    let bitti = false;
    const son = vurmali => { if (bitti) return; bitti = true; ucanSay--; if (e.isConnected) e.remove(); if (vurmali) vur(hedef, sinif); };
    try {
      const an = e.animate([
        { transform: "translate(-50%,-50%) scale(.5)", opacity: 0 },
        { transform: `translate(calc(-50% + ${Math.round(dx * 0.12)}px), calc(-50% - 34px)) scale(1.18)`, opacity: 1, offset: 0.28 },
        { transform: `translate(calc(-50% + ${Math.round(dx)}px), calc(-50% + ${Math.round(dy)}px)) scale(.72)`, opacity: 0.85 },
      ], { duration: 680, easing: "cubic-bezier(.2,.8,.2,1)" });
      an.onfinish = () => son(true); an.oncancel = () => son(false);
    } catch (x) { son(true); }
    setTimeout(() => son(true), 1500);   // güvenlik: animasyon hiç bitmezse öğe yine kalkar
    return true;
  }

  // ------------------------------------------------------------------ ses: Kıvrım'ın konuşma bipleri, kart açılışı, ağaç hışırtısı (§ 4.6)
  function heceSay(s) {
    s = String(s || "");
    let n = (s.match(/[aeiouyıöüâêîôûäåàáãéèëíìïóòõúùæøœаеёиоуыэюяіїєąę]+/gi) || []).length;
    n += (s.match(/[぀-ヿ㐀-鿿가-힯]/g) || []).length;
    n += Math.round((s.match(/[؀-ۿऀ-ॿ]/g) || []).length / 2.5);
    return Math.max(2, Math.min(10, n));
  }
  function bip(metin, gecikme) {
    const n = heceSay(metin), g = gecikme || 0;
    for (let i = 0; i < n; i++) ton(PENTA[3 + ((i * 3 + n) % 5)] * 2, 0.03, "sine", 0.02, g + i * 0.075);
    KV.konusBit = performance.now() + (g + n * 0.075) * 1000 + 80; KV.sonCiz = "";
  }
  let gurultu = null;
  function hisirti() {
    if (!ses) return;
    try { if (typeof Cekicilik !== "undefined" && Cekicilik.anahtar() && !Cekicilik.ayar("ses")) return; } catch (e) {}
    try {
      if (!gurultu) { const n = Math.round(ses.sampleRate * 0.35); gurultu = ses.createBuffer(1, n, ses.sampleRate); const v = gurultu.getChannelData(0); for (let i = 0; i < n; i++) v[i] = (Math.random() * 2 - 1) * (1 - i / n); }
      const k = ses.createBufferSource(), f = ses.createBiquadFilter(), g = ses.createGain(), t0 = ses.currentTime;
      k.buffer = gurultu; f.type = "bandpass"; f.frequency.value = 3200; f.Q.value = 0.8;
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);
      k.connect(f).connect(g).connect(ses.destination); k.start(t0); k.stop(t0 + 0.36);
    } catch (e) {}
  }

  // ------------------------------------------------------------------ Kıvrım: oyunda konuşan rehber (§ 4.2)
  // Konuştuğu altı an: ilk açılışta tanışma · yeni mekanik öğreticisi · kazanınca "bilgi kartım var" · takılınca (kuruma, 2× Baştan) ·
  // bölge sonu sahnesi · seri dönüm noktası (mola ve yeni yıl çekirdeğin kendi penceresinde). Örnek oynanışta altyazıları okur.
  // Balon kısa (~60 harf), 3,5 sn (uzun cümlede en çok 5 sn) ya da dokununca kapanır; kök çizilirken asla açılmaz.
  const KV = { c: null, ev: null, ifade: "bekle", ifadeAn: 0, konusBit: 0, kapatZ: 0, bekleyen: null, sonCiz: "", durum: null, sus: null, susAn: -9 };
  function kvTuval() {
    if (!KV.c) { const c = document.createElement("canvas"); c.className = "kok-kivrim"; c.setAttribute("aria-hidden", "true"); KV.c = c; }
    return KV.c;
  }
  function evSec(ev) {
    if (!ev) return;
    if (KV.ev && KV.ev !== ev) KV.ev.classList.remove("kv-ev");
    KV.ev = ev; ev.classList.add("kv-ev");
    const c = kvTuval(); if (c.parentNode !== ev || ev.firstChild !== c) ev.insertBefore(c, ev.firstChild);
    KV.sonCiz = "";
  }
  function ifadeAyarla(i) { KV.ifade = i; KV.ifadeAn = performance.now(); KV.sonCiz = ""; }
  function gorunur(id) { const e = $(id); return !!e && !e.classList.contains("gizli") && e.getClientRects().length > 0; }
  function konumAlt() {
    const vh = innerHeight; let ust = vh - 20;
    // kazanma: balon Filiz'in (ağacın dibinde kutlayan) üstünde durur, onu örtmez (geniş ekranda zaten yanda)
    if (gorunur("kazandi")) {
      const s = $("kazandi").querySelector(".alt-sayfa");
      if (s) {
        ust = s.getBoundingClientRect().top;
        const kam = buyume.elle ? buyume.kamera : KAMERA_AGAC;   // kamera ağaca doğru kayarken son konumu esas al
        const fu = tuval.getBoundingClientRect().top + ofsY + (TOHUM.y - 46 - kam) * olcek;   // Filiz'in yaprak uçları (ekran)
        if (innerWidth < 1100 && fu + 10 < ust) ust = Math.max(140, fu + 10);   // balonun alt kenarı yaprakların 4 px üstünde
      }
    }
    else if (gorunur("alt")) ust = $("alt").getBoundingClientRect().top;
    else if (gorunur("sekmeler")) ust = $("sekmeler").getBoundingClientRect().top;
    return Math.max(12, Math.round(vh - ust + 14));
  }
  // Balon su cebini örtmesin (denetim: 375 px'te bölüm 1 ve 120'de alttaki su kısmen gizleniyordu): altta bir su cebiyle çakışıyorsa balon,
  // üst çubuğun ve şeridin altına (gökyüzüne) alınır; orada da tohum ya da su ile daha çok çakışıyorsa alt konum kalır.
  function oyunKutulari() {
    const r = tuval.getBoundingClientRect(), kam = buyume && buyume.elle ? buyume.kamera : 0;
    const d = (x, y, yar) => ({ l: r.left + ofsX + (x - yar) * olcek, r: r.left + ofsX + (x + yar) * olcek, t: r.top + ofsY + (y - yar - kam) * olcek, b: r.top + ofsY + (y + yar - kam) * olcek });
    const su = (bolum.sular || []).filter(s => !(s.gizli && !s.goruldu && !s.ulasildi)).map(s => d(s.x, s.y, s.r + 8));
    return { su, tohum: [d(TOHUM.x, TOHUM.y - 20, 34)] };
  }
  const cakis = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  function balonKonumla(e, altCss) {
    if (!e) return;
    e.style.top = ""; e.style.bottom = altCss || "";
    if (durum !== "oyun" || !bolum || !bolum.sular || innerWidth >= 1100 || !gorunur(e.id)) return;
    try {
      const b = e.getBoundingClientRect(), h = b.height, kut = oyunKutulari();
      const alt = { l: b.left, r: b.right, t: b.top, b: b.bottom };
      const suAlt = kut.su.reduce((s, k) => s + cakis(alt, k), 0);
      if (suAlt <= 0) return;
      let ustSinir = 8;
      ["ust", "serit"].forEach(id => { if (gorunur(id)) ustSinir = Math.max(ustSinir, $(id).getBoundingClientRect().bottom + 8); });
      const ust = { l: b.left, r: b.right, t: ustSinir, b: ustSinir + h };
      const sUst = kut.su.concat(kut.tohum).reduce((s, k) => s + cakis(ust, k), 0);
      if (sUst < suAlt) { e.style.bottom = "auto"; e.style.top = Math.round(ustSinir) + "px"; }
    } catch (x) {}
  }
  function konus(metin, o) {
    o = o || {};
    const k = $("kivrim-konus"); if (!k || !metin) return false;
    if (aktifDal) { KV.bekleyen = { metin, o, son: zaman + 6 }; return false; }
    KV.bekleyen = null;
    $("kk-metin").textContent = metin;
    k.style.top = ""; k.style.bottom = konumAlt() + "px";
    evSec(k); ifadeAyarla(o.ifade || "mutlu");
    goster("kivrim-konus", true); balonKonumla(k, konumAlt() + "px");
    k.setAttribute("aria-label", t("maskotAd") + ": " + metin);
    bip(metin);
    KV.durum = durum;
    const sure = o.sure || Math.min(5, 3.5 + Math.max(0, String(metin).length - 32) * 0.05);
    clearTimeout(KV.kapatZ); KV.kapatZ = setTimeout(kapat, sure * 1000);
    return true;
  }
  function kapat() { clearTimeout(KV.kapatZ); KV.bekleyen = null; const k = $("kivrim-konus"); if (k && !k.classList.contains("gizli")) goster("kivrim-konus", false); }
  function acikMi() { return gorunur("kivrim-konus"); }

  function tanis() { return !demo && konus(t("c4_merhaba", { ad: t("maskotAd") }), { ifade: "mutlu" }); }
  let bastanNo = -1, bastanSay = 0;
  function bastan(no) {
    if (demo) return;
    if (no !== bastanNo) { bastanNo = no; bastanSay = 0; }
    if (++bastanSay === 2) setTimeout(() => { if (durum === "oyun" && !aktifDal) konus(t("c4_ipucuVer"), { ifade: "merakli" }); }, 380);
  }
  function kurudu() { if (!demo) setTimeout(() => { if (durum === "buyume" && gorunur("kazandi")) konus(t("c4_tekrar"), { ifade: "teselli" }); }, 520); }
  function kartVar() { return konus(t("c4_kartVar"), { ifade: "mutlu", sure: 1.9 }); }
  const SERI_AN = [3, 5, 7, 10, 14, 21, 30, 50, 75, 100, 150, 200, 250, 300, 365];
  function seri(n) { if (SERI_AN.includes(n)) setTimeout(() => { if (gorunur("kazandi")) konus(t("c4_seri", { n }), { ifade: "kutla" }); }, 700); }
  // öğretici balon (game.js ogreticiYaz): Kıvrım balonun köşesinde, ilk satır "Önce düşün, sonra çiz!"
  function ogreticiSus(e) {
    const s = document.createElement("span"); s.className = "kv-soz"; s.textContent = t("c4_dusun");
    e.insertBefore(s, e.firstChild); evSec(e); ifadeAyarla("merakli"); balonKonumla(e, "");
  }
  function ogreticiAcildi() { bip(t("c4_dusun"), 0.25); ifadeAyarla("merakli"); balonKonumla($("ogretici"), ""); }
  // örnek oynanış altyazısı: Kıvrım okur (demo1–8 metinleri aynı kalır)
  const ALTYAZI_IFADE = { demo3: "saskin", demo4: "dusunceli", demo6: "kutla", demo7: "kutla", demo8: "mutlu", ipDal: "merakli" };
  function altyazi(e, metin, anahtar) {
    let s = e.querySelector(".kv-yazi");
    if (!s) { e.textContent = ""; s = document.createElement("span"); s.className = "kv-yazi"; e.appendChild(s); }
    s.textContent = metin; evSec(e); ifadeAyarla(ALTYAZI_IFADE[anahtar] || "mutlu"); bip(metin);
  }
  // bölge sonu sahnesi (cekim.js): Kıvrım panelin üstünden bakar, sahne cümlesini söyler
  function bolgeSonu(panel, metin) { if (!panel) return; evSec(panel); ifadeAyarla("kutla"); bip(metin, 0.2); }
  // bilgi kartı açıldı (bilgi.js): kart sesi (440 → 660) ve Kıvrım'ın balondaki cümleyi okuması
  function kartAcildi(p) {
    ton(440, 0.05, "triangle", 0.04); ton(660, 0.07, "triangle", 0.04, 0.045);
    const b = p && p.querySelector(".ck-balon"); bip(b ? b.textContent : "", 0.16);
  }

  function kvCiz() {
    const ev = KV.ev, c = KV.c;
    if (!ev || !c || ev.classList.contains("gizli") || c.parentNode !== ev) return;
    const boy = c.clientWidth; if (!boy) return;
    const a = az(), simdi = performance.now(), anahtar = a ? KV.ifade + "|" + boy : "";
    if (a && KV.sonCiz === anahtar) return;
    KV.sonCiz = anahtar;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (c.width !== Math.round(boy * d)) { c.width = Math.round(boy * d); c.height = Math.round(boy * d); }
    const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, boy, boy);
    if (simdi - KV.susAn > 1000) { KV.susAn = simdi; try { KV.sus = { susler: Cekicilik.susTakililar(), mevsim: Cekicilik.mevsim() }; } catch (e) { KV.sus = { susler: {}, mevsim: null }; } }
    try { KZ.kivrim(x, boy, boy, { ifade: KV.ifade, t: a ? 0 : simdi / 1000, ifadeT: a ? 9 : (simdi - KV.ifadeAn) / 1000, konus: simdi < KV.konusBit, susler: KV.sus.susler, mevsim: KV.sus.mevsim, azHareket: a }); } catch (e) {}
  }

  // ------------------------------------------------------------------ geçişler (§ 4.5): oyuna giriş ölçeği, sekme kayması (azaltılmış harekette yalnız solma)
  function gecis(tur) {
    if (typeof tuval.animate !== "function") return;
    try {
      if (az()) tuval.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 150, easing: "ease-out" });
      else if (tur === "oyun") tuval.animate([{ transform: "scale(1.04)", opacity: 0.6 }, { transform: "none", opacity: 1 }], { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" });
      else tuval.animate([{ transform: `translateX(${tur === "sol" ? -28 : 28}px)`, opacity: 0.45 }, { transform: "none", opacity: 1 }], { duration: 240, easing: "cubic-bezier(.2,.8,.2,1)" });
    } catch (e) {}
  }

  // ------------------------------------------------------------------ Ana ekranı (§ 1.1.3, § 4.2 "Ana'da Filiz'in yanında", § 4.8.9)
  // Kıvrım Filiz'in solunda çimenin üstünde durur: bekler, göz kırpar, etrafa bakar (konuşmaz; konuşma anları § 4.2 listesinde).
  // Logo ikisinin üstünde kalır: logonun alt kenarı Filiz'in yaprak uçlarına inerse (ör. 1280×800) yalnız Ana'da dünya biraz aşağı kayar.
  const ANA = { anahtar: "", pay: 0 }, ANA_UST = 120, ANA_KV = 50;   // ANA_UST: Kıvrım'ın başı / Filiz'in yaprakları (dünya birimi)
  function anaPayHesapla() {
    if (durum !== "giris") return;
    const lg = $("logo"), gr = $("giris");
    if (!lg || !gr || gr.classList.contains("gizli") || !lg.offsetHeight) return;
    const anahtar = innerWidth + "x" + innerHeight + "|" + (ER.buyuk ? 1 : 0) + "|" + lg.offsetHeight + "|" + lg.offsetTop;
    if (anahtar === ANA.anahtar) return;
    ANA.anahtar = anahtar;
    const alt = gr.offsetTop + lg.offsetTop + lg.offsetHeight;   // giriş animasyonunun kaymasından etkilenmez
    ANA.pay = Math.max(0, Math.ceil(alt + 10 - (ofsY + ANA_UST * olcek)));
  }
  function anaPay() { return durum === "giris" ? ANA.pay : 0; }
  function anaKivrim(c) {
    if (durum !== "giris" || !KZ || !KZ.kivrim) return;
    const a = az(), simdi = performance.now();
    if (simdi - KV.susAn > 1000 || !KV.sus) { KV.susAn = simdi; try { KV.sus = { susler: Cekicilik.susTakililar(), mevsim: Cekicilik.mevsim() }; } catch (e) { KV.sus = { susler: {}, mevsim: null }; } }
    const B = ANA_KV;
    c.save(); c.translate(TOHUM.x - 46 - B / 2, YUZEY - 3 - B * 0.94);
    try { KZ.kivrim(c, B, B, { ifade: "bekle", t: a ? 0 : hareketZaman, ifadeT: 9, susler: KV.sus.susler, mevsim: KV.sus.mevsim, azHareket: a }); } catch (e) {}
    c.restore();
  }

  // ------------------------------------------------------------------ döngü ve olaylar
  function guncelle() {
    if (KV.bekleyen && !aktifDal) { const b = KV.bekleyen; KV.bekleyen = null; if (zaman < b.son && durum !== "giris") konus(b.metin, b.o); }
    if (acikMi() && KV.durum !== durum) kapat();
    kvCiz();
    anaPayHesapla();
  }
  tuval.addEventListener("pointermove", e => { if (durum === "oyun" || durum === "giris") { F.bak = dunyaKoord(e); F.bakAn = zaman; } }, { passive: true });
  tuval.addEventListener("pointerdown", e => { if (durum === "oyun") { F.bak = dunyaKoord(e); F.bakAn = zaman; } }, { passive: true });
  const kk = $("kivrim-konus");
  if (kk) kk.addEventListener("click", () => { kapat(); if (window.kokCekim) kokCekim.sesCal("dokun"); });
  // kendi sesi olmayan düğmeler: dokununca kısa tık (§ 4.6 düğme sesi)
  ["b-sonraki", "b-paylas", "b-orman-kapat", "b-ornek-gec", "b-dil", "orman-baslik", "b-ornek"].forEach(id => {
    const e = $(id); if (e) e.addEventListener("click", () => { if (window.kokCekim) kokCekim.sesCal("dokun"); });
  });

  return { filiz, filizOlay, filizIfade, suYuz, dokun, yonGoster, efektCiz, uc, bip, hisirti, konus, kapat, acikMi, tanis, bastan, kurudu, kartVar, seri,
    ogreticiSus, ogreticiAcildi, altyazi, bolgeSonu, kartAcildi, gecis, guncelle, kalp, anaPay, anaKivrim, _F: F, _KV: KV, _ANA: ANA };
})();

"use strict";
// Uykucu · kedinin odası
// Rüya dışındaki sahne: duvar saati ve pencere gerçek saati izler, gece lamba yanar. Kedi minderinde uyur;
// başının üstünde bugünün 5 rüya balonu süzülür. Biten balonda rüyanın küçük resmi ve yıldızları görünür.

const BALON_YER = [{ x: 70, y: 322 }, { x: 124, y: 258 }, { x: 200, y: 214 }, { x: 276, y: 248 }, { x: 330, y: 322 }];
const BALON_R = 36;
const KEDI_YER = { x: 194, y: 592, s: 1.25 };
let odaKalpler = [];

function kediPozu() {
  if (!gun || !gun.b) return { poz: "uyku", goz: false };
  const u = uyanis;
  if (u < .35) return { poz: "uyku", goz: false };
  if (u < .75) return { poz: "ger", goz: u > .55, ger: Math.sin((u - .35) / .4 * Math.PI) };
  return { poz: "otur", goz: true };
}

function odaCiz(c, zm) {
  const g = GORUNUR, saat = saatKesri(), isik = gunIsigi(saat);
  const ms = mevsimDurumu(), az = ms.az, kis = ms.ad === "kis";
  const sDuvar = odaSusu("duvar"), sRaf = odaSusu("raf"), sLamba = odaSusu("lamba"), sMinder = odaSusu("minder");
  // duvar
  const du = c.createLinearGradient(0, g.y0, 0, 470);
  du.addColorStop(0, renkKaristir("#2b2c58", "#f5e6d6", isik)); du.addColorStop(1, renkKaristir("#3a3566", "#eed6c4", isik));
  c.fillStyle = du; c.fillRect(g.x0, g.y0, g.x1 - g.x0, 470 - g.y0);
  // duvar kâğıdı: küçük yıldız/çiçek benekleri
  c.fillStyle = isik > .5 ? "rgba(214,160,170,.22)" : "rgba(190,180,255,.12)";
  for (let y = 40; y < 460; y += 46) for (let x = -40 + ((y / 46) % 2) * 23; x < 440; x += 46) { if (x < g.x0 - 10 || x > g.x1 + 10) continue; yildizYol(c, x, y, 4, 1.8, 4, 0); c.fill(); }
  if (sDuvar) tavanYildizCiz(c, isik, false, zm, az);   // süs: yıldız tavan (gündüz görünümü; gece parlaması karartmadan sonra)
  // süpürgelik ve zemin
  const ze = c.createLinearGradient(0, 470, 0, g.y1);
  ze.addColorStop(0, renkKaristir("#3c3050", "#d9b48f", isik)); ze.addColorStop(1, renkKaristir("#2a2340", "#c49a74", isik));
  c.fillStyle = ze; c.fillRect(g.x0, 470, g.x1 - g.x0, g.y1 - 470);
  c.strokeStyle = isik > .5 ? "rgba(150,100,70,.22)" : "rgba(10,8,30,.25)"; c.lineWidth = 1.5;
  for (let y = 500; y < g.y1; y += 34) { c.beginPath(); c.moveTo(g.x0, y); c.lineTo(g.x1, y); c.stroke(); }
  c.fillStyle = renkKaristir("#4a3f6a", "#f3e3cf", isik); c.fillRect(g.x0, 462, g.x1 - g.x0, 10);
  // güneş / ay huzmesi
  c.fillStyle = isik > .3 ? `rgba(255,240,200,${(ms.ad === "yaz" ? .23 : .16) * isik})` : "rgba(170,180,255,.06)";   // yazın huzme daha güçlü
  c.beginPath(); c.moveTo(34, 204); c.lineTo(150, 204); c.lineTo(300, 640); c.lineTo(80, 640); c.closePath(); c.fill();
  // halı
  c.fillStyle = isik > .5 ? "rgba(196,120,150,.35)" : "rgba(120,90,160,.35)"; c.beginPath(); c.ellipse(200, 622, 178, 48, 0, 0, 6.28); c.fill();
  c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.ellipse(200, 622, 160, 40, 0, 0, 6.28); c.stroke(); c.setLineDash([]);
  // raf, saksı, çerçeve
  c.fillStyle = renkKaristir("#5a4a78", "#c79a74", isik); yuvarlakYol(c, 288, 194, 96, 8, 3); c.fill();
  saksiCiz(c, isik, ms, sRaf ? 360 : 350);   // akvaryum takılıysa saksı biraz sağa kayar
  c.fillStyle = renkKaristir("#8b7aa8", "#f2d6a6", isik); yuvarlakYol(c, 298, 160, 30, 34, 3); c.fill();
  c.fillStyle = renkKaristir("#3d4d78", "#a9d4ec", isik); c.fillRect(302, 164, 22, 26);
  balikCiz(c, 313 + Math.sin(zm * 2.1) * 2, 178 + Math.cos(zm * 1.3), .45, 1, zm);   // raftaki resimdeki balık hafifçe yüzer (azaltılmış harekette zm = 0: durağan)
  if (sRaf) akvaryumCiz(c, isik, zm, az);
  // duvar saati (gerçek saat)
  saatCiz(c, 334, 116, 24, isik);
  // pencere (gece karartmasından önce, ama camı karartılmaz)
  pencereCiz(c, 26, 92, 132, 118, zm);
  // yan sehpa + lamba
  c.fillStyle = renkKaristir("#4b3a5e", "#b98a64", isik); yuvarlakYol(c, 22, 488, 70, 9, 3); c.fill(); c.fillRect(30, 496, 6, 62); c.fillRect(78, 496, 6, 62);
  c.fillStyle = renkKaristir("#5b4d74", "#e3c9a8", isik); c.fillRect(54, 458, 6, 30);
  if (sLamba) { c.fillStyle = renkKaristir("#8a7a5e", "#f8e3a0", isik); hilalYol(c, 55, 445, 13); c.fill(); }   // süs: ay lambası
  else { c.fillStyle = renkKaristir("#7d5f8c", "#f6d2b6", isik); c.beginPath(); c.moveTo(40, 462); c.lineTo(74, 462); c.lineTo(66, 436); c.lineTo(48, 436); c.closePath(); c.fill(); }
  sehpaEsyasi(c, isik, ms, zm);   // mevsim eşyası
  // minder
  c.fillStyle = "rgba(30,20,50,.22)"; c.beginPath(); c.ellipse(200, 612, 102, 18, 0, 0, 6.28); c.fill();
  if (sMinder) bulutMinderCiz(c, isik);   // süs: bulut minder
  else {
    const mg = c.createLinearGradient(0, 572, 0, 616); mg.addColorStop(0, renkKaristir("#6c5a9c", "#f4bfd0", isik)); mg.addColorStop(1, renkKaristir("#4a3d78", "#d98fae", isik));
    c.fillStyle = mg; c.beginPath(); c.ellipse(200, 596, 98, 28, 0, 0, 6.28); c.fill();
    c.fillStyle = renkKaristir("#7d6bb0", "#fbd6e2", isik); c.beginPath(); c.ellipse(200, 590, 80, 18, 0, 0, 6.28); c.fill();
  }
  if (kis) battaniyeCiz(c, isik);
  // kedi
  const kp = kediPozu();
  kediCiz(c, KEDI_YER.x, KEDI_YER.y, KEDI_YER.s, kp.poz, Object.assign({ t: zm, goz: kp.goz, ger: kp.ger }, kediBekleme(zm, kp)));
  cekim("sandikCiz", c, zm);   // oyuncak sandık (cekim.js; örnek oynanışta çizilmez)
  // gece karartması (pencere camı hariç)
  const karanlik = .5 * (1 - isik);
  if (karanlik > .01) {
    c.fillStyle = `rgba(12,14,44,${karanlik})`;
    c.beginPath(); c.rect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0); yuvarlakYol(c, 35, 101, 114, 100, 10); c.fill("evenodd");
    // lamba ışığı (kışın biraz daha sıcak ve geniş; ay lambası süsünde yumuşak gece ışığı)
    c.save(); c.globalCompositeOperation = "lighter";
    const LR = kis ? 209 : 190, lr = sLamba ? "255,226,170" : kis ? "255,190,120" : "255,200,120";
    const lg = c.createRadialGradient(57, 452, 4, 57, 452, LR);
    lg.addColorStop(0, `rgba(${lr},${.55 * (1 - isik)})`); lg.addColorStop(.4, `rgba(255,180,110,${.16 * (1 - isik)})`); lg.addColorStop(1, "rgba(255,180,110,0)");
    // (Aşama 2 düzeltmesi) dikdörtgen lambanın çevresine göre: önceden g.x0'dan 260 birim çiziliyordu, geniş ekranda (g.x0 ≈ −376) ışık hiç görünmüyordu
    const lx0 = Math.max(g.x0, 57 - LR);
    c.fillStyle = lg; c.fillRect(lx0, 250, 57 + LR - lx0, g.y1 - 250);
    c.restore();
    c.fillStyle = `rgba(255,226,160,${.85 * (1 - isik)})`;
    if (sLamba) hilalYol(c, 55, 445, 12); else { c.beginPath(); c.moveTo(48, 461); c.lineTo(66, 461); c.lineTo(63, 448); c.lineTo(51, 448); c.closePath(); }
    c.fill();
  }
  if (sDuvar && isik < .95) tavanYildizCiz(c, isik, true, zm, az);   // yıldız tavan geceleri parlar
  if (ms.yilbasi) isikZinciri(c, isik, zm, az);
  if (ms.ad === "ilkbahar") kelebekCiz(c, zm, az);
  cekim("ayCiz", c, zm);   // asılı kâğıt ay (Ay Rüyası; cekim.js) — karartmanın üstünde, gece de okunur
  cekim("sandikIsik", c, zm);   // hazır sandığın ışığı ve "!" balonu karartmanın üstünde
  // Zzz
  if (kp.poz === "uyku") {
    for (let i = 0; i < 3; i++) {
      const u = ((zm * .35 + i / 3) % 1);
      c.fillStyle = `rgba(255,255,255,${Math.sin(u * Math.PI) * .85})`;
      c.font = `800 ${12 + u * 12}px ${YAZI}`; c.textAlign = "center";
      c.fillText("z", 240 + u * 26 + Math.sin(u * 6) * 4, 552 - u * 70);
    }
  }
  // kalpler (kediyi sevince)
  odaKalpler.forEach((k, ki) => { k.t += 1 / 60; const a = 1 - k.t / 1.4; if (a <= 0 || k.t < 0) return; c.fillStyle = `rgba(255,140,170,${a})`; if (ERISIM.az) { if (ki > 0) return; c.font = `18px ${YAZI}`; c.textAlign = "center"; c.fillText("♥", k.x, k.y - 24); return; }   // azaltılmış hareket: tek durağan kalp
    c.font = `${14 + k.t * 8}px ${YAZI}`; c.textAlign = "center"; c.fillText("♥", k.x + Math.sin(k.t * 5 + k.f) * 6, k.y - k.t * 60); });
  odaKalpler = odaKalpler.filter(k => k.t < 1.4);
  if (gun) balonlariCiz(c, zm);
}

function saatCiz(c, x, y, r, isik) {
  const d = new Date(), sa = d.getHours() % 12 + d.getMinutes() / 60, dk = d.getMinutes() + d.getSeconds() / 60;
  c.fillStyle = "rgba(40,20,50,.18)"; c.beginPath(); c.arc(x + 2, y + 3, r + 3, 0, 6.28); c.fill();
  c.fillStyle = renkKaristir("#6b5a8e", "#e7b98f", isik); c.beginPath(); c.arc(x, y, r + 3, 0, 6.28); c.fill();
  c.fillStyle = renkKaristir("#d8d2ee", "#fffaf2", isik); c.beginPath(); c.arc(x, y, r, 0, 6.28); c.fill();
  c.fillStyle = "rgba(80,60,90,.6)";
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; c.beginPath(); c.arc(x + Math.sin(a) * (r - 5), y - Math.cos(a) * (r - 5), i % 3 ? 1 : 1.8, 0, 6.28); c.fill(); }
  c.strokeStyle = "#4b3a5e"; c.lineCap = "round";
  const el = (aci, boy, kal) => { c.lineWidth = kal; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(aci) * boy, y - Math.cos(aci) * boy); c.stroke(); };
  el(sa / 12 * 6.2832, r * .5, 3); el(dk / 60 * 6.2832, r * .75, 2);
  c.fillStyle = "#e48aa4"; c.beginPath(); c.arc(x, y, 2.4, 0, 6.28); c.fill();
}

function siradakiRuya() { return gun ? gun.r.findIndex(x => x.y === 0) : -1; }

function balonlariCiz(c, zm) {
  const sira = siradakiRuya(), uyandi = gun.b, kis = mevsimDurumu().ad === "kis";
  // düşünce izi
  if (!uyandi) {
    [[238, 532, 4], [246, 500, 6], [238, 466, 8], [224, 428, 10]].forEach(([x, y, r], i) => {
      c.fillStyle = `rgba(255,255,255,${.5 + Math.sin(zm * 2 + i) * .15})`; c.beginPath(); c.arc(x, y + Math.sin(zm * 1.5 + i) * 2, r, 0, 6.28); c.fill();
    });
  }
  BALON_YER.forEach((p, i) => {
    const sonuc = gun.r[i], bitti = sonuc.y > 0, siradaki = i === sira;
    const y = p.y + Math.sin(zm * 1.2 + i * 1.3) * 4, x = p.x;
    const R = (BALON_R + (siradaki ? Math.sin(zm * 3) * 2 : 0)) * (ERISIM.kor && siradaki ? 1.1 : 1);   // renk körü: sıradaki balon %10 büyük
    if (siradaki) yumusakDaire(c, x, y, R + 26, "255,226,140", .55);
    else yumusakDaire(c, x, y, R + 14, "255,255,255", bitti ? .35 : .18);
    if (bitti) {
      const tn = RUYALAR[gun.t[i]];
      kucukCerceve(c, x, y, R - 3, tn.kucukRenk[0], tn.kucukRenk[1], k => tn.kucuk(k));
    } else {
      c.fillStyle = ERISIM.yuksek ? "#fff" : siradaki ? "rgba(255,248,236,.92)" : "rgba(255,255,255,.28)"; c.beginPath(); c.arc(x, y, R - 3, 0, 6.28); c.fill();
      c.fillStyle = ERISIM.yuksek ? "#2b2350" : siradaki ? "#b48ad8" : "rgba(255,255,255,.75)"; c.font = `800 ${siradaki ? 30 : 24}px ${YAZI}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("?", x, y + 1); c.textBaseline = "alphabetic";
    }
    // gökkuşağı kenar
    const kg = c.createLinearGradient(x - R, y - R, x + R, y + R);
    kg.addColorStop(0, "rgba(255,190,220,.9)"); kg.addColorStop(.5, "rgba(190,220,255,.9)"); kg.addColorStop(1, "rgba(220,255,210,.9)");
    c.strokeStyle = ERISIM.yuksek ? "#2b2350" : kg; c.lineWidth = ERISIM.yuksek ? 4 : siradaki ? 3.5 : 2.5; c.beginPath(); c.arc(x, y, R, 0, 6.28); c.stroke();
    if (ERISIM.kor && siradaki) { c.font = "20px " + YAZI; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#000"; c.fillText("👆", x, y + R + 18); c.textBaseline = "alphabetic"; }
    c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.ellipse(x - R * .45, y - R * .5, R * .2, R * .1, -.6, 0, 6.28); c.fill();
    if (kis) {   // kış: kenarda kırağı noktaları ve küçük bir kar tanesi
      c.save(); c.strokeStyle = "rgba(235,245,255,.7)"; c.lineWidth = 1.6; c.setLineDash([1.5, 5]); c.beginPath(); c.arc(x, y, R + 4, 0, 6.28); c.stroke(); c.restore();
      karTanesi(c, x + R * .66, y - R * .66, 5, "rgba(255,255,255,.95)", 1.3);
    }
    // numara ve yıldızlar
    c.font = `800 14px ${YAZI}`; c.textAlign = "center";   // numara 14 birim (≈ 13 px altına inmez)
    // yüksek karşıtlık + açık (gündüz) duvar: yıldızlar koyu kenarlı, numara koyu mürekkep; koyu duvarda beyaz kalır
    const ykAcik = ERISIM.yuksek && gunIsigi(saatKesri()) > .5;
    if (bitti) {
      for (let k = 0; k < 3; k++) {
        c.fillStyle = k < sonuc.y ? "#ffd45e" : ykAcik ? "rgba(43,35,80,.28)" : "rgba(255,255,255,.35)";
        yildizYol(c, x + (k - 1) * 14, y + R + 12, 6, 2.6); c.fill();
        if (ykAcik) { c.strokeStyle = "#2b2350"; c.lineWidth = 1.6; c.stroke(); }
      }
    } else {
      // zor bölüm: numaranın önünde ⚡ (çok zor ⚡⚡) — oyuncu balona dokunmadan görür (yalnız motorla kurulan planlarda)
      const zr = gun.k ? (gun.k[i] === "cokZor" ? "⚡⚡ " : gun.k[i] === "zor" ? "⚡ " : "") : "";
      c.fillStyle = ykAcik ? "#2b2350" : ERISIM.yuksek ? "#fff" : "rgba(255,255,255,.85)"; c.fillText(zr + (i + 1), x, y + R + 16);
    }
  });
}

// Odada dokunulan şey: { tur: "balon", i } | { tur: "kedi" } | null
function odaDokun(p) {
  if (gun) for (let i = 0; i < BALON_YER.length; i++) if (uzak(p, BALON_YER[i]) < BALON_R + 12) return { tur: "balon", i };
  const dx = (p.x - (KEDI_YER.x + 5)) / 70, dy = (p.y - (KEDI_YER.y - 24)) / 44;
  if (dx * dx + dy * dy < 1) return { tur: "kedi" };
  return null;
}
function kediSev() {
  for (let i = 0; i < 3; i++) odaKalpler.push({ x: KEDI_YER.x + 20 + (Math.random() - .5) * 30, y: KEDI_YER.y - 50, t: -i * .18, f: Math.random() * 6 });
  const kp = kediPozu();
  kediSevT = zaman;
  if (kp.poz === "otur" && !ERISIM.az) kediTepki([["mutlu", 1.5]]);   // uyanık kediye dokunma: 1,5 sn mutlu yüz (uyuyana yalnız kulak seğirmesi)
  else if (kp.poz === "otur") kediTepki([["mutlu", .8]]);
}

// ---------- Kedinin bekleme canlılığı (çekicilik Aşama 4) ----------
// Uyurken kulak seğirir (8 sn'de bir, 150 ms), dokununca da seğirir; uyanıkken 12 sn'de bir esner ("mrrr"), göz bebekleri son
// dokunulan noktaya bakar (5 sn sonra yavaşça döner). Azaltılmış harekette zm = 0 olduğundan hepsi durağandır.
let kediSevT = -99, kediBakP = null, kediBakT = -99, kediEsneCalindi = -1;
function kediBakAyarla(p) { kediBakP = { x: p.x, y: p.y }; kediBakT = zaman; }
function kediBekleme(zm, kp) {
  const o = {};
  if (ERISIM.az) return o;
  if (kp.poz === "uyku") {
    const ph = zm % 8, dk = zaman - kediSevT;
    const sg = ph > 6.5 && ph < 6.65 ? Math.sin((ph - 6.5) / .15 * Math.PI) : 0, sd = dk >= 0 && dk < .3 ? Math.sin(dk / .3 * Math.PI) : 0;
    o.kulakSeg = Math.max(sg, sd);
    o.yanak = true;
    return o;
  }
  if (kp.poz === "ger") { o.esneme = Math.max(0, kp.ger || 0); return o; }   // uyanış gerinmesinin tepesinde esneme
  const dongu = Math.floor(zm / 12), ph = zm % 12;
  if (ph > 10.5 && ph < 11.4) {
    o.esneme = Math.sin((ph - 10.5) / .9 * Math.PI);
    if (kediEsneCalindi !== dongu && durum === "oda") { kediEsneCalindi = dongu; try { sesMirr(); } catch (e) {} }
  }
  const g = zaman - kediBakT;
  if (kediBakP && g >= 0 && g < 5) {
    const dx = kediBakP.x - (KEDI_YER.x + 5), dy = kediBakP.y - (KEDI_YER.y - 60), d = Math.hypot(dx, dy) || 1;
    const k = Math.min(1, g / .3) * Math.min(1, (5 - g) / 1);
    o.bak = { x: dx / d * k, y: dy / d * k };
  }
  const sg = zm % 7;
  if (sg > 5.2 && sg < 5.35) o.kulakSeg = Math.sin((sg - 5.2) / .15 * Math.PI);   // uyanıkken de kulak oynar
  return o;
}

// ---------- Mevsim ve odadaki süsler (çekicilik Aşama 2, tasarım § 2.5–2.6) ----------
// Mevsim çekirdekten (Cekicilik.mevsim: kis/ilkbahar/yaz/sonbahar, yılbaşı 15 Ara–7 Oca), saniyede bir okunur.
// az: azaltılmış hareket (çekirdek ayarı ya da sistem) → mevsim parçacıkları (kar tanesi, yaprak, kelebek, havai fişek) durur.
let mevsimOn = { t: -1e9, v: null };
function mevsimDurumu() {
  const n = Date.now();
  if (mevsimOn.v && n - mevsimOn.t < 1000) return mevsimOn.v;
  const d = new Date(), ay = d.getMonth() + 1, gn = d.getDate();
  let m = null, az = false;
  try { if (typeof Cekicilik !== "undefined") { m = Cekicilik.mevsim(); az = !!Cekicilik.azHareket(); } } catch (e) { m = null; }
  if (!m || !m.ad) m = { ad: ay === 12 || ay <= 2 ? "kis" : ay <= 5 ? "ilkbahar" : ay <= 8 ? "yaz" : "sonbahar", yilbasi: (ay === 12 && gn >= 15) || (ay === 1 && gn <= 7) };
  // yılbaşı gecesi (31 Ara 23:00 – 1 Oca 01:00): pencerede sessiz havai fişek
  const gece = (ay === 12 && gn === 31 && d.getHours() >= 23) || (ay === 1 && gn === 1 && d.getHours() < 1);
  mevsimOn = { t: n, v: { ad: m.ad, yilbasi: !!m.yilbasi, gece: !!m.yilbasi && gece, az } };
  return mevsimOn.v;
}
const odaSusu = y => (KEDI_SUSLER ? susId(KEDI_SUSLER[y]) : null);
const rgbYaz = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(",");

// Duvar: Yıldız tavan süsü — fosforlu yıldız çıkartmaları (gündüz soluk, gece parlar) ve silik takımyıldız çizgileri
const TAVAN_YILDIZ = [[176, 46, 6], [198, 96, 4.5], [182, 148, 4], [264, 40, 5.5], [288, 82, 4.5], [326, 36, 6], [372, 62, 5], [388, 116, 4]];
function tavanYildizCiz(c, isik, gece, zm, az) {
  const a = gece ? (1 - isik) : isik * .55 + .12;
  if (a < .03) return;
  c.save();
  if (gece) {
    c.globalCompositeOperation = "lighter";
    c.strokeStyle = `rgba(220,230,255,${.2 * a})`; c.lineWidth = 1; c.setLineDash([2, 4]);
    c.beginPath(); [[0, 1], [1, 2], [3, 4], [4, 5], [5, 6], [6, 7]].forEach(([p, q]) => { c.moveTo(TAVAN_YILDIZ[p][0], TAVAN_YILDIZ[p][1]); c.lineTo(TAVAN_YILDIZ[q][0], TAVAN_YILDIZ[q][1]); }); c.stroke();
    c.setLineDash([]);
  }
  TAVAN_YILDIZ.forEach(([x, y, r], i) => {
    const p = az ? 1 : .8 + .2 * Math.sin(zm * 1.6 + i * 1.9);
    if (gece) yumusakDaire(c, x, y, r * 3.4, "255,240,170", .35 * a * p);
    c.fillStyle = gece ? `rgba(255,246,190,${.9 * a * p})` : `rgba(255,226,140,${a})`;
    yildizYol(c, x, y, r, r * .46); c.fill();
  });
  c.restore();
}
// Saksı: mevsime göre — ilkbaharda pembe çiçek, sonbaharda turuncu yaprak, yılbaşında saksıda minik çam (yıldız + top süsler)
function saksiCiz(c, isik, ms, px) {
  c.fillStyle = renkKaristir("#6d4b5e", "#d98a6a", isik); yuvarlakYol(c, px, 172, 22, 22, 4); c.fill();
  const ox = px + 11;
  if (ms.yilbasi) {
    c.fillStyle = renkKaristir("#24473c", "#4f9a6c", isik);
    [13, 11, 8.5].forEach((w, j) => { const y = 168 - j * 8; c.beginPath(); c.moveTo(ox - w, y); c.lineTo(ox + w, y); c.lineTo(ox, y - 13); c.closePath(); c.fill(); });
    [["#f48fb1", -6, 162], ["#f6c94c", 5, 157], ["#8fe0c0", -2, 150]].forEach(([r, dx, y]) => { c.fillStyle = r; c.beginPath(); c.arc(ox + dx, y, 2, 0, 6.28); c.fill(); });
    c.fillStyle = "#ffd45e"; yildizYol(c, ox, 140, 4.6, 2); c.fill();
    return;
  }
  c.fillStyle = ms.ad === "sonbahar" ? renkKaristir("#5a3f2c", "#d9925a", isik) : renkKaristir("#2f5a4c", "#7fbf8a", isik);
  [[-8, -18, -.5], [0, -24, 0], [8, -18, .5]].forEach(([dx, dy, a]) => { c.beginPath(); c.ellipse(ox + dx, 172 + dy / 2, 5, 11, a, 0, 6.28); c.fill(); });
  if (ms.ad === "ilkbahar") [[-9, 158], [0, 151], [9, 158]].forEach(([dx, y]) => {
    c.fillStyle = renkKaristir("#8a5a7a", "#f7a8c4", isik);
    for (let p = 0; p < 5; p++) { const a = p / 5 * 6.2832; c.beginPath(); c.arc(ox + dx + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 2, 0, 6.28); c.fill(); }
    c.fillStyle = "#f2c94c"; c.beginPath(); c.arc(ox + dx, y, 1.3, 0, 6.28); c.fill();
  });
}
// Raf: Akvaryum süsü — yuvarlak fanus, iki balık, kabarcıklar
function akvaryumCiz(c, isik, zm, az) {
  const x = 339, y = 182, r = 11.5;
  c.save();
  c.beginPath(); c.arc(x, y, r, 0, 6.28); c.globalAlpha = .9; c.fillStyle = renkKaristir("#3d5a88", "#cfeefa", isik); c.fill(); c.globalAlpha = 1;
  c.save(); c.clip();
  c.fillStyle = renkKaristir("#2c4470", "#8cc8e8", isik); c.fillRect(x - r, y - r * .25, r * 2, r * 1.3);
  balikCiz(c, x - 3 + (az ? 0 : Math.sin(zm * .9) * 3), y + 3, .26, 1, 0);
  balikCiz(c, x + 4 + (az ? 0 : Math.sin(zm * .7 + 2) * 2.5), y - 1, .2, -1, 0, "#7fb2e8", "#bcd8f6");
  if (!az) for (let i = 0; i < 3; i++) { const u = (zm * .5 + i / 3) % 1; c.fillStyle = `rgba(255,255,255,${.7 * (1 - u)})`; c.beginPath(); c.arc(x + 5 + Math.sin(u * 7 + i) * 1.4, y + 6 - u * 14, .9 + u, 0, 6.28); c.fill(); }
  c.restore();
  c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, r, 0, 6.28); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.2; c.beginPath(); c.arc(x - 2, y - 2, r * .65, 3.5, 4.3); c.stroke();
  c.fillStyle = renkKaristir("#6b5a8e", "#e7d2f3", isik); yuvarlakYol(c, x - 7, y - r - 1.5, 14, 3.5, 1.5); c.fill();
  c.restore();
}
// Lamba: Ay lambası süsü — hilal biçimli abajur (gece ışığı)
function hilalYol(c, x, y, r) { c.beginPath(); c.arc(x, y, r, Math.PI * .3, Math.PI * 1.7, false); c.arc(x + r * .5, y - r * .08, r * .78, Math.PI * 1.52, Math.PI * .48, true); c.closePath(); }
// Yan sehpada mevsim eşyası: ilkbahar lale, yaz limonata, sonbahar balkabağı, kış buharı tüten süt
function sehpaEsyasi(c, isik, ms, zm) {
  const x = 81;
  if (ms.ad === "kis") {
    const k = renkKaristir("#6a5c8e", "#f4e6f0", isik);
    c.fillStyle = k; yuvarlakYol(c, x - 6, 475, 12, 13, 3); c.fill();
    c.strokeStyle = k; c.lineWidth = 2; c.beginPath(); c.arc(x + 6.5, 481, 3.4, -1.3, 1.3); c.stroke();
    c.fillStyle = "#e05a5a"; c.fillRect(x - 6, 480, 12, 2.4);
    c.fillStyle = "rgba(255,255,255,.95)"; c.beginPath(); c.ellipse(x, 476, 5, 1.6, 0, 0, 6.28); c.fill();
    if (!ms.az) for (let i = 0; i < 2; i++) { const u = (zm * .45 + i / 2) % 1; c.strokeStyle = `rgba(255,255,255,${.55 * Math.sin(u * Math.PI)})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 2 + i * 4, 472 - u * 4); c.quadraticCurveTo(x + 2 + i * 4 + Math.sin(u * 6) * 2, 466 - u * 8, x - 1 + i * 4, 458 - u * 10); c.stroke(); }
  } else if (ms.ad === "ilkbahar") {
    c.strokeStyle = renkKaristir("#2f5a4c", "#6fae7a", isik); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 1, 478); c.lineTo(x - 4, 462); c.moveTo(x + 1, 478); c.lineTo(x + 4, 465); c.stroke();
    [[-4, 460, "#f48fb1"], [4, 463, "#e05a5a"]].forEach(([dx, y, r]) => { const lx = x + dx; c.fillStyle = renkKaristir("#5a3f5e", r, isik); c.beginPath(); c.moveTo(lx - 3.5, y - 4); c.lineTo(lx - 1.5, y - 1); c.lineTo(lx, y - 5); c.lineTo(lx + 1.5, y - 1); c.lineTo(lx + 3.5, y - 4); c.quadraticCurveTo(lx + 3.5, y + 3, lx, y + 3); c.quadraticCurveTo(lx - 3.5, y + 3, lx - 3.5, y - 4); c.fill(); });
    c.fillStyle = renkKaristir("#4a6a8e", "#a9d4ec", isik); c.beginPath(); c.moveTo(x - 5, 476); c.lineTo(x + 5, 476); c.lineTo(x + 4, 488); c.lineTo(x - 4, 488); c.closePath(); c.fill();
  } else if (ms.ad === "yaz") {
    c.fillStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.moveTo(x - 5, 474); c.lineTo(x + 5, 474); c.lineTo(x + 4, 488); c.lineTo(x - 4, 488); c.closePath(); c.fill();
    c.fillStyle = renkKaristir("#8a7a3e", "#f6e27a", isik); c.beginPath(); c.moveTo(x - 4.6, 477); c.lineTo(x + 4.6, 477); c.lineTo(x + 3.8, 487); c.lineTo(x - 3.8, 487); c.closePath(); c.fill();
    c.strokeStyle = "#f48fb1"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + 1, 486); c.lineTo(x + 4, 468); c.lineTo(x + 7, 466); c.stroke();
    c.fillStyle = "#f2c94c"; c.beginPath(); c.arc(x - 4.5, 475, 3, 0, 6.28); c.fill(); c.fillStyle = "#fff6c4"; c.beginPath(); c.arc(x - 4.5, 475, 1.8, 0, 6.28); c.fill();
  } else {
    c.fillStyle = renkKaristir("#7a4a2e", "#f0a05a", isik);
    [-4, 0, 4].forEach(dx => { c.beginPath(); c.ellipse(x + dx, 482, 4.4, 6, 0, 0, 6.28); c.fill(); });
    c.strokeStyle = "rgba(120,60,20,.35)"; c.lineWidth = 1; [-2, 2].forEach(dx => { c.beginPath(); c.moveTo(x + dx, 477); c.quadraticCurveTo(x + dx * 1.6, 482, x + dx, 487.5); c.stroke(); });
    c.fillStyle = renkKaristir("#3a4a2e", "#7fa86a", isik); c.fillRect(x - 1, 472.5, 2.2, 4.5);
  }
}
// Minder: Bulut minder süsü — kabarık bulut
function bulutMinderCiz(c, isik) {
  const g = c.createLinearGradient(0, 556, 0, 622); g.addColorStop(0, renkKaristir("#8a86c0", "#ffffff", isik)); g.addColorStop(1, renkKaristir("#5c5896", "#d9d2f6", isik));
  c.fillStyle = g; c.beginPath();
  [[200, 602, 98, 20], [134, 592, 30, 20], [168, 582, 34, 24], [206, 577, 38, 26], [246, 582, 34, 24], [276, 593, 26, 18]].forEach(([x, y, a, b]) => { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, 6.28); });
  c.fill();
  c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.ellipse(190, 568, 22, 6, -.1, 0, 6.28); c.fill();
}
// Kış: minderin ucunda örgü battaniye (zikzak desenli)
function battaniyeCiz(c, isik) {
  c.save();
  c.beginPath(); c.moveTo(252, 580); c.quadraticCurveTo(276, 574, 298, 586); c.lineTo(300, 612); c.quadraticCurveTo(276, 620, 256, 612); c.closePath();
  c.fillStyle = renkKaristir("#7a4a68", "#e9a0b4", isik); c.fill(); c.clip();
  c.strokeStyle = renkKaristir("#e8dcf0", "#fff6ea", isik); c.lineWidth = 2;
  [589, 601].forEach(y => { c.beginPath(); for (let x = 250, j = 0; x <= 302; x += 5, j++) { const yy = y + (j % 2 ? -2.5 : 2.5); j ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); });
  c.restore();
  c.fillStyle = renkKaristir("#e8dcf0", "#fff6ea", isik); for (let x = 260; x <= 296; x += 6) { c.beginPath(); c.arc(x, 614, 1.6, 0, 6.28); c.fill(); }
}
// Yılbaşı ışıkları: pencerenin üstünde 8, rafın altında 6 ampul; 3 sn'de bir sırayla parlar (azaltılmış harekette sabit)
const ISIK_RENK = ["#f6c94c", "#f48fb1", "#8fe0c0", "#b9a7e8"];
function isikZinciri(c, isik, zm, az) {
  const ampuller = [];
  const tel = (x0, x1, y, sarkma, n, k) => {
    c.strokeStyle = "rgba(60,70,60,.55)"; c.lineWidth = 1; c.beginPath();
    for (let i = 0; i <= 20; i++) { const u = i / 20, x = x0 + (x1 - x0) * u, yy = y + Math.sin(u * Math.PI) * sarkma; i ? c.lineTo(x, yy) : c.moveTo(x, yy); }
    c.stroke();
    for (let i = 0; i < n; i++) { const u = (i + .5) / n; ampuller.push({ x: x0 + (x1 - x0) * u, y: y + Math.sin(u * Math.PI) * sarkma + 4, k: k + i }); }
  };
  tel(20, 164, 90, 10, 8, 0); tel(290, 382, 203, 6, 6, 8);
  const gece = 1 - isik;
  ampuller.forEach(a => {
    const p = az ? 1 : .45 + .55 * Math.max(0, Math.cos(zm * 2.0944 - a.k * .45)), renk = ISIK_RENK[a.k % 4];
    if (gece > .05) { c.save(); c.globalCompositeOperation = "lighter"; yumusakDaire(c, a.x, a.y, 11, rgbYaz(renk), .5 * gece * p); c.restore(); }
    c.fillStyle = renk; c.globalAlpha = .55 + .45 * p;
    const sekil = a.k % 3;
    if (sekil === 0) { c.beginPath(); c.arc(a.x, a.y, 3.2, 0, 6.28); c.fill(); }
    else if (sekil === 1) { yildizYol(c, a.x, a.y, 4, 1.8); c.fill(); }
    else { c.beginPath(); c.moveTo(a.x, a.y - 4); c.quadraticCurveTo(a.x + 3.4, a.y + 1, a.x, a.y + 3.4); c.quadraticCurveTo(a.x - 3.4, a.y + 1, a.x, a.y - 4); c.fill(); }
    c.globalAlpha = 1;
  });
}
// İlkbahar: iki kelebek (azaltılmış harekette kanatları açık, yerinde)
function kelebekCiz(c, zm, az) {
  [[178, 150, "#f7a8c4", 0], [104, 410, "#b9a7e8", 2.4]].forEach(([x0, y0, renk, f]) => {
    const x = az ? x0 : x0 + Math.sin(zm * .5 + f) * 14, y = az ? y0 : y0 + Math.sin(zm * .9 + f) * 8, k = az ? 1 : .35 + .65 * Math.abs(Math.sin(zm * 7 + f));
    c.save(); c.translate(x, y);
    c.fillStyle = renk; [-1, 1].forEach(d => { c.beginPath(); c.ellipse(d * 4 * k, -2, 4.2 * k, 3.4, d * .5, 0, 6.28); c.ellipse(d * 3 * k, 2.5, 3 * k, 2.4, -d * .4, 0, 6.28); c.fill(); });
    c.fillStyle = "#5a4a78"; c.fillRect(-.7, -4, 1.4, 8.5);
    c.restore();
  });
}

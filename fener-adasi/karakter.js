"use strict";
// Fener Adası · çekicilik aşama 4: karakterler ve arayüz cilası (TASARIM-CEKICILIK.md § 4).
// Fitil (rehber kedi) ada şeridinde ve ana ekranda yaşar: boşta nefes alır, göz kırpar, kulağını oynatır, 30 sn dokunulmazsa uyur;
// gemi ışık alınca mutlu, korsan uyanınca şaşkın, başarısız yakışta üzgün (en çok 1,2 sn), kazanınca kutlar. Dokununca mırlar.
// Konuşma balonu Fitil'e bağlıdır, ızgaranın üstüne binmez, bölümde kendiliğinden en çok bir kez konuşur.
// Yeni sesler (ton() ile, dosya yok), üç ayrı ses/titreşim anahtarı ve ızgara halka dalgası da burada.
// Çizim kancaları: ada.js fitilSahneCiz · game.js fitilOlay / krHalkaCiz / krFener* / krIsinAlfa / krGemiT.

// ---------- ayarlar (ses efekti kayit.ses'te kalır; ortam sesi, titreşim ve Fitil'in konuşması ayrı anahtarda, yalnız değişince yazılır) ----------
const KR_ANAHTAR = "fener-adasi-ses-v1";
const krAy = { ortam: true, titre: true, fitil: true };
try { const k = JSON.parse(localStorage.getItem(KR_ANAHTAR)); if (k && typeof k === "object") ["ortam", "titre", "fitil"].forEach(a => { if (typeof k[a] === "boolean") krAy[a] = k[a]; }); } catch (e) {}
const krKaydet = () => { try { localStorage.setItem(KR_ANAHTAR, JSON.stringify(krAy)); } catch (e) {} };
function krAyarla(a, v) {
  krAy[a] = !!v; krKaydet();
  if (a === "ortam" && window.dalgaCik) window.dalgaCik.gain.value = krAy.ortam ? 1 : 0;
  if (a === "fitil" && !v) $("ipucu-balon").classList.add("gizli");
}
// ⚙️ ayarlar ekranına üç anahtar (çekirdeğin anahtar biçimiyle; bilgi.js bkDomDenetle çağırır)
function krAyarlarEk(g) {
  if (g.querySelector(".kr-ayar")) return;
  const kutu = document.createElement("div"); kutu.className = "ck-ayarlar kr-ayar";
  [["ortam", "🌊"], ["titre", "📳"], ["fitil", "🐱"]].forEach(([a, simge]) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "ck-anahtar"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(krAy[a]));
    const s1 = document.createElement("span"); s1.className = "ck-anahtar-simge"; s1.setAttribute("aria-hidden", "true"); s1.textContent = simge;
    const s2 = document.createElement("span"); s2.className = "ck-anahtar-ad"; s2.textContent = t("ak." + a);
    const s3 = document.createElement("span"); s3.className = "ck-anahtar-yuva"; s3.setAttribute("aria-hidden", "true");
    const s4 = document.createElement("span"); s4.className = "ck-anahtar-top"; s3.append(s4);
    b.append(s1, s2, s3);
    b.onclick = () => { krAyarla(a, !krAy[a]); b.setAttribute("aria-checked", String(krAy[a])); sesBaslat(); ton(660, .07, "triangle", .045); if (a === "titre") titre(20); };
    kutu.append(b);
  });
  const once = g.querySelector(".bk-ogretmen-dugme");
  if (once) g.insertBefore(kutu, once); else g.append(kutu);
}

// ---------- yeni sesler (§ 4.C.4; hepsi ton() ile, kayit.ses kapalıysa sessiz) ----------
const sesYanlis = () => { ton(330, .24, "sine", .045); ton(262, .36, "sine", .04, .15); };
const sesAha = () => { ton(392, .1, "square", .016); ton(523, .18, "square", .016, .1); };
const sesRozet = () => { ton(PENTA[4], .5, "sine", .05); ton(PENTA[7], .75, "sine", .04, .12); ton(PENTA[7], .45, "sine", .01, .34); };
const sesTik = () => ton(520, .05, "triangle", .028);
const sesHorlama = () => { ton(62, 1.3, "sawtooth", .011); ton(78, 1.1, "sawtooth", .008, 1.5); };
function sesMiyav() {   // alçak üçgen dalga + titreşimli genlik + tiz "mrr"
  if (!ses || !kayit.ses) return; const t0 = ses.currentTime;
  const o = ses.createOscillator(), g = ses.createGain(), l = ses.createOscillator(), lg = ses.createGain();
  o.type = "triangle"; o.frequency.setValueAtTime(118, t0); o.frequency.linearRampToValueAtTime(96, t0 + .7);
  l.frequency.value = 26; lg.gain.value = .02; l.connect(lg).connect(g.gain);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.045, t0 + .08); g.gain.exponentialRampToValueAtTime(.0001, t0 + .75);
  o.connect(g).connect(anaSes); o.start(t0); l.start(t0); o.stop(t0 + .8); l.stop(t0 + .8);
  ton(740, .12, "sine", .016, .02); ton(980, .14, "sine", .012, .12);
}
function krTitre(d) { if (krAy.titre) titre(d); }

// ---------- Fitil: durum ----------
const KR = { ifade: "bekle", bas: 0, bit: 0, dokun: performance.now(), kalp: [], rect: {}, konusBolum: null, takildiBolum: null, yanik: new Map(), basarisiz: 0,
  sevT: 0, sevSay: 0, flipT: -9e9, yakT: -9e9, titreT: -9e9, kazT: -9e9, halka: [], uyku: false, horlamaT: 0 };
const krSimdi = () => performance.now();
function fitilIfade(i, sn) { KR.ifade = i; KR.bas = KR.dokun = krSimdi(); KR.bit = KR.bas + sn * 1000; }
function krIfade() {
  const n = krSimdi();
  if (KR.ifade !== "bekle" && KR.ifade !== "uyku" && n > KR.bit) KR.ifade = "bekle";
  if (KR.ifade === "bekle" && n - KR.dokun > 30000 && !demo) { KR.ifade = "uyku"; KR.bas = n; }
  return KR.ifade;
}
function krUyandir() {
  KR.dokun = krSimdi();
  if (KR.ifade === "uyku") { KR.ifade = "bekle"; KR.bas = KR.dokun; }
}
["pointerdown", "keydown"].forEach(o => document.addEventListener(o, krUyandir, true));

function fitilKonus(anahtar, sure = 4.5) {
  if (!krAy.fitil || demo || !bolum || bitti || !$("giris").classList.contains("gizli")) return false;
  const takildi = anahtar === "f.takildi", al = takildi ? "takildiBolum" : "konusBolum";   // her tür bölümde en çok bir kez
  if (KR[al] === bolum) return false;
  if (!$("ipucu-balon").classList.contains("gizli")) return false; // başka balon açıkken susar
  if (document.querySelector(".ck-perde")) return false;
  KR[al] = bolum; balon(t(anahtar), sure);
  if (takildi) { const b = $("b-ipucu"); b.classList.add("vurgu"); setTimeout(() => b.classList.remove("vurgu"), 3500); }   // çözümü söylemez, yağ harcatmaz: yalnız ipucu düğmesini parlatır
  return true;
}

// olaylar (game.js çağırır)
function fitilOlay(ad, v) {
  if (demo && ad !== "bolum") return;
  switch (ad) {
    case "bolum": KR.konusBolum = KR.takildiBolum = null; KR.yanik.clear(); KR.basarisiz = 0; KR.titreT = KR.kazT = -9e9; KR.dokun = krSimdi(); if (KR.ifade === "uyku") KR.ifade = "bekle"; KR.halka.length = 0; break;
    case "gemi": KR.yanik.set(v, krSimdi()); if (!kutlama) fitilIfade("mutlu", 1); break;
    case "korsan": fitilIfade("saskin", 1.8); sesAha(); krTitre([40, 30, 40]); break;
    case "yakBasarisiz":
      KR.basarisiz++; KR.titreT = krSimdi(); sesYanlis();
      if (KR.basarisiz % 3 === 1) { fitilIfade("uzgun", 1.2); fitilKonus("f.olsun", 3.8); }   // üç yakışta bir (ilkinde, 4., 7. …)
      if (KR.basarisiz === 3) setTimeout(() => fitilKonus("f.takildi", 5.5), 4300);
      break;
    case "yak": KR.yakT = krSimdi(); break;
    case "kazandi":
      KR.kazT = krSimdi(); fitilIfade("kutla", 4.5);
      if (v === 3) { KR.flipT = krSimdi() + 400; if (!demo && !tekrarMod && karanlik) fitilKonus("f.harika", 3.2); }
      break;
  }
}
const krGemiT = i => KR.yanik.has(i) ? (krSimdi() - KR.yanik.get(i)) / 1000 : -1;   // gemi ışık alalı kaç sn (yok: -1)

// Fitil'e dokunma (ada şeridi ve ana ekran): mırlama, iki küçük kalp, mutlu yüz; 2 sn'de en çok bir kez sayılır
function krFitilDokun(e, kanvas) {
  const r = KR.rect[kanvas.id]; if (!r) return false;
  const b = kanvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) return false;
  sesBaslat(); const n = krSimdi();
  KR.kalp.push({ t: n, dx: -.18 }, { t: n + 120, dx: .2 });
  fitilIfade("mutlu", 1.4); sesMiyav(); krTitre(12);
  if (n - KR.sevT > 2000) { KR.sevT = n; if (!demo && window.Cekicilik) { try { Cekicilik.olay("kedisev"); } catch (er) {} } }
  return true;
}
[["harita"], ["giris-tuval"]].forEach(([id]) => {
  const k = $(id); if (!k) return;
  k.addEventListener("pointerdown", e => { if (krFitilDokun(e, k)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
});

// ---------- Fitil: çizim (ada.js adaCiz sonunda çağırır) ----------
function krKalp(c, x, y, r) {
  c.beginPath(); c.moveTo(x, y + r * .9); c.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .7, y - r * 1.1, x, y - r * .35);
  c.bezierCurveTo(x + r * .7, y - r * 1.1, x + r * 1.5, y - r * .1, x, y + r * .9); c.fill();
}
function fitilSahneCiz(c, geo, o, z, hareket, sus) {
  if (typeof fitilMaskot !== "function") return;
  const isk = adaIskele(geo), S = Math.max(52, Math.min(geo.H * (o.fitilOran || .34), 140));
  const cx = Math.min(isk.x - S * .12, geo.W - S * .5 - 4), ayak = isk.y + 3;
  const ifade = o.kart ? "bekle" : krIfade(), n = krSimdi(), ifT = (n - KR.bas) / 1000;
  const id = c.canvas && c.canvas.id;
  let dy = 0, aci = 0;
  if (hareket && ifade === "kutla") { dy = -Math.abs(Math.sin(n / 1000 * 5)) * S * .06; }
  const fu = (n - KR.flipT) / 1000 / .9;   // ★★★ takla: 0,9 sn
  if (hareket && fu > 0 && fu < 1) { aci = fu * 6.283; dy -= Math.sin(fu * Math.PI) * S * .45; }
  c.save();
  c.translate(cx, ayak + dy - S * .4); c.rotate(aci); c.translate(-S / 2, -(S * .96 - S * .4));
  try { fitilMaskot(c, S, S, { ifade: ifade === "uyku" ? "uyku" : ifade, t: z, ifadeT: ifT, azHareket: !hareket, susler: { fitil: sus && sus.fular ? { id: "fular" } : sus && sus.sapka ? { id: "kaptanSapka" } : null } }); } catch (e) {}
  c.restore();
  // kalpler (dokununca): yükselir ve solar; azaltılmış harekette yerinde
  KR.kalp = KR.kalp.filter(k => n - k.t < 1300);
  KR.kalp.forEach(k => {
    const u = Math.max(0, (n - k.t) / 1300); if (u <= 0) return;
    c.fillStyle = `rgba(255,120,150,${(1 - u).toFixed(2)})`;
    krKalp(c, cx + k.dx * S, ayak - S * (hareket ? .95 + u * .5 : 1.05), S * .075);
  });
  if (id && !o.kart) KR.rect[id] = { x: Math.max(0, cx - Math.max(S * .4, 24)), y: Math.max(0, ayak - Math.max(S * .95, 44)), w: Math.max(S * .8, 48), h: Math.max(S * .98, 48) };
}
// konuşma balonu Fitil'e bağlı: sağ kenar ve kuyruk Fitil'in üstüne gelir (ızgaraya binmez: balon yalnız ada şeridinde durur)
function krBalonYer(e) {
  const r = KR.rect.harita, ata = e.offsetParent; if (!r || !ata) return;
  const tv = $("harita").getBoundingClientRect(), a = ata.getBoundingClientRect();
  const fx = tv.left + r.x + r.w / 2, sagBosluk = 8;
  e.style.right = sagBosluk + "px"; e.style.left = "auto";
  e.style.setProperty("--kx", Math.round(Math.max(14, Math.min(a.right - sagBosluk - fx - 7, 320))) + "px");
  e.style.maxWidth = Math.round(Math.min(a.width * .74, 360)) + "px";
}

// ---------- ızgara: dokunma halka dalgası (150 ms), fener nefesi / yakış / Mors, başarısız yakışta titreyen ışın ----------
function krHalka(x, y) { if (!ER.az) KR.halka.push({ x, y, t: krSimdi() }); }
function krHalkaCiz(c) {
  if (!KR.halka.length) return; const n = krSimdi();
  KR.halka = KR.halka.filter(h => n - h.t < 260);
  KR.halka.forEach(h => { const u = (n - h.t) / 260; c.strokeStyle = `rgba(255,236,170,${(.7 * (1 - u)).toFixed(2)})`; c.lineWidth = 3 * (1 - u) + .5; c.beginPath(); c.arc(h.x, h.y, hs * (.25 + u * .3), 0, 6.283); c.stroke(); });
}
function krFenerOlcek() { if (ER.az) return 1; const u = (krSimdi() - KR.yakT) / 250; return u >= 0 && u < 1 ? 1 + .4 * (1 - u) * (1 - u) : 1; }   // "Yak": 1,4 kat büyüyüp yerine oturur
function krFenerNefes() { return ER.az ? 1 : 1 + Math.sin(zaman * 2.5) * .12; }                                                               // 2,5 sn'lik nefes, ±%12
function krFenerParlak() {   // kazanınca Mors "V": üç kısa, bir uzun (yanıp sönme azaltılmış harekette yok)
  if (ER.az) return 1; const s = (krSimdi() - KR.kazT) / 1000; if (s < 0 || s > 1.9) return 1;
  const p = [[0, .17], [.34, .51], [.68, .85], [1.02, 1.62]]; return p.some(([a, b]) => s >= a && s < b) ? 1 : .18;
}
function krIsinAlfa() {   // başarısız yakışta ışın iki kez titrer (sert değil, sönmeden)
  if (ER.az) return 1; const s = (krSimdi() - KR.titreT) / 1000; if (s < 0 || s > .7) return 1;
  return .45 + .55 * Math.abs(Math.cos(s / .7 * Math.PI * 2));
}

// ---------- uyuyan korsan horlaması (ses açıksa; bölümde 15 sn dokunulmazsa) ve Fitil'in "takıldı" konuşması ----------
setInterval(() => {
  if (document.hidden || demo || !bolum || bitti || !$("giris").classList.contains("gizli")) return;
  const bos = krSimdi() - KR.dokun;
  if (bos > 15000 && (bolum.korsanlar || []).length && korsanYanik.size === 0 && krSimdi() - KR.horlamaT > 12000 && kayit.ses && ses) { KR.horlamaT = krSimdi(); sesHorlama(); }
  if (bos > 90000) fitilKonus("f.takildi", 5.5);
}, 2000);

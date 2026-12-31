"use strict";
// Uykucu · Rüya Albümü ve paylaşım kartı
// Bir günün 5 rüyası bitince albüme bir sayfa eklenir. Sayfa, rüyaların küçük resimleri ve yıldızlarıyla çizilir.
// "Sayfayı paylaş": 1080×1350 kart (WhatsApp/Instagram dikey oranı) → navigator.share({files}); yoksa yazı panoya,
// resim yalnız "💾 Resmi kaydet" ile (kendiliğinden indirme ve dış bağlantı yok — çekicilik Aşama 2, tasarım § 2.3).

function sigdirYaz(c, metin, x, y, agirlik, boy, maxW) {
  let b = boy;
  do { c.font = agirlik + " " + b + "px " + YAZI; } while (c.measureText(metin).width > maxW && --b > 10);
  c.fillText(metin, x, y);
}
const gunYildiz = g => g.r.reduce((a, x) => a + x.y, 0);
const bitenGunler = () => Object.keys(kayit.gunler).filter(a => kayit.gunler[a].b).sort().reverse();
// ekran okuyucu etiketinde baştaki simge (🕰️, 📤) ve yumuşak tire okunmasın
const yalinAd = s => String(s).replace(/^[^\p{L}\p{N}]+/u, "").replace(/­/g, "");
// Defter sayfasının tarihi gün adıyla, dilin kendi uzun biçiminde: "4 Temmuz 2026 Cumartesi", "Samstag, 4. Juli 2026" (tasarım § 1.1.7)
function tarihGunlu(a) {
  try { return anahtarTarih(a).toLocaleDateString(DIL_YEREL[DIL] || DIL, { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
  catch (e) { return tarihYaz(a, true); }
}

// Albüm sayfası (w×h piksel tuvale)
function sayfaCiz(c, w, h, anahtar, g) {
  const r = rastgele(metinTohum("sayfa:" + anahtar));
  c.save();
  const k = c.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "#fffaf2"); k.addColorStop(1, "#f6eadb");
  c.fillStyle = k; yuvarlakYol(c, 0, 0, w, h, h * .07); c.fill(); c.clip();
  for (let i = 0; i < 4; i++) {
    const x = r() * w, y = r() * h, rr = h * (.4 + r() * .5), renk = ["244,182,194", "185,167,232", "160,210,230", "246,199,107"][i];
    const rg = c.createRadialGradient(x, y, 0, x, y, rr); rg.addColorStop(0, `rgba(${renk},.22)`); rg.addColorStop(1, `rgba(${renk},0)`);
    c.fillStyle = rg; c.fillRect(0, 0, w, h);
  }
  c.fillStyle = kagitDeseni(c); c.globalAlpha = .5; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
  c.direction = DIL === "ar" ? "rtl" : "ltr";
  c.fillStyle = "#4b3a5e"; c.textAlign = "center";
  sigdirYaz(c, tarihGunlu(anahtar), w / 2, h * .17, "800", h * .1, w * .64);   // köşedeki 📤 düğmesine binmesin
  const R = Math.min(w / 11.5, h * .2), cy = h * .5;
  g.t.forEach((tur, i) => {
    const x = w * (.1 + i * .2), tn = RUYALAR[tur];
    c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(x, cy, R + 3, 0, 6.28); c.fill();
    kucukCerceve(c, x, cy, R, tn.kucukRenk[0], tn.kucukRenk[1], kk => tn.kucuk(kk));
    c.strokeStyle = "rgba(180,140,210,.8)"; c.lineWidth = Math.max(1.5, R * .06); c.beginPath(); c.arc(x, cy, R, 0, 6.28); c.stroke();
    for (let s = 0; s < 3; s++) { c.fillStyle = s < g.r[i].y ? "#f2b81e" : "rgba(75,58,94,.18)"; yildizYol(c, x + (s - 1) * R * .42, cy + R * 1.38, R * .2, R * .09); c.fill(); }
  });
  c.fillStyle = "#6b5a8e"; c.textAlign = "center";
  sigdirYaz(c, kediAdi() + " · ★ " + gunYildiz(g) + "/15" + (g.r.every(x => !x.h) ? " · ✨" : ""), w / 2, h * .93, "700", h * .085, w * .9);
  c.restore();
}

// ---------- Albüm ekranı ----------
let albumDonus = "oda";
function albumAc(donus) {
  albumDonus = donus || (durum === "giris" ? "giris" : "oda");
  durum = "album";
  albumDoldur();
  goster("album", true);
}
function albumDoldur() {
  const l = bitenGunler();
  $("album-baslik").textContent = "📓 " + t("ui.albumBaslik", { n: l.length });
  // çekirdeğin albümüne (pullar, kartpostallar, pozlar…) giden hap düğme: "📔 Albüm 23/63 ›"
  const pc = $("b-album-cek"), oz = cekim("albumOzet");
  if (pc) { pc.hidden = !oz; if (oz) pc.textContent = "📔 " + Cekicilik.metin("album") + " " + oz + " ›"; }
  const kutu = $("album-liste"); kutu.innerHTML = "";
  if (!l.length) { const p = document.createElement("p"); p.className = "album-bos"; p.textContent = t("ui.albumBos"); kutu.appendChild(p); return; }
  const gen = Math.min(kutu.clientWidth || 340, 380), yuk = Math.round(gen * .5);
  const pr = Math.min(devicePixelRatio || 1, 2);
  l.forEach(a => {
    const d = document.createElement("div"); d.className = "sayfa";
    const tv = document.createElement("canvas"); tv.width = Math.round(gen * pr); tv.height = Math.round(yuk * pr);
    tv.style.width = "100%"; tv.style.aspectRatio = gen + " / " + yuk;
    const c = tv.getContext("2d"); c.scale(pr, pr); sayfaCiz(c, gen, yuk, a, kayit.gunler[a]);
    d.appendChild(tv);
    // rüya resimleri: dokununca bugünse tekrar, eski günse anı rüyası (çekicilik hazırsa; girişten açılan defterde yok)
    if (albumDonus !== "giris" && cekim("hazir")) {
      const g = kayit.gunler[a], R = Math.min(gen / 11.5, yuk * .2);
      g.t.forEach((tur, i) => {
        if (!RUYALAR[tur]) return;
        const p = document.createElement("button"); p.type = "button"; p.className = "sayfa-ruya";
        p.style.left = ((.1 + i * .2) * 100) + "%"; p.style.width = "max(" + (2 * R / gen * 100).toFixed(2) + "%, 44px)";
        p.setAttribute("aria-label", (a === gunAnahtar ? "" : yalinAd(t("cek.ani")) + " · ") + t("r." + tur + ".ad"));
        p.onclick = () => { sesBaslat(); goster("album", false); durum = "oda"; if (!cekim("defterAc", a, i)) albumKapat(); };
        d.appendChild(p);
      });
    }
    const b = document.createElement("button"); b.className = "ikincil sayfa-paylas"; b.type = "button"; b.textContent = "📤";
    b.setAttribute("aria-label", yalinAd(t("ui.paylas"))); b.title = yalinAd(t("ui.paylas"));
    b.onclick = () => sayfaPaylas(a);
    d.appendChild(b); kutu.appendChild(d);
  });
}
function albumKapat() {
  goster("album", false);
  if (albumDonus === "giris") { durum = "giris"; } else { durum = "oda"; odaArayuz(); }
}

// ---------- Paylaşım kartı ----------
function paylasimKarti(anahtar) {
  const g = kayit.gunler[anahtar], KW = 1080, KH = 1350;
  const k = document.createElement("canvas"); k.width = KW; k.height = KH;
  const c = k.getContext("2d"); const r = rastgele(metinTohum("kart:" + anahtar));
  c.direction = DIL === "ar" ? "rtl" : "ltr";
  const gk = c.createLinearGradient(0, 0, 0, KH);
  gk.addColorStop(0, "#1f2155"); gk.addColorStop(.45, "#5b4b96"); gk.addColorStop(1, "#f4c9d6");
  c.fillStyle = gk; c.fillRect(0, 0, KW, KH);
  for (let i = 0; i < 7; i++) {
    const x = r() * KW, y = r() * KH, rr = 260 + r() * 300, renk = ["244,182,194", "185,167,232", "160,210,230", "255,214,170"][i % 4];
    const rg = c.createRadialGradient(x, y, 0, x, y, rr); rg.addColorStop(0, `rgba(${renk},.28)`); rg.addColorStop(1, `rgba(${renk},0)`);
    c.fillStyle = rg; c.fillRect(0, 0, KW, KH);
  }
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,250,230,${.3 + r() * .6})`; c.beginPath(); c.arc(r() * KW, r() * 560, 1 + r() * 2.6, 0, 6.28); c.fill(); }
  // ay
  c.fillStyle = "rgba(255,246,214,.25)"; c.beginPath(); c.arc(880, 170, 110, 0, 6.28); c.fill();
  c.fillStyle = "#fff6d6"; c.beginPath(); c.arc(880, 170, 62, 0, 6.28); c.fill();
  c.fillStyle = "#2a2b62"; c.beginPath(); c.arc(908, 152, 52, 0, 6.28); c.fill();
  c.fillStyle = kagitDeseni(c); c.globalAlpha = .6; c.fillRect(0, 0, KW, KH); c.globalAlpha = 1;
  // başlık
  c.textAlign = "center"; c.fillStyle = "#fff3e0";
  c.font = "800 104px " + YAZI; c.fillText(t("ui.baslik"), KW / 2, 170);
  c.fillStyle = "rgba(255,243,224,.9)";
  sigdirYaz(c, "🐱 " + kediAdi() + " · " + tarihYaz(anahtar, true), KW / 2, 250, "700", 46, KW - 120);
  // rüya balonları
  const yer = [[200, 520], [380, 410], [540, 370], [700, 410], [880, 520]];
  g.t.forEach((tur, i) => {
    const [x, y] = yer[i], tn = RUYALAR[tur], R = 92;
    const hg = c.createRadialGradient(x, y, R * .6, x, y, R + 40); hg.addColorStop(0, "rgba(255,255,255,.35)"); hg.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = hg; c.beginPath(); c.arc(x, y, R + 40, 0, 6.28); c.fill();
    kucukCerceve(c, x, y, R, tn.kucukRenk[0], tn.kucukRenk[1], kk => tn.kucuk(kk));
    const kg = c.createLinearGradient(x - R, y - R, x + R, y + R); kg.addColorStop(0, "#ffbedc"); kg.addColorStop(.5, "#bedcff"); kg.addColorStop(1, "#dcffd2");
    c.strokeStyle = kg; c.lineWidth = 7; c.beginPath(); c.arc(x, y, R, 0, 6.28); c.stroke();
    for (let s = 0; s < 3; s++) { c.fillStyle = s < g.r[i].y ? "#ffd45e" : "rgba(255,255,255,.3)"; yildizYol(c, x + (s - 1) * 38, y + R + 38, 17, 7.5); c.fill(); }
    c.fillStyle = "#fff3e0"; sigdirYaz(c, t("r." + tur + ".ad"), x, y + R + 92, "700", 30, 190);
  });
  // toplam
  const top = gunYildiz(g);
  c.fillStyle = "#fff3e0"; sigdirYaz(c, "★ " + top + "/15" + (g.r.every(x => !x.h) ? "  ✨ " + t("ui.kusursuzGun") : ""), KW / 2, 790, "800", 52, KW - 140);
  // Ay Rüyası serisi varsa kartın altında küçük bir satır: 🔥 4 (tasarım § 2.3)
  let seri = 0;
  try { if (typeof Cekicilik !== "undefined" && cekim("hazir")) seri = Cekicilik.seri().uzunluk; } catch (e) {}
  if (seri > 0) { c.fillStyle = "rgba(255,243,224,.92)"; sigdirYaz(c, "🔥 " + seri, KW / 2, 872, "800", 46, 360); }
  // minder + uyuyan kedi
  c.fillStyle = "rgba(60,30,70,.25)"; c.beginPath(); c.ellipse(540, 1130, 300, 46, 0, 0, 6.28); c.fill();
  const mg = c.createLinearGradient(0, 1020, 0, 1140); mg.addColorStop(0, "#f9c9d8"); mg.addColorStop(1, "#d98fae");
  c.fillStyle = mg; c.beginPath(); c.ellipse(540, 1080, 290, 76, 0, 0, 6.28); c.fill();
  c.fillStyle = "#fbd9e4"; c.beginPath(); c.ellipse(540, 1064, 236, 48, 0, 0, 6.28); c.fill();
  kediCiz(c, 520, 1072, 3.6, "uyku", { goz: false, t: 1 });
  c.fillStyle = "rgba(255,255,255,.85)"; c.font = "800 52px " + YAZI; c.fillText("z", 700, 920); c.font = "800 38px " + YAZI; c.fillText("z", 750, 870); c.font = "800 28px " + YAZI; c.fillText("z", 790, 830);
  c.fillStyle = "#4b3a5e"; sigdirYaz(c, t("ui.kartAlt"), KW / 2, KH - 70, "700", 44, KW - 120);
  return k;
}

// Paylaşım yazısı (tasarım § 2.3): kedinin ve çocuğun adı YOK (ad yalnız kartın resminde kalır)
//   🌙 Uykucu · 9 Aralık 2026
//   🐭⭐⭐⭐ 🙃⭐⭐⭐ 📦⭐⭐☆
//   🛏️⭐⭐⭐ 🧺⭐⭐⭐
//   ★ 14/15 · ✨ Kusursuz gün
function paylasimYazisi(anahtar) {
  const g = kayit.gunler[anahtar], ay = DIL === "ar" ? "، " : " · ";
  const ruya = i => RUYALAR[g.t[i]].ikon + "⭐".repeat(g.r[i].y) + "☆".repeat(3 - g.r[i].y);
  return ["🌙 " + t("ui.baslik") + ay + tarihYaz(anahtar, true), [0, 1, 2].map(ruya).join(" "), [3, 4].map(ruya).join(" "),
    "★ " + gunYildiz(g) + "/15" + (g.r.every(x => !x.h) ? ay + "✨ " + t("ui.kusursuzGun") : "")].join("\n");
}
// Paylaşım menüsü resim alabiliyorsa resim + yazı paylaşılır. Alamıyorsa (masaüstü, okul tableti): yazı Cekicilik.paylas ile
// paylaşılır ya da panoya kopyalanır ("Kopyalandı"), resim kendiliğinden İNMEZ; küçük pencerede önizlenir ve yalnız
// "💾 Resmi kaydet"e basılınca indirilir. Dış bağlantı (wa.me) yok.
let paylasiliyor = false, paylasDosya = null, paylasOnceki = null;
async function sayfaPaylas(anahtar) {
  if (paylasiliyor || !kayit.gunler[anahtar] || !kayit.gunler[anahtar].b) return;
  paylasiliyor = true;
  try {
    const kart = paylasimKarti(anahtar), metin = paylasimYazisi(anahtar);
    const blob = await new Promise(r => kart.toBlob(r, "image/png"));
    const dosya = new File([blob], "uykucu-" + anahtar + ".png", { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [dosya] })) { await navigator.share({ files: [dosya], text: metin }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    let s = "basarisiz";
    if (typeof Cekicilik !== "undefined" && Cekicilik.paylas) { try { s = await Cekicilik.paylas(metin); } catch (e) {} }
    if (s === "vazgecildi") return;
    paylasKutusuAc(blob, dosya.name);
  } finally { paylasiliyor = false; }
}
function paylasKutusuAc(blob, ad) {
  const kutu = $("paylas-kutu"), img = $("paylas-resim");
  if (paylasDosya) URL.revokeObjectURL(paylasDosya.url);
  paylasDosya = { url: URL.createObjectURL(blob), ad };
  img.src = paylasDosya.url; img.alt = yalinAd(t("ui.paylas"));
  paylasOnceki = document.activeElement;
  goster("paylas-kutu", true);
  setTimeout(() => $("b-resim-kaydet").focus(), 30);
}
function paylasKutusuKapat() {
  goster("paylas-kutu", false);
  if (paylasDosya) { URL.revokeObjectURL(paylasDosya.url); paylasDosya = null; }
  $("paylas-resim").removeAttribute("src");
  if (paylasOnceki && paylasOnceki.focus) try { paylasOnceki.focus(); } catch (e) {}
}
// (bu dosya game.js'ten önce yüklenir: burada $ değil document.getElementById)
document.getElementById("b-resim-kaydet").onclick = () => {   // yalnız kullanıcı isteyince indirilir
  if (!paylasDosya) return;
  const l = document.createElement("a"); l.href = paylasDosya.url; l.download = paylasDosya.ad;
  document.body.appendChild(l); l.click(); l.remove();
  setTimeout(paylasKutusuKapat, 400);
};
document.getElementById("b-paylas-kapat").onclick = () => paylasKutusuKapat();
document.getElementById("paylas-kutu").addEventListener("click", e => { if (e.target === e.currentTarget) paylasKutusuKapat(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !document.getElementById("paylas-kutu").classList.contains("gizli")) { e.preventDefault(); paylasKutusuKapat(); } });

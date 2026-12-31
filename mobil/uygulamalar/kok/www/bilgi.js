"use strict";
// Kök · çekicilik aşama 3: bilgi kartları, beceri puanları, 💡 ipucu, erişilebilirlik bağlantısı (TASARIM-CEKICILIK § 3).
// Kurallar (§ 0.5): kok-kayit-v1'e hiçbir şey yazılmaz. Kart görüldü/doğru bilgisini, beceri puanlarını ve sayaçları çekirdek
// "kok-cekim-v1" içinde tutar. Deneme sayıları, ipucu sayısı ve bekleyen kart tetikleri yalnız bellektedir (Ek A 10 gelene kadar).
// game.js'ten sonra, cekim.js'ten önce yüklenir; cekim.js çekirdeğe KARTLAR'ı ve beceriPuani'yi verir.
var KokBilgi = (() => {   // var: cekim.js ve game.js window.KokBilgi ile güvenle sorar
  const C = typeof Cekicilik !== "undefined" ? Cekicilik : null;
  if (!C) return null;
  const el = id => document.getElementById(id);
  const sesCal = tur => { try { if (window.kokCekim) kokCekim.sesCal(tur); } catch (e) {} };

  // ------------------------------------------------------------------ 14 kart (§ 3.1): [id = mekanik, simge, beceri, doğru şık, şık simgeleri]
  // Metinler dil/cekim3.js'te (k3_<n>_b başlık · _m metin · _h gerçek hayatta · _s soru · _a1.._a3 şıklar · _e pekiştirme)
  const TANIM = [
    ["ilk-kazanma", "💧", "uzamsal", 1, ["🍃", "🌱", "🌸"]],
    ["asagi", "⬇️", "uzamsal", 1, ["⬆️", "⬇️", "↔️"]],
    ["tas", "⛰️", "uzamsal", 1, ["🥀", "↪️", "😋"]],
    ["butce", "🔋", "planlama", 1, ["➰", "➖", "⚖️"]],
    ["solucan", "🐛", "mantik", 1, ["🧱", "🌬️", "🏜️"]],
    ["gubre", "🍂", "mantik", 1, ["🧴", "🍌", "🍯"]],
    ["kil", "🏺", "mantik", 1, ["🏖️", "🏺", "⚫"]],
    ["mineral", "💎", "planlama", 0, ["💧", "🌬️", "☀️"]],
    ["sirali", "🔢", "oruntu", 1, ["▶️", "2️⃣"]],
    ["tekCizgi", "✏️", "planlama", 0, ["🌱", "⏸️", "📏"]],
    ["ikiDal", "🌿", "planlama", 0, ["⚖️", "⬆️", "⬇️"]],
    ["sakli1", "🔍", "mantik", 0, ["⬆️", "⬇️", "↖️"]],
    ["kis", "❄️", "mantik", 1, ["🌨️", "🕳️", "☃️"]],
    ["ayna", "🌳", "uzamsal", 1, ["📍", "🌳", "🚫"]],
  ];
  const KARTLAR = TANIM.map(([id, simge, beceri, dogru, emo], i) => {
    const k = "k3_" + (i + 1) + "_";
    return { id, mekanik: id, simge, beceri, baslik: k + "b", metin: k + "m", hayat: k + "h",
      soru: { metin: k + "s", secenekler: emo.map((e, j) => () => e + " " + t(k + "a" + (j + 1))), dogru } };
  });
  const KART_IDS = KARTLAR.map(k => k.id);
  const kartNo = id => KART_IDS.indexOf(id) + 1;
  const BECERILER = ["mantik", "planlama", "uzamsal", "oruntu", "sabir"];

  // bilgi yıldızı: ilk denemede değil, ilk doğru cevapta 1 ⭐ (çekirdekteki kart[id].d sayısı; T'ye eklenir, kayda yazılmaz)
  let surum = 0, yildizBellek = 0, yildizSurum = -1;
  function bilgiYildizi() {
    if (yildizSurum === surum) return yildizBellek;
    let n = 0;
    try { const d = C.durum(), k = (d && d.kart) || {}; KART_IDS.forEach(id => { if (k[id] && k[id].d) n++; }); yildizSurum = surum; } catch (e) { n = 0; }
    yildizBellek = n;
    return n;
  }
  const gorulmus = id => { try { const d = C.durum(); return !!(d && d.kart && d.kart[id]); } catch (e) { return true; } };

  // ------------------------------------------------------------------ deneme durumu (bellekte)
  // L: bu deneme (Baştan ile sıfırlanır) · D: bu bölüm (aynı bölüm numarası ve gün sürdükçe; Baştan ve kuruma sayılır)
  let L = { bas: 0, dokun: 0, tas: false, yukari: false, butce: false }, D = null, son = null;
  function bolumBasladi() {
    if (demo || !bolum) return;
    const a = (bolum.gunluk || "") + ":" + bolum.no + ":" + oyunKipi;
    if (!D || D.anahtar !== a) D = { anahtar: a, tekrar: 0, kuru: 0, ipucu: 0 };
    L = { bas: performance.now(), dokun: 0, tas: false, yukari: false, butce: false };
    iz = null; dugmeYaz();
  }
  function olc(ad) {
    if (demo || !D) return;
    if (ad === "dokun") { if (!L.dokun) L.dokun = performance.now(); }
    else if (ad in L) L[ad] = true;
  }
  const tekrar = () => { if (!demo && D) D.tekrar++; };
  const kurudu = () => { if (!demo && D) D.kuru++; };
  const ipucuSay = () => (D ? D.ipucu : 0);

  // ------------------------------------------------------------------ beceri puanları (§ 3.2; çekirdeğin beceriPuani geri çağrısı)
  const anaBeceri = tr => (tr && tr.gizli ? "mantik" : tr && (tr.sirali || tr.dalHakki > 0) ? "planlama" : "uzamsal");
  function kilOrani() {
    if (!bolum || !(bolum.killer || []).length) return null;
    let top = 0, kil = 0;
    tumParcalar().forEach(([a, b]) => { const u = uzak(a, b); top += u; if (kildeMi(b)) kil += u; });
    return top > 0 ? kil / top : 0;
  }
  function bolumPuani(veri, yari) {
    const b = bolum, tr = (b && b.tur) || {}, oz = son && son.oz, p = {};
    if (!b || !oz) return p;
    const ekle = (k, n) => { p[k] = (p[k] || 0) + n; };
    const mek = tr.sirali || tr.dalHakki > 0 || tr.gizli;
    if (!mek) ekle("uzamsal", 2);
    const ko = kilOrani(); if (ko != null && ko < 0.1) ekle("uzamsal", 1);
    if (oz.mineralTum > 0 && oz.mineral >= oz.mineralTum) ekle("planlama", 1);
    if (oz.tasarruf >= 0.3) ekle("planlama", 1);
    if (tr.sirali) { ekle("planlama", 2); ekle("oruntu", 1); }
    if (tr.dalHakki > 0) ekle("planlama", 3);
    if (b.nem) {
      ekle("mantik", 3); ekle("oruntu", 1);
      [b.nem.sutunSay, b.nem.satirSay].forEach(l => (l || []).forEach(v => { if (v == null) ekle("mantik", 1); }));
      if (b.nem.acik && Array.prototype.filter.call(b.nem.acik, Boolean).length <= 6) ekle("mantik", 1);
    }
    if ((tr.zorluk === "zor" || tr.zorluk === "cokZor") && L.dokun && L.dokun - L.bas >= 3000) ekle("sabir", 1);
    if (D && (D.kuru > 0 || D.tekrar >= 2)) ekle("sabir", 2);
    if (!ipucuSay()) ekle(anaBeceri(tr), 1);
    if (veri && veri.gunluk && son.gunlukIlk) ekle(anaBeceri(tr), 1);
    Object.keys(p).forEach(k => { p[k] = Math.min(5, p[k]) * (yari ? 0.5 : 1); });
    return p;
  }
  function beceriPuani(olay, veri) {
    veri = veri || {};
    if (olay === "kartDogru") { surum++; return veri.beceri && BECERILER.includes(veri.beceri) ? { [veri.beceri]: 1 } : {}; }
    if (veri.misafir || !son) return {};
    if (olay === "bolumBitti") return bolumPuani(veri, !!veri.gunluk && !son.gunlukIlk);   // günün bulmacasını bugün yeniden çözmek: yarım puan
    if (olay === "haritaTekrar") return bolumPuani(veri, true);                           // haritadan tekrar oynamak: yarım puan
    return {};
  }
  // cekim.js kazandi(): olaylardan önce bu bölümün olguları
  function bitti(o) { son = o || null; }

  // ------------------------------------------------------------------ kart tetiği (§ 0.5): kazanma sayfası açıldıktan sonra, en çok bir kart
  function kartSec(o) {
    const b = bolum, tr = (b && b.tur) || {}, oz = o.oz || {}, no = b ? b.no : 0, l = ["ilk-kazanma"];
    if (b && b.nem) l.push("sakli1");
    if (tr.dalHakki >= 2 || (b && b.dalHakki >= 2)) l.push("ikiDal");
    if (tr.dalHakki === 1 || (b && b.dalHakki === 1)) l.push("tekCizgi");
    if (tr.sirali) l.push("sirali");
    if (b && (b.solucanlar || []).length) l.push("solucan");
    if (b && (b.gubreler || []).length) l.push("gubre");
    if (b && (b.killer || []).length) l.push("kil");
    if (L.tas) l.push("tas");
    if (oz.mineralTum > 0 && oz.mineral >= oz.mineralTum) l.push("mineral");
    if (L.yukari || no >= 2) l.push("asagi");
    if (no >= 3) l.push("ayna");
    if (L.butce || no >= 5) l.push("butce");
    try { if (window.KokSus && KokSus.mevsim().ad === "kis") l.push("kis"); } catch (e) {}
    return l.find(id => !gorulmus(id)) || null;
  }
  let planNo = 0;
  function kartPlanla(o) {
    if (demo) return;
    const id = kartSec(o || {}), n = ++planNo;
    D = null;   // bölüm bitti: sonraki oyun yeni deneme sayar
    if (!id) return;
    const gecti = () => n !== planNo || el("kazandi").classList.contains("gizli") || durum !== "buyume";   // oyuncu çoktan geçtiyse kart sonraki tetiğe kalır
    setTimeout(() => {
      if (gecti()) return;
      // aşama 4 (§ 4.2 an 3): önce Kıvrım "Sana bir bilgi kartım var 📖" der, kart ~1,4 sn sonra açılır
      if (window.KokKarakter && KokKarakter.kartVar()) setTimeout(() => { KokKarakter.kapat(); if (!gecti()) kartAc(id); }, 1400);
      else kartAc(id);
    }, C.azHareket() ? 400 : 900);
  }
  function kartAc(id) {
    if (gorulmus(id)) return false;
    const kz = C.olay("mekanik", { id });
    bildir(kz);
    return true;
  }
  // Kök büyüteci kapanınca: "Ağaç, kökünün aynası" (görülmediyse)
  function buyutecKapandi() { if (!gorulmus("ayna")) setTimeout(() => kartAc("ayna"), 250); }
  function bildir(kaz) { (kaz || []).forEach(g => { if (!g) return; if (g.buyuk) C.kutla(g); else C.bildir(g); }); }

  // ------------------------------------------------------------------ kart penceresi süsleri: kart 12 mini ızgarası, pekiştirme cümlesi, bilgi yıldızı çipi
  function kartBul(pencere) {
    const h2 = pencere && pencere.querySelector("h2"); if (!h2) return null;
    const yazi = h2.textContent.trim();
    return KARTLAR.find(k => (k.simge + " " + t(k.baslik)) === yazi) || null;
  }
  function izgaraYap() {
    const z = document.createElement("div"); z.className = "kok-mini-izgara"; z.setAttribute("dir", "ltr"); z.setAttribute("aria-hidden", "true");
    const hucre = (sinif, yazi) => { const s = document.createElement("span"); s.className = sinif; if (yazi != null) s.textContent = yazi; z.appendChild(s); };
    hucre("kmi-bos");
    [0, 1, 0].forEach(n => hucre("kmi-sayi" + (n ? " dolu" : ""), String(n)));
    [1, 0].forEach(n => { hucre("kmi-sayi" + (n ? " dolu" : ""), String(n)); for (let i = 0; i < 3; i++) hucre("kmi-hucre"); });
    return z;
  }
  function kartSusle(p) {
    if (!p || p.dataset.kok) return;
    const k = kartBul(p); if (!k) return;
    p.dataset.kok = k.id;
    if (window.KokKarakter) KokKarakter.kartAcildi(p);   // aşama 4: kart sesi + Kıvrım balondaki cümleyi okur (bipler, ağız)
    if (k.id === "sakli1") { const s = p.querySelector(".ck-secenekler"); if (s) s.parentNode.insertBefore(izgaraYap(), s); }
  }
  let izlenen = null, katmanGoz = null;
  function kokIzle() {
    const k = document.querySelector("body > .ck-kok");
    if (!k || k === izlenen) return;
    izlenen = k; if (katmanGoz) katmanGoz.disconnect();
    katmanGoz = new MutationObserver(kayitlar => kayitlar.forEach(r => r.addedNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      const p = n.matches(".ck-kart") ? n : n.querySelector(".ck-kart");
      if (p) kartSusle(p);
    })));
    katmanGoz.observe(k, { childList: true });
  }
  new MutationObserver(kokIzle).observe(document.body, { childList: true });
  kokIzle();
  // şıkka dokunuş: çekirdeğin işleyicisinden önce (yakalama) eski durum okunur, sonra (setTimeout) sonuç süslenir
  document.addEventListener("click", e => {
    const b = e.target && e.target.closest && e.target.closest(".ck-kok .ck-kart .ck-secenek");
    if (!b) return;
    const p = b.closest(".ck-kart"), k = kartBul(p); if (!k) return;
    let once = false; try { const d = C.durum(); once = !!(d.kart[k.id] && d.kart[k.id].d); } catch (x) {}
    setTimeout(() => {
      if (!b.classList.contains("ck-dogru") || p.querySelector(".kok-pekistir")) return;
      const geri = p.querySelector(".ck-geri"), ek = document.createElement("p");
      ek.className = "kok-pekistir"; ek.textContent = t("k3_" + kartNo(k.id) + "_e");
      (geri || b.parentNode).insertAdjacentElement("afterend", ek);
      let simdi = once; try { const d = C.durum(); simdi = !!(d.kart[k.id] && d.kart[k.id].d); } catch (x) {}
      if (simdi && !once) {
        surum++;
        const cip = document.createElement("p"); cip.className = "kok-odul"; cip.textContent = "⭐ " + t("c3_bilgiYildiz");
        ek.insertAdjacentElement("afterend", cip);
        bildir(C.yenile());   // bilgi yıldızı bir sandığı hazır edebilir
      }
    }, 0);
  }, true);

  // ------------------------------------------------------------------ 💡 İpucu (§ 3.3)
  const ONCE_DUSUN = 10, IZ_SURE = 3;
  let iz = null;   // { yol: [{x,y}], hedef, t }
  const hemen = () => !!D && (D.kuru > 0 || D.tekrar >= 2);
  const erken = () => !!L.bas && (performance.now() - L.bas) / 1000 < ONCE_DUSUN && !hemen();
  function cizgiYakin(c, p) { for (let i = 0; i < c.length; i++) if (uzak(c[i], p) < YAKALAMA) return i; return -1; }
  // tohumdan hedef suya giden yol: suya ulaşan çözüm çizgisi; çizgi başka bir çizgiden dallanıyorsa o çizginin dallanma noktasına kadarki parçası öne eklenir
  function yolBul(hedef) {
    const cz = (bolum && bolum.cozum) || [];
    let ci = -1, son_ = -1;
    for (let i = 0; i < cz.length && ci < 0; i++) for (let j = 0; j < cz[i].length; j++) if (uzak(cz[i][j], hedef) < hedef.r + 2) { ci = i; son_ = j; break; }
    if (ci < 0) return null;
    let yol = cz[ci].slice(0, son_ + 1);
    const kul = new Set([ci]);
    for (let d = 0; d < 4 && yol.length && uzak(yol[0], TOHUM) > YAKALAMA; d++) {
      let ek = null;
      for (let i = 0; i < cz.length && !ek; i++) { if (kul.has(i)) continue; const j = cizgiYakin(cz[i], yol[0]); if (j >= 0) { ek = cz[i].slice(0, j + 1); kul.add(i); } }
      if (!ek) break;
      yol = ek.concat(yol);
    }
    return yol;
  }
  function hedefSu() {
    const kilit = bolum.tur && bolum.tur.sirali ? kilitliMi : null;
    const l = bolum.sular.filter(s => !s.ulasildi && !(kilit && kilit(s)));
    if (!l.length) return null;
    if (kilit) return l.find(s => s.sira === siradakiSira()) || l[0];
    return l.map(s => ({ s, d: uzak(s, TOHUM) })).sort((a, b) => a.d - b.d)[0].s;
  }
  function sapmisMi(yol) {
    const n = tumNoktalar().slice(1);
    if (n.length < 6) return false;
    const cz = bolum.cozum || [], yakin = p => cz.some(c => { for (let i = 1; i < c.length; i++) if (noktaDogruUzak(p, c[i - 1], c[i]) < 22) return true; return false; });
    let uzakSay = 0; n.forEach(p => { if (!yakin(p)) uzakSay++; });
    return uzakSay / n.length > 0.3 || !yol;
  }
  function ipucuBas() {
    if (demo || durum !== "oyun" || !bolum || !D) return;
    sesBaslat();
    if (erken()) { sesCal("tik"); ipucuGoster(t("c3_ipucuBekle"), 2.4); dugmeSalla(); return; }
    const h = hedefSu(), yol = h ? yolBul(h) : null;
    if (!yol || yol.length < 2) { sesCal("tik"); return; }
    D.ipucu++;
    iz = { yol, hedef: h, t: 0 };
    sesCal("ac");
    ipucuGoster(t(sapmisMi(yol) ? "c3_ipucuBastan" : "c3_ipucuIz"), IZ_SURE);
    bildir(C.olay("ipucu"));
    dugmeYaz();
  }
  function dugmeSalla() { const b = el("b-ipucu"); if (!b || C.azHareket()) return; b.classList.remove("salla"); void b.offsetWidth; b.classList.add("salla"); }
  let dugmeZaman = 0;
  function guncelle(dt) {
    if (iz) { iz.t += dt; if (iz.t > IZ_SURE || durum !== "oyun") iz = null; }
    dugmeZaman -= dt; if (dugmeZaman <= 0) { dugmeZaman = 0.5; dugmeYaz(); }
  }
  function dugmeYaz() {
    const b = el("b-ipucu"); if (!b) return;
    const soluk = durum === "oyun" && erken(), parla = durum === "oyun" && hemen() && !iz;
    if (b.classList.contains("soluk") !== soluk) b.classList.toggle("soluk", soluk);
    if (b.classList.contains("parla") !== parla) b.classList.toggle("parla", parla);
  }
  function ipucuCiz(c) {
    if (!iz || durum !== "oyun") return;
    const tt = iz.t, a = tt < 0.3 ? tt / 0.3 : tt > IZ_SURE - 0.5 ? Math.max(0, (IZ_SURE - tt) / 0.5) : 1, ko = !!ER.kontrast;
    const yol = () => { c.beginPath(); iz.yol.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); };
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    c.setLineDash([11, 9]); c.lineDashOffset = ER.az ? 0 : -tt * 34;
    c.strokeStyle = `rgba(36,18,6,${0.8 * a})`; c.lineWidth = ko ? 10 : 8; yol(); c.stroke();
    c.strokeStyle = `rgba(255,236,140,${a})`; c.lineWidth = ko ? 5.5 : 4; yol(); c.stroke();
    c.setLineDash([]);
    const s = iz.hedef, r = s.r + 7 + (ER.az ? 0 : Math.sin(tt * 6) * 2);
    c.strokeStyle = `rgba(36,18,6,${0.8 * a})`; c.lineWidth = 6; c.beginPath(); c.arc(s.x, s.y, r, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = `rgba(255,236,140,${a})`; c.lineWidth = 3; c.beginPath(); c.arc(s.x, s.y, r, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  // ------------------------------------------------------------------ dil ve kurulum
  function dilDegisti() {
    const b = el("b-ipucu"); if (!b) return;
    const ad = C.metin("ipucu");
    b.textContent = "💡 " + ad; b.setAttribute("aria-label", ad); b.title = ad;
    const o = el("b-ogretmen");
    if (o) { const m = C.metin("ogretmen"); o.setAttribute("aria-label", m); o.title = m; }
  }
  // çekirdeğin ayar değişimi (ayarDegisti): erişilebilirlik sınıfları ve canvas bayrakları hemen yenilenir
  function ayarDegisti() { if (typeof erisimOku === "function") erisimOku(); }
  function kur() {
    const b = el("b-ipucu"), o = el("b-ogretmen");
    if (b) { b.classList.remove("gizli"); b.onclick = ipucuBas; }
    if (o) { o.classList.remove("gizli"); o.onclick = () => { sesBaslat(); sesCal("dokun"); C.ac("ogretmen"); }; }
    dilDegisti();
  }

  return { KARTLAR, KART_IDS, BECERILER, beceriPuani, bitti, ipucuSay, olc, tekrar, kurudu, bolumBasladi, kartPlanla, kartAc, buyutecKapandi,
    guncelle, ipucuCiz, ipucuBas, dilDegisti, ayarDegisti, kur, bilgiYildizi, surum: () => surum,
    _durum: () => ({ L: Object.assign({}, L), D: D && Object.assign({}, D), iz: iz && { t: iz.t, n: iz.yol.length, hedef: iz.hedef && { x: iz.hedef.x, y: iz.hedef.y } } }) };
})();

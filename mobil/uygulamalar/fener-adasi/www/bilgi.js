"use strict";
// Fener Adası · çekicilik aşama 3: eğitim katmanı — 14 bilgi kartı (Fitil ile, canlandırmalı), mini soru ve küçük ödülü,
// beceri puanları, öğretmen/veli ekranına kavram tablosu, ⚙️ ayarlar girişi, mola hatırlatıcısı "uygun anda", Fitil maskotu.
// game.js'ten SONRA, cekim.js'ten ÖNCE yüklenir: cekim.js kur çağrısına bilgiKurEk() ve BILGI_ROZET'i ekler. Metinler dil/bilgi.js.
// Tasarım: TASARIM-CEKICILIK.md § 3.A–3.C, § 4.A.1. Çekirdek (cekicilik.js) değiştirilmez: kart, mola, ayarlar, öğretmen ve
// bilgi köşesi ekranları çekirdeğin çizdiği DOM'a gözlemciyle (MutationObserver) eklenerek genişletilir.
// Kayıt: yeni veriler yalnız çekirdek anahtarında (fener-adasi-cekim-v1: kart, beceri, sayaçlar fKartIlk · fBeceri · fBilgiTanit).
// Ana kayda (fener-adasi-v1) yalnız doğru cevap ödülü yazılır (+1 yağ: var olan alan, üst sınıra saygılı); yüklenirken hiçbir şey yazılmaz.
// Örnek oynanışta (demo) hiçbir kart açılmaz, puan ya da ödül verilmez.

// [kimlik, simge, beceri, doğru şık (0–2)] — sıra Bilgi köşesindeki sıradır. Metin anahtarları k.N.* (N = 1…14)
const BILGI_KART = [["k1", "➡️", "uzamsal", 0], ["k2", "↗️", "uzamsal", 1], ["k3", "🕯️", "sabir", 0], ["k4", "⛰️", "mantik", 2],
  ["k5", "🔦", "oruntu", 0], ["k6", "🔭", "uzamsal", 1], ["k7", "🌑", "planlama", 1], ["k8", "🌈", "oruntu", 0], ["k9", "⛓️", "mantik", 2],
  ["k10", "🐢", "mantik", 0], ["k11", "🌫️", "oruntu", 0], ["k12", "🎨", "mantik", 1], ["k13", "👀", "mantik", 1], ["k14", "⚡", "mantik", 2]];
// game.js ogretici() anahtarı → kart (mekaniğin ilk karşılaşması; K1 kazanınca, K5 2. mektuptan sonra, K13/K14 16./31. bölüm başı)
const BILGI_TETIK = { hedef: "k2", yag: "k3", kaya: "k4", sabit: "k6", karanlik: "k7", prizma: "k8", zincir: "k9", korsan: "k10", sis: "k11", renk: "k12" };
const BILGI_SEKIL = ["●", "▲", "■"];               // şık işaretleri: renk değil biçim (öğretmen "üçgenli cevap" diyebilir)
const BILGI_KADEME = [10, 40, 100, 250, 600];       // beceri kademeleri: Kıvılcım · Mum · Kandil · Fener · Yıldız
const BILGI_ROZET = [
  { id: "isikBilgini", simge: "🔬", ad: "rz.isikBilgini.ad", aciklama: "rz.isikBilgini.kosul", sayac: "fKartIlk", hedef: 5 },
  { id: "merakliFenerci", simge: "📚", ad: "rz.merakliFenerci.ad", aciklama: "rz.merakliFenerci.kosul", sayac: "kart", hedef: 14 },
];
// öğretmen ekranı kavram tablosu: bölümün kavramları parametre(no) alanlarından (bölüm üretmeden) bulunur
const BILGI_KAVRAM = [["duz", () => true], ["kaya", p => p.kaya > 0], ["karanlik", p => !!p.karanlik], ["prizma", p => p.prizma > 0],
  ["zincir", p => p.zincir > 0], ["korsan", p => p.korsan > 0], ["sis", p => !!p.sis], ["renk", p => !!p.renk]];

const bkNo = id => Number(String(id).slice(1));
const bkC = () => (typeof Cekicilik !== "undefined" ? Cekicilik : null);
function bkDurum() { try { const C = bkC(); return C ? C.durum() : null; } catch (e) { return null; } }
function bkAz() { try { const C = bkC(); return C ? C.azHareket() : false; } catch (e) { return false; } }
function bkEl(etiket, sinif, metin) { const e = document.createElement(etiket); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; }
function bkSes(tur) { try { if (typeof cekimSes === "function") cekimSes(tur); } catch (e) {} }

// eski oyuncu: balonunu zaten gördüğü (ya da hikâyede geçtiği) kartlar "kazanılmış" sayılır; kendiliğinden açılmaz,
// Bilgi köşesinde açılabilir durur (yeni noktasıyla) ve ilk dokunuşta tek bir bildirim çıkar
function bkKazanildi(id) {
  const ip = (typeof kayit !== "undefined" && kayit.ipucu) || {}, n = bkNo(id);
  if (n === 1) return kayit.seviye > 1;
  if (n === 5) return Array.isArray(kayit.mektup) && kayit.mektup.includes(2);
  if (n === 13) return kayit.seviye > 16;
  if (n === 14) return kayit.seviye > 31;
  const a = Object.keys(BILGI_TETIK).find(k => BILGI_TETIK[k] === id);
  return !!(a && ip[a]);
}

// ---------- kart açma ----------
let bkBuBolum = null;    // { b: bölüm nesnesi, id }: bu bölümün başında açılan kart (sorusu kazanma kartındaki çipte)
let bkBekleyen = null;   // bkKartAc → süsleme: { id, soruGizli, sonra }
function bkKartAc(id, o) {
  const C = bkC(); if (!C) return false;
  bkBekleyen = Object.assign({ id }, o || {});
  let ok = false;
  try { ok = C.kartGoster(id); } catch (e) { ok = false; }
  if (!ok) { bkBekleyen = null; return false; }
  bkDomDenetle();
  return true;
}
// game.js ogretici() çağırır: mekaniğin ilk karşılaşmasında kart balonun YERİNE açılır (soru bölüm bitince sorulur);
// kart kapanınca sonra() balonun kısa hâlini gösterir. Bölümde en çok bir kart. Açıldıysa true.
function bilgiKartAc(anahtar, sonra) {
  if (demo || !bolum || !bkC()) return false;
  // oyuncu bölüme başladıysa (ör. araya giren kutlama penceresi kapandıktan sonra hamle yaptıysa) kart oyunu bölmez:
  // balon görünür, kart "kazanılmış" olarak Bilgi köşesinde açılabilir bekler
  if (bitti || kutlama || hamle > 0 || yakma > 0) return false;
  let id = BILGI_TETIK[anahtar] || null;
  if (anahtar === "bolum") id = tekrarMod || ozelMod ? null : bolum.no >= 16 && bolum.no <= 18 ? "k13" : bolum.no >= 31 && bolum.no <= 33 ? "k14" : null;
  if (!id || (bkBuBolum && bkBuBolum.b === bolum)) return false;
  const d = bkDurum();
  if (!d || d.kart[id]) return false;
  bkBuBolum = { b: bolum, id };
  return bkKartAc(id, { soruGizli: true, sonra });
}
// game.js kartGoster() çağırır (kazanma kartı açıldı): 1. bölümde K1 kartı; bu bölümün kartının sorusu için çip
function bilgiKazanmaKarti(s) {
  bkCipGuncelle();
  if (demo || !s || s.tekrar || s.gunluk || s.baglanti) return;
  if (s.no === 1) {
    const d = bkDurum();
    if (d && !d.kart.k1) setTimeout(() => { if (!$("kazandi").classList.contains("gizli")) bkKartAc("k1", {}); }, 650);
  }
}
function bkCipGuncelle() {
  const eski = document.getElementById("b-bilgi-soru"), dug = document.querySelector(".kazandi-kart .kart-dugmeler");
  const d = bkDurum(), id = bkBuBolum && bkBuBolum.b === bolum && sonuc ? bkBuBolum.id : null;
  if (!id || !d || !d.kart[id] || d.kart[id].d || demo || !dug) { if (eski) eski.remove(); return; }
  const b = eski || bkEl("button", "ikincil bilgi-cip");
  if (!eski) {
    b.id = "b-bilgi-soru"; b.type = "button";
    b.onclick = () => { sesBaslat(); bkSes("dokun"); const k = bkBuBolum && bkBuBolum.id; if (k) bkKartAc(k, {}); };
    dug.before(b);
  }
  b.textContent = "❓ " + t("bk.soruCip");
}

// ---------- kart penceresinin süslenmesi: canlandırma, ● ▲ ■ şıklar, soru zamanlaması, doğru cevap ödülü ----------
function bkKartKimlik(kutu) {
  const b = kutu.querySelector(".ck-pencere-baslik"), s = b ? b.textContent : "";
  const k = BILGI_KART.find(([id, simge]) => s === simge + " " + t("k." + bkNo(id) + ".baslik"));
  return k ? k[0] : bkBekleyen ? bkBekleyen.id : null;
}
function bkKartSusle(kutu) {
  const id = bkKartKimlik(kutu);
  kutu.dataset.bk = id || "-";
  const C = bkC(); if (!id || !C) return;
  const o = bkBekleyen && bkBekleyen.id === id ? bkBekleyen : {};
  bkBekleyen = null;
  const n = bkNo(id), d0 = bkDurum(), dogruOnce = !!(d0 && d0.kart[id] && d0.kart[id].d), beceri0 = C.beceriler();
  const tv = bkEl("canvas", "bk-canlan"); tv.setAttribute("aria-hidden", "true");
  const bas = kutu.querySelector(".ck-pencere-baslik"); if (bas) bas.after(tv); else kutu.prepend(tv);
  const can = bkCanlandir(tv, n);
  const sec = [...kutu.querySelectorAll(".ck-secenek")];
  // şık işareti CSS ile çizilen biçim (● ▲ ■ eşit görsel ağırlıkta; ekran okuyucu için metin de "●" "▲" "■")
  const sekil = (e, i) => { if (!e) return; e.textContent = ""; e.dataset.bkSekil = String(i + 1); e.setAttribute("aria-label", BILGI_SEKIL[i] || ""); };
  sec.forEach((b, i) => sekil(b.querySelector(".ck-isaret"), i));
  const soru = kutu.querySelector(".ck-soru"), geri = kutu.querySelector(".ck-soru .ck-geri");
  if (o.soruGizli && soru) { soru.style.display = "none"; soru.before(bkEl("p", "bk-soru-not", "💬 " + t("bk.soruSonra"))); }
  let yanlisVar = false, odul = false;
  sec.forEach((b, i) => b.addEventListener("click", () => {   // çekirdeğin dinleyicisinden SONRA çalışır (sınıflar konmuş olur)
    if (b.classList.contains("ck-yanlis")) {
      if (b.dataset.bkY) return;
      b.dataset.bkY = "1"; yanlisVar = true;
      sekil(b.querySelector(".ck-isaret"), i);   // kınama yok: çarpı yerine biçim kalır
      can.bastan();                                                                          // canlandırma bir kez daha oynar
      return;
    }
    if (!b.classList.contains("ck-dogru") || odul) return;
    odul = true;
    const ie = b.querySelector(".ck-isaret"); if (ie) { delete ie.dataset.bkSekil; ie.removeAttribute("aria-label"); }   // çekirdeğin ✓ işareti görünür
    let satir = "";
    if (!dogruOnce && !demo) {
      const eklenen = yagEkle(1);
      satir = eklenen > 0 ? "🕯️ +1 " + t("yag.ad") : t("yag.dolu");
      let kaz = [];
      if (!yanlisVar) { try { kaz = C.olay("fKartIlk", { miktar: 1 }); } catch (e) { kaz = []; } }
      kaz = kaz.concat(bkKademeFark(beceri0));
      if (kaz.length && typeof kazGoster === "function") kazGoster(kaz);
    }
    if (geri) {
      geri.textContent = C.metin("dogru") + " " + t("k." + n + ".aciklama");
      if (satir) geri.append(document.createElement("br"), bkEl("span", "bk-odul", satir));
    }
  }));
  const iz = setInterval(() => {
    if (kutu.isConnected) return;
    clearInterval(iz); can.dur(); bkCipGuncelle();
    if (typeof o.sonra === "function") setTimeout(o.sonra, 150);
  }, 250);
}

// ---------- beceri puanları (§ 3.B): yalnız ilk bitişte ya da yıldız artınca; günlük ve misafir bir kez ----------
function bkBeceriPuani(ad, v) {
  if (ad === "kartDogru") return v && v.beceri ? { [v.beceri]: 1 } : {};
  if (ad === "fBeceri") return v && v.p && typeof v.p === "object" ? v.p : {};
  return {};   // bölüm sonu puanı fBeceri ile gelir; tekrar oynamak puan vermez
}
function bkKademe(p) { let k = 0; BILGI_KADEME.forEach((e, i) => { if (p >= e) k = i + 1; }); return k; }
function bkKademeFark(once) {
  const C = bkC(); if (!C || !once) return [];
  const l = [];
  C.beceriler().forEach(b => {
    const o = once.find(x => x.id === b.id), k0 = bkKademe(o ? o.puan : 0), k1 = bkKademe(b.puan);
    if (k1 > k0) l.push({ tur: "bilgi", simge: b.simge, baslik: t("kedi.fitil"), metin: t("bk.kademe", { b: b.ad, k: t("bk.kd" + k1) }) });
  });
  return l;
}
const bkSonraGoster = [];   // günlük / bağlantı bölümünün kazanımları: kazanma kartı kapanınca
function bilgiBolumOnce() { const d = bkDurum(); return { misafir: !!(d && bolum && d.misafir && d.misafir[bolum.no] != null) }; }
function bilgiBolumBitti(s, once) {
  const C = bkC(); if (demo || !C || !s || !bolum) return;
  const say = s.gunluk ? !!(s.gun && s.gun.ilk) : s.misafir ? !(once && once.misafir) : (!s.tekrar || s.yildiz > s.eskiYildiz);
  if (!say) return;
  const h = bolum.hucre, var_ = f => h.some(f), hedefte = s.hamle <= s.par, p = {}, ek = (b, n) => { p[b] = (p[b] || 0) + n; };
  ek("uzamsal", 1);
  if (hedefte) ek("mantik", 1);
  if (s.karanlik) { if (s.yakma === 1) { ek("planlama", 2); ek("uzamsal", 1); } else if (s.yakma === 2) ek("planlama", 1); if (s.yakma >= 4) ek("sabir", 1); }
  if (!s.ipucu) ek("sabir", 1);
  if (var_(c => c.t === "prizma")) ek("uzamsal", 1);
  if (bolum.gruplar && bolum.gruplar.length && hedefte) { ek("mantik", 1); ek("oruntu", 1); }
  if (bolum.korsanlar && bolum.korsanlar.length && !korsanUyandi) { ek("mantik", 1); ek("planlama", 1); }
  if (var_(c => c.t === "sis" || c.t === "cam" || (c.t === "gemi" && c.r >= 0))) ek("oruntu", 1);
  if (bolum.tur === "zor") ek("sabir", 1); else if (bolum.tur === "cokZor") ek("sabir", 2);
  if (geriAlindi && hedefte) ek("sabir", 1);
  let kaz = [];
  try { const b0 = C.beceriler(); kaz = C.olay("fBeceri", { miktar: 1, p }).concat(bkKademeFark(b0)); } catch (e) { return; }
  if (!kaz.length) return;
  if (!s.gunluk && !s.baglanti && typeof bekleyen !== "undefined" && Array.isArray(bekleyen)) bekleyen.push(...kaz);   // cekim.js: kart kapanınca
  else bkSonraGoster.push(...kaz);
}

// eski oyuncu: bitirdiği bölümlerden beceri puanları BİR KEZ türetilir (öğretmen ekranında kavram tablosu doluyken çubuklar 0 kalmasın).
// Ayrıntı (ipucu, hamle) eski kayıtta yok: yalnız yıldız bilinir; ★★★ = ipucusuz ve hedef hamlede. Yeni oynanıştaki ölçüten düşük tutulur.
function bkGocBeceri() {
  const C = bkC(); if (!C || demo || typeof parametre !== "function") return [];
  const p = {}, ek = (b, n) => { p[b] = (p[b] || 0) + n; };
  for (let no = 1; no < kayit.seviye; no++) {
    const y = Number(kayit.yildiz[no]) || 0; if (!y) continue;
    let q; try { q = parametre(no); } catch (e) { continue; }
    const uc = y === 3;
    ek("uzamsal", 1);
    if (uc) { ek("mantik", 1); ek("sabir", 1); }
    if (q.prizma > 0) ek("uzamsal", 1);
    if (q.karanlik && uc) ek("planlama", 2);
    if (q.korsan > 0 && uc) { ek("mantik", 1); ek("planlama", 1); }
    if (q.sis || q.renk || q.zincir > 0) ek("oruntu", 1);
    if (q.zincir > 0 && uc) ek("planlama", 1);
  }
  if (!Object.keys(p).length) return [];
  try { return C.olay("fBeceri", { miktar: 0, p }); } catch (e) { return []; }
}

// ---------- eski oyuncuya tek bildirim (ilk dokunuşta, cekimIlk'ten SONRA: onun "yenilikler" ekranı bozulmasın) ----------
let bkTanitYapildi = false;
function bkTanit() {
  if (bkTanitYapildi || demo || typeof ilkYapildi === "undefined" || !ilkYapildi) return;
  const C = bkC(), d = bkDurum(); if (!C || !d) return;
  bkTanitYapildi = true;
  if (d.sayac.fBilgiTanit) return;
  const n = BILGI_KART.filter(([id]) => !d.kart[id] && bkKazanildi(id)).length;
  let kaz = [];
  try { kaz = C.olay("fBilgiTanit", { miktar: 1 }); } catch (e) { kaz = []; }
  if (n > 0) C.bildir({ tur: "bilgi", simge: "💡", baslik: t("kedi.fitil"), metin: t("bk.tanit", { n }) });
  if (kaz.length && typeof kazGoster === "function") kazGoster(kaz);
}

// ---------- mola: çekirdek zamanı sayar; pencere bölüm ortasında açılırsa ertelenir, "uygun anda" yeniden açılır ----------
let bkMolaBekliyor = false, bkMolaIzin = false;
function bkUygunAn() {
  if (demo || !$("mektup").classList.contains("gizli")) return false;
  if (!$("giris").classList.contains("gizli") || !$("album").classList.contains("gizli")) return true;   // ana ekran, albüm
  if (document.querySelector(".ck-perde-sayfa")) return true;                                          // harita, ayarlar, öğretmen…
  if (!$("kazandi").classList.contains("gizli")) return false;                                          // kazanma kartı: kapanınca
  if (document.querySelector(".katman.ozel:not(.gizli)")) return true;                                  // günlük, bağlantı, paylaş ekranı
  return !!bolum && !bitti && !kutlama && hamle === 0 && yakma === 0;                                  // yeni başlamış bölüm (dokunulmadı)
}
function bkMolaSusle(kutu) {
  kutu.dataset.bk = "1";
  if (!bkMolaIzin && !bkUygunAn()) { bkMolaBekliyor = true; const b = kutu.querySelector(".ck-birincil"); if (b) b.click(); return; }
  bkMolaIzin = false;
  const p = bkEl("p", "bk-mola-fitil", t("bk.mola")), b = kutu.querySelector(".ck-birincil");
  if (b) b.before(p); else kutu.append(p);
}

// ---------- öğretmen / veli ekranı: kavram tablosu, kart özeti, beceri kademeleri ----------
function bkKavramVeri() {
  const son = Math.max(0, kayit.seviye - 1), say = BILGI_KAVRAM.map(() => [0, 0]);
  for (let no = 1; no <= son; no++) {
    let p; try { p = parametre(no); } catch (e) { continue; }
    const uc = Number(kayit.yildiz[no]) === 3;
    BILGI_KAVRAM.forEach(([, f], i) => { if (f(p)) { say[i][0]++; if (uc) say[i][1]++; } });
  }
  return say;
}
function bkYuzde(x) { try { return new Intl.NumberFormat(DIL + "-u-nu-latn", { style: "percent", maximumFractionDigits: 0 }).format(x); } catch (e) { return Math.round(x * 100) + "%"; } }
function bkSayiHucre(v, et) { const td = bkEl("td", "bk-sayi", String(v)); td.dataset.et = et; return td; }   // büyük yazıda satır yığılınca sütun adı etiket olur
function bkOgretmenEk(g) {
  const C = bkC(), d = bkDurum(); if (!C || !d) return;
  const veri = bkKavramVeri(), sec = bkEl("section", "ck-bolum-kutu bk-kavram");
  sec.append(bkEl("h3", null, "🔎 " + t("bk.kavramlar")));
  const tb = bkEl("table", "bk-kavram-tablo"), ust = bkEl("tr"), govde = bkEl("tbody");
  ["bk.kavram", "bk.durum", "bk.bolum", "bk.ucYildiz"].forEach(a => { const th = bkEl("th", null, t(a)); th.scope = "col"; ust.append(th); });
  const thead = bkEl("thead"); thead.append(ust); tb.append(thead, govde);
  BILGI_KAVRAM.forEach(([ad], i) => {
    const [n, u] = veri[i], oran = n ? u / n : 0, dz = n >= 15 && oran >= .6 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0;
    const tr = bkEl("tr", "bk-d" + dz), th = bkEl("th", null, t("bk.kv." + ad)); th.scope = "row";
    tr.append(th, bkEl("td", "bk-durum", ["—", "○", "◐", "●"][dz] + " " + t("bk.d" + dz)), bkSayiHucre(n, t("bk.bolum")), bkSayiHucre(n ? bkYuzde(oran) : "—", t("bk.ucYildiz")));
    govde.append(tr);
  });
  sec.append(tb, bkEl("p", "ck-not", t("bk.durumNot")));
  const ipk = [...g.querySelectorAll(".ck-kutucuk")].find(k => { const a = k.querySelector(".ck-kutucuk-ad"); return a && a.textContent === C.metin("ipucusuz"); }), ipd = ipk && ipk.querySelector(".ck-kutucuk-deger");
  if (ipd && /^[–—-]$/.test(ipd.textContent.trim())) sec.append(bkEl("p", "ck-not", "💡 " + C.metin("ipucusuz") + ": " + t("bk.ipNot")));   // eski kayıtta ipucu bilgisi yok: "–" nedenini söyler
  const okunan = BILGI_KART.filter(([id]) => d.kart[id]).length, dogru = BILGI_KART.filter(([id]) => d.kart[id] && d.kart[id].d).length;
  sec.append(bkEl("p", "bk-kart-ozet", "💡 " + t("bk.kartOzet", { a: okunan, b: BILGI_KART.length, c: dogru })));
  const kose = bkEl("button", "ck-dugme ck-ikincil bk-kose-dugme", "💡 " + C.metin("bilgiKosesi"));   // öğretmen kartı sınıfta açıp yansıtabilir
  kose.type = "button"; kose.onclick = () => { C.sesCal("dokun"); C.ac("bilgi"); };
  sec.append(kose);
  const bec = g.querySelector(".ck-cubuklar"), kutu = bec && bec.closest(".ck-bolum-kutu");
  if (kutu) kutu.after(sec); else g.append(sec);
  const bl = C.beceriler();
  g.querySelectorAll(".ck-cubuklar .ck-cubuk-satir").forEach((sat, i) => {
    const b = bl[i], dg = sat.querySelector(".ck-cubuk-deger"); if (!b || !dg) return;
    const k = bkKademe(b.puan); if (k) dg.textContent = Math.round(b.puan) + " · " + t("bk.kd" + k);
  });
}
// ⚙️ ayarlar ekranı: öğretmen / veli ekranına giriş (kapı sorusu çekirdekte; mola ve ilerleme orada)
function bkAyarlarEk(g) {
  const C = bkC(); if (!C) return;
  const b = bkEl("button", "ck-dugme ck-ikincil bk-ogretmen-dugme", "🎓 " + C.metin("ogretmen"));
  b.type = "button"; b.onclick = () => { C.sesCal("dokun"); C.ac("ogretmen"); };
  g.append(b);
}
// Bilgi köşesi: kazanılmış ama görülmemiş kartlar açılabilir (yeni noktası); cevaplanmamış soruya ❓
function bkKoseEk(g) {
  const ul = g.querySelector(".ck-kart-liste"), C = bkC();
  if (!ul || ul.dataset.bk || !C) return;
  ul.dataset.bk = "1";
  const d = bkDurum(); if (!d) return;
  [...ul.children].forEach((li, i) => {
    const k = BILGI_KART[i]; if (!k) return;
    const [id, simge] = k, golge = li.querySelector(".ck-golge");
    if (golge && bkKazanildi(id)) {
      const b = bkEl("button", "ck-bilgi-satir"); b.type = "button"; b.dataset.ckId = "k-" + id;
      const s = bkEl("span", "ck-bilgi-simge", simge); s.setAttribute("aria-hidden", "true");
      const y = bkEl("span", "bk-yeni"); y.setAttribute("aria-hidden", "true");
      b.append(s, bkEl("span", "ck-bilgi-ad", t("k." + bkNo(id) + ".baslik")), y);
      b.onclick = () => { C.sesCal("dokun"); bkKartAc(id, {}); };
      golge.replaceWith(b);
    } else if (!golge && d.kart[id] && !d.kart[id].d) {
      const b = li.querySelector(".ck-bilgi-satir"); if (b) { const s = bkEl("span", "bk-soru-isaret", "❓"); s.title = t("bk.soruCip"); b.append(s); }
    }
  });
}

// ---------- sığdırma: albüm adları kelime ortasından bölünmez (ızgara gerekirse genişler); dar ekranda taşan sekme şeridi solar ----------
function bkSigdir() {
  document.querySelectorAll(".ck-album-izgara").forEach(iz => {
    const adlar = [...iz.querySelectorAll(".ck-oge-ad")];
    if (!adlar.length || !iz.clientWidth) return;
    iz.style.removeProperty("--bk-oge"); iz.classList.remove("bk-kir");
    const tavan = Math.floor((iz.clientWidth - 10) / 2);   // en az iki sütun
    for (let tur = 0; tur < 3; tur++) {
      let ek = 0;
      adlar.forEach(a => { if (a.offsetWidth) ek = Math.max(ek, a.scrollWidth - a.clientWidth); });
      if (ek <= 0) break;
      const kutu = adlar[0].closest(".ck-oge"), hucre = kutu ? kutu.getBoundingClientRect().width : 86, yeni = Math.ceil(hucre + ek + 2);
      if (yeni > tavan) { iz.style.setProperty("--bk-oge", tavan + "px"); iz.classList.add("bk-kir"); break; }   // çok uzun sözcük: son çare kelime içinden
      iz.style.setProperty("--bk-oge", yeni + "px");
    }
  });
  document.querySelectorAll(".ck-sekmeler").forEach(s => {
    const tasar = s.scrollWidth > s.clientWidth + 1, son = Math.abs(s.scrollLeft) >= s.scrollWidth - s.clientWidth - 2;
    s.classList.toggle("bk-kayar", tasar && !son);
    if (!s._bk) { s._bk = 1; s.addEventListener("scroll", bkSigdirSekme, { passive: true }); }
    const a = s.querySelector('[aria-selected="true"]');
    if (tasar && a && !s._ak) { s._ak = 1; try { a.scrollIntoView({ inline: "nearest", block: "nearest" }); } catch (e) {} }
  });
}
function bkSigdirSekme() {
  document.querySelectorAll(".ck-sekmeler").forEach(s => {
    const son = Math.abs(s.scrollLeft) >= s.scrollWidth - s.clientWidth - 2;
    s.classList.toggle("bk-kayar", s.scrollWidth > s.clientWidth + 1 && !son);
  });
}
window.addEventListener("resize", () => { try { bkSigdir(); } catch (e) {} });

// ---------- DOM gözlemcisi: çekirdeğin pencere ve sayfalarını genişletir (her çizimde yeniden; işaretle bir kez) ----------
function bkDomDenetle() {
  document.querySelectorAll(".ck-pencere.ck-kart:not([data-bk])").forEach(bkKartSusle);
  document.querySelectorAll(".ck-pencere.ck-mola:not([data-bk])").forEach(bkMolaSusle);
  const og = document.querySelector(".ck-govde-ogretmen");
  if (og && og.querySelector(".ck-kutucuklar") && !og.querySelector(".bk-kavram")) bkOgretmenEk(og);
  const ay = document.querySelector(".ck-govde-ayarlar");
  if (ay && !ay.querySelector(".bk-ogretmen-dugme")) bkAyarlarEk(ay);
  if (ay && typeof krAyarlarEk === "function") krAyarlarEk(ay);   // ses, titreşim ve Fitil anahtarları (karakter.js)
  const bk = document.querySelector(".ck-govde-bilgi");
  if (bk) bkKoseEk(bk);
  bkSigdir(); requestAnimationFrame(bkSigdir);
}
let bkDenetimSirada = false;
new MutationObserver(() => { if (bkDenetimSirada) return; bkDenetimSirada = true; Promise.resolve().then(() => { bkDenetimSirada = false; try { bkDomDenetle(); } catch (e) {} }); })
  .observe(document.body, { childList: true, subtree: true });
document.addEventListener("click", e => {
  const h = e.target && e.target.closest ? e.target.closest("#b-mektup-kapat") : null;
  // K5: 5. bölümde 2. mektup (Meltem'in "· · · –" işareti) kazanma akışında kapanınca
  if (h && acikMektup === 2 && !demo && !$("kazandi").classList.contains("gizli"))
    setTimeout(() => { const d = bkDurum(); if (d && !d.kart.k5) bkKartAc("k5", {}); }, 350);
  setTimeout(bkTanit, 0);
}, true);
setInterval(() => {
  if (bkMolaBekliyor && bkUygunAn() && !document.querySelector(".ck-perde-pencere")) {
    bkMolaBekliyor = false; bkMolaIzin = true;
    try { if (!bkC().ac("mola")) bkMolaIzin = false; } catch (e) { bkMolaIzin = false; }
  }
  if (bkSonraGoster.length && $("kazandi").classList.contains("gizli") && typeof kazGoster === "function") kazGoster(bkSonraGoster.splice(0));
}, 1000);

// ---------- ⚙️ ana ekran düğmesi, dil, ayar değişimi ----------
function bilgiDilYenile() {
  try {
    const b = $("b-ayarlar"), C = bkC();
    if (b && C) { const a = C.metin("ayarlar"); if (a) { b.setAttribute("aria-label", a); b.title = a; } }
    bkCipGuncelle();
  } catch (e) {}
}
$("b-ayarlar").onclick = () => { sesBaslat(); ton(660, .07, "triangle", .045); const C = bkC(); if (C) C.ac("ayarlar"); };
function bkAyarDegisti(ad) {
  if (typeof erisimOku === "function") erisimOku();
  if (ad === "buyukYazi") [0, 150, 450].forEach(ms => setTimeout(() => { try { boyutla(); } catch (e) {} }, ms));   // üst/alt çubuk büyüdü: tuval yeniden ölçülsün
}
// cekim.js kur çağrısına eklenir
function bilgiKurEk() {
  return {
    bilgiKartlari: BILGI_KART.map(([id, simge, beceri, dogru]) => {
      const a = "k." + bkNo(id) + ".";
      return { id, mekanik: id, simge, baslik: a + "baslik", metin: a + "metin", hayat: a + "gercek", beceri,
        soru: { metin: a + "soru", secenekler: [a + "c1", a + "c2", a + "c3"], dogru } };
    }),
    beceriler: ["mantik", "planlama", "uzamsal", "oruntu", "sabir"],
    beceriPuani: bkBeceriPuani,
    maskot: { ad: "kedi.fitil", ciz: fitilMaskot },
    ayarDegisti: bkAyarDegisti,
  };
}

// ---------- Fitil (§ 4.A.1): tombul turuncu tekir, yeşil gözler, alev uçlu kuyruk, mavi denizci fuları ----------
// d = { ifade: bekle | mutlu | kutla | saskin | uzgun, t, ifadeT, susler, azHareket } (çekirdeğin maskot tuvali her karede çağırır)
function bkAlev(c, x, y, r) {
  c.fillStyle = "rgba(255,190,80,.22)"; c.beginPath(); c.arc(x, y, r * 2, 0, 6.283); c.fill();
  const damla = (k, renk) => {
    c.fillStyle = renk; c.beginPath(); c.moveTo(x, y - r * 1.6 * k);
    c.bezierCurveTo(x + r * 1.1 * k, y - r * .3 * k, x + r * .9 * k, y + r * k, x, y + r * k);
    c.bezierCurveTo(x - r * .9 * k, y + r * k, x - r * 1.1 * k, y - r * .3 * k, x, y - r * 1.6 * k); c.fill();
  };
  damla(1, "#ff8f2e"); damla(.62, "#ffd54a"); damla(.3, "#fff6cf");
}
function fitilMaskot(c, w, h, d) {
  d = d || {};
  const s = Math.min(w, h), t0 = d.t || 0, it = d.ifadeT == null ? 9 : d.ifadeT, az = !!d.azHareket, ifade = d.ifade || "bekle";
  const kutla = ifade === "kutla", mutlu = ifade === "mutlu" || kutla, saskin = ifade === "saskin", uzgun = ifade === "uzgun" && it < 1.2;   // üzgün en çok 1,2 sn
  const zip = az ? 0 : kutla ? Math.abs(Math.sin(t0 * 6)) * s * .07 : mutlu && it < .8 ? Math.abs(Math.sin(it * 8)) * s * .05 * (1 - it / .8) : 0;
  const nefes = az ? 1 : 1 + Math.sin(t0 * 2.6) * .018;
  const TUR = "#f0a04b", KOYU = "#c46a22", BEYAZ = "#fff7ec", cx = w / 2, yer = h * .96, by = yer - zip;
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(cx, yer, s * .27 * (1 - zip / s), s * .035, 0, 0, 6.283); c.fill();
  // kuyruk ve alevi
  const ks = az ? 0 : Math.sin(t0 * 1.7) * s * .035, kx = cx + s * .34 + ks, ky = by - s * (uzgun ? .14 : .42);
  c.strokeStyle = TUR; c.lineWidth = s * .075;
  c.beginPath(); c.moveTo(cx + s * .12, by - s * .08); c.quadraticCurveTo(cx + s * .42, by - s * .06, kx, ky); c.stroke();
  c.strokeStyle = KOYU; c.lineWidth = s * .03;
  c.beginPath(); c.moveTo(cx + s * .3, by - s * .1); c.lineTo(cx + s * .34, by - s * .06); c.stroke();
  bkAlev(c, kx, ky - s * .035, s * .055 * (az ? 1 : 1 + Math.sin(t0 * 13) * .08 + Math.sin(t0 * 7.3) * .05));
  // gövde, göğüs, patiler
  c.fillStyle = TUR; c.beginPath(); c.ellipse(cx, by - s * .19, s * .2 * (2 - nefes), s * .19 * nefes, 0, 0, 6.283); c.fill();
  c.fillStyle = BEYAZ; c.beginPath(); c.ellipse(cx, by - s * .15, s * .11, s * .13 * nefes, 0, 0, 6.283); c.fill();
  [-1, 1].forEach(k => { c.beginPath(); c.ellipse(cx + k * s * .085, by - s * .025, s * .065, s * .035, 0, 0, 6.283); c.fill(); });
  // baş (çibi oranı: baş ≈ gövde)
  const hx = cx, hy = by - s * .52, hr = s * .25;
  [-1, 1].forEach(k => {
    c.save(); c.translate(hx + k * hr * .6, hy - hr * .6); c.rotate(k * (.28 + (uzgun ? .6 : saskin ? -.12 : 0)) + (k < 0 && !az && ifade === "bekle" && (t0 % 8) < .3 ? -Math.sin((t0 % 8) / .3 * 3.14159 * 3) * .22 : 0));
    c.fillStyle = TUR; c.beginPath(); c.moveTo(0, -hr * .6); c.lineTo(-hr * .34, hr * .18); c.lineTo(hr * .34, hr * .18); c.closePath(); c.fill();
    c.fillStyle = "#f7b2bf"; c.beginPath(); c.moveTo(0, -hr * .36); c.lineTo(-hr * .17, hr * .1); c.lineTo(hr * .17, hr * .1); c.closePath(); c.fill();
    c.restore();
  });
  c.fillStyle = TUR; c.beginPath(); c.arc(hx, hy, hr, 0, 6.283); c.fill();
  c.strokeStyle = KOYU; c.lineWidth = s * .024;   // alında üç tekir çizgisi
  [-.3, 0, .3].forEach(k => { c.beginPath(); c.moveTo(hx + k * hr, hy - hr * .93); c.lineTo(hx + k * hr * .8, hy - hr * .62); c.stroke(); });
  c.fillStyle = BEYAZ; c.beginPath(); c.ellipse(hx, hy + hr * .42, hr * .5, hr * .34, 0, 0, 6.283); c.fill();
  // gözler: kocaman yeşil, iki parıltı; mutlu ^ ^; üzgün yarı kapalı; bekle arada göz kırpar
  const gy = hy + hr * .02, uyku = ifade === "uyku", kirp = uyku || (!az && ifade === "bekle" && (t0 % 4.3) < .14);
  [-1, 1].forEach(k => {
    const x = hx + k * hr * .43;
    if (mutlu) { c.strokeStyle = "#3b2a1a"; c.lineWidth = s * .03; c.beginPath(); c.arc(x, gy + hr * .1, hr * .16, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); return; }
    if (kirp) { c.strokeStyle = "#3b2a1a"; c.lineWidth = s * .026; c.beginPath(); c.moveTo(x - hr * .17, gy); c.quadraticCurveTo(x, gy + hr * .08, x + hr * .17, gy); c.stroke(); return; }
    const r = hr * (saskin ? .26 : .22);
    c.fillStyle = "#26402c"; c.beginPath(); c.arc(x, gy, r + s * .008, 0, 6.283); c.fill();
    c.fillStyle = "#5fcf7a"; c.beginPath(); c.arc(x, gy, r, 0, 6.283); c.fill();
    c.fillStyle = "#17261a"; c.beginPath(); c.ellipse(x, gy, r * (saskin ? .5 : .4), r * .74, 0, 0, 6.283); c.fill();
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x - r * .34, gy - r * .36, r * .28, 0, 6.283); c.fill();
    c.beginPath(); c.arc(x + r * .3, gy + r * .22, r * .13, 0, 6.283); c.fill();
    if (uzgun) { c.fillStyle = TUR; c.fillRect(x - r * 1.2, gy - r * 1.3, r * 2.4, r * 1.05); }
  });
  // burun, ağız, bıyık
  c.fillStyle = "#f28aa0"; c.beginPath(); c.moveTo(hx - hr * .1, hy + hr * .27); c.lineTo(hx + hr * .1, hy + hr * .27); c.lineTo(hx, hy + hr * .38); c.closePath(); c.fill();
  c.strokeStyle = "#5a3a2a"; c.lineWidth = s * .018;
  if (mutlu) { c.fillStyle = "#c2445a"; c.beginPath(); c.arc(hx, hy + hr * .44, hr * .14, 0, Math.PI); c.closePath(); c.fill(); }
  else if (saskin) { c.beginPath(); c.arc(hx, hy + hr * .5, hr * .07, 0, 6.283); c.stroke(); }
  else { [-1, 1].forEach(k => { c.beginPath(); c.arc(hx + k * hr * .09, hy + hr * .4, hr * .09, .15, Math.PI - .15); c.stroke(); }); }
  c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = Math.max(.8, s * .01);
  [-1, 1].forEach(k => [-.08, .04].forEach(dy => { c.beginPath(); c.moveTo(hx + k * hr * .45, hy + hr * (.38 + dy)); c.lineTo(hx + k * hr * 1.05, hy + hr * (.3 + dy * 2.2)); c.stroke(); }));
  // fular (varsayılan mavi denizci fuları; süs: kırmızı-beyaz fular) ve kaptan şapkası (süs)
  const sus = d.susler && d.susler.fitil, fular = !!(sus && sus.id === "fular"), sapka = !!(sus && sus.id === "kaptanSapka");
  c.fillStyle = fular ? "#d93a3a" : "#3b82d6";
  c.beginPath(); c.ellipse(hx, hy + hr * .92, hr * .62, hr * .15, 0, 0, 6.283); c.fill();
  c.beginPath(); c.moveTo(hx - hr * .05, hy + hr * .95); c.lineTo(hx + hr * .32, hy + hr * .98); c.lineTo(hx + hr * .1, hy + hr * 1.32); c.closePath(); c.fill();
  if (fular) { c.fillStyle = "#ffffff"; [[-.3, .92], [.1, .9], [.14, 1.08]].forEach(([dx, dy]) => { c.beginPath(); c.arc(hx + dx * hr, hy + dy * hr, hr * .05, 0, 6.283); c.fill(); }); }
  else { c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = Math.max(1, s * .012); c.beginPath(); c.moveTo(hx - hr * .55, hy + hr * .9); c.lineTo(hx + hr * .55, hy + hr * .9); c.stroke(); }
  if (sapka) {
    const sx = hx, sy = hy - hr * .82;
    c.fillStyle = "#1f2f57"; c.beginPath(); c.ellipse(sx, sy, hr * 1.05, hr * .2, 0, 0, 6.283); c.fill();
    c.beginPath(); c.moveTo(sx - hr * .72, sy); c.lineTo(sx - hr * .6, sy - hr * .55); c.quadraticCurveTo(sx, sy - hr * .85, sx + hr * .6, sy - hr * .55); c.lineTo(sx + hr * .72, sy); c.closePath(); c.fill();
    c.fillStyle = "#f4f1ea"; c.fillRect(sx - hr * .68, sy - hr * .2, hr * 1.36, hr * .14);
    c.strokeStyle = "#ffd36e"; c.lineWidth = Math.max(1, s * .02);
    c.beginPath(); c.moveTo(sx, sy - hr * .62); c.lineTo(sx, sy - hr * .3); c.moveTo(sx - hr * .14, sy - hr * .52); c.lineTo(sx + hr * .14, sy - hr * .52); c.stroke();
    c.beginPath(); c.arc(sx, sy - hr * .4, hr * .14, .2, Math.PI - .2); c.stroke();
  }
  if (uyku) { c.fillStyle = "#e9f1ff"; c.strokeStyle = "rgba(10,16,28,.6)"; c.lineWidth = s * .02; c.textAlign = "center"; c.textBaseline = "middle"; for (let k = 0; k < 2; k++) { const p = az ? .3 + k * .3 : ((t0 * .4 + k * .5) % 1); c.globalAlpha = az ? .9 : Math.min(1, (1 - p) * 1.6); c.font = "800 " + Math.round(s * (.13 + k * .05)) + "px system-ui, sans-serif"; const zx = hx + hr * (1.05 + p * .25), zy = hy - hr * (.7 + p * .7); c.strokeText("z", zx, zy); c.fillText("z", zx, zy); } c.globalAlpha = 1; }
  if (saskin) { c.fillStyle = "#ffd36e"; c.font = "900 " + Math.round(s * .2) + "px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", hx + hr * 1.12, hy - hr * .95); }
  if (kutla) for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + (az ? .6 : t0 * 1.5), r = hr * 1.45, px = hx + Math.cos(a) * r, py = hy - hr * .2 + Math.sin(a) * r * .7, k = s * .035;
    c.fillStyle = "#ffd36e"; c.beginPath(); c.moveTo(px, py - k * 2); c.lineTo(px + k * .5, py); c.lineTo(px, py + k * 2); c.lineTo(px - k * .5, py); c.closePath(); c.fill();
  }
  c.restore();
}

// ---------- kart canlandırmaları (320 × 132 mantıksal; 3,2 sn döngü; azaltılmış harekette tamamlanmış tek kare) ----------
const BK_W = 320, BK_H = 132;
function bkCanlandir(tv, n) {
  let t0 = performance.now(), calisiyor = true;
  const kare = simdi => {
    if (!calisiyor || !tv.isConnected) { calisiyor = false; return; }
    const az = bkAz(), w = tv.clientWidth || BK_W, h = Math.round(w * BK_H / BK_W), dp = Math.min(window.devicePixelRatio || 1, 2.5);
    if (tv.width !== Math.round(w * dp) || tv.height !== Math.round(h * dp)) { tv.width = Math.round(w * dp); tv.height = Math.round(h * dp); }
    const c = tv.getContext("2d"), k = dp * w / BK_W;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, BK_W, BK_H);
    const sn = az ? 2.6 : Math.max(0, (simdi - t0) / 1000), u = az ? 1 : Math.min(1, (sn % 3.6) / 3);
    try { bkSahne(c, n, u, sn, az); } catch (e) {}
    if (az) { calisiyor = false; return; }
    requestAnimationFrame(kare);
  };
  requestAnimationFrame(kare);
  return { bastan() { t0 = performance.now(); if (!calisiyor) { calisiyor = true; requestAnimationFrame(kare); } }, dur() { calisiyor = false; } };
}
function bkYol(c, pts, u, renk, kalin) {   // ışık yolu: toplam uzunluğun u kadarı (parlama + öz); ucun konumunu döndürür
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let kal = L * Math.max(0, Math.min(1, u)); const yol = [pts[0]];
  for (let i = 1; i < pts.length && kal > 0; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay);
    if (kal >= l) { yol.push(pts[i]); kal -= l; } else { const q = kal / l; yol.push([ax + (bx - ax) * q, ay + (by - ay) * q]); kal = 0; }
  }
  if (yol.length < 2) return yol[0];
  c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.globalCompositeOperation = "lighter";
  [[kalin * 3.4, .13], [kalin * 1.8, .3], [kalin, .95]].forEach(([lw, a]) => { c.strokeStyle = rgb(renk, a); c.lineWidth = lw; c.beginPath(); yol.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); });
  c.restore();
  return yol[yol.length - 1];
}
function bkOkUcu(c, x, y, a, r, renk) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = renk; c.beginPath(); c.moveTo(r, 0); c.lineTo(-r * .7, -r * .75); c.lineTo(-r * .7, r * .75); c.closePath(); c.fill(); c.restore(); }
function bkZemin(c, koyu) {
  const g = c.createLinearGradient(0, 0, 0, BK_H); g.addColorStop(0, koyu ? "#0b1729" : "#1f4a72"); g.addColorStop(1, koyu ? "#060f1c" : "#12304d");
  c.fillStyle = g; c.fillRect(0, 0, BK_W, BK_H);
  c.strokeStyle = koyu ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.08)"; c.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) { const x = (i * 71) % BK_W, y = 14 + (i * 37) % (BK_H - 20); c.beginPath(); c.moveTo(x - 9, y); c.quadraticCurveTo(x, y - 3, x + 9, y); c.stroke(); }
}
function bkFener(c, x, y, s, yanik) {   // yandan fener; (x, y) lamba merkezi
  const kule = () => { c.beginPath(); c.moveTo(x - s * .16, y + s * .16); c.lineTo(x + s * .16, y + s * .16); c.lineTo(x + s * .26, y + s * 1.1); c.lineTo(x - s * .26, y + s * 1.1); c.closePath(); };
  c.fillStyle = "#f4efe4"; kule(); c.fill();
  c.save(); kule(); c.clip(); c.fillStyle = "#d1403a"; c.fillRect(x - s * .3, y + s * .42, s * .6, s * .15); c.fillRect(x - s * .3, y + s * .78, s * .6, s * .15); c.restore();
  c.fillStyle = "#2f3340"; c.fillRect(x - s * .21, y + s * .12, s * .42, s * .06);
  c.fillStyle = yanik === false ? "#6b6f7c" : "#ffe48a"; c.fillRect(x - s * .13, y - s * .1, s * .26, s * .23);
  c.fillStyle = "#d1403a"; c.beginPath(); c.moveTo(x - s * .17, y - s * .09); c.quadraticCurveTo(x, y - s * .4, x + s * .17, y - s * .09); c.closePath(); c.fill();
  if (yanik !== false) { c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x, y, 0, x, y, s * .5); g.addColorStop(0, "rgba(255,236,170,.75)"); g.addColorStop(1, "rgba(255,236,170,0)"); c.fillStyle = g; c.fillRect(x - s * .5, y - s * .5, s, s); c.restore(); }
}
function bkAyna(c, x, y, a, L) {
  daire(c, x, y, L * .55, "#7b5434"); daire(c, x, y, L * .45, "#9a6b42");
  c.save(); c.translate(x, y); c.rotate(a);
  c.fillStyle = "#2b3440"; c.fillRect(-L - 1.5, -L * .13 - 1.5, L * 2 + 3, L * .26 + 3);
  const g = c.createLinearGradient(0, -L * .13, 0, L * .13); g.addColorStop(0, "#f4fbff"); g.addColorStop(.5, "#a8c3d8"); g.addColorStop(1, "#5e7488");
  c.fillStyle = g; c.fillRect(-L, -L * .13, L * 2, L * .26); c.restore();
}
function bkGemi(c, x, y, s, bayrak, yanik) {   // yandan küçük yelkenli; (x, y) su çizgisi ortası
  if (yanik) { c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x, y - s * .4, 0, x, y - s * .4, s * 1.1); g.addColorStop(0, "rgba(255,230,150,.55)"); g.addColorStop(1, "rgba(255,230,150,0)"); c.fillStyle = g; c.fillRect(x - s * 1.1, y - s * 1.5, s * 2.2, s * 2.2); c.restore(); }
  c.fillStyle = "#6b4630"; c.beginPath(); c.moveTo(x - s * .6, y - s * .12); c.lineTo(x + s * .6, y - s * .12); c.lineTo(x + s * .42, y + s * .14); c.lineTo(x - s * .42, y + s * .14); c.closePath(); c.fill();
  c.fillStyle = "#4a3424"; c.fillRect(x - s * .03, y - s * .95, s * .06, s * .85);
  c.fillStyle = yanik ? "#fffaf0" : "#d8d4cc"; c.beginPath(); c.moveTo(x + s * .05, y - s * .9); c.lineTo(x + s * .5, y - s * .2); c.lineTo(x + s * .05, y - s * .2); c.closePath(); c.fill();
  c.fillStyle = bayrak || "#ffffff"; c.beginPath(); c.moveTo(x, y - s * .95); c.lineTo(x - s * .3, y - s * .86); c.lineTo(x, y - s * .77); c.closePath(); c.fill();
}
function bkKaya(c, x, y, r) {
  [[-.35, .15, .7], [.3, .2, .6], [0, -.2, .8]].forEach(([dx, dy, k]) => {
    const g = c.createRadialGradient(x + dx * r - r * .2, y + dy * r - r * .3, r * .05, x + dx * r, y + dy * r, r * k);
    g.addColorStop(0, "#b3aca2"); g.addColorStop(1, "#5e5851"); c.fillStyle = g; c.beginPath(); c.arc(x + dx * r, y + dy * r, r * k, 0, 6.283); c.fill();
  });
}
function bkGoz(c, x, y, r) {
  c.fillStyle = "#fff8ee"; c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y - r * .9, x + r, y); c.quadraticCurveTo(x, y + r * .9, x - r, y); c.fill();
  daire(c, x, y, r * .42, "#3a7bd5"); daire(c, x, y, r * .2, "#10151f"); daire(c, x - r * .12, y - r * .14, r * .09, "#ffffff");
}
function bkCark(c, x, y, r, dis, a, renk) {
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = renk; c.beginPath();
  for (let i = 0; i < dis * 2; i++) { const b = i * Math.PI / dis, rr = i % 2 ? r * .8 : r; c.lineTo(Math.cos(b - .12) * rr, Math.sin(b - .12) * rr); c.lineTo(Math.cos(b + .12) * rr, Math.sin(b + .12) * rr); }
  c.closePath(); c.fill(); daire(c, 0, 0, r * .35, "#12304d"); c.restore();
}
const BK_BEYAZ = [255, 246, 214], BK_SARI = [255, 205, 70], BK_KIRMIZI = [255, 96, 84];
function bkSahne(c, n, u, sn, az) {
  bkZemin(c, n === 7 || n === 10 || n === 14);
  const yumu = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), parca = (a, b) => yumu((u - a) / (b - a));
  switch (n) {
    case 1: {   // ışık dümdüz gider: fenerden dümdüz ışın, uçta gemi
      c.setLineDash([4, 7]); c.strokeStyle = "rgba(255,244,222,.25)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(56, 92); c.lineTo(300, 92); c.stroke(); c.setLineDash([]);
      bkFener(c, 40, 50, 46);
      const uc = bkYol(c, [[52, 50], [272, 50]], parca(0, .75), BK_BEYAZ, 3);
      if (u > .1 && u < .75) bkOkUcu(c, uc[0] + 4, uc[1], 0, 7, "rgba(255,246,214,.9)");
      bkGemi(c, 290, 64, 26, null, u >= .75);
      break;
    }
    case 2: {   // ayna ışığı yansıtır: "/" ayna soldan geleni yukarı çevirir; iki eşit açı
      bkFener(c, 34, 86, 40);
      bkYol(c, [[46, 86], [170, 86], [170, 8]], parca(0, .8), BK_BEYAZ, 3);
      bkAyna(c, 170, 86, -Math.PI / 4, 20);
      if (u > .78) {
        c.strokeStyle = "rgba(255,211,110,.95)"; c.lineWidth = 2.5;
        c.beginPath(); c.arc(170, 86, 30, Math.PI * .75, Math.PI); c.stroke();
        c.beginPath(); c.arc(170, 86, 30, -Math.PI / 2, -Math.PI / 4); c.stroke();
      }
      break;
    }
    case 3: {   // kandil ve fitil: yağ damlası, yağ düzeyi, fitil düzelince alev büyür
      const taban = 118, ust = 92, sev = .35 + .5 * parca(.1, .45);
      c.fillStyle = "#c9a35a"; c.beginPath(); c.ellipse(160, taban, 56, 9, 0, 0, 6.283); c.fill();
      c.fillStyle = "rgba(255,244,222,.16)"; c.fillRect(124, ust, 72, taban - ust);
      c.fillStyle = "#e0a93e"; c.fillRect(124, taban - (taban - ust) * sev, 72, (taban - ust) * sev);
      c.strokeStyle = "#c9a35a"; c.lineWidth = 3; c.strokeRect(124, ust, 72, taban - ust);
      c.strokeStyle = "#5a3a1c"; c.lineWidth = 3; c.beginPath(); c.moveTo(160, ust); c.lineTo(160, ust - 12); c.stroke();
      c.strokeStyle = "rgba(220,240,255,.45)"; c.lineWidth = 2; c.beginPath(); c.ellipse(160, ust - 30, 24, 30, 0, 0, 6.283); c.stroke();
      const alevK = .55 + .55 * parca(.5, .75);
      bkAlev(c, 160, ust - 22, 8 * alevK * (az ? 1 : 1 + Math.sin(sn * 12) * .06));
      if (u < .45) { const dy = 6 + (ust - 10) * yumu(u / .4); c.fillStyle = "#e0a93e"; c.beginPath(); c.arc(240, dy, 4, 0, 6.283); c.fill(); c.fillStyle = "#c9a35a"; c.fillRect(226, 0, 28, 8); }
      if (u > .5 && u < .8) { c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2; [[-18, -40], [18, -40], [0, -54]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(160 + dx * .7, ust + dy * .7); c.lineTo(160 + dx, ust + dy); c.stroke(); }); }
      break;
    }
    case 4: {   // engel ve gölge: üstte ışın kayada durur, arkada gölge; altta ışın camdan geçer
      const g = c.createLinearGradient(196, 0, 320, 0); g.addColorStop(0, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.beginPath(); c.moveTo(196, 22); c.lineTo(320, 12); c.lineTo(320, 72); c.lineTo(196, 62); c.closePath(); c.fill();
      bkYol(c, [[10, 42], [176, 42]], parca(0, .5), BK_BEYAZ, 3);
      bkKaya(c, 194, 42, 22);
      bkYol(c, [[10, 102], [312, 102]], parca(.2, .95), BK_BEYAZ, 3);
      c.fillStyle = "rgba(170,220,255,.35)"; c.fillRect(186, 80, 12, 44); c.strokeStyle = "rgba(220,240,255,.9)"; c.lineWidth = 2; c.strokeRect(186, 80, 12, 44);
      break;
    }
    case 5: {   // mors: fener · · · – yanıp söner, işaretler altta belirir
      const z = az ? 9 : sn % 3.6, ac = [[0, .25], [.45, .7], [.9, 1.15], [1.35, 2.1]], yanik = az || ac.some(([a, b]) => z >= a && z < b);
      bkFener(c, 50, 46, 50, yanik);
      if (yanik) bkYol(c, [[64, 46], [150, 46]], 1, BK_BEYAZ, 2.5);
      ac.forEach(([a], i) => {
        if (z < a) return;
        c.fillStyle = "#ffd36e";
        if (i < 3) { c.beginPath(); c.arc(160 + i * 28, 104, 7, 0, 6.283); c.fill(); }
        else { c.beginPath(); c.roundRect ? c.roundRect(236, 98, 50, 12, 6) : c.rect(236, 98, 50, 12); c.fill(); }
      });
      break;
    }
    case 6: {   // periskop: üst aynada aşağı, alt aynada göze
      c.fillStyle = "rgba(120,190,255,.12)"; c.fillRect(170, 54, 150, 78);
      c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(170, 54); c.lineTo(320, 54); c.stroke();
      c.fillStyle = "#3a4b63"; c.fillRect(132, 12, 40, 108);
      c.fillStyle = "#12304d"; c.fillRect(140, 16, 32, 26); c.fillRect(132, 90, 32, 26); c.fillRect(140, 16, 24, 100);
      bkYol(c, [[312, 29], [152, 29], [152, 103], [52, 103]], parca(0, .85), BK_BEYAZ, 2.5);
      [29, 103].forEach(y => { c.save(); c.translate(152, y); c.rotate(Math.PI / 4); c.fillStyle = "#cfe2f2"; c.fillRect(-14, -2.5, 28, 5); c.restore(); });
      bkGoz(c, 34, 103, 15);
      break;
    }
    case 7: {   // karanlıkta plan: parmak yolu izler, sonra "Yak" ve ışık aynı yoldan gider
      c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 1;
      for (let i = 0; i <= 5; i++) { c.beginPath(); c.moveTo(30 + i * 52, 12); c.lineTo(30 + i * 52, 120); c.stroke(); }
      for (let j = 0; j <= 3; j++) { c.beginPath(); c.moveTo(30, 12 + j * 36); c.lineTo(290, 12 + j * 36); c.stroke(); }
      const yol = [[56, 66], [160, 66], [160, 30], [272, 30]];
      bkFener(c, 56, 60, 34, u >= .6);
      c.save(); c.setLineDash([3, 6]); c.strokeStyle = "rgba(255,211,110,.75)"; c.lineWidth = 2.5; c.lineCap = "round";
      const izl = bkYolNokta(yol, az ? 1 : parca(0, .5)); c.beginPath(); izl.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.restore();
      if (u >= .6) bkYol(c, yol, parca(.6, .95), BK_BEYAZ, 3);
      bkAyna(c, 160, 66, -Math.PI / 4, 15);
      bkGemi(c, 286, 40, 20, null, u >= .95);
      if (u < .58) { const p = izl[izl.length - 1]; c.fillStyle = "#f2c9a0"; c.beginPath(); c.ellipse(p[0] + 4, p[1] + 14, 7, 14, -.3, 0, 6.283); c.fill(); c.fillStyle = "#ffe9dc"; c.beginPath(); c.ellipse(p[0] + 1, p[1] + 4, 3.5, 4.5, -.3, 0, 6.283); c.fill(); }
      break;
    }
    case 8: {   // prizma: solda gerçek prizma gökkuşağı, sağda oyunun prizması ikiye böler
      c.setLineDash([4, 6]); c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(160, 8); c.lineTo(160, 124); c.stroke(); c.setLineDash([]);
      bkYol(c, [[8, 92], [64, 78]], parca(0, .35), BK_BEYAZ, 3);
      const RB = [[255, 80, 80], [255, 160, 60], [255, 230, 80], [90, 220, 110], [80, 160, 255], [170, 110, 255]];
      RB.forEach((r, i) => bkYol(c, [[96, 74], [152, 46 + i * 11]], parca(.3, .6), r, 2.2));
      c.fillStyle = "rgba(200,235,255,.5)"; c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(80, 44); c.lineTo(110, 98); c.lineTo(50, 98); c.closePath(); c.fill(); c.stroke();
      bkYol(c, [[170, 66], [235, 66], [312, 66]], parca(.35, .95), BK_BEYAZ, 3);
      bkYol(c, [[235, 66], [235, 6]], parca(.6, .95), BK_BEYAZ, 3);
      c.save(); c.translate(235, 66); c.beginPath(); for (let k = 0; k < 6; k++) { const b = k / 6 * 6.283 + Math.PI / 6; c.lineTo(Math.cos(b) * 18, Math.sin(b) * 18); } c.closePath();
      c.fillStyle = "rgba(200,240,255,.7)"; c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 1.6; c.stroke(); c.restore();
      break;
    }
    case 9: {   // zincir: dişliler birlikte döner; aynı zincirdeki iki ayna da
      const a = az ? .4 : sn * 1.1;
      c.strokeStyle = "#e8ac42"; c.lineWidth = 3; c.setLineDash([5, 3]); c.lineDashOffset = az ? 0 : -sn * 30;
      c.beginPath(); c.moveTo(70, 40); c.lineTo(165, 50); c.moveTo(70, 100); c.lineTo(165, 90); c.stroke(); c.setLineDash([]);
      bkCark(c, 70, 70, 30, 10, a, "#c9cfd8"); bkCark(c, 165, 70, 20, 7, a * 1.5, "#c9cfd8");
      const ma = -Math.PI / 4 + (az ? 0 : Math.sin(sn * 1.4) * .8);
      c.strokeStyle = "#e8ac42"; c.lineWidth = 4; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(232, 46); c.lineTo(288, 92); c.stroke(); c.setLineDash([]);
      bkAyna(c, 232, 46, ma, 16); bkAyna(c, 288, 92, ma, 16);
      break;
    }
    case 10: {   // uykucu korsan ve ışık kirliliği: kumsalda yavru kaplumbağalar denizin parıltısına yürür
      c.fillStyle = "#d9c08a"; c.beginPath(); c.moveTo(0, 86); c.quadraticCurveTo(160, 74, 320, 88); c.lineTo(320, 132); c.lineTo(0, 132); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,244,200,.85)"; c.beginPath(); c.arc(286, 18, 9, 0, 6.283); c.fill();
      c.strokeStyle = "rgba(255,244,200,.35)"; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(250 - i * 22, 40 + i * 9); c.lineTo(270 - i * 22, 40 + i * 9); c.stroke(); }
      c.fillStyle = "#26222b"; c.beginPath(); c.moveTo(60, 50); c.lineTo(120, 50); c.lineTo(112, 62); c.lineTo(68, 62); c.closePath(); c.fill();
      c.fillRect(88, 22, 3, 28); c.fillStyle = "#3d3644"; c.beginPath(); c.moveTo(92, 24); c.lineTo(114, 46); c.lineTo(92, 46); c.closePath(); c.fill();
      c.fillStyle = "#121116"; c.fillRect(70, 22, 18, 10);
      c.fillStyle = "rgba(255,244,222,.85)"; c.font = "800 13px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      for (let i = 0; i < 3; i++) { const p = az ? i / 3 : ((sn * .5 + i / 3) % 1); c.globalAlpha = az ? 1 : 1 - p; c.fillText("z", 128 + p * 20 + i * 3, 44 - p * 30); } c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        const x = 150 + i * 42, y = 124 - 36 * parca(i * .1, .7 + i * .1);
        c.fillStyle = "#3f8f5a"; c.beginPath(); c.ellipse(x, y, 8, 10, 0, 0, 6.283); c.fill();
        c.fillStyle = "#5fb37a"; c.beginPath(); c.arc(x, y - 12, 4, 0, 6.283); c.fill();
      }
      c.fillStyle = "#555b66"; c.fillRect(296, 70, 4, 50); c.fillStyle = "#3a3f49"; c.beginPath(); c.arc(298, 68, 6, 0, 6.283); c.fill();
      break;
    }
    case 11: {   // sis: damlalar ışığı her yöne saçar; sarı ışık geçer
      bkYol(c, [[8, 38], [128, 44]], parca(0, .35), BK_BEYAZ, 3);
      if (u > .35) { const k = parca(.35, .7); for (let i = 0; i < 8; i++) { const a = i * .785 + .3; c.strokeStyle = "rgba(255,246,214," + (.6 * k).toFixed(2) + ")"; c.lineWidth = 2; c.beginPath(); c.moveTo(160 + Math.cos(a) * 26, 52 + Math.sin(a) * 20); c.lineTo(160 + Math.cos(a) * (26 + 22 * k), 52 + Math.sin(a) * (20 + 18 * k)); c.stroke(); } }
      bkYol(c, [[8, 100], [312, 100]], parca(.3, .95), BK_SARI, 3);
      for (let i = 0; i < 7; i++) { const a = i * .9 + (az ? 0 : sn * .3), x = 160 + Math.cos(a) * 26, y = 66 + Math.sin(a * 1.3) * 18; const g = c.createRadialGradient(x, y, 0, x, y, 30); g.addColorStop(0, "rgba(235,240,248,.5)"); g.addColorStop(1, "rgba(235,240,248,0)"); c.fillStyle = g; c.fillRect(x - 30, y - 30, 60, 60); }
      c.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(130 + (i * 23) % 62, 42 + (i * 17) % 50, 1.6, 0, 6.283); c.fill(); }
      break;
    }
    case 12: {   // renkli cam: beyaz ışık kırmızı camdan geçince kırmızı olur, kırmızı bayraklı gemiye ulaşır
      bkYol(c, [[10, 64], [142, 64]], parca(0, .45), BK_BEYAZ, 3);
      bkYol(c, [[158, 64], [270, 64]], parca(.45, .85), BK_KIRMIZI, 3);
      daire(c, 150, 64, 19, "#c9a35a"); daire(c, 150, 64, 15, "rgba(255,96,84,.9)"); daire(c, 145, 59, 4, "rgba(255,255,255,.7)");
      bkGemi(c, 290, 76, 26, "#ff6054", u >= .85);
      break;
    }
    case 13: {   // neden görürüz: Güneş → top → göz
      daire(c, 36, 38, 17, "#ffd54a");
      c.strokeStyle = "#ffd54a"; c.lineWidth = 2.5; for (let i = 0; i < 8; i++) { const a = i * .785 + (az ? 0 : sn * .4); c.beginPath(); c.moveTo(36 + Math.cos(a) * 22, 38 + Math.sin(a) * 22); c.lineTo(36 + Math.cos(a) * 28, 38 + Math.sin(a) * 28); c.stroke(); }
      const u1 = parca(0, .45), u2 = parca(.45, .9);
      const a1 = bkYol(c, [[56, 48], [146, 88]], u1, BK_SARI, 2.5); if (u1 > 0 && u1 < 1) bkOkUcu(c, a1[0], a1[1], Math.atan2(40, 90), 7, "#ffe48a");
      const a2 = bkYol(c, [[174, 84], [270, 54]], u2, BK_SARI, 2.5); if (u2 > 0 && u2 < 1) bkOkUcu(c, a2[0], a2[1], Math.atan2(-30, 96), 7, "#ffe48a");
      daire(c, 160, 94, 15, "#4aa3df"); c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.beginPath(); c.arc(160, 94, 15, -2.2, -1.2); c.stroke();
      bkGoz(c, 290, 50, 18);
      break;
    }
    case 14: {   // ışık çok hızlıdır: şimşek önce görünür, gök gürültüsü sonra gelir
      const z = az ? 1.6 : sn % 3.6, flas = z > .2 && z < .5;
      if (flas) { c.fillStyle = "rgba(255,255,230,.18)"; c.fillRect(0, 0, BK_W, BK_H); }
      c.fillStyle = "#5c6474"; [[40, 22, 20], [64, 16, 24], [90, 24, 18]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); });
      if (flas || az) { c.fillStyle = "#ffe866"; c.beginPath(); c.moveTo(70, 34); c.lineTo(56, 70); c.lineTo(68, 70); c.lineTo(54, 112); c.lineTo(84, 62); c.lineTo(72, 62); c.lineTo(84, 34); c.closePath(); c.fill(); }
      if (z > .2) bkYol(c, [[86, 72], [262, 72]], 1, [255, 250, 200], flas ? 2.5 : 1);
      const R = (z - .5) * 78;
      if (R > 0) for (let i = 0; i < 3; i++) { const r = R - i * 16; if (r <= 0 || r > 200) continue; c.strokeStyle = "rgba(190,210,255," + (.7 - i * .18).toFixed(2) + ")"; c.lineWidth = 3; c.beginPath(); c.arc(70, 92, r, -.5, .5); c.stroke(); }
      bkGoz(c, 284, 64, 16);
      c.fillStyle = "#f2c9a0"; c.beginPath(); c.ellipse(284, 94, 7, 10, 0, 0, 6.283); c.fill();
      break;
    }
  }
}
function bkYolNokta(pts, u) {   // yolun u kadarlık kısmının köşe noktaları
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let kal = L * Math.max(0, Math.min(1, u)); const yol = [pts[0]];
  for (let i = 1; i < pts.length && kal > 0; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay);
    if (kal >= l) { yol.push(pts[i]); kal -= l; } else { const q = kal / l; yol.push([ax + (bx - ax) * q, ay + (by - ay) * q]); kal = 0; }
  }
  return yol;
}
bilgiDilYenile();

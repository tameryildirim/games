"use strict";
// Terazi Telaşı · testler. Tarayıcıda test.html, Node'da `node test/testler.js` ile çalışır.
// Sonuç: tarayıcıda #cikti + document.title = "TAMAM a/b" | "HATA a/b" ve window.TEST; Node'da çıkış kodu.
(async function () {
  const NODE = typeof window === "undefined";
  const fs = NODE ? require("fs") : null, yol = NODE ? require("path") : null;
  const TTM = NODE ? require("../mantik.js") : window.TTM;
  let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; satirlar.push("✓ " + ad); } else { bad++; const m = ad + (ayrinti ? " → " + ayrinti : ""); hatalar.push(m); satirlar.push("✗ " + m); } };
  const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const oku = async ad => NODE ? fs.readFileSync(yol.join(__dirname, "..", ad), "utf8") : (await fetch("../" + ad + "?_=" + Date.now())).text();

  // ---- 1. üretim: 1-300 bölüm doğrulanır, yedek yok, deneme < 300, determinizm ----
  let yedek = 0, enDen = 0, dogrulamaHata = [];
  for (let no = 1; no <= 300; no++) {
    const p = TTM.uret(no), d = TTM.dogrula(p);
    if (!d.tamam) dogrulamaHata.push(no + ":" + d.hatalar.join(","));
    if (p.yedek) yedek++; enDen = Math.max(enDen, p.deneme);
  }
  T("1-300 bölümün hepsi dogrula() geçer", !dogrulamaHata.length, dogrulamaHata.slice(0, 3).join(" | "));
  T("yedek plana düşen bölüm yok", yedek === 0, String(yedek));
  T("üretim denemesi < 300", enDen < 300, String(enDen));
  const g1 = TTM.gunlukUret(tohumGun(), 60), g2 = TTM.gunlukUret(tohumGun(), 60);
  function tohumGun() { return TTM.tohum("terazi-telasi|gunluk|2026-01-01") >>> 0; }
  T("aynı tohum aynı günlük plan (determinizm)", TTM.planOzet(g1) === TTM.planOzet(g2));
  T("günlük plan doğrulanır", TTM.dogrula(g1).tamam);

  // ---- 2. profil anlık görüntüsü ----
  const sat = []; for (let no = 1; no <= 100; no++) { const p = TTM.profil(no); sat.push([no, p.n, p.sinir, p.vmax, p.dusme, p.onizleme, p.gizli ? 1 : 0, p.iriSay, p.kurgu || "-", p.etkin.join("+")].join("|")); }
  T("profil anlık görüntü karması ba417bf", (TTM.tohum(sat.join("\n")) >>> 0).toString(16) === "ba417bf", (TTM.tohum(sat.join("\n")) >>> 0).toString(16));
  T("profil satırı 1", sat[0] === "1|8|6|3|1800|2|0|0|-|");

  // ---- 3. bağımsız DP (mantik.js'i çağırmaz): en çok tam denge ----
  function dpEniyi(e, S) {
    let g = new Map([[0, 0]]); g = new Map(); for (let d = -S; d <= S; d++) g.set(d, 0);
    for (let k = e.length - 1; k >= 0; k--) {
      const y = new Map();
      for (let d = -S; d <= S; d++) { let en = -1; for (const s of [1, -1]) { const n2 = d + s * e[k]; if (n2 > S || n2 < -S) continue; en = Math.max(en, g.get(n2) + (n2 === 0 ? 1 : 0)); } y.set(d, en); }
      g = y;
    }
    return g.get(0);
  }
  let dpFark = [];
  for (let no = 1; no <= 100; no++) { const p = TTM.uret(no); const v = dpEniyi(p.dizi.map(y => y.e), p.sinir); if (v !== p.eniyi) dpFark.push(no + ":" + v + "≠" + p.eniyi); }
  T("bağımsız DP, 100 bölümde eniyi ile aynı", !dpFark.length, dpFark.slice(0, 3).join(" | "));

  // ---- 4. G3: eniyi politikayla oynayınca devrilme yok ----
  let dev = 0;
  for (let no = 1; no <= 100; no++) { const p = TTM.uret(no); const r = TTM.oyna(p, TTM.politika(p, "eniyi")); if (r.devrildi) dev++; }
  T("eniyi politika 100 bölümde devrilmez", dev === 0, String(dev));

  // ---- 5. eşikler ve yıldız ----
  const E = TTM.esikler;
  T("eşik tablosu 4→2/3/3, 5→3/4/4, 6→3/4/5, 7→4/5/6, 10→5/7/8", esit([4, 5, 6, 7, 10].map(e => { const x = E(e); return [x.hedef, x.iki, x.uc]; }), [[2, 3, 3], [3, 4, 4], [3, 4, 5], [4, 5, 6], [5, 7, 8]]));
  T("yildizHesapla devrildi=0, hedef-1=0, hedef=1", TTM.yildizHesapla(5, 10, true) === 0 && TTM.yildizHesapla(4, 10, false) === 0 && TTM.yildizHesapla(5, 10, false) === 1);
  // regresyon: iki === uc olan bölümlerde "2 yıldıza kaldı" denmez (bölüm 1: eniyi 5, hedef 3, iki 4, uc 4)
  const k1 = TTM.yildizaKalan(1, 3, 5);
  T("yildizaKalan: iki===uc iken 1 yıldızlı oyuncuya hedef 3 yıldız", k1.n === 3 && k1.k === 1, JSON.stringify(k1));
  const k2 = TTM.yildizaKalan(1, 5, 10);
  T("yildizaKalan: ayrık eşikte 2 yıldız hedefi", k2.n === 2 && k2.k === 2, JSON.stringify(k2));
  T("yildizaKalan: 2 yıldızlı oyuncu 3 yıldız hedefler", TTM.yildizaKalan(2, 7, 10).n === 3);
  const iki_uc = []; for (let no = 1; no <= 100; no++) { const p = TTM.uret(no); if (p.iki === p.uc) iki_uc.push(no); }
  T("iki===uc bölümleri (1,2,3,12,93 dahil) mevcut", [1, 2, 3, 12, 93].every(n => iki_uc.indexOf(n) >= 0), iki_uc.join(","));

  // ---- 6. motor: hızlı bırakmada geç sayılmaz ----
  {
    const p = TTM.uret(20), K = TTM.kosuYeni(p, { egitim: false });
    let i = 0; while (K.faz !== "dusuyor" && i++ < 5000) TTM.adim(K, 20);
    for (let j = 0; j < 20; j++) TTM.adim(K, 20);   // HIZLI_KORUMA aşılsın
    TTM.hizliBirak(K);
    const o = TTM.yonVer(K, -K.yan);
    T("hızlı bırakmada sonraki dokunuş gecI yazmaz", K.gecI === -1, "gecI=" + K.gecI + " " + JSON.stringify(o));
  }

  // ---- 7. kayıt: temizleme, bozuk/yeni sürüm yedeği, iç alan koruması ----
  const depo = v => ({ getItem: () => v });
  const V = TTM.varsayilanKayit();
  T("boş kayıt varsayılan", esit(TTM.kayitOku(depo(null)).kayit, V));
  T("kesik JSON → varsayılan + ham yedek", (() => { const r = TTM.kayitOku(depo('{"v":1,"max":')); return esit(r.kayit, V) && r.bozuk === '{"v":1,"max":'; })());
  T("dizi kayıt → varsayılan + ham yedek", (() => { const r = TTM.kayitOku(depo("[1,2]")); return esit(r.kayit, V) && r.bozuk === "[1,2]"; })());
  T("__proto__ kirletmez", (() => { const r = TTM.kayitOku(depo('{"__proto__":{"x":1},"constructor":{"prototype":{"y":1}},"max":4}')); return r.kayit.max === 4 && ({}).x === undefined && ({}).y === undefined && !Object.prototype.hasOwnProperty.call(r.kayit, "__proto__"); })());
  T("gelecek sürüm (v:2) ham halde yedeklenir ve bilinmeyen alanlar korunur", (() => { const h = '{"v":2,"max":7,"ay":{"yeniAlan":1,"hiz":75},"gorulen":{"yeniBayrak":1},"ist":{"yeniSay":5},"gun":{"2026-01-01":{"deneme":1,"ozel":9}},"ustAlan":3}'; const r = TTM.kayitOku(depo(h)); return r.bozuk === h && r.kayit.v === 2 && r.kayit.max === 7 && r.kayit.ay.yeniAlan === 1 && r.kayit.gorulen.yeniBayrak === 1 && r.kayit.ist.yeniSay === 5 && r.kayit.gun["2026-01-01"].ozel === 9 && r.kayit.ustAlan === 3; })());
  T("ay.hiz metin '75' → 75; geçersiz → 100", TTM.kayitTemizle({ ay: { hiz: "75" } }).ay.hiz === 75 && TTM.kayitTemizle({ ay: { hiz: "abc" } }).ay.hiz === 100 && TTM.kayitTemizle({ ay: { hiz: 60 } }).ay.hiz === 60);
  T("kus/bit/gor true değeri korunur", (() => { const r = TTM.kayitTemizle({ kus: { 3: true }, bit: { 4: 1 }, gor: { 5: "1" } }); return r.kus[3] === 1 && r.bit[4] === 1 && r.gor[5] === 1; })());
  T("kayıt okurken depoya yazılmaz", (() => { let yazildi = false; const d = { getItem: () => '{"v":1', setItem: () => { yazildi = true; } }; TTM.kayitOku(d); return !yazildi; })());
  T("temiz kayıt iki kez temizlenince aynı", (() => { const a = TTM.kayitTemizle({ max: 9, y: { 1: 3 }, ay: { ses: 0 } }); return esit(a, TTM.kayitTemizle(JSON.parse(JSON.stringify(a)))); })());

  // ---- 8. dil: 16 dil, aynı anahtar ağacı, boş metin yok ----
  const sozluk = {};
  for (const k of KODLAR) { try { const kod = await oku("dil/" + k + ".js"); const DILLER = {}; new Function("DILLER", kod)(DILLER); sozluk[k] = DILLER[k]; } catch (e) { sozluk[k] = null; } }
  const yapraklar = (o, on, c) => { for (const a of Object.keys(o)) { const v = o[a]; if (v && typeof v === "object") yapraklar(v, on + a + ".", c); else c[on + a] = v; } return c; };
  const tr = sozluk.tr ? yapraklar(sozluk.tr, "", {}) : {};
  T("16 dil dosyası yüklendi", KODLAR.every(k => sozluk[k]));
  for (const k of KODLAR) {
    if (!sozluk[k]) continue; const y = yapraklar(sozluk[k], "", {});
    const eksik = Object.keys(tr).filter(a => !(a in y)), bos = Object.keys(y).filter(a => typeof y[a] === "string" && !y[a].trim());
    T(k + ": tr'deki her anahtar var, boş metin yok", !eksik.length && !bos.length, "eksik " + eksik.slice(0, 3) + " boş " + bos.slice(0, 3));
  }
  T("en HUD 'tam' etiketi EVEN değil", sozluk.en && sozluk.en.hud.tam !== "EVEN");

  // ---- 9. paket: sw sürümü, zorluk.js bayt eşitliği ----
  const sw = await oku("sw.js"), m = /ONBELLEK = "terazi-telasi-v(\d+)"/.exec(sw);
  T("sw.js ONBELLEK sürümü ≥ URETIM_SURUM", !!m && Number(m[1]) >= TTM.URETIM_SURUM, m && m[1]);
  T("sw.js seri.js'i ve çekirdeği önbelleğe alır", sw.indexOf("/ortak/seri.js") >= 0 && sw.indexOf("/cekicilik/cekicilik.js") >= 0);
  try {
    const a = await oku("zorluk.js"), b = NODE ? fs.readFileSync(yol.join(__dirname, "..", "..", "ortak", "zorluk.js"), "utf8") : await (await fetch("../../ortak/zorluk.js")).text();
    T("zorluk.js ortak\\zorluk.js ile bayt bayt aynı", a === b);
  } catch (e) { T("zorluk.js karşılaştırması", false, String(e)); }


  // ---- 9b. paket: sw dosya listesi ↔ index.html ↔ diskteki dosyalar ----
  {
    const idx = await oku("index.html");
    const swDos = (/DOSYALAR = \[([^\]]*)\]/.exec(sw) || [0, ""])[1].match(/"[^"]+"/g) || [];
    const liste = swDos.map(x => x.slice(1, -1));
    const idxDos = [].concat((idx.match(/<script src="([^"]+)"/g) || []).map(x => /"([^"]+)"/.exec(x)[1]), (idx.match(/<link rel="(?:stylesheet|manifest|icon)" href="([^"]+)"/g) || []).map(x => /href="([^"]+)"/.exec(x)[1]));
    const swSet = new Set(liste.map(d => d.replace(/^\.\//, "")));
    const eksikSw = idxDos.filter(d => !swSet.has(d.replace(/^\.\//, "")));
    T("index.html'in her script/stil/manifest/ikon dosyası sw.js listesinde", !eksikSw.length, eksikSw.join(","));
    const yok = [];
    for (const d of liste) {
      if (d === "./") continue;
      try {
        if (NODE) { if (!fs.existsSync(d.charAt(0) === "/" ? yol.join(__dirname, "..", "..", d) : yol.join(__dirname, "..", d))) yok.push(d); }
        else { const r = await fetch(d.charAt(0) === "/" ? d : "../" + d.replace(/^\.\//, ""), { cache: "no-store" }); if (!r.ok) yok.push(d); }
      } catch (e) { yok.push(d); }
    }
    T("sw.js listesindeki her dosya gerçekten var", !yok.length, yok.join(","));
    const kopya = liste.filter((d, i) => liste.indexOf(d) !== i);
    T("sw.js listesinde yinelenen dosya yok", !kopya.length, kopya.join(","));
    T("sw.js ağ-öncelikli (fetch → önbellek) ve eski önbellek temizliği var", /fetch\(e\.request\)/.test(sw) && /caches\.delete/.test(sw));
    const mf = JSON.parse(await oku("manifest.webmanifest"));
    T("manifest: ad, start_url, display ve simge var", !!(mf.name && mf.start_url && mf.display && mf.icons && mf.icons.length), JSON.stringify(Object.keys(mf)));
    T("index.html: viewport + manifest + lang", /name="viewport"/.test(idx) && /rel="manifest"/.test(idx) && /<html lang=/.test(idx));
  }

  // ---- 8b. dil: yer tutucu ({n}) eşitliği, gerçek çeviri, yazı sistemi ----
  {
    const ph = v => (String(v).match(/\{\w+\}/g) || []).sort().join(",");
    for (const k of KODLAR) {
      if (!sozluk[k]) continue; const y = yapraklar(sozluk[k], "", {}), bozukPh = Object.keys(tr).filter(a => typeof tr[a] === "string" && typeof y[a] === "string" && ph(tr[a]) !== ph(y[a]));
      T(k + ": yer tutucular tr ile aynı", !bozukPh.length, bozukPh.slice(0, 3).map(a => a + " " + ph(tr[a]) + "≠" + ph(y[a])).join(" | "));
    }
    const ayni = {}, enY = yapraklar(sozluk.en, "", {});
    for (const k of KODLAR) {
      if (k === "tr" || k === "en" || !sozluk[k]) continue; const y = yapraklar(sozluk[k], "", {}); let ayniSay = 0, say = 0;
      for (const a of Object.keys(tr)) if (typeof tr[a] === "string" && tr[a].length > 12 && typeof y[a] === "string") { say++; if (y[a] === tr[a] || y[a] === enY[a]) ayniSay++; }
      ayni[k] = Math.round(100 * ayniSay / Math.max(1, say));
    }
    const kotu = Object.keys(ayni).filter(k => ayni[k] > 25);
    T("her dil gerçekten çevrilmiş (uzun metinlerin %25'inden azı tr/en ile aynı)", !kotu.length, kotu.map(k => k + ":" + ayni[k] + "%").join(","));
    const alfabe = { ru: /[Ѐ-ӿ]/, zh: /[一-鿿]/, ja: /[぀-ヿ一-鿿]/, ko: /[가-힯]/, ar: /[؀-ۿ]/, hi: /[ऀ-ॿ]/ }, yanlis = [];
    for (const k of Object.keys(alfabe)) { const y = yapraklar(sozluk[k] || {}, "", {}); const uz = Object.keys(y).filter(a => typeof y[a] === "string" && y[a].length > 20); const gecen = uz.filter(a => alfabe[k].test(y[a])).length; if (gecen < uz.length * .9) yanlis.push(k + " " + gecen + "/" + uz.length); }
    T("ru/zh/ja/ko/ar/hi metinleri kendi yazı sisteminde", !yanlis.length, yanlis.join(","));
  }

  // ---- 8c. iyileştirme turu: ilk bölümler, hızlı bırak, sonsuz, günlük, yeni metinler ----
  {
    const n = no => TTM.profil(no).n;
    T("ilk bölümler kısa: 1→8, 2→10, 3→12 yük; 4–8 arası kademeli (18…22)", n(1) === 8 && n(2) === 10 && n(3) === 12 && [4, 5, 6, 7, 8].every((no, i) => n(no) === [18, 20, 20, 21, 22][i]), [1, 2, 3, 4, 5, 6, 7, 8].map(n).join(","));
    const ik = []; for (let no = 4; no <= 10; no++) if (TTM.uret(no).dizi.some(y => y.tip === "ikiz")) ik.push(no);
    T("ilk kıvrım: 4. bölümde ikiz yük var (hafif mekanik)", ik.indexOf(4) >= 0, ik.join(","));
    let gorevIlk = 0; for (let no = 1; no <= 10; no++) if (TTM.uret(no).gorev) gorevIlk++;
    T("ilk 10 bölümde tur görevi yok", gorevIlk === 0, String(gorevIlk));
    let hz = 0, hizliGorev = 0; for (let no = 1; no <= 100; no++) { const g = TTM.uret(no).gorev; if (g === "hizli5") { hizliGorev++; if (no < 20) hz++; } }
    T("hizli5 görevi yalnız bölüm ≥ 20'de çıkar", hz === 0, String(hz));
    // hızlı bırak: zincir penceresini yarım yakar (artık tamamen risksiz değil)
    T("hızlı bırak fitili yarım yakar: aynı seçimle hepsi-hızlı zincir ≥ hiç-hızlı zincir (50 bölüm)", (() => { let kotu = 0, fark = 0; for (let no = 11; no <= 60; no++) { const p = TTM.uret(no), sec = TTM.politika(p, "eniyi"), h0 = TTM.oyna(p, sec), h1 = TTM.oyna(p, sec, p.dizi.map(() => true)); if (h1.enZincir < h0.enZincir) kotu++; if (h1.enZincir > h0.enZincir) fark++; } return kotu === 0 && fark > 0; })());
    const tl = TTM.oyna(TTM.uret(12), TTM.politika(TTM.uret(12), "eniyi"), TTM.uret(12).dizi.map(() => true));
    T("hızlı bırakma puanı yükseltir (eniyi politika, hepsi hızlı > hiç hızlı değil)", tl.puan > TTM.oyna(TTM.uret(12), TTM.politika(TTM.uret(12), "eniyi")).puan);
    // sonsuz: mekanikler kampanya eşiklerine bağlı
    const tip = (mx) => { const t = {}; for (let i = 0; i <= 14; i++) TTM.sonsuzParca(777, i, 1800, mx).dizi.forEach(y => { t[y.tip] = 1; }); return Object.keys(t).sort().join(","); };
    T("sonsuz: yeni oyuncuya (max 1) balon/ikiz/iri yok", tip(1) === "agirlik", tip(1));
    T("sonsuz: max 100 oyuncuda balon ve ikiz var", /balon/.test(tip(100)) && /ikiz/.test(tip(100)), tip(100));
    T("sonsuz parça 4. parametre vermeden de çalışır (geriye uyum)", TTM.sonsuzParca(12345, 3, 1800).dizi.length >= 12);
    T("sonsuz zorluk dalga ilerledikçe artar: dalga 10'da n ≥ 15", TTM.sonsuzParca(5, 10, 1300, 100).dizi.length >= 15);
    // günlük: mekanik sayısı gün bandına bağlı (Pzt 8 → 0, Cmt 100 → 2)
    let pzt = 0, cmt = 0, say = 0;
    for (let g = 0; g < 30; g++) { const th = TTM.tohum("terazi-telasi|gunluk|2026-03-" + g) >>> 0; pzt += TTM.gunlukProfil(8, th).etkin.length; cmt += TTM.gunlukProfil(100, th).etkin.length; say++; }
    T("günlük: Pzt bandı yalın (0 mekanik), Cmt bandı 2 mekanik", pzt === 0 && cmt >= 1.7 * say, pzt + "/" + cmt);
    T("günlük geçmişi 365 güne kadar budanmaz", (() => { const g = {}; for (let i = 0; i < 365; i++) g["2025-" + String(1 + Math.floor(i / 31)).padStart(2, "0") + "-" + String(1 + i % 31).padStart(2, "0")] = 1; const k = Object.keys(g).length; TTM.gunBuda(g); return Object.keys(g).length === k; })());
    // yeni metinler: 16 dilde var; zh/ja başlık ayracı (tam genişlikli ：！) ile bölünür
    const yeniAnah = ["sonuc.enIyi", "sonuc.enIyiDalga", "sonuc.oncekiEn", "balon.hz", "balon.ok"];
    T("yeni metinler 16 dilde var", KODLAR.every(k => sozluk[k] && yeniAnah.every(a => typeof (yapraklar(sozluk[k], "", {})[a]) === "string")));
    const baslikOk = [];
    for (const k of ["zh", "ja", "ko", "ar"]) for (const id of ["iri", "balon", "tek", "gizli", "ikiz"]) { const m = sozluk[k].yeni[id], b = m.split(/[:!：！]/)[0]; if (!(b.length < m.length * 0.5)) baslikOk.push(k + "." + id); }
    T("zh/ja/ko/ar yeni-mekanik başlığı tüm cümleyi tekrar etmez", !baslikOk.length, baslikOk.join(","));
    const fr = yapraklar(sozluk.fr, "", {}), es = yapraklar(sozluk.es, "", {});
    T("es: HUD 'TAM' etiketi IGUAL değil; 'No' düğmesi yok", es["hud.tam"] !== "IGUAL" && es["ay.kapali"] !== "No" && es["ay.acik"] !== "Sí", es["hud.tam"] + "/" + es["ay.kapali"]);
    T("nl: kefe yönü bitişik yazılır ({yan}schaal)", !/\{yan\} schaal/.test(JSON.stringify(sozluk.nl)));
    T("ko: sayıya bağlı ek yok (을(를) / 은(는))", !/[을은]\([를는]\)/.test(JSON.stringify(sozluk.ko.sonuc)));
    T("fr: 'Partez' yok (tutarlı tutoiement)", !/Partez/.test(fr["oyun.basla"]));
  }

  // ---- 1b. demo verisi ----
  if (NODE) { try { const D = require("../demo.js"); T("demo: dogrula() tamam (örnek oynama kazanır)", D.dogrula().tamam === true); } catch (e) { T("demo.js", false, String(e)); } }
  else if (window.TTDEMO) T("demo: dogrula() tamam (örnek oynama kazanır)", window.TTDEMO.dogrula().tamam === true);

  // ---- 1c. günlük: 40 gün × 5 bant, deterministik + çözülebilir ----
  {
    const hata = []; let ayniSay = 0, onceki = "";
    for (let gun = 0; gun < 40; gun++) {
      const a = new Date(Date.UTC(2026, 0, 1 + gun)).toISOString().slice(0, 10), th = TTM.tohum("terazi-telasi|gunluk|" + a) >>> 0;
      for (const no of [1, 20, 45, 60, 100]) {
        const p = TTM.gunlukUret(th, no), q = TTM.gunlukUret(th, no);
        if (TTM.planOzet(p) !== TTM.planOzet(q)) hata.push(a + "/" + no + " determinizm");
        if (!TTM.dogrula(p).tamam) hata.push(a + "/" + no + " dogrula");
        if (TTM.oyna(p, TTM.politika(p, "eniyi")).devrildi) hata.push(a + "/" + no + " eniyi devrilir");
      }
      const o = TTM.planOzet(TTM.gunlukUret(th, 60)); if (o === onceki) ayniSay++; onceki = o;
    }
    T("günlük: 40 gün × 5 bant deterministik, doğrulanır, en iyi politika devrilmez", !hata.length, hata.slice(0, 3).join(" | "));
    T("günlük: ardışık günler farklı plan üretir", ayniSay < 3, String(ayniSay));
    const s1 = TTM.sonsuzParca(12345, 0, 1800), s2 = TTM.sonsuzParca(12345, 0, 1800);
    T("sonsuz parça aynı tohumla aynı", JSON.stringify(s1.dizi) === JSON.stringify(s2.dizi));
  }

  // ---- 10. arayüz akışları (gizli iframe, gerçek oyun; yalnız tarayıcıda) ----
  if (!NODE) {
    const benim = k => /^terazi-telasi/.test(k);
    const yedek = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (benim(k)) yedek[k] = localStorage.getItem(k); }
    const temizle = () => Object.keys(localStorage).filter(benim).forEach(k => localStorage.removeItem(k));
    const geriKoy = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };
    const bekle = ms => new Promise(r => setTimeout(r, ms));
    const hatalarKonsol = [], bozukYedek = () => Object.keys(localStorage).filter(k => k.indexOf("terazi-telasi-v1-bozuk-") === 0).map(k => localStorage.getItem(k));
    function yukle(kayit, dil) {
      const eskiDil = localStorage.getItem("terazi-telasi-dil"); temizle(); if (dil === undefined && eskiDil) dil = eskiDil; if (kayit != null) localStorage.setItem("terazi-telasi-v1", typeof kayit === "string" ? kayit : JSON.stringify(kayit)); if (dil) localStorage.setItem("terazi-telasi-dil", dil);
      return new Promise((coz, red) => {
        const f = document.createElement("iframe"); f.style.cssText = "position:fixed;left:0;top:0;width:375px;height:700px;border:0;opacity:.01;pointer-events:none"; f.src = "../index.html";
        f.onload = () => { const w = f.contentWindow; w.addEventListener("error", e => hatalarKonsol.push(String(e.message))); (function bek(n) { if (w.TT && w.TTM && w.TT.faz) return coz({ f, w, TT: w.TT, d: w.document }); if (n > 100) return red(new Error("oyun açılmadı")); setTimeout(() => bek(n + 1), 50); })(0); };
        document.body.appendChild(f);
      });
    }
    const sil = o => { try { o.f.remove(); } catch (e) {} };
    const tikla = (o, sel) => { const b = o.d.querySelector(sel); if (!b) return false; b.click(); return true; };
    const bekleFaz = async (o, fazlar, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 4000)) { if (fazlar.indexOf(o.TT.faz()) >= 0) return true; await bekle(40); } return false; };
    const tanitGec = async o => { for (let i = 0; i < 10; i++) { if (o.TT.faz() === "tanit") { tikla(o, '[data-a="anladim"]'); await bekle(80); } else break; } };
    const kaydiOku = () => { try { return JSON.parse(localStorage.getItem("terazi-telasi-v1")); } catch (e) { return null; } };
    const temel = ek => Object.assign({ v: 1, max: 4, gorulen: { ogr: 1, b1: 1, sonuc: 1, b7: 1 }, ay: { ses: 0, tit: 0, hiz: 100, tus: 0 } }, ek || {});
    const dugmeler = (o, ad) => [].map.call(o.d.querySelectorAll("#katman [" + ad + "]"), b => b.getAttribute(ad));
    const dokun = o => o.d.getElementById("alan").dispatchEvent(new o.w.PointerEvent("pointerdown", { bubbles: true }));
    async function bitirEniyi(o) { const K = o.TT._test.K(); o.TT._test.bitir(o.w.TTM.politika(K.plan, "eniyi")); await bekleFaz(o, ["bitis", "sonuc"]); dokun(o); await bekleFaz(o, ["sonuc"]); }
    try {
      // a) ilk açılış
      let o = await yukle(null, "en");
      await bekle(300); await tanitGec(o);
      T("UI ilk açılış: kayıt yokken doğrudan Bölüm 1 (oyun/tanıtım fazı)", ["oyun", "tanit", "sayim"].indexOf(o.TT.faz()) >= 0 && o.TT._test.durum().mod === "bolum", o.TT.faz());
      T("UI ilk açılış: tuval ve sol/sağ düğmeleri var", !!o.d.getElementById("cv") && !!o.d.getElementById("b-sol") && !!o.d.getElementById("b-sag"));
      sil(o);

      // b) menü + f) kayıttan devam
      o = await yukle(temel({ max: 7 }), "en"); await bekle(300);
      const md = dugmeler(o, "data-a");
      T("UI menü: oyna/günlük/sonsuz/nasıl/demo/ayar düğmeleri", ["oyna", "gunluk", "sonsuz", "nasil", "demo", "ayar"].every(a => md.indexOf(a) >= 0), md.join(","));
      T("UI menü: devam düğmesi kayıttaki bölümü (7) gösterir", /7/.test(o.d.querySelector('[data-a="oyna"]').textContent), o.d.querySelector('[data-a="oyna"]').textContent);
      T("UI menü: ham anahtar metni görünmez", !/\b(menu|baslik|ay|hud)\.[a-zA-Z]+/.test(o.d.getElementById("katman").textContent), o.d.getElementById("katman").textContent.slice(0, 80));
      tikla(o, '[data-a="oyna"]'); await tanitGec(o); await bekleFaz(o, ["oyun", "sayim"]);
      T("UI kayıttan devam: kayıtlı bölüm 7 başlar", o.TT._test.durum().mod === "bolum" && o.TT._test.K().plan.no === 7, JSON.stringify(o.TT._test.durum()));
      o.d.getElementById("b-dur").click(); await bekle(150);
      T("UI duraklat: panel açılır (devamEt/yeniden/kosuMenu)", o.TT.faz() === "dur" && dugmeler(o, "data-a").indexOf("devamEt") >= 0, o.TT.faz());
      tikla(o, '[data-a="kosuMenu"]'); await bekle(150);
      T("UI duraklat → menüye dön", o.TT.faz() === "menu");
      sil(o);

      // c) kazan
      o = await yukle(temel({ max: 4 }), "en"); await bekle(300);
      tikla(o, '[data-a="oyna"]'); await tanitGec(o); await bekleFaz(o, ["oyun", "sayim"]);
      o.TT._test.K().egitim = false; await bitirEniyi(o);
      let sk = o.TT._test.durum(), kk = kaydiOku();
      T("UI kazan: sonuç paneli, başarı, ≥1 yıldız, kayıt güncel (max 5)", o.TT.faz() === "sonuc" && sk.basari === true && kk && kk.max === 5 && kk.y[4] >= 1, JSON.stringify([sk, kk && kk.max, kk && kk.y]));
      T("UI kazan: sonraki/menü düğmeleri", ["sonraki", "menuyeDon"].every(a => dugmeler(o, "data-a").indexOf(a) >= 0), dugmeler(o, "data-a").join(","));
      tikla(o, '[data-a="sonraki"]'); await tanitGec(o); await bekleFaz(o, ["oyun", "sayim"]);
      T("UI kazan → sonraki bölüm (5) açılır", !!o.TT._test.K() && o.TT._test.K().plan.no === 5);
      sil(o);

      // d) kaybet
      o = await yukle(temel({ max: 4 }), "en"); await bekle(300);
      tikla(o, '[data-a="oyna"]'); await tanitGec(o); await bekleFaz(o, ["oyun", "sayim"]);
      o.TT._test.K().egitim = false; o.TT._test.bitir(o.TT._test.K().plan.dizi.map(() => 1)); await bekleFaz(o, ["bitis", "sonuc"]); dokun(o); await bekleFaz(o, ["sonuc"]);
      sk = o.TT._test.durum(); kk = kaydiOku();
      T("UI kaybet: devrildi, sonuç paneli, ilerleme geriye gitmez (max 4)", o.TT.faz() === "sonuc" && sk.basari === false && sk.sebep === "devrildi" && (!kk || kk.max === 4), JSON.stringify([sk, kk && kk.max]));
      T("UI kaybet: tekrar düğmesi var, sonraki yok", dugmeler(o, "data-a").indexOf("tekrarKos") >= 0 && dugmeler(o, "data-a").indexOf("sonraki") < 0);
      tikla(o, '[data-a="tekrarKos"]'); await bekleFaz(o, ["oyun", "sayim", "tanit"]);
      T("UI kaybet → tekrar: yeni tur başlar", ["oyun", "sayim", "tanit"].indexOf(o.TT.faz()) >= 0 && !!o.TT._test.K() && o.TT._test.K().faz !== "bitti");
      sil(o);

      // e) günlük
      o = await yukle(temel({ max: 4 }), "en"); await bekle(300);
      tikla(o, '[data-a="gunluk"]'); await bekle(500);
      const gb = o.d.querySelector(".ck-birincil.ck-genis");
      T("UI günlük: çekirdek günlük penceresi ve oyna düğmesi açılır", !!gb);
      if (gb) { gb.click(); await tanitGec(o); await bekleFaz(o, ["oyun", "sayim"]); }
      T("UI günlük: günlük tur başlar", o.TT._test.durum().mod === "gunluk", JSON.stringify(o.TT._test.durum()));
      if (o.TT._test.durum().mod === "gunluk") { o.TT._test.K().egitim = false; await bitirEniyi(o); kk = kaydiOku(); T("UI günlük: bitince günlük kaydı yazılır, kayıt max değişmez", kk && Object.keys(kk.gun || {}).length === 1 && kk.max === 4, JSON.stringify(kk && kk.gun).slice(0, 120)); }
      sil(o);

      // sonsuz
      o = await yukle(temel({ max: 4 }), "en"); await bekle(300);
      tikla(o, '[data-a="sonsuz"]'); await tanitGec(o); await bekleFaz(o, ["oyun", "sayim"]);
      T("UI sonsuz mod başlar", o.TT._test.durum().mod === "sonsuz", JSON.stringify(o.TT._test.durum()));
      sil(o);

      // g) ayarlar + dil
      o = await yukle(temel(), "en"); await bekle(300);
      tikla(o, '[data-a="ayar"]'); await bekle(150);
      const ad = dugmeler(o, "data-a");
      T("UI ayarlar: ses/titreşim/hız/dil/erişim/tamam", ["ses", "tit", "hiz", "dilSec", "erisim", "menuyeDon"].every(a => ad.indexOf(a) >= 0), ad.filter((a, i) => ad.indexOf(a) === i).join(","));
      tikla(o, '[data-a="ses"]'); await bekle(100); kk = kaydiOku();
      T("UI ayarlar: ses anahtarı kayda yazılır", kk && kk.ay.ses === 1, JSON.stringify(kk && kk.ay));
      tikla(o, '[data-a="hiz"][data-v="60"]'); await bekle(100); kk = kaydiOku();
      T("UI ayarlar: oyun hızı %60 kayda yazılır", kk && kk.ay.hiz === 60);
      const sor = [];
      for (const k of KODLAR) {
        const b = o.d.querySelector('[data-a="dilSec"][data-v="' + k + '"]'); if (!b) { sor.push(k + ":düğme yok"); continue; }
        b.click(); await bekle(60);
        const lang = o.d.documentElement.lang, dir = o.d.documentElement.dir;
        if (lang !== k) sor.push(k + ":lang=" + lang);
        if ((dir === "rtl") !== (k === "ar")) sor.push(k + ":dir=" + dir);
        if (/\b(ay|menu|hud|yan)\.[a-zA-Z]+/.test(o.d.getElementById("katman").textContent)) sor.push(k + ":ham anahtar");
        const tn = o.d.querySelector('[data-a="menuyeDon"]'); if (!tn || !tn.textContent.trim()) sor.push(k + ":tamam boş");
        if (o.d.title !== sozluk[k].ad) sor.push(k + ":title=" + o.d.title);
      }
      T("UI dil değişimi: 16 dil için lang/dir/başlık/ham anahtar yok", !sor.length, sor.slice(0, 4).join(" | "));
      tikla(o, '[data-a="menuyeDon"]'); await bekle(100);
      T("UI ayarlar: tamam menüye döner; son seçilen dil kayıtlı", o.TT.faz() === "menu" && localStorage.getItem("terazi-telasi-dil") === "id");
      sil(o);
      o = await yukle(temel({ ay: { ses: 0, tit: 0, hiz: 60, tus: 0 } })); await bekle(300);
      T("UI yeniden yükleme: dil ve hız ayarı korunur", o.d.documentElement.lang === "id" && o.TT.S().ay.hiz === 60);
      sil(o);

      // erişilebilirlik
      o = await yukle(temel(), "en"); await bekle(300);
      T("UI erişilebilirlik: menü düğmeleri ≥44px", [].every.call(o.d.querySelectorAll("#katman .dugme"), b => { const r = b.getBoundingClientRect(); return r.height >= 43.5 && r.width >= 43.5; }));
      tikla(o, '[data-a="oyna"]'); await tanitGec(o); await bekleFaz(o, ["oyun", "sayim"]);
      T("UI erişilebilirlik: oyun içi sol/sağ/hızlı düğmeleri ≥44px", ["b-sol", "b-sag", "b-hizli"].every(i => { const r = o.d.getElementById(i).getBoundingClientRect(); return r.height >= 43.5 && r.width >= 43.5; }));
      T("UI taşma yok: 375px iframe'de yatay kaydırma yok", o.d.documentElement.scrollWidth <= o.w.innerWidth + 1, o.d.documentElement.scrollWidth + ">" + o.w.innerWidth);
      sil(o);

      // h) öğretici
      o = await yukle(temel(), "en"); await bekle(300);
      tikla(o, '[data-a="nasil"]'); await bekle(200);
      let adimlar = 0; for (let i = 0; i < 10; i++) { const n = o.d.querySelector('[data-n="ileri"]'); if (!n) break; adimlar++; n.click(); await bekle(60); }
      T("UI öğretici: 7 adım, son adımda bitir düğmesi", adimlar === 6 && !!o.d.querySelector('[data-n="bitir"]'), String(adimlar));
      tikla(o, '[data-n="bitir"]'); await bekle(150);
      T("UI öğretici: bitirince menüye dönülür", o.TT.faz() === "menu" && !o.d.querySelector('[data-n]'));
      sil(o);

      // i) demo
      o = await yukle(temel(), "en"); await bekle(300);
      tikla(o, '[data-a="demo"]'); await bekle(400);
      T("UI demo: örnek oynama başlar (demo fazı, atla çubuğu görünür)", o.TT.faz() === "demo" && !o.d.getElementById("demo-cubuk").classList.contains("gizli"), o.TT.faz());
      let demoSon = false; for (let i = 0; i < 400 && !demoSon; i++) { if (o.d.querySelector('[data-n="dOyna"]')) demoSon = true; else await bekle(100); }
      T("UI demo: kendi kendine oynayıp bitiş panelini gösterir (≤40 sn)", demoSon);
      sil(o);
      o = await yukle(temel(), "en"); await bekle(300);
      tikla(o, '[data-a="demo"]'); await bekle(500); o.d.getElementById("b-demo-atla").click(); await bekle(200);
      T("UI demo: atla → menüye dönülür", o.TT.faz() === "menu");
      sil(o);

      // j) kayıt güvenliği
      const bozukHam = '{"v":1,"max":';
      o = await yukle(bozukHam, "en"); await bekle(300);
      T("UI bozuk kayıt: oyun açılır (varsayılan), kayıt yüklerken silinmez", !!o.TT.faz() && localStorage.getItem("terazi-telasi-v1") === bozukHam);
      o.TT.kaydet(); await bekle(100);
      T("UI bozuk kayıt: ilk kaydetmede ham metin -bozuk-<zaman> anahtarına yedeklenir", bozukYedek().indexOf(bozukHam) >= 0, JSON.stringify(bozukYedek()).slice(0, 80));
      sil(o);
      const gel = '{"v":2,"max":9,"ustAlan":3,"gorulen":{"ogr":1,"yeni":{}},"ay":{"ses":0,"yeniAlan":1}}';
      o = await yukle(gel, "en"); await bekle(300); o.TT.kaydet(); await bekle(100); kk = kaydiOku();
      T("UI gelecek sürüm kaydı: max 9 korunur, bilinmeyen alan silinmez, ham yedek var", o.TT.S().max === 9 && kk && kk.ustAlan === 3 && kk.ay.yeniAlan === 1 && bozukYedek().indexOf(gel) >= 0);
      sil(o);
      o = await yukle('{"v":1,"max":"abc","y":{"3":99,"x":1},"ay":{"hiz":-5}}', "en"); await bekle(300);
      const s = o.TT.S();
      T("UI saçma değerli kayıt: sınırlanır, çökmez", s.max >= 1 && s.max <= 100 && (s.y[3] || 0) <= 3 && [100, 75, 60].indexOf(s.ay.hiz) >= 0, JSON.stringify([s.max, s.y, s.ay]));
      sil(o);
      T("UI akışlarında yakalanmamış JS hatası yok", !hatalarKonsol.length, hatalarKonsol.slice(0, 3).join(" | "));
    } catch (e) { T("UI akışları beklenmedik hata", false, String(e && e.stack || e)); }
    geriKoy();
    T("test sonunda kayıt anahtarları yedeğe geri konmuş", Object.keys(yedek).every(k => localStorage.getItem(k) === yedek[k]) && Object.keys(localStorage).filter(benim).length === Object.keys(yedek).length);
  }

  const ozet = (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad);
  if (NODE) { console.log(satirlar.join("\n")); console.log(ozet); if (hatalar.length) console.log("HATALAR:\n" + hatalar.join("\n")); process.exitCode = bad ? 1 : 0; }
  else { document.getElementById("cikti").textContent = ozet + "\n" + satirlar.join("\n"); document.title = ozet; window.TEST = { ok, bad, hatalar }; }
})();

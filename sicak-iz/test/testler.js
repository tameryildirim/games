"use strict";
// Sıcak İz · tarayıcı testleri. Saf mantık doğrudan, arayüz gizli iframe'de (?test) sınanır. "sicak-iz*" anahtarları başta yedeklenir, sonda geri yüklenir.
// Sonuç: #cikti, document.title = "TAMAM a/b" | "HATA a/b", window.TEST = { ok, bad, hatalar }.
(function () {
  const cik = document.getElementById("cikti"); let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const yaz = (s, k) => { satirlar.push((k ? "✗ " : "✓ ") + s); };
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; yaz(ad); } else { bad++; hatalar.push(ad + (ayrinti ? " → " + ayrinti : "")); yaz(ad + (ayrinti ? "  → " + ayrinti : ""), 1); } };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const SI = window.SI, KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const KEY = SI.KAYIT_ANAHTAR;

  // ---- yedek ----
  const yedek = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf("sicak-iz") === 0) yedek[k] = localStorage.getItem(k); }
  const temizle = () => Object.keys(localStorage).filter(k => k.indexOf("sicak-iz") === 0).forEach(k => localStorage.removeItem(k));
  const geriYukle = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };
  const bellek = (ilk) => { const d = Object.assign({}, ilk || {}); return { getItem: a => (a in d ? d[a] : null), setItem: (a, v) => { d[a] = String(v); }, d }; };

  // ---- yardımcılar ----
  function oyna(tn) {   // ipucu kapısıyla otomatik oyna
    const t = SI.turYeni(tn); let g = 0;
    while (t.durum !== "kazandi" && t.durum !== "kaybetti" && g++ < 30) { const v = SI.ipucu(t); if (v < 0) break; SI.dokun(t, v); }
    return t;
  }
  const bolumTn = no => { const b = SI.bolum(no); return Object.assign({}, b, { hazine: SI.hazineSec(b.anahtar, b.ag.n, 0, b.on >= 0 ? (1 << b.on) : 0) }); };
  const duz = (o, on, s) => { s = s || {}; Object.keys(o || {}).forEach(k => { const y = on ? on + "." + k : k; if (o[k] !== null && typeof o[k] === "object") duz(o[k], y, s); else s[y] = o[k]; }); return s; };
  const yer = s => (String(s).match(/\{\w+\}/g) || []).sort().join(",");

  function mantikTestleri() {
    // ---- üretici: deterministik + çözülebilir ----
    T("bölüm üretimi deterministik", JSON.stringify(SI.bolum(7).ag) === JSON.stringify(SI.bolum(7).ag));
    const kotu = [];
    for (let no = 1; no <= SI.TOPLAM_BOLUM; no++) { const tn = bolumTn(no), t = oyna(tn); if (t.durum !== "kazandi" || t.acik.length > tn.hak) kotu.push(no); }
    T("120 bölümün hepsi hak içinde çözülebilir", kotu.length === 0, kotu.join(","));
    const gk = [];
    for (let d = 0; d < 14; d++) { const k = SI.tarihAnahtar(new Date(Date.UTC(2026, 2, 1 + d))), g = SI.gunluk(k, d % 7); g.duraklar.forEach((tn, i) => { const t = oyna(tn); if (t.durum !== "kazandi" || t.acik.length > tn.hak) gk.push(k + "#" + i); }); }
    T("14 günlük bulmaca (3 durak) çözülebilir", gk.length === 0, gk.join(","));
    const g1 = SI.gunluk("2026-05-05", 2), g2 = SI.gunluk("2026-05-05", 2);
    T("günlük aynı tarihte aynı", JSON.stringify(g1.duraklar.map(d => [d.hazine, d.D, d.hak])) === JSON.stringify(g2.duraklar.map(d => [d.hazine, d.D, d.hak])));

    // ---- dokun: tür denetimi ----
    const tn = bolumTn(3), t = SI.turYeni(tn);
    T("dokun: dize girdisi geçersiz", SI.dokun(t, "1").gecerli === false);
    T("dokun: ondalık geçersiz", SI.dokun(t, 1.5).gecerli === false);
    T("dokun: aralık dışı geçersiz", SI.dokun(t, -1).gecerli === false && SI.dokun(t, 999).gecerli === false);
    T("dokun: NaN/null geçersiz", SI.dokun(t, NaN).gecerli === false && SI.dokun(t, null).gecerli === false);
    T("yeniden: dize dokunuşu reddedilir", SI.yeniden(SI.turYeni(tn), ["1"]).tamam === false);

    // ---- kayıt: okuma/temizleme ----
    const vs = SI.varsayilanKayit();
    T("bozuk JSON → varsayılan + ham saklanır", (() => { const r = SI.kayitOku(bellek({ [KEY]: "{bozuk" }), KEY); return r.bozuk === "{bozuk" && JSON.stringify(r.kayit) === JSON.stringify(vs); })());
    T("düz nesne olmayan değerler bozuk sayılır", ["null", "[]", "5", '"x"', "true"].every(h => SI.kayitOku(bellek({ [KEY]: h }), KEY).bozuk === h));
    T("kayıt yok → varsayılan, bozuk yok", (() => { const r = SI.kayitOku(bellek(), KEY); return r.bozuk === null && r.kayit.max === 1; })());
    T("kayıt okuma depoya YAZMAZ", (() => { const d = bellek({ [KEY]: "{x" }); SI.kayitOku(d, KEY); return d.d[KEY] === "{x" && Object.keys(d.d).length === 1; })());
    T("prototip anahtarları süzülür", (() => { const r = SI.kayitTemizle(JSON.parse('{"__proto__":{"zarar":1},"constructor":5,"prototype":6,"max":4,"y":{"__proto__":2,"3":2}}')); return ({}).zarar === undefined && !Object.prototype.hasOwnProperty.call(r, "constructor") && r.max === 4 && r.y["3"] === 2; })());
    T("aralık dışı sayılar sınırlanır", (() => { const r = SI.kayitTemizle({ max: 99999, altin: -5, y: { "1": 9, "500": 2, "abc": 1 } }); return r.max === SI.TOPLAM_BOLUM && r.altin === 0 && r.y["1"] === 3 && !r.y["500"] && !r.y.abc; })());
    T("bilinmeyen üst düzey alan korunur", SI.kayitTemizle({ yeniAlan: 7 }).yeniAlan === 7);
    T("bilinmeyen alt alanlar (ay/ist/gun) korunur", (() => { const r = SI.kayitTemizle({ ay: { ek: 5, ses: 0 }, ist: { yeni: 9 }, gun: { "2026-01-01": { s: "a", dr: [], ek: 3 } } }); return r.ay.ek === 5 && r.ay.ses === 0 && r.ist.yeni === 9 && r.gun["2026-01-01"].ek === 3; })());
    T("bilinmeyen alt alanlarda nesne/__proto__ alınmaz", (() => { const r = SI.kayitTemizle(JSON.parse('{"ay":{"__proto__":{"z":1},"obj":{"a":1},"ok":1}}')); return ({}).z === undefined && r.ay.obj === undefined && r.ay.ok === 1; })());
    T("günlük: onceki tek düzey (iç içe büyümez)", (() => { const r = SI.kayitTemizle({ gun: { "2026-01-01": { s: "a", dr: [], onceki: { dr: [], s: "k", onceki: { dr: [], onceki: { dr: [] } } } } } }); const o = r.gun["2026-01-01"].onceki; return !!o && o.onceki === undefined; })());
    T("günlük: onceki içinde bilinmeyen/proto süzülür", (() => { const r = SI.kayitTemizle({ gun: { "2026-01-01": { s: "a", dr: [], onceki: JSON.parse('{"__proto__":{"q":1},"dr":[{"t":[1],"d":[2],"a":[3],"h":1,"D":3,"hak":3}]}') } } }); const o = r.gun["2026-01-01"].onceki; return ({}).q === undefined && o.dr.length === 1; })());
    T("günlük: n yoksa alan yazılmaz", (() => { const r = SI.kayitTemizle({ gun: { "2026-01-01": { s: "a", dr: [{ t: [1], d: [2], a: [3], h: 1, D: 3, hak: 3 }] } } }); return !("n" in r.gun["2026-01-01"].dr[0]); })());
    T("paylaşım: n yoksa '(0→' başlamaz", (() => { const r = SI.kayitTemizle({ gun: { "2026-01-01": { s: "a", dr: [{ t: [1, 2], d: [2, 0], a: [3, 1], h: 2, D: 3, hak: 3 }] } } }); const m = SI.paylasimMetni(r.gun["2026-01-01"], "2026-01-01", "X", 0); return m.indexOf("(0") < 0 && m.indexOf("(3)") > 0; })());
    T("kayıt temizleme idempotent", (() => { const a = SI.kayitTemizle({ max: 5, y: { "2": 3 }, ay: { ses: 0, ek: 1 }, x: 1 }); return JSON.stringify(SI.kayitTemizle(a)) === JSON.stringify(a); })());

    // ---- birleştirme (iki sekme) ----
    const A = { max: 5, y: { "1": 3, "2": 1 }, altin: 4, rekor: 10, ist: { tur: 3 }, ay: { ses: 0 }, gun: {} }, B = { max: 9, y: { "2": 3, "7": 2 }, altin: 2, rekor: 99, ist: { tur: 8, yeni: 2 }, ay: { ses: 1, ek: 7 }, gun: { "2026-01-01": { s: "k", y: 3, dr: [] } }, yeniAlan: 1 };
    const m = SI.kayitBirlestir(A, B);
    T("birleştir: ilerleme geriye gitmez (max/y/altin/rekor)", m.max === 9 && m.y["1"] === 3 && m.y["2"] === 3 && m.y["7"] === 2 && m.altin === 4 && m.rekor === 99);
    T("birleştir: istatistik max, ayar bellekten", m.ist.tur === 8 && m.ay.ses === 0);
    T("birleştir: bilinmeyen alanlar korunur", m.yeniAlan === 1 && m.ay.ek === 7 && m.ist.yeni === 2);
    T("birleştir: bitmiş günlük kayıt korunur", m.gun["2026-01-01"] && m.gun["2026-01-01"].s === "k");
    T("birleştir: bitmiş gün ezilmez", (() => { const x = SI.kayitBirlestir({ gun: { "2026-01-01": { s: "k", y: 2, dr: [] } } }, { gun: { "2026-01-01": { s: "a", y: 0, dr: [] } } }); return x.gun["2026-01-01"].s === "k"; })());
    T("birleştir: bozuk girdi çökmez", (() => { try { const x = SI.kayitBirlestir(null, "bozuk"); return x.max === 1; } catch (e) { return false; } })());

    // ---- yıldız / paylaşım ----
    T("yıldız: hedefte temiz 3, ipuçlu 2, hedef üstü 1", SI.yildizHesapla({ kazandi: true, dokunus: 3, D: 3, temiz: true, ipucu: 0 }) === 3 && SI.yildizHesapla({ kazandi: true, dokunus: 3, D: 3, temiz: true, ipucu: 1 }) === 2 && SI.yildizHesapla({ kazandi: true, dokunus: 4, D: 3, temiz: true, ipucu: 0 }) === 1 && SI.yildizHesapla({ kazandi: false }) === 0);
    T("tarih anahtarı ve gün no tutarlı", SI.gunNo("2026-03-01") + 1 === SI.gunNo("2026-03-02") && isNaN(SI.gunNo("2026-02-30")));
  }

  function dilTestleri() {
    const tr = duz(DILLER.tr), eksik = [], yerHata = [], bos = [];
    KODLAR.forEach(k => {
      if (!DILLER[k]) { eksik.push(k + ":hepsi"); return; }
      const d = duz(DILLER[k]);
      Object.keys(tr).forEach(a => { if (!(a in d)) eksik.push(k + ":" + a); else if (typeof d[a] === "string" && d[a].trim() === "") bos.push(k + ":" + a); else if (typeof tr[a] === "string" && yer(tr[a]) !== yer(d[a])) yerHata.push(k + ":" + a); });
    });
    T("16 dilde tr'deki her anahtar var", eksik.length === 0, eksik.slice(0, 8).join(" "));
    T("16 dilde boş metin yok", bos.length === 0, bos.slice(0, 8).join(" "));
    T("yer tutucular ({n}, {a}…) her dilde aynı", yerHata.length === 0, yerHata.slice(0, 8).join(" "));
    T("yeni anahtarlar (kirilmaTek, ipucuNot) 16 dilde", KODLAR.every(k => DILLER[k].sonuc.kirilmaTek && DILLER[k].sonuc.ipucuNot));
    T("tr dışı diller tr metnini kopyalamaz (ay.baslik)", KODLAR.filter(k => k !== "tr" && DILLER[k].ay.baslik === DILLER.tr.ay.baslik).length === 0);
    T("de: 'Tipp/Tipps' sayaç olarak kullanılmaz", !/\bTipps?\b/.test(JSON.stringify(DILLER.de)));
    // çoğul: sayı 1 ise "<anahtar>_one" (yalnız tekili farklı diller)
    const D = SIDil.t;
    T("çoğul: 1 adım / 1 aday / 1 hak tekil; 2 çoğul (en, de, fr, it, es, pt, nl)", D("oyun.adim", { n: 1 }, "en") === "1 step away" && D("oyun.adim", { n: 2 }, "en") === "2 steps away" && D("oyun.hakKaldi", { n: 1 }, "de") === "1 Versuch übrig" && D("oyun.adayKaldi", { n: 1 }, "fr") === "1 candidat restant" && D("oyun.adayKaldi", { n: 3 }, "fr") === "3 candidats restants" && D("oyun.komsu", { n: 1 }, "es") === "1 vecino" && D("oyun.adim", { n: 1 }, "pt") === "a 1 passo" && D("oyun.adim", { n: 1 }, "nl") === "1 stap ver" && D("oyun.adim", { n: 1 }, "it") === "a 1 passo", D("oyun.adim", { n: 1 }, "en") + " | " + D("oyun.adayKaldi", { n: 3 }, "fr"));
    T("çoğul: tekil kırılma cümlesi (b = 1) fr/it/es/pt'de 'candidatos' değil", /un seul candidat/.test(D("sonuc.kirilma", { a: 2, b: 1, c: 3 }, "fr")) && /un solo candidato/.test(D("sonuc.kirilma", { a: 2, b: 1, c: 3 }, "it")) && /un solo candidato/.test(D("sonuc.kirilma", { a: 2, b: 1, c: 3 }, "es")) && /um só candidato/.test(D("sonuc.kirilma", { a: 2, b: 1, c: 3 }, "pt")) && /\b4 candidats\b/.test(D("sonuc.kirilma", { a: 2, b: 4, c: 6 }, "fr")));
    { const bozuk = []; KODLAR.forEach(k => { const d = duz(DILLER[k]); Object.keys(d).filter(a => /_one$/.test(a)).forEach(a => { const taban = d[a.replace(/_one$/, "")], q = yer(d[a]).split(",").filter(Boolean); if (typeof taban !== "string" || q.some(x => yer(taban).indexOf(x) < 0)) bozuk.push(k + ":" + a); }); });
      T("çoğul tekil anahtarları: tabanı var, fazladan yer tutucu yok", bozuk.length === 0, bozuk.join(" ")); }
    { const dar = KODLAR.filter(k => !/\{n\}/.test(DILLER[k].yeni.dar));
      T("dar hak kartı hedef sayısını yazar ({n}) 16 dilde", dar.length === 0, dar.join(",")); }
    { const fr = Object.values(duz(DILLER.fr)).filter(x => typeof x === "string" && / [!?:;]/.test(x));
      T("fr: ! ? : ; önünde bölünmez ince boşluk (satır başına düşmez)", fr.length === 0, (fr[0] || "").slice(0, 60)); }
    { const cjk = [].concat(...["ja", "zh"].map(k => Object.values(duz(DILLER[k])).filter(x => typeof x === "string" && /[\u3040-\u30ff\u4e00-\u9fff] +(\{\w+\}|\d)|(\}|\d) +[\u3040-\u30ff\u4e00-\u9fff]/.test(x))));
      T("ja/zh: sayı ile birim arasında boşluk yok", cjk.length === 0, (cjk[0] || "").slice(0, 60)); }
    T("hi: 'सेटिंग्स' iki yerde aynı yazılır; zh seri '连续'", DILLER.hi.ay.baslik === DILLER.hi.menu.ayarlar && DILLER.hi.ay.baslik === "सेटिंग्स" && DILLER.zh.hud.iz === "连续");
  }

  async function arayuzTestleri() {
    const f = document.createElement("iframe"); f.src = "../index.html?test=1"; document.body.appendChild(f);
    await new Promise(r => { f.onload = r; }); await bekle(900);
    const w = f.contentWindow, S = w.SIIC && w.SIIC.S && w.SIIC.S();
    T("iframe: SIIC ve _test (test bayrağıyla) var", !!(w.SIIC && w.SIIC._test));
    const test = w.SIIC && w.SIIC._test; if (!test) return;
    T("ilk açılışta bölüm 1 oyunda", test.durum().faz === "oyun" && test.durum().no === 1);
    const t = test.T(); T("hazine konsoldan _test ile (yalnız test sayfasında) okunur", t && t.hazine >= 0);
    // oyna: ipucuyla
    let g = 0; while (test.durum().durum !== "kazandi" && test.durum().durum !== "kaybetti" && g++ < 12) { test.dokun(test.ipucuDugum()); test.hizliBitir(); }
    T("bölüm 1 kazanıldı", test.durum().durum === "kazandi");
    await bekle(2200);
    const kat = w.document.getElementById("katman"), p = kat.querySelector(".panel");
    T("sonuç paneli açıldı", !!p && w.SIIC.faz() === "sonuc");
    if (p) {
      const pr = p.getBoundingClientRect(), tahta = w.document.getElementById("tahta-kap").getBoundingClientRect(), hz = w.document.querySelector(".dg.hazine");
      const hr = hz && hz.getBoundingClientRect();
      T("sonuç paneli tahta alanını örtmez", tahta.bottom <= pr.top + 2, "tahta alt " + Math.round(tahta.bottom) + " panel üst " + Math.round(pr.top));
      T("hazine düğümü panelin üstünde görünür", !!hr && hr.bottom <= pr.top + 2 && hr.top >= 0, hr ? "hazine alt " + Math.round(hr.bottom) + " panel üst " + Math.round(pr.top) : "yok");
      const hud = w.document.getElementById("v-yildiz");
      const pyil = p.querySelectorAll(".yildizlar .ac").length;
      T("HUD yıldızı sonuç paneliyle aynı", !hud || (hud.textContent.match(/★/g) || []).length === pyil, hud ? hud.textContent + " / panel " + pyil : "");
      const kap = w.document.getElementById("tahta-kap").getBoundingClientRect(), dis = [...w.document.querySelectorAll("#tahta .dg .dd")].filter(e => { const r = e.getBoundingClientRect(); return r.top < kap.top - 2 || r.bottom > kap.bottom + 2 || r.left < kap.left - 2 || r.right > kap.right + 2; }).length;
      T("sonuç fazı: tahta kaydırmaz, bütün düğümler tahta kabında", test.durum().sigdi !== "kaydir" && dis === 0, test.durum().sigdi + " dışarıda " + dis);
      T("sonuç paneli: bölge ilerleme çubuğu ve 'Sonraki · Bölüm 2' önizlemesi", !!p.querySelector(".ilr") && /2/.test((p.querySelector('[data-a="sonraki"]') || {}).innerText || ""), (p.querySelector('[data-a="sonraki"]') || {}).innerText);
      T("sonuç paneli: yakın-ıska cümlesi tekrarlanmaz (panelde .yakin yok)", !p.querySelector(".yakin"));
    }
    document.body.removeChild(f);
    // üretim sayfasında _test kapalı
    const f2 = document.createElement("iframe"); f2.src = "../index.html"; document.body.appendChild(f2);
    await new Promise(r => { f2.onload = r; }); await bekle(700);
    T("üretimde (bayraksız) _test kapalı", !!f2.contentWindow.SIIC && !f2.contentWindow.SIIC._test);
    document.body.removeChild(f2);
  }

  // ======================= EK TESTLER (kurallar, determinizm, skor, sw, arayüz akışları) =======================
  const parmak = tn => JSON.stringify([tn.ag.n, tn.ag.kenar, tn.ag.dug.map(d => [+d.x.toFixed(3), +d.y.toFixed(3)]), tn.hazine, tn.D, tn.hak, tn.on, tn.izin, tn.gece, tn.cesni]);
  const bfs = (n, kenar, s) => { const k = Array.from({ length: n }, () => []); kenar.forEach(([a, b]) => { k[a].push(b); k[b].push(a); }); const d = new Array(n).fill(-1); d[s] = 0; const q = [s]; for (let i = 0; i < q.length; i++) for (const v of k[q[i]]) if (d[v] < 0) { d[v] = d[q[i]] + 1; q.push(v); } return d; };

  function kuralTestleri() {
    // ---- 120 bölüm: yapı, uzaklık, geometri ----
    const yapi = [], uz = [], geo = [], hz = [], gece = [];
    for (let no = 1; no <= SI.TOPLAM_BOLUM; no++) {
      const b = SI.bolum(no), n = b.ag.n;
      if (!(n >= 6 && n <= 20) || b.ag.dug.length !== n) yapi.push(no + ":n" + n);
      if (!(b.D >= 1) || !(b.hak === b.D || b.hak === b.D + 1)) yapi.push(no + ":hak");
      const d0 = bfs(n, b.ag.kenar, 0); if (d0.some(x => x < 0)) yapi.push(no + ":bagsiz");
      let uzHata = false;
      for (let s = 0; s < n && !uzHata; s++) { const d = bfs(n, b.ag.kenar, s); for (let h = 0; h < n; h++) if (d[h] !== b.U[s][h]) { uzHata = true; break; } }
      if (uzHata) uz.push(no);
      const g = SI.geometriDenetle(b.ag); if (g.kesisim !== 0 || g.enYakinDugum < 0.5) geo.push(no);
      const tz = bolumTn(no); if (!(tz.hazine >= 0 && tz.hazine < n) || tz.on === tz.hazine) hz.push(no);
      if (b.gece && !(n >= 8 && n <= 15 && b.hak === b.D + 1)) gece.push(no);
    }
    T("120 bölüm: düğüm 6-20, bağlı, hak ∈ {D, D+1}", yapi.length === 0, yapi.slice(0, 5).join(" "));
    T("120 bölüm: uzaklık tablosu bağımsız BFS ile aynı", uz.length === 0, uz.slice(0, 5).join(","));
    T("120 bölüm: kenar kesişimi yok, düğümler ayrık", geo.length === 0, geo.slice(0, 5).join(","));
    T("120 bölüm: hazine aralıkta ve ön düğüm değil", hz.length === 0, hz.slice(0, 5).join(","));
    T("gece ağı: 8-15 düğüm, pay 1", gece.length === 0, gece.join(","));
    const sayim = { gece: 0, gecit: 0, iz: 0 }; for (let no = 1; no <= 120; no++) { const b = SI.bolum(no); if (b.gece) sayim.gece++; if (b.cesni === "gecit") sayim.gecit++; if (b.on >= 0) sayim.iz++; }
    T("üç çeşni de bölümlerde var (gece, geçit, iz)", sayim.gece > 0 && sayim.gecit > 0 && sayim.iz > 0, JSON.stringify(sayim));
    // ---- zorluk: erken risk (ilk dar hak, zor bölümler, ilk gece ağı, serbest kademeli yedek) ----
    { const zor = []; for (let no = 10; no <= 120; no += 10) if (SI.bolum(no).pay !== 0) zor.push(no);
      T("zorluk: ilk dar hak (pay 0) bölüm 7'de; 1-6 hep yedekli", SI.bolum(7).pay === 0 && [1, 2, 3, 4, 5, 6].every(no => SI.bolum(no).pay === 1), JSON.stringify([1, 2, 3, 4, 5, 6, 7].map(no => SI.bolum(no).pay)));
      T("zorluk: 'zor' bölümlerin (10, 20, … 120) hepsi dar hak", zor.length === 0, zor.join(","));
      T("zorluk: ilk gece ağı bölüm 12'de", SI.bolum(12).gece === true && SI.bolum(12).hak === SI.bolum(12).D + 1, String(SI.bolum(12).gece));
      T("serbest: yedek hak kademeli kalkar (ilk 8 ağ yedekli, 20'den sonra yok, arada karışık)", [0, 1, 7].every(i => SI.serbestPay(i) === 1) && [20, 21, 40].every(i => SI.serbestPay(i) === 0) && [8, 9, 10, 11, 12, 13].some(i => SI.serbestPay(i) === 0) && [14, 15, 16, 17, 18, 19].some(i => SI.serbestPay(i) === 1)); }

    // ---- eleme kuralı: rastgele oyunda aday kümesi tanıma uygun, hazine hep içinde ----
    const elemeHata = [], hakHata = []; let oyunSayi = 0, tohum = 12345; const rnd = () => { tohum = (Math.imul(tohum, 1103515245) + 12345) >>> 0; return tohum / 4294967296; };
    for (let no = 1; no <= 120; no += 3) {
      const tn = bolumTn(no), t = SI.turYeni(tn);
      for (let g = 0; g < 12 && t.durum !== "kazandi" && t.durum !== "kaybetti"; g++) {
        const say = new Set(t.acik.map(a => a.v)); if (t.on >= 0) say.add(t.on);
        const aday = []; for (let v = 0; v < t.n; v++) if (!say.has(v) && !SI.kilitliMi(t, v)) aday.push(v);
        if (!aday.length) break;
        const v = aday[Math.floor(rnd() * aday.length)], once = t.aday, kalanOnce = t.kalan, d = t.U[v][t.hazine];
        const res = SI.dokun(t, v); oyunSayi++;
        if (!res.gecerli || res.d !== d) { elemeHata.push(no + ":gecersiz"); break; }
        let beklenen = 0; for (let h = 0; h < t.n; h++) if (((once >>> h) & 1) && t.U[v][h] === d) beklenen |= 1 << h;
        if ((t.aday >>> 0) !== (beklenen >>> 0) || !((t.aday >>> t.hazine) & 1)) elemeHata.push(no + ":aday");
        if (t.kalan !== kalanOnce - 1) hakHata.push(no + ":hak");
        if (!t.gece && res.bitti == null && res.adaySayisi !== SI.bitSay(t.aday)) elemeHata.push(no + ":say");
      }
    }
    T("eleme: aday = (önceki ∩ aynı uzaklık), hazine hep aday (" + oyunSayi + " dokunuş)", elemeHata.length === 0 && oyunSayi > 50, elemeHata.slice(0, 5).join(" "));
    T("her geçerli dokunuş tam 1 hak yer", hakHata.length === 0, hakHata.slice(0, 5).join(" "));

    // ---- kayıp yolu: hazineye dokunmadan hak biter, sonra dokunuş reddedilir ----
    const kay = []; let kayIs = 0;
    for (let no = 1; no <= 120; no += 7) {
      const tn = bolumTn(no), t = SI.turYeni(tn); let g = 0;
      while (t.durum !== "kaybetti" && g++ < 12) { let v = -1; for (let k = 0; k < t.n; k++) if (k !== t.hazine && k !== t.on && !t.acik.some(a => a.v === k) && !SI.kilitliMi(t, k)) { v = k; break; } if (v < 0) break; SI.dokun(t, v); }
      if (t.durum !== "kaybetti" || t.acik.length !== tn.hak) { kay.push(no + ":" + t.durum + "/" + t.acik.length); continue; }
      kayIs++;
      const son = SI.dokun(t, t.hazine); if (son.gecerli || t.acik.length !== tn.hak) kay.push(no + ":bittikten sonra kabul");
      const rr = SI.turYeni(tn); SI.yeniden(rr, t.acik.map(a => a.v)); if (rr.durum !== "kaybetti") kay.push(no + ":yeniden");
    }
    T("kayıp: hak bitince tur biter, sonra dokunuş reddedilir, yeniden oynatma aynı (" + kayIs + " bölüm)", kay.length === 0 && kayIs > 10, kay.slice(0, 5).join(" "));
    T("hazineye dokunmak turu kazandırır (d=0)", (() => { const t = SI.turYeni(bolumTn(5)); const x = SI.dokun(t, t.hazine); return x.gecerli && x.d === 0 && x.bulundu && x.bitti === "kazandi" && t.durum === "kazandi"; })());

    // ---- çeşniler ----
    let gecitNo = 0, geceNo = 0, izNo = 0; for (let no = 1; no <= 120; no++) { const b = SI.bolum(no); if (!gecitNo && b.cesni === "gecit") gecitNo = no; if (!geceNo && b.gece) geceNo = no; if (!izNo && b.on >= 0) izNo = no; }
    if (gecitNo) { const tn = bolumTn(gecitNo), t = SI.turYeni(tn); let k = -1; for (let v = 0; v < t.n; v++) if (SI.kilitliMi(t, v)) { k = v; break; }
      const x = k >= 0 ? SI.dokun(t, k) : null; T("kapalı geçit: kilitli düğüme dokunuş reddedilir, hak yemez", k >= 0 && x.gecerli === false && x.kilitli === true && t.kalan === tn.hak, "no " + gecitNo); }
    if (geceNo) { const tn = bolumTn(geceNo), t = SI.turYeni(tn); const x = SI.dokun(t, [...Array(t.n).keys()].find(v => v !== t.hazine));
      T("gece ağı: tur bitmeden aday bilgisi sızmaz (elenen/adaySayisi/yakin/keskin/kirik null)", x.gecerli && !x.bitti && x.elenen === null && x.adaySayisi === null && x.yakin === null && x.keskin === null && x.kirik === null && !!x.gizli, "no " + geceNo); }
    if (izNo) { const tn = bolumTn(izNo), t = SI.turYeni(tn);
      T("iz bulundu: ön düğüm açık, hak yemez, aday ön düğümün sınıfı", t.on >= 0 && t.on !== t.hazine && t.acik.length === 0 && t.kalan === tn.hak && ((t.aday >>> t.hazine) & 1) === 1 && SI.bitSay(t.aday) < t.n, "no " + izNo);
      T("iz bulundu: ön düğüme tekrar dokunuş 'tekrar', hak yemez", (() => { const x = SI.dokun(t, t.on); return x.tekrar === true && x.gecerli === false && t.kalan === tn.hak; })()); }
    T("açılmış düğüme tekrar dokunuş hak yemez", (() => { const t = SI.turYeni(bolumTn(2)), v = [...Array(t.n).keys()].find(x => x !== t.hazine); SI.dokun(t, v); const k = t.kalan, x = SI.dokun(t, v); return x.tekrar && t.kalan === k; })());
    T("ipucu: geçerli, açılmamış, kilitsiz düğüm", (() => { const t = SI.turYeni(bolumTn(10)); const v = SI.ipucu(t); return v >= 0 && v < t.n && !SI.kilitliMi(t, v); })());
    T("ipucu: biten turda -1", SI.ipucu(oyna(bolumTn(4))) === -1);
    T("kırılma: hedefi bozan dokunuşta kırık kaydı (adım 1) oluşur", (() => { for (let no = 1; no <= 40; no++) { const tn = bolumTn(no), t = SI.turYeni(tn); const o = SI.ipucu(t); const kotu = [...Array(t.n).keys()].find(v => v !== o && v !== t.hazine && !SI.kilitliMi(t, v) && t.on !== v && !t.coz.korur(t.aday, v, tn.D)); if (kotu !== undefined) { SI.dokun(t, kotu); return !!SI.kirilma(t) && SI.kirilma(t).adim === 1; } } return false; })());
    T("ipucuyla oynanan her bölüm hedefte (dokunuş ≤ D) ve kırıksız biter", (() => { const bad = []; for (let no = 1; no <= 120; no++) { const tn = bolumTn(no), t = oyna(tn); if (t.acik.length > tn.D || t.kirik) bad.push(no); } return bad.length === 0; })());
  }

  function skorTestleri() {
    T("yıldız: temiz hedef 3, kırık/ipucu 2, hedef üstü 1, kayıp/boş 0", SI.yildizHesapla({ kazandi: true, dokunus: 2, D: 3, temiz: true, ipucu: 0 }) === 3 && SI.yildizHesapla({ kazandi: true, dokunus: 3, D: 3, temiz: false, ipucu: 0 }) === 2 && SI.yildizHesapla({ kazandi: true, dokunus: 5, D: 3, temiz: true, ipucu: 0 }) === 1 && SI.yildizHesapla({ kazandi: false, dokunus: 1, D: 3 }) === 0 && SI.yildizHesapla(null) === 0);
    T("çarpan 1.0 → 2.0 ile sınırlı, negatif/boş güvenli", SI.carpan(0) === 1 && Math.abs(SI.carpan(50) - 2) < 1e-9 && SI.carpan(-3) === 1 && SI.carpan(undefined) === 1);
    T("hız primi: ≤5 sn 30, ≥20 sn 0, azalır", SI.hizPrimi(0) === 30 && SI.hizPrimi(5) === 30 && SI.hizPrimi(20) === 0 && SI.hizPrimi(99) === 0 && SI.hizPrimi(12) > SI.hizPrimi(15));
    T("puan: hedeften hızlı daha çok, çarpan uygulanır", SI.puanHesapla({ D: 3, dokunus: 2, sn: 30, iz: 0 }) === 160 && SI.puanHesapla({ D: 3, dokunus: 3, sn: 30, iz: 0 }) === 100 && SI.puanHesapla({ D: 3, dokunus: 3, sn: 30, iz: 10 }) === 200 && SI.puanHesapla({ D: 3, dokunus: 5, sn: 30, iz: 0 }) === 100);
    const k0 = { bas: 1, taban: 6, i: 0, puan: 0, iz: 0, yedek: 3, cozulen: 0, enIz: 0 };
    const h = SI.serbestSonuc(k0, { kazandi: true, dokunus: 2, D: 3, sn: 30 }), tm = SI.serbestSonuc(k0, { kazandi: true, dokunus: 3, D: 3, sn: 30 }), us = SI.serbestSonuc(Object.assign({}, k0, { iz: 4 }), { kazandi: true, dokunus: 5, D: 3, sn: 30 }), ky = SI.serbestSonuc(k0, { kazandi: false, dokunus: 3, D: 3, sn: 30 });
    T("serbest koşu: hızlı iz+1 yedek+1; tam iz korunur; üstü iz sıfır yedek-1", h.iz === 1 && h.yedek === 4 && h.puan === 176 && tm.iz === 0 && tm.yedek === 3 && tm.puan === 100 && us.iz === 0 && us.yedek === 2 && us.cozulen === 1, JSON.stringify([h.iz, h.yedek, h.puan, tm.puan, us.yedek]));
    T("serbest koşu: kayıpta yedek -2, iki kayıpta biter, girdi değişmez", ky.yedek === 1 && !ky.bitti && SI.serbestSonuc(ky, { kazandi: false, dokunus: 3, D: 3, sn: 0 }).bitti === true && k0.yedek === 3 && k0.puan === 0);
    T("serbest koşu: yedek en çok 5", (() => { let k = Object.assign({}, k0); for (let i = 0; i < 6; i++) k = SI.serbestSonuc(k, { kazandi: true, dokunus: 1, D: 3, sn: 0 }); return k.yedek === 5; })());
    const dr = (n, ok, D) => ({ t: Array(n).fill(1), d: Array(n - 1).fill(1).concat([ok ? 0 : 1]), a: Array(n).fill(2), h: 0, D: D || 3, hak: (D || 3) + 1 });
    T("günlük yıldız: hedefte 3, hedef üstü 1, eksik/kayıp 0, kırıklı 2", SI.gunYildiz([dr(3, 1), dr(3, 1), dr(3, 1)]) === 3 && SI.gunYildiz([dr(4, 1), dr(4, 1), dr(4, 1)]) === 1 && SI.gunYildiz([dr(3, 1), dr(3, 1)]) === 0 && SI.gunYildiz([dr(3, 1), dr(3, 0), dr(3, 1)]) === 0 && SI.gunYildiz([Object.assign(dr(3, 1), { k: 1 }), dr(3, 1), dr(3, 1)]) === 2 && SI.gunYildiz(null) === 0);
    T("hedef serisi: ardışık günler sayılır, boşlukta kopar", (() => { const g = () => ({ s: "k", y: 3, dr: [dr(3, 1), dr(3, 1), dr(3, 1)] }); const s = SI.parSerisi({ "2026-03-01": g(), "2026-03-02": g(), "2026-03-03": g() }, "2026-03-03"), s2 = SI.parSerisi({ "2026-03-01": g(), "2026-03-03": g() }, "2026-03-03"); return s === 3 && s2 === 1; })());
    T("günlük paylaşım metni tarih içerir, undefined/NaN/yer tutucu yok", (() => { const e = { t: [1, 2, 0], d: [2, 1, 0], a: [5, 2, 1], h: 0, D: 3, hak: 3, n: 9 }; const k = SI.kayitTemizle({ gun: { "2026-04-04": { s: "k", y: 3, dr: [e, e, e] } } }); const m = SI.paylasimMetni(k.gun["2026-04-04"], "2026-04-04", "Sıcak İz", 3); return m.indexOf("2026-04-04") >= 0 && !/\{|undefined|NaN/.test(m); })());
  }

  // ---- determinizm: gerçekten bağımsız ikinci kopya (önbelleksiz) ----
  async function determinizmTestleri() {
    const f = document.createElement("iframe"); f.srcdoc = '<script src="' + new URL("../mantik.js", location.href).href + '"><\/script>'; document.body.appendChild(f);
    await new Promise(r => { f.onload = r; }); await bekle(200); const s = f.contentWindow.SI;
    T("bağımsız ikinci mantik.js kopyası yüklendi", !!s && s !== SI);
    if (!s) { f.remove(); return; }
    const fark = [];
    for (let no = 1; no <= 120; no++) if (parmak(SI.bolum(no)) !== parmak(s.bolum(no))) fark.push(no);
    T("120 bölüm iki bağımsız üretimde birebir aynı", fark.length === 0, fark.slice(0, 5).join(","));
    const gf = []; for (let d = 0; d < 21; d++) { const k = SI.tarihAnahtar(new Date(Date.UTC(2027, 0, 1 + d))), a = SI.gunluk(k, (d + 4) % 7), b = s.gunluk(k, (d + 4) % 7); if (a.duraklar.map(parmak).join("|") !== b.duraklar.map(parmak).join("|")) gf.push(k); }
    T("21 günlük bulmaca iki bağımsız üretimde aynı", gf.length === 0, gf.slice(0, 3).join(","));
    const sf = []; for (let i = 0; i < 25; i++) if (parmak(SI.serbestAg(777, i, 12)) !== parmak(s.serbestAg(777, i, 12))) sf.push(i);
    T("serbest ağlar aynı tohumla birebir aynı", sf.length === 0, sf.join(","));
    T("farklı günler farklı bulmaca", parmak(SI.gunluk("2027-02-01", 1).duraklar[0]) !== parmak(SI.gunluk("2027-02-02", 2).duraklar[0]));
    T("farklı serbest tohum farklı ağ", parmak(SI.serbestAg(1, 0, 6)) !== parmak(SI.serbestAg(2, 0, 6)));
    const sc = []; for (let i = 0; i < 40; i++) { const tn = SI.serbestAg(900 + i, i % 20, 6 + (i % 5) * 6); const t = oyna(tn); if (t.durum !== "kazandi" || t.acik.length > tn.hak) sc.push(i); }
    T("40 serbest ağ hak içinde çözülebilir", sc.length === 0, sc.join(","));
    const gk2 = []; for (let d = 0; d < 21; d++) { const k = SI.tarihAnahtar(new Date(Date.UTC(2027, 5, 1 + d))), g = SI.gunluk(k, (d + 2) % 7); g.duraklar.forEach((tn, i) => { const t = oyna(tn); if (t.durum !== "kazandi" || t.acik.length > tn.hak) gk2.push(k + "#" + i); }); }
    T("21 günlük bulmaca daha (3 durak) çözülebilir", gk2.length === 0, gk2.join(","));
    f.remove();
  }

  // ---- sw + manifest + dosya listesi ----
  async function swTestleri() {
    const tx = async u => { const r = await fetch(u, { cache: "no-store" }); if (!r.ok) throw new Error(u + " " + r.status); return r.text(); };
    const sw = await tx("../sw.js"), idx = await tx("../index.html");
    T("sw: ONBELLEK sabiti 'sicak-iz-' ile başlar", /const ONBELLEK = "sicak-iz-[\w.-]+"/.test(sw));
    T("sw: ağ-öncelikli (fetch → catch → önbellek), yalnız GET", /fetch\(e\.request\)\.then/.test(sw) && /\.catch\(/.test(sw) && /caches\.match/.test(sw) && /method !== "GET"/.test(sw));
    T("sw: eski sürümleri yalnız kendi önekiyle temizler", /caches\.delete/.test(sw) && /\^sicak-iz-/.test(sw));
    const m = /const DOSYALAR = (\[[^\]]*\])/.exec(sw); let L = []; try { L = JSON.parse(m[1]); } catch (e) {}
    T("sw: DOSYALAR listesi ayrıştırıldı", L.length > 20, String(L.length));
    const cozum = x => x === "./" ? "../" : x.charAt(0) === "/" ? x : "../" + x.replace(/^\.\//, "");
    const yok = []; for (const x of L) { try { await tx(cozum(x)); } catch (e) { yok.push(x); } }
    T("sw: listedeki her dosya sunucuda var", yok.length === 0, yok.join(" "));
    T("sw: tekrar eden girdi yok", new Set(L).size === L.length);
    const yerel = []; idx.replace(/(?:src|href)="([^"#]+)"/g, (_, u) => { if (!/^(https?:|\/ortak\/|mailto)/.test(u) && u !== "/") yerel.push(u); return ""; });
    const eksik = yerel.filter(u => !L.some(x => x.replace(/^\.\//, "") === u.replace(/^\.\//, "")));
    T("index.html'in her yerel dosyası sw listesinde", eksik.length === 0, eksik.join(" "));
    T("sw: 16 dil dosyası listede", KODLAR.every(k => L.indexOf("./dil/" + k + ".js") >= 0));
    T("sw: oyun kodu dosyaları listede", ["mantik.js", "ciz.js", "dil.js", "game.js", "cekim.js", "demo.js", "ogretici.js", "style.css", "manifest.webmanifest"].every(f => L.indexOf("./" + f) >= 0));
    const mf = JSON.parse(await tx("../manifest.webmanifest"));
    T("manifest: ad, start_url, scope, standalone, simge, renk", !!mf.name && !!mf.short_name && mf.start_url === "./index.html" && mf.scope === "./" && mf.display === "standalone" && mf.icons && mf.icons.length > 0 && /^#/.test(mf.theme_color));
    T("index.html: viewport, manifest, tema rengi", /name="viewport"/.test(idx) && /rel="manifest"/.test(idx) && /name="theme-color"/.test(idx));
    T("kayıt anahtarı sicak-iz-v1", KEY === "sicak-iz-v1");
  }

  // ---- arayüz akışları (gizli iframe) ----
  const kayitYaz = o => localStorage.setItem(KEY, JSON.stringify(o));
  const temelK = ek => Object.assign(SI.varsayilanKayit(), { gorulen: { ogr: 1, balon: {}, kavram: {} } }, ek || {});
  async function ifr(kayit, q) {
    temizle(); if (kayit !== null) { if (typeof kayit === "string") localStorage.setItem(KEY, kayit); else kayitYaz(kayit); }
    const f = document.createElement("iframe"); f.style.cssText = "position:absolute;left:-9999px;top:0;width:375px;height:700px;border:0"; f.src = "../index.html?test=1" + (q || ""); document.body.appendChild(f);
    await new Promise(r => { f.onload = r; });
    const w = f.contentWindow; for (let i = 0; i < 80 && !(w.SIIC && w.SIIC._test); i++) await bekle(50);
    await bekle(500); return { f, w, I: w.SIIC, te: w.SIIC && w.SIIC._test, d: w.document };
  }
  const tikla = (X, sel) => { const e = X.d.querySelector(sel); if (e) e.click(); return !!e; };
  const metin = X => (X.d.getElementById("katman").innerText || "");
  const kapat = X => { try { X.w.SIOG && X.w.SIOG.dur(); } catch (e) {} X.f.remove(); };
  const biten = X => { const d = X.te.durum().durum; return d === "kazandi" || d === "kaybetti"; };
  const oynaBitir = async X => { let g = 0; while (!biten(X) && g++ < 12) { X.te.dokun(X.te.ipucuDugum()); X.te.hizliBitir(); await bekle(30); } };
  const kayitOkuLS = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const kotuMetin = s => /undefined|NaN|\[object|\{\w+\}/.test(s);

  async function akisTestleri() {
    // --- menü ---
    let X = await ifr(temelK({ max: 5, y: { "1": 3, "2": 2, "3": 3, "4": 1 } }));
    T("kayıttan açılış: menü fazı", X.te.durum().faz === "menu", X.te.durum().faz);
    const ana = ["oyna", "serbest", "nasil", "demo", "ayar"].filter(a => !X.d.querySelector('#katman [data-a="' + a + '"]'));
    T("menü: oyna/serbest/nasıl/demo/ayarlar düğmeleri var", ana.length === 0, ana.join(","));
    const kucuk = [...X.d.querySelectorAll("#katman [data-a]")].filter(b => { const h = b.getBoundingClientRect().height; return h > 0 && h < 43; }).map(b => b.dataset.a + ":" + Math.round(b.getBoundingClientRect().height));
    T("menü: tüm düğmeler ≥ 44 px yüksek (375 px)", kucuk.length === 0, kucuk.join(" "));
    T("menüde 'devam' düğmesi bölüm 5'i gösterir", /5/.test(X.d.querySelector('[data-a="oyna"]').innerText));
    T("menüde 'undefined'/'NaN'/yer tutucu yok", !kotuMetin(metin(X)), metin(X).slice(0, 80));
    // --- kayıttan devam → tur → kazan ---
    tikla(X, '[data-a="oyna"]'); await bekle(500);
    let du = X.te.durum();
    T("devam: oyun fazı, bölüm 5, tur hazır", du.faz === "oyun" && du.no === 5 && du.durum === "hazir", JSON.stringify([du.faz, du.no, du.durum]));
    T("tahta: her düğüm çizildi ve ≥ 36 px", (() => { const dg = [...X.d.querySelectorAll("#tahta .dg")]; return dg.length === X.te.T().n && dg.every(e => { const r = e.getBoundingClientRect(); return r.width >= 36 && r.height >= 36; }); })(), String(X.d.querySelectorAll("#tahta .dg").length));
    { const t = X.te.T(); const yan = [...Array(t.n).keys()].find(v => v !== t.hazine && !X.w.SI.kilitliMi(t, v) && v !== t.on); X.te.dokun(yan); X.te.hizliBitir(); await bekle(150); }
    du = X.te.durum(); T("bir dokunuş: hak azalır, açık düğüm kaydı oluşur", du.kalan === du.hak - 1 && du.acik.length === 1, JSON.stringify([du.kalan, du.hak, du.acik]));
    await oynaBitir(X); await bekle(2400);
    T("tur kazanıldı: sonuç paneli açıldı", X.te.durum().durum === "kazandi" && X.I.faz() === "sonuc" && !!X.d.querySelector("#katman .panel"), X.I.faz());
    const ks = kayitOkuLS(); T("kazanma kaydı depoya yazıldı (y[5] ≥ 1, max ≥ 6)", !!ks && ks.y["5"] >= 1 && ks.max >= 6, JSON.stringify(ks && [ks.y, ks.max]));
    T("sonuç paneli: sonraki/tekrar/menü düğmeleri var", !!X.d.querySelector('[data-a="sonraki"]') && !!X.d.querySelector('[data-a="tekrarTur"]') && !!X.d.querySelector('[data-a="menuyeDon"]'));
    T("sonuç paneli metni temiz", !kotuMetin(metin(X)), metin(X).slice(0, 80));
    // --- kaybet ---
    tikla(X, '[data-a="tekrarTur"]'); await bekle(500);
    T("tekrar: yeni tur başladı", X.te.durum().faz === "oyun" && X.te.durum().durum === "hazir");
    for (let g = 0; g < 12 && X.te.durum().durum !== "kaybetti"; g++) { const t = X.te.T(); const v = [...Array(t.n).keys()].find(k => k !== t.hazine && k !== t.on && !t.acik.some(a => a.v === k) && !X.w.SI.kilitliMi(t, k)); if (v === undefined) break; X.te.dokun(v); X.te.hizliBitir(); await bekle(40); }
    await bekle(2800);
    T("tur kaybedildi: sonuç paneli + hazine gösterilir", X.te.durum().durum === "kaybetti" && X.I.faz() === "sonuc" && !!X.d.querySelector("#katman .panel") && !!X.d.querySelector(".dg.hazine"), X.I.faz());
    T("kayıp paneli metni temiz", !kotuMetin(metin(X)), metin(X).slice(0, 80));
    const ks2 = kayitOkuLS(); T("kayıp ilerlemeyi geri almaz (y[5] korunur)", !!ks2 && ks2.y["5"] >= 1 && ks2.max >= 6);
    // --- yeniden yükle: kayıttan devam max=6 ---
    kapat(X); X = await ifr(ks2);
    T("yeniden açılış: menü 'devam' bölüm 6", X.te.durum().faz === "menu" && /6/.test(X.d.querySelector('[data-a="oyna"]').innerText));
    tikla(X, '[data-a="oyna"]'); await bekle(500); T("devam: bölüm 6 açılır", X.te.durum().no === 6 && X.te.durum().faz === "oyun");
    tikla(X, "#b-dur"); await bekle(300); T("duraklat paneli açılır, devam düğmesi var", X.I.faz() === "dur" && !!X.d.querySelector('[data-a="devamEt"]'));
    tikla(X, '[data-a="devamEt"]'); await bekle(300); T("duraklattan devam: oyun fazı", X.I.faz() === "oyun");
    kapat(X);

    // --- ayarlar + dil değişimi ---
    X = await ifr(temelK({ max: 3 }));
    tikla(X, '[data-a="ayar"]'); await bekle(300);
    T("ayarlar paneli: ses, 16 dil, erişilebilirlik düğmeleri", !!X.d.querySelector('[data-a="ses"]') && X.d.querySelectorAll('[data-a="dilSec"]').length === 16 && !!X.d.querySelector('[data-a="erisim"]'), String(X.d.querySelectorAll('[data-a="dilSec"]').length));
    const s0 = X.I.S().ay.ses; tikla(X, '[data-a="ses"]'); await bekle(200); T("ses düğmesi ayarı değiştirir ve kaydeder", X.I.S().ay.ses !== s0 && kayitOkuLS().ay.ses === X.I.S().ay.ses);
    const tit = X.d.querySelector('[data-a="tit"]'); if (tit) { const v0 = X.I.S().ay.tit; tit.click(); await bekle(150); T("titreşim düğmesi ayarı değiştirir", X.I.S().ay.tit !== v0); }
    tikla(X, '[data-a="onay"]'); await bekle(150); T("onay (yanlış dokunuş koruması) ayarı kaydedilir", kayitOkuLS().ay.onay === 1);
    const dilHata = [], bos = [];
    for (const k of KODLAR) {
      tikla(X, '[data-a="dilSec"][data-v="' + k + '"]'); await bekle(120);
      const H = X.d.documentElement;
      if (H.lang !== k || X.I.dil() !== k) dilHata.push(k + ":lang=" + H.lang);
      if ((k === "ar") !== (H.dir === "rtl")) dilHata.push(k + ":dir=" + H.dir);
      const tx = metin(X); if (kotuMetin(tx) || tx.trim().length < 20) bos.push(k);
      const secili = X.d.querySelector('[data-a="dilSec"].secili'); if (!secili || secili.dataset.v !== k) dilHata.push(k + ":secili");
    }
    T("16 dilde: dil seçimi lang/dir/seçili düğmeyi günceller", dilHata.length === 0, dilHata.join(" "));
    T("16 dilde ayar paneli metni dolu, 'undefined/{x}' yok", bos.length === 0, bos.join(","));
    tikla(X, '[data-a="dilSec"][data-v="de"]'); await bekle(150); tikla(X, '[data-a="menuyeDon"]'); await bekle(250);
    const mDe = metin(X); T("dil değişimi menüye yansır (de)", X.d.documentElement.lang === "de" && X.te.durum().faz === "menu");
    tikla(X, '[data-a="ayar"]'); await bekle(250); tikla(X, '[data-a="dilSec"][data-v="tr"]'); await bekle(150); tikla(X, '[data-a="menuyeDon"]'); await bekle(250);
    T("dil değişince menü metni değişir (de → tr)", metin(X) !== mDe && X.d.documentElement.lang === "tr");
    const dilKayit = X.w.localStorage.getItem("sicak-iz-dil") || Object.keys(localStorage).map(k => localStorage.getItem(k)).join("").match(/"dil":"tr"/);
    kapat(X);
    X = await ifr(kayitOkuLS() || temelK({ max: 3 }), ""); // dilin kalıcılığı: aynı depoyla yeniden aç
    T("dil seçimi yeniden açılışta korunur", X.d.documentElement.lang === "tr" || !!dilKayit, X.d.documentElement.lang);
    kapat(X);

    // --- öğretici ve demo ---
    X = await ifr(temelK({ max: 2 }));
    tikla(X, '[data-a="nasil"]'); await bekle(500);
    T("öğretici açılır", !!X.d.querySelector("[data-n]") && X.d.querySelectorAll("#katman .panel").length > 0, metin(X).slice(0, 40));
    let adim = 0; for (; adim < 14 && X.d.querySelector('[data-n="ileri"]'); adim++) { X.d.querySelector('[data-n="ileri"]').click(); await bekle(250); }
    T("öğretici: ileri ile son adıma gidilir, bitir düğmesi çıkar", adim >= 4 && !!X.d.querySelector('[data-n="bitir"]'), "adım " + adim);
    T("öğretici metni temiz", !kotuMetin(metin(X)));
    tikla(X, '[data-n="bitir"]'); await bekle(700);
    T("öğretici bitince oyun/menüye dönülür", ["oyun", "menu"].indexOf(X.I.faz()) >= 0, X.I.faz()); kapat(X);
    X = await ifr(temelK({ max: 2 }));
    tikla(X, '[data-a="demo"]'); await bekle(1500);
    T("demo: kendi kendine oynayan örnek başladı (faz demo)", X.I.faz() === "demo" && X.d.body.classList.contains("demoda"), X.I.faz());
    T("demo sırasında oyuncu kaydı değişmez", (() => { const k = kayitOkuLS(); return !k || (k.max === 2 && Object.keys(k.y).length === 0); })());
    T("demo: tahtada düğümler çizili", X.d.querySelectorAll(".dg, .mini-dg, svg circle").length > 3);
    X.w.SIOG.dur(); await bekle(300); T("demo durdurulunca menüye dönülür", X.I.faz() === "menu", X.I.faz());
    kapat(X);

    // --- günlük ---
    X = await ifr(temelK({ max: 4 }));
    T("menüde günlük satırı var", !!X.d.querySelector('[data-a="gunluk"]'));
    tikla(X, '[data-a="gunluk"]'); await bekle(800);
    du = X.te.durum(); T("günlük: oyun fazı, durak 0", X.I.faz() === "oyun" && du.mod === "gunluk" && du.durak === 0, JSON.stringify([du.faz, du.mod, du.durak]));
    if (du.mod === "gunluk") {
      const t1 = X.te.T(); const v1 = [...Array(t1.n).keys()].find(v => v !== t1.hazine); X.te.dokun(v1); X.te.hizliBitir(); await bekle(300);
      const kk = kayitOkuLS(); const g1 = kk && kk.gun[Object.keys(kk.gun)[0]];
      T("günlük: ilk dokunuş kayda yazıldı (s=a, durak 0)", !!g1 && g1.s === "a" && g1.dr[0].t.length === 1, JSON.stringify(g1 && g1.dr[0]));
      const ilk = g1.dr[0].t.slice();
      kapat(X); X = await ifr(kk);
      T("günlük satırı 'sürüyor' bilgisini gösterir", /1/.test(X.d.querySelector('[data-a="gunluk"]').innerText), X.d.querySelector('[data-a="gunluk"]').innerText);
      tikla(X, '[data-a="gunluk"]'); await bekle(900);
      T("günlük: kayıttan devam eder (açık dokunuş geri yüklenir)", X.te.durum().acik.length === 1 && X.te.durum().acik[0][0] === ilk[0], JSON.stringify(X.te.durum().acik));
      const dur = new Set();
      const gunBitti = () => { const k = kayitOkuLS(); const q = k && k.gun && k.gun[Object.keys(k.gun)[0]]; return !!q && q.s !== "a"; };
      for (let g = 0; g < 160 && !(gunBitti() && X.I.faz() === "sonuc"); g++) {
        const dd = X.te.durum();
        if (dd.faz === "oyun" && dd.durum !== "kazandi" && dd.durum !== "kaybetti") { dur.add(dd.durak); X.te.dokun(X.te.ipucuDugum()); X.te.hizliBitir(); await bekle(250); }
        else await bekle(300);
      }
      await bekle(1800);
      const k3 = kayitOkuLS(), g3 = k3 && k3.gun[Object.keys(k3.gun)[0]];
      T("günlük: 3 durak oynandı, kayıtta s=k ve yıldız ≥ 1", !!g3 && g3.s === "k" && g3.dr.length === 3 && g3.y >= 1, JSON.stringify(g3 && [g3.s, g3.y, g3.dr.length]) + " durak:" + [...dur].join(","));
      T("günlük sonuç paneli: paylaş ve serbest düğmeleri", !!X.d.querySelector('[data-a="gunPaylas"]') && !!X.d.querySelector('[data-a="serbest"]'));
      T("günlük sonuç paneli metni temiz", !kotuMetin(metin(X)), metin(X).slice(0, 80));
      kapat(X);
      X = await ifr(k3); tikla(X, '[data-a="gunluk"]'); await bekle(900);
      T("biten günlük tekrar açılınca özet gösterir (yeniden oynatmaz)", X.I.faz() === "gunoz" && X.d.querySelectorAll("#gun-alt .sekme").length === 3 && !!X.d.querySelector("#gun-alt [data-a=gunPaylas]"), X.I.faz());
    }
    kapat(X);
    // --- serbest ---
    X = await ifr(temelK({ max: 4 })); tikla(X, '[data-a="serbest"]'); await bekle(600);
    T("serbest iz: oyun fazı, 3 yedek", X.te.durum().faz === "oyun" && !!X.te.durum().kosu && X.te.durum().kosu.yedek === 3, JSON.stringify(X.te.durum().kosu));
    await oynaBitir(X); await bekle(2800); T("serbest iz: tur kazanıldı, koşu ilerledi", X.te.durum().durum === "kazandi" || (X.te.durum().kosu && X.te.durum().kosu.cozulen >= 1), JSON.stringify(X.te.durum().kosu));
    kapat(X);

    // --- erişilebilirlik: renk körü deseni, az hareket ---
    X = await ifr(temelK({ max: 12 })); tikla(X, '[data-a="oyna"]'); await bekle(500);
    for (let i = 0; i < 3 && X.d.querySelector('[data-a="anladim"]'); i++) { tikla(X, '[data-a="anladim"]'); await bekle(400); }
    { const t = X.te.T(); const v = [...Array(t.n).keys()].find(k => k !== t.hazine && k !== t.on && !X.w.SI.kilitliMi(t, k)); X.d.documentElement.classList.add("ck-renk-koru", "ck-az-hareket");
      T("az hareket sınıfı algılanır", X.I.azHareket() === true && X.I.renkKoru() === true);
      X.te.dokun(v); await bekle(420);
      T("az hareket: dokunuş animasyonu ≤ ~400 ms içinde biter", X.te.durum().anim === false || X.te.durum().anim === undefined || !X.te.durum().anim, String(X.te.durum().anim));
      T("renk körü: açılan düğümde renkten bağımsız desen (svg) var", !!X.d.querySelector('#tahta .dg[data-v="' + v + '"] svg, #tahta .dg[data-v="' + v + '"] [class*=desen]'), X.d.querySelector('#tahta .dg[data-v="' + v + '"]').innerHTML.slice(0, 120)); }
    kapat(X);

    // --- kayıt güvenliği ---
    X = await ifr("{bozuk json");
    T("bozuk kayıt: oyun açılır, varsayılana döner", ["oyun", "menu"].indexOf(X.te.durum().faz) >= 0, X.te.durum().faz);
    T("bozuk kayıt hiçbir zaman kaybolmaz (yerinde kalır ya da -bozuk anahtarına yedeklenir)", localStorage.getItem(KEY) === "{bozuk json" || localStorage.getItem(KEY + "-bozuk") === "{bozuk json", String(localStorage.getItem(KEY)).slice(0, 60));
    await oynaBitir(X); await bekle(2400);
    T("bozuk kayıt ilk kaydetmede '-bozuk' anahtarına yedeklenir", localStorage.getItem(KEY + "-bozuk") === "{bozuk json", String(localStorage.getItem(KEY + "-bozuk")));
    T("bozuk kayıttan sonra geçerli kayıt yazıldı", !!kayitOkuLS() && kayitOkuLS().v === 1);
    kapat(X);
    X = await ifr("[1,2,3]"); T("dizi kayıt bozuk sayılır, oyun çalışır", ["oyun", "menu"].indexOf(X.te.durum().faz) >= 0); kapat(X);
    X = await ifr(temelK({ max: 9999, y: { "1": 99, "zzz": 5 }, altin: -50 })); { const sk = X.I.S(); T("aşırı değerli kayıt sınırlanır (max ≤ 120, y ≤ 3, altın ≥ 0)", sk.max <= 120 && sk.y["1"] <= 3 && !sk.y.zzz && sk.altin >= 0, JSON.stringify([sk.max, sk.y, sk.altin])); } kapat(X);
    X = await ifr(temelK({ max: 5, yeniAlan: 42 })); X.I.S().ist.tur++; X.I.kaydet();
    T("ileri sürümden bilinmeyen alan kayıtta korunur", kayitOkuLS().yeniAlan === 42, JSON.stringify(kayitOkuLS()).slice(0, 120)); kapat(X);
    X = await ifr(temelK({ max: 3 })); { const d = kayitOkuLS(); d.max = 30; d.y = { "1": 3, "29": 2 }; kayitYaz(d); X.I.S().ay.onay = 1; X.I.kaydet(); }
    T("iki sekme: kaydederken depodaki ilerleme (max 30) ezilmez", kayitOkuLS().max === 30 && kayitOkuLS().y["29"] === 2, JSON.stringify(kayitOkuLS().max)); kapat(X);
    X = await ifr(temelK({ max: 2 }), "&bolum=99"); await bekle(400);
    T("bağlantıyla ileri bölüm (99) kilidi aşılmaz: ilerleme değişmez", (() => { const k = kayitOkuLS(); return !k || k.max === 2; })(), JSON.stringify(X.te.durum().no)); kapat(X);
    X = await ifr(null); T("ilk açılışta (kayıt yok) doğrudan bölüm 1 oyunda", X.te.durum().faz === "oyun" && X.te.durum().no === 1); kapat(X);

    // --- ilk 3 bölümde şansa kalan dokunuş yıldız düşürmez ---
    { let deneme = 0, uygun = 0;
      for (const no of [1, 2, 3]) {
        X = await ifr(temelK({ max: 3 })); X.I.bolumAc(no, {}); await bekle(450);
        const t0 = X.te.tn(), SIw = X.w.SI; let sec = -1;
        for (let v = 0; v < t0.ag.n && sec < 0; v++) {
          if (v === t0.hazine || v === t0.on || SIw.kilitliMi(SIw.turYeni(t0), v)) continue;
          const T2 = SIw.turYeni(t0); SIw.dokun(T2, v); if (!T2.kirik) continue;
          let g = 0; while (T2.durum !== "kazandi" && T2.durum !== "kaybetti" && g++ < 8) { const u = SIw.ipucu(T2); if (u < 0) break; SIw.dokun(T2, u); }
          if (T2.durum === "kazandi" && T2.acik.length <= T2.D) sec = v;
        }
        if (sec >= 0) {
          uygun++; X.te.dokun(sec); X.te.hizliBitir(); await oynaBitir(X); await bekle(2300);
          const yil = X.d.querySelectorAll("#katman .yildizlar .ac").length;
          if (yil === 3) deneme++;
        }
        kapat(X);
      }
      T("ilk 3 bölüm: şansa kalan ama hedefte biten tur 3 yıldız (öğrenme)", uygun === 0 || deneme === uygun, uygun + " uygun, " + deneme + " üç yıldız"); }

    // --- çift dokunuş: Sonraki'ye basınca ikinci (hayalet) dokunuş yeni turda hak yemez ---
    { X = await ifr(temelK({ max: 3 })); X.I.bolumAc(1, {}); await bekle(400); await oynaBitir(X); await bekle(2300);
      const ok = tikla(X, '[data-a="sonraki"]'); await bekle(40);
      const e = X.d.querySelector("#tahta .dg"), r = e && e.getBoundingClientRect();
      const dok = () => { const o = { bubbles: true, pointerId: 7, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, pointerType: "touch" }; X.d.getElementById("tahta").dispatchEvent(new X.w.PointerEvent("pointerdown", o)); X.w.dispatchEvent(new X.w.PointerEvent("pointerup", o)); };
      if (r) dok(); await bekle(60);
      const a1 = X.te.durum().acik.length; await bekle(450); if (r) dok(); await bekle(60);
      T("çift dokunuş: yeni turun ilk 300 ms'sindeki dokunuş hak yemez, sonrası çalışır", ok && !!r && a1 === 0 && X.te.durum().acik.length === 1, "ilk " + a1 + " sonra " + X.te.durum().acik.length);
      kapat(X); }
    // --- dar hak kartı: hedef sayısı yazılı, kart açıkken tahta kartın üstünde kalır, kapanınca tam boy ---
    { X = await ifr(temelK({ max: 8 })); X.I.bolumAc(7, {}); await bekle(600);
      const kat = X.d.getElementById("katman"), p = kat.querySelector(".panel"), k1 = X.d.getElementById("tahta-kap").getBoundingClientRect();
      const kd = p && p.getBoundingClientRect(), hz = X.te.T();
      T("dar hak kartı (bölüm 7): hedef sayısı yazılı", !!p && new RegExp("\\b" + X.te.T().hak + "\\b").test(p.innerText), p ? p.innerText.slice(0, 90) : "kart yok");
      T("kart açıkken tahta kartı örtmez, kart kapanınca tahta tam boy", !!kd && k1.bottom <= kd.top + 2 && (tikla(X, '[data-a="anladim"]'), await bekle(400), X.d.getElementById("tahta-kap").getBoundingClientRect().bottom > k1.bottom + 20), kd ? Math.round(k1.bottom) + "/" + Math.round(kd.top) : "");
      kapat(X); }
  }

  (async function () {
    try { temizle(); mantikTestleri(); kuralTestleri(); skorTestleri(); dilTestleri(); await determinizmTestleri(); await swTestleri(); await arayuzTestleri(); await akisTestleri(); }
    catch (e) { T("test çalıştırıcı hatasız", false, String(e && e.stack || e)); }
    finally { geriYukle(); }
    cik.textContent = satirlar.join("\n") + "\n\n" + (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad);
    document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad);
    window.TEST = { ok, bad, hatalar };
  })();
})();

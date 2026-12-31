"use strict";
// İnatçı Karınca · tarayıcı testleri. Sonuç: #cikti, document.title = "TAMAM a/b" | "HATA a/b", window.TEST = { ok, bad, hatalar }.
// Şartname § 8: T4 determinizm, T5/T6 bağımsız çözücü + kaba kuvvet (mantik.js'e hiç bakmayan Bellman-Ford ve alt küme taraması).
(function () {
  const cik = document.getElementById("cikti"); let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; satirlar.push("✓ " + ad); } else { bad++; hatalar.push(ad + (ayrinti ? " → " + ayrinti : "")); satirlar.push("✗ " + ad + (ayrinti ? "  → " + ayrinti : "")); } };
  const IK = window.IK, Ciz = window.IKCiz, DEMO = window.IKDEMO;
  const KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];

  // ---- bağımsız çözücü (mantik.js'i çağırmaz): yol yok → null; eşitlikte yukarı, sağ, aşağı, sol sırası ----
  const Y = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  function coz(H, tas) {
    const n = H.w * H.h, blk = new Uint8Array(n); tas.forEach(c => { blk[c] = 1; });
    const d = new Array(n).fill(Infinity); d[H.s] = 0;
    const ok2 = c => H.z[c] !== 1 && !blk[c];
    function kenar(p, k) { const px = p % H.w, py = (p / H.w) | 0, x = px + Y[k][0], y = py + Y[k][1]; if (x < 0 || y < 0 || x >= H.w || y >= H.h) return -1; const v = y * H.w + x; if (!ok2(v)) return -1; const z = H.z[v]; if (z >= 3 && z - 3 !== k) return -1; return v; }
    for (let it = 0; it < n * 3; it++) { let ch = false; for (let p = 0; p < n; p++) { if (!ok2(p)) continue; for (let k = 0; k < 4; k++) { const v = kenar(p, k); if (v < 0) continue; const m = H.z[v] === 2 ? 2 : 1; if (d[v] + m < d[p]) { d[p] = d[v] + m; ch = true; } } } if (!ch) break; }
    if (!isFinite(d[H.a])) return null;
    const yol = [H.a]; let c = H.a;
    while (c !== H.s) { let nx = -1; for (let k = 0; k < 4; k++) { const v = kenar(c, k); if (v < 0) continue; const m = H.z[v] === 2 ? 2 : 1; if (m + d[v] === d[c]) { nx = v; break; } } if (nx < 0 || yol.length > 100) return null; yol.push(nx); c = nx; }
    return yol;
  }
  const kazan = (H, p) => !!p && H.k.every(c => p.indexOf(c) >= 0) && !H.y.some(c => p.indexOf(c) >= 0);
  function kaba(H, maks) {
    const n = H.w * H.h, bos = [];
    for (let c = 0; c < n; c++) if (c !== H.a && c !== H.s && (H.z[c] === 0 || H.z[c] === 2) && H.k.indexOf(c) < 0 && H.y.indexOf(c) < 0) bos.push(c);
    for (let L = 1; L <= maks; L++) {
      const sol = []; const rec = (st, cur) => { if (cur.length === L) { if (kazan(H, coz(H, cur))) sol.push(cur.slice()); return; } for (let i = st; i < bos.length; i++) { cur.push(bos[i]); rec(i + 1, cur); cur.pop(); } };
      rec(0, []); if (sol.length) return { par: L, n: sol.length, sol };
    }
    return { par: -1, n: 0, sol: [] };
  }

  // ---- 1. API sözleşmesi: game/ogretici/demo'nun çağırdığı her ad var ----
  ["bolumGetir", "bolumOnbellekte", "bolumSakla", "gunlukUretici", "maratonUretici", "uretici", "profil", "bolumTohum", "oyunYeni", "dokun", "geriAl", "temizle", "ipucuAl", "yolGoster", "yolBul", "yakinlar", "konabilir", "tanitimlar", "tik",
    "puanHesapla", "carpan", "odulSatiri", "kayitOku", "kayitBirlestir", "kayitTemizle", "elBolum", "dogrula", "maratonLv"].forEach(a => T("IK." + a + " fonksiyon", typeof IK[a] === "function"));
  ["glif", "yolGeometri", "yolFarki", "adimYon", "yolSvg"].forEach(a => T("IKCiz." + a + " fonksiyon", typeof Ciz[a] === "function"));
  T("yolSvg çıktısı SVG ve boş değil", /^<svg[^>]*class="yol-svg"/.test(Ciz.yolSvg([0, 1, 2, 5], 3, 3, { t: 0.5, esit: [1] })));
  T("yolSvg boş yolda boş metin, bozuk girdide çökmez", Ciz.yolSvg([], 3, 3) === "" && typeof Ciz.yolSvg(null, 0, 0, null) === "string");

  // ---- 2. üretim: determinizm (T4), doğrulama, bağımsız çözücü + kaba kuvvet (T5/T6) ----
  const NOLAR = []; for (let n = 1; n <= 120; n += 7) NOLAR.push(n); [3, 4, 5, 6, 30, 60, 90, 120].forEach(n => { if (NOLAR.indexOf(n) < 0) NOLAR.push(n); });
  let det = 0, dog = 0, par = 0, kab = 0;
  NOLAR.forEach(no => {
    const b = IK.bolumUret(IK.profil(no), IK.bolumTohum(no)), b2 = IK.bolumUret(IK.profil(no), IK.bolumTohum(no));
    if (JSON.stringify(b) !== JSON.stringify(b2)) det++;
    if (!IK.dogrula(b).tamam) dog++;
    const p0 = coz(b.H, []); if (JSON.stringify(p0) !== JSON.stringify(b.p0)) par++;
    if (b.par <= 3) { const r = kaba(b.H, b.par); if (r.par !== b.par || r.n !== b.cozumSayisi) kab++; }
    if (b.hak < b.par || b.hak > IK.MAKS_TAS) kab++;
  });
  T("T4 aynı tohum aynı bölüm (" + NOLAR.length + " bölüm)", det === 0, det + " fark");
  T("dogrula tamam", dog === 0, dog + " bozuk");
  T("bağımsız çözücü ilk yol ile aynı", par === 0, par + " fark");
  T("T5/T6 kaba kuvvet: par ve çözüm sayısı eşit, hak tutarlı", kab === 0, kab + " fark");
  const el = [1, 2, 3].map(n => IK.bolumGetir(n)); T("el bölümleri 1-3 çözülebilir", el.every(b => IK.dogrula(b).tamam));

  // ---- 3. günlük / maraton üreticileri + önbellek ----
  function bitir(u) { let b = null, n = 0; while (!(b = u.adim(5)) && n++ < 5000); return b; }
  const g1 = bitir(IK.gunlukUretici(20260101, 8)), g2 = IK.gunlukBolum(20260101, 8);
  T("gunlukUretici = gunlukBolum (aynı bölüm, hak=MAKS, süre 0)", !!g1 && JSON.stringify(g1) === JSON.stringify(g2) && g1.hak === IK.MAKS_TAS && g1.sure === 0);
  const m1 = bitir(IK.maratonUretici(777, 5)), m2 = IK.maratonBolum(777, 5);
  T("maratonUretici = maratonBolum", !!m1 && JSON.stringify(m1) === JSON.stringify(m2) && m1.hak === Math.min(IK.MAKS_TAS, m1.par + 1));
  T("maratonUretici adım sonrası aynı nesneyi verir", (() => { const u = IK.maratonUretici(777, 5); const a = bitir(u); return u.adim(1) === a; })());
  const b9 = IK.bolumUret(IK.profil(9), IK.bolumTohum(9)); IK.bolumSakla(b9);
  T("bolumSakla → bolumOnbellekte", IK.bolumOnbellekte(9) === true && IK.bolumGetir(9) === b9);
  T("maratonLv plato: i=27'den sonra düşüş yok, 110-120", (() => { for (let i = 27; i < 400; i++) { const L = IK.maratonLv(i); if (L > 120 || L < 100) return false; if (i > 27 && IK.maratonLv(i) < 110) return false; } return IK.maratonLv(28) >= 110; })());

  // ---- 4. oyun: kuralların temeli ----
  const O = IK.oyunYeni(IK.bolumGetir(1), { mod: "bolum", sureli: false });
  T("dokun(null) çökmez, red döner", IK.dokun(null, 0).tur === "red");
  T("dokun sınır dışı hücreyi reddeder", IK.dokun(O, 9999).tur === "red" && IK.dokun(O, -1).tur === "red");
  const cz = O.bolum.cozum[0], r1 = IK.dokun(O, cz);
  T("çözüm taşı koyunca kazanılır (bölüm 1)", r1 && r1.tur !== "red" && O.bitti === "kazandi", JSON.stringify(O.bitti));

  // ---- 5. kayıt: asla veri silmez; bozuk girdide varsayılan ----
  const D = IK.varsayilanKayit();
  const temiz = x => IK.kayitTemizle(x);
  T("kayitTemizle(null/dizi/sayı) varsayılan", [null, [], 5, "s", true, undefined].every(x => JSON.stringify(temiz(x)) === JSON.stringify(D)));
  const kz = temiz(JSON.parse('{"__proto__":{"x":1},"constructor":{"a":1},"max":999,"y":{"1":3,"zz":5,"__proto__":2},"ay":{"ses":0},"yeniAlan":{"a":1}}'));
  T("__proto__ kirliliği yok", ({}).x === undefined && !Object.prototype.hasOwnProperty.call(kz, "constructor"));
  T("max üst sınırı TOPLAM_BOLUM", kz.max === IK.TOPLAM_BOLUM);
  T("geçersiz y anahtarı atılır, geçerli kalır", kz.y["1"] === 3 && !("zz" in kz.y));
  T("bilinmeyen üst alan korunur", kz.yeniAlan && kz.yeniAlan.a === 1);
  T("bilinen alt nesnede bilinmeyen alan korunur", temiz({ ist: { oyun: 5, yeni: 9 }, ay: { ses: 0, ozel: 1 } }).ist.yeni === 9 && temiz({ ay: { ozel: 1 } }).ay.ozel === 1);
  T("dev bilinmeyen alan kota için atılır", !("dev" in temiz({ dev: "x".repeat(50000) })));
  T("max tamamlanan bölümlerden türetilir", temiz({ max: 1, y: { "7": 2 } }).max >= 8);
  const dp = { _d: {}, getItem(k) { return k in this._d ? this._d[k] : null; }, setItem(k, v) { this._d[k] = String(v); } };
  T("kayitOku boş depo → varsayılan, bozuk yok", (() => { const r = IK.kayitOku(dp, "t"); return r.bozuk === null && JSON.stringify(r.kayit) === JSON.stringify(D); })());
  ["{bozuk", "[]", "5", "\"s\"", "true", "null"].forEach(h => { dp._d.t = h; const r = IK.kayitOku(dp, "t"); T("kayitOku bozuk/nesne-olmayan '" + h + "' → bozuk ham metin döner", r.bozuk === h && JSON.stringify(r.kayit) === JSON.stringify(D)); });
  dp._d.t = JSON.stringify({ max: 5, y: { "4": 3 } }); T("kayitOku geçerli kayıt okunur", IK.kayitOku(dp, "t").kayit.max === 5 && IK.kayitOku(dp, "t").bozuk === null);
  const bir = IK.kayitBirlestir({ max: 3, y: { "1": 3 }, enAz: { "1": 2 }, seri: 4 }, { max: 6, y: { "1": 2, "5": 3 }, enAz: { "1": 1 }, seri: 9 });
  T("kayitBirlestir ilerleme yalnız ileri gider", bir.max === 6 && bir.y["1"] === 3 && bir.y["5"] === 3 && bir.enAz["1"] === 1 && bir.seri === 4);

  // ---- 6. dil: 16 dilde anahtar eşitliği, boş metin yok, yer tutucular korunur ----
  const dz = (o, p, r) => { Object.keys(o).forEach(k => { const v = o[k]; if (v && typeof v === "object") dz(v, p + k + ".", r); else r[p + k] = v; }); return r; };
  T("16 dil yüklü", KODLAR.every(k => !!DILLER[k]));
  const en = dz(DILLER.en, "", {}), enA = Object.keys(en);
  KODLAR.forEach(k => {
    const f = dz(DILLER[k], "", {}), eksik = enA.filter(a => !(a in f)), bos = Object.keys(f).filter(a => typeof f[a] === "string" && !f[a].trim());
    T("dil " + k + ": anahtar eksiği yok", eksik.length === 0, eksik.slice(0, 5).join(","));
    T("dil " + k + ": boş metin yok", bos.length === 0, bos.slice(0, 5).join(","));
    const yt = enA.filter(a => typeof en[a] === "string" && typeof f[a] === "string" && (en[a].match(/\{\w+\}/g) || []).sort().join() !== (f[a].match(/\{\w+\}/g) || []).sort().join());
    T("dil " + k + ": {yer tutucular} en ile aynı", yt.length === 0, yt.slice(0, 4).join(","));
    if (k !== "en") T("dil " + k + ": yeni.baslik var", typeof f["yeni.baslik"] === "string");
  });

  // ---- 7. demo senaryosu çökmeden biter ----
  T("demo senaryosu sonuna kadar ilerler", (() => { try { const d = DEMO.yeni(); for (let t = 0; t < DEMO.BITIS + 2; t += 0.1) DEMO.tik(d, 0.1); return true; } catch (e) { return false; } })());

  // ---- 9. arayüz akışları: gizli iframe (375 genişlik), yalnız bu oyunun localStorage anahtarları yedeklenir/geri konur ----
  const ONEK = "inatci-karinca", KEY = IK.KAYIT_ANAHTAR;
  const yedek = {}; (function () { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(ONEK) === 0) yedek[k] = localStorage.getItem(k); } } catch (e) {} })();
  function anahtarSil() { const l = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(ONEK) === 0) l.push(k); } l.forEach(k => localStorage.removeItem(k)); }
  function geriKoy() { try { anahtarSil(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); } catch (e) {} }
  const bkl = ms => new Promise(r => setTimeout(r, ms));
  async function bek(fn, ms) { const bit = Date.now() + (ms || 6000); while (Date.now() < bit) { let v; try { v = fn(); } catch (e) { v = false; } if (v) return v; await bkl(50); } return false; }
  async function cerceve(kayit, dil, w, h) {
    anahtarSil(); if (kayit != null) localStorage.setItem(KEY, typeof kayit === "string" ? kayit : JSON.stringify(kayit)); localStorage.setItem("inatci-karinca-dil", dil || "tr");
    const f = document.createElement("iframe"); f.style.cssText = "position:fixed;left:-9999px;top:0;border:0;width:" + (w || 375) + "px;height:" + (h || 700) + "px"; f.src = "../index.html";
    const hata = []; document.body.appendChild(f);
    await new Promise(r => { f.onload = r; });
    const W = f.contentWindow; W.addEventListener("error", e => hata.push(String(e.message)));
    await bek(() => W.IKIC && W.IKIC.faz && W.IKIC.faz() === "menu");
    return { f, W, D: W.document, hata, IC: W.IKIC, son() { f.remove(); } };
  }
  const tikla = (D, sel) => { const e = D.querySelector(sel); if (e) e.click(); return !!e; };
  function dokunGercek(P, c) { // gerçek PointerEvent zinciri: tahtadaki hücreye
    const e = P.D.querySelector('.h[data-c="' + c + '"]'); if (!e) return false; const r = e.getBoundingClientRect(), W = P.W;
    const o = { bubbles: true, cancelable: true, isPrimary: true, button: 0, pointerId: 1, pointerType: "touch", clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    e.dispatchEvent(new W.PointerEvent("pointerdown", o)); e.dispatchEvent(new W.PointerEvent("pointerup", o)); return true;
  }
  async function coz1(P, ilkGercek) { // oyundaki çözümü uygular
    const cz = P.IC._test.cozum().slice();
    for (let i = 0; i < cz.length; i++) { if (i === 0 && ilkGercek) dokunGercek(P, cz[i]); else P.IC._test.dokun(cz[i]); await bkl(30); }
    return cz;
  }
  async function balonGec(P) { for (let i = 0; i < 4; i++) { if (P.IC.faz() === "balon") { tikla(P.D, '[data-a="anladim"]'); await bkl(150); } } }
  async function arayuz() {
    try {
      // 9.1 menü
      let P = await cerceve(null, "tr");
      T("UI menü: faz=menu, altı ana düğme var", P.IC.faz() === "menu" && ["oyna", "gunluk", "maraton", "nasil", "demo", "ayar"].every(a => !!P.D.querySelector('[data-a="' + a + '"]')));
      T("UI menü: metinler tr sözlüğünden", P.D.documentElement.lang === "tr" && P.D.querySelector('[data-a="oyna"]').textContent.indexOf(DILLER.tr.menu.oyna) >= 0, P.D.querySelector('[data-a="oyna"]').textContent);
      T("UI menü: açılışta kayıt yazılmaz", localStorage.getItem(KEY) === null);
      T("UI menü: çekirdek düğmeleri (harita, albüm…) var", P.D.querySelectorAll(".ck-giris-dugme").length >= 5);
      P.son();

      // 9.2 tur: kazan (gerçek pointer olayıyla ilk taş), sonuç, kayıt, sonraki bölüm
      P = await cerceve(null, "tr");
      tikla(P.D, '[data-a="oyna"]'); await bek(() => P.IC.faz() === "oyun" || P.IC.faz() === "balon"); await balonGec(P);
      T("UI tur: bölüm 1 başladı, faz=oyun", P.IC.faz() === "oyun" && P.IC._test.O().bolum.no === 1, P.IC.faz());
      T("UI tur: tahta hücreleri çizildi", P.D.querySelectorAll(".h").length === P.IC._test.O().bolum.H.w * P.IC._test.O().bolum.H.h);
      const cz1 = await coz1(P, true);
      T("UI tur: çözüm taşları sonrası kazanıldı", P.IC._test.O().bitti === "kazandi", String(P.IC._test.O().bitti));
      T("UI tur: gerçek pointer dokunuşu taşı koydu", P.IC._test.O().tas.indexOf(cz1[0]) >= 0);
      await bek(() => { try { return JSON.parse(localStorage.getItem(KEY)).y["1"] >= 1; } catch (e) { return false; } });
      let ks = null; try { ks = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
      T("UI tur: kazanma kayda işlendi (y[1]≥1, max≥2)", !!ks && ks.y["1"] >= 1 && ks.max >= 2, JSON.stringify(ks && ks.y));
      await bek(() => !P.D.getElementById("serit").classList.contains("gizli"), 4000);
      T("UI tur: sonuç şeridi göründü", !P.D.getElementById("serit").classList.contains("gizli"));
      const bs = P.D.getElementById("b-sonraki"); if (bs) bs.click();
      await bek(() => P.IC._test.O() && P.IC._test.O().bolum.no === 2 && (P.IC.faz() === "oyun" || P.IC.faz() === "balon"), 6000);
      T("UI tur: 'sonraki' ile bölüm 2 açıldı", P.IC._test.O().bolum.no === 2, String(P.IC._test.O().bolum.no));
      P.son();

      // 9.3 kaybet: hak dolunca red, süre dolunca sonuç paneli, tekrar dene
      P = await cerceve({ max: 12 }, "tr");
      P.IC.bolumAc(10, {}); await bek(() => P.IC.faz() === "oyun" || P.IC.faz() === "balon"); await balonGec(P);
      const O3 = P.IC._test.O(), H3 = O3.bolum.H, yanlis = []; for (let c = 0; c < H3.w * H3.h && yanlis.length < 8; c++) if (O3.bolum.cozum.indexOf(c) < 0 && c !== H3.a && c !== H3.s && (H3.z[c] === 0 || H3.z[c] === 2) && H3.k.indexOf(c) < 0 && H3.y.indexOf(c) < 0) yanlis.push(c);
      let redSay = 0; yanlis.forEach(c => { P.IC._test.dokun(c); });
      T("UI kayıp: hak (" + O3.hak + ") sınırı aşılamaz", O3.tas.length <= O3.hak, O3.tas.length + "/" + O3.hak);
      T("UI kayıp: yanlış taşlarla oyun kazanılmadı", O3.bitti !== "kazandi");
      T("UI kayıp: süreli bölüm", P.IC._test.O().kalan !== null);
      P.IC._test.sureAyarla(0.05); await bek(() => P.IC.faz() === "sonuc", 5000);
      T("UI kayıp: süre dolunca faz=sonuc ve 'tekrar' düğmesi", P.IC.faz() === "sonuc" && !!P.D.querySelector('[data-a="tekrar"]'), P.IC.faz());
      let k3 = null; try { k3 = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
      T("UI kayıp: kayıp ilerlemeyi bozmadı (max korunur, takılma sayacı)", !!k3 && k3.max >= 12 && k3.takil && k3.takil.no === 10, JSON.stringify(k3 && k3.takil));
      tikla(P.D, '[data-a="tekrar"]'); await bek(() => P.IC.faz() === "oyun" || P.IC.faz() === "balon"); await balonGec(P);
      T("UI kayıp: tekrar dene yeni deneme başlatır (deneme=2, aynı bölüm)", P.IC._test.O().deneme === 2 && P.IC._test.O().bolum.no === 10 && P.IC.faz() === "oyun");
      P.son();

      // 9.4 günlük bulmaca
      P = await cerceve(null, "tr");
      tikla(P.D, '[data-a="gunluk"]'); const gd = await bek(() => P.D.querySelector(".ck-birincil"));
      T("UI günlük: çekirdek paneli ve başlat düğmesi açıldı", !!gd);
      if (gd) gd.click(); await bek(() => P.IC.faz() === "oyun" || P.IC.faz() === "balon"); await balonGec(P);
      T("UI günlük: mod=gunluk ve oyun başladı", P.IC._test.O() && P.IC._test.O().mod === "gunluk" && P.IC.faz() === "oyun", P.IC.faz());
      await coz1(P, false); await bek(() => Object.keys(P.IC.S().gun).length > 0, 4000);
      T("UI günlük: çözülünce kazanıldı ve kayıtta günlük sonucu var", P.IC._test.O().bitti === "kazandi" && Object.keys(P.IC.S().gun).length === 1);
      P.son();

      // 9.5 kayıttan devam
      P = await cerceve({ max: 15, y: { "1": 3, "2": 2 } }, "tr");
      const ob = P.D.querySelector('[data-a="oyna"]').textContent;
      T("UI devam: menüde 'devam' ve bölüm 15 yazar", ob.indexOf("15") >= 0 && ob !== "▶ " + DILLER.tr.menu.oyna, ob);
      T("UI devam: menü özet satırı kayıttan", !!P.D.querySelector(".ozet") && P.D.querySelector(".ozet").textContent.length > 0);
      tikla(P.D, '[data-a="oyna"]'); await bek(() => P.IC.faz() === "oyun" || P.IC.faz() === "balon"); await balonGec(P);
      T("UI devam: bölüm 15'ten sürer, kayıt silinmedi", P.IC._test.O().bolum.no === 15 && JSON.parse(localStorage.getItem(KEY)).y["1"] === 3);
      T("UI devam: aynı bölüm aynı haritayı verir (determinizm)", JSON.stringify(P.IC._test.O().bolum.H) === JSON.stringify(IK.bolumGetir(15).H));
      P.son();

      // 9.6 bozuk kayıt: asla silme, varsayılana dön, yedek anahtarı
      P = await cerceve("{bozuk-kayit", "tr");
      T("UI bozuk kayıt: oyun açılır, menü çalışır", P.IC.faz() === "menu" && P.IC.S().max === 1 && P.hata.length === 0);
      T("UI bozuk kayıt: yüklerken ham metin yerinde durur", localStorage.getItem(KEY) === "{bozuk-kayit");
      tikla(P.D, '[data-a="oyna"]'); await bek(() => P.IC.faz() === "oyun" || P.IC.faz() === "balon"); await balonGec(P); await coz1(P, false);
      await bek(() => { try { return JSON.parse(localStorage.getItem(KEY)).y["1"] >= 1; } catch (e) { return false; } });
      let yed = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf(KEY + "-bozuk") === 0) yed.push(localStorage.getItem(k)); }
      T("UI bozuk kayıt: ilk kaydetmede ham metin -bozuk yedeğine gider", yed.length > 0 && yed.every(v => v === "{bozuk-kayit"), yed.length + " yedek");
      P.son();
      P = await cerceve(JSON.stringify({ max: 7, y: { "3": 99, "x": 1 }, ay: "bozuk", ist: [] }), "tr");
      T("UI kısmen bozuk kayıt: çökmeden temizlenir, max korunur", P.IC.faz() === "menu" && P.IC.S().max >= 7 && typeof P.IC.S().ay === "object" && P.hata.length === 0, JSON.stringify(P.IC.S().ay));
      P.son();

      // 9.7 ayarlar + dil değişimi (16 dil)
      P = await cerceve(null, "tr");
      tikla(P.D, '[data-a="ayar"]'); await bek(() => P.D.querySelector('[data-a="dilSec"]'));
      T("UI ayar: ses/titreşim/süre ve 16 dil düğmesi", ["ses", "tit", "sure"].every(a => !!P.D.querySelector('[data-a="' + a + '"]')) && P.D.querySelectorAll('[data-a="dilSec"]').length === 16);
      const sesOnce = P.IC.S().ay.ses; tikla(P.D, '[data-a="ses"]'); await bkl(100);
      T("UI ayar: ses anahtarı değişir ve kaydedilir", P.IC.S().ay.ses !== sesOnce && JSON.parse(localStorage.getItem(KEY)).ay.ses === P.IC.S().ay.ses);
      tikla(P.D, '[data-a="tit"]'); tikla(P.D, '[data-a="sure"]'); await bkl(100);
      let dilHata = [];
      for (const k of KODLAR) {
        tikla(P.D, '[data-a="dilSec"][data-v="' + k + '"]'); await bkl(60);
        const ad = P.D.querySelector('[data-a="ayarTamam"]'); const metin = ad ? ad.textContent : "";
        if (P.D.documentElement.lang !== k || P.D.documentElement.dir !== (k === "ar" ? "rtl" : "ltr") || localStorage.getItem("inatci-karinca-dil") !== k || P.D.title !== DILLER[k].ad) dilHata.push(k + ":öznitelik");
        if (!P.D.querySelector('[data-a="dilSec"].secili[data-v="' + k + '"]')) dilHata.push(k + ":seçili işareti");
      }
      T("UI dil: 16 dil seçilir; lang, dir(ar=rtl), başlık, kayıt, seçili işareti doğru", dilHata.length === 0, dilHata.join(","));
      tikla(P.D, '[data-a="dilSec"][data-v="de"]'); await bkl(60); tikla(P.D, '[data-a="ayarTamam"]'); await bkl(150);
      T("UI dil: menüye dönünce metinler seçili dilde (de)", P.D.querySelector('[data-a="oyna"]').textContent.indexOf(DILLER.de.menu.oyna) >= 0 && P.D.getElementById("l-tas").textContent === DILLER.de.hud.tas);
      T("UI dil: ayarlar kayıtta kalıcı (ses/tit/süre alanları)", typeof JSON.parse(localStorage.getItem(KEY)).ay.tit === "number");
      T("UI dil: konsol hatası yok", P.hata.length === 0, P.hata.join("|"));
      P.son();
      P = await cerceve(null, "ja"); T("UI dil: kayıtlı dil (ja) açılışta uygulanır", P.D.documentElement.lang === "ja" && P.D.querySelector('[data-a="oyna"]').textContent.indexOf(DILLER.ja.menu.oyna) >= 0); P.son();
      P = await cerceve(null, "ar"); T("UI dil: ar açılışta rtl", P.D.documentElement.dir === "rtl" && P.D.documentElement.lang === "ar"); P.son();

      // 9.8 öğretici + demo
      P = await cerceve(null, "tr");
      tikla(P.D, '[data-a="nasil"]'); const ogr = await bek(() => P.D.querySelector('[data-n]'));
      T("UI öğretici: açılır, adım düğmeleri var", !!ogr && P.D.querySelector(".nasil2") !== null);
      let adim = 0; for (; adim < 8; adim++) { const il = P.D.querySelector('[data-n="ileri"]'); if (!il) break; il.click(); await bkl(80); }
      T("UI öğretici: 7 adımın sonunda 'bitir' ve 'demo' düğmesi", !!P.D.querySelector('[data-n="bitir"]') && !!P.D.querySelector('[data-n="demo"]'), "ileri=" + adim);
      tikla(P.D, '[data-n="bitir"]'); await bek(() => P.IC.faz() === "menu");
      T("UI öğretici: bitirince menüye dönülür", P.IC.faz() === "menu" && !!P.D.querySelector('[data-a="oyna"]'));
      tikla(P.D, '[data-a="demo"]'); await bek(() => P.IC.faz() === "demo");
      T("UI demo: faz=demo, altyazı ve atla düğmesi", P.IC.faz() === "demo" && !!P.D.getElementById("demo-atla") && !!P.D.getElementById("altyazi"));
      const pg = await bek(() => P.D.querySelector("#d-yer .buyuk-e"), 30000);
      T("UI demo: pusula figürü Atla düğmesiyle çakışmaz", !!pg && (() => { const p = pg.getBoundingClientRect(), s = P.D.getElementById("demo-atla").getBoundingClientRect(); return p.top >= s.bottom || p.bottom <= s.top || p.left >= s.right || p.right <= s.left; })());
      await bkl(1200); T("UI demo: kendi kendine ilerler (altyazı dolu)", P.D.getElementById("altyazi").textContent.length > 0);
      tikla(P.D, "#demo-atla"); await bek(() => P.IC.faz() === "menu");
      T("UI demo: atlayınca menüye döner, kayıt yazılmadı", P.IC.faz() === "menu" && !P.D.getElementById("demo-kap") && localStorage.getItem(KEY) === null);
      T("UI öğretici/demo: konsol hatası yok", P.hata.length === 0, P.hata.join("|"));
      P.son();

      // 9.8b dar ekran (320): taşma yok, dokunma hedefi ≥44, menü düğmeleri sığar
      for (const dk of ["tr", "de", "ru", "ar", "ja"]) {
        P = await cerceve(null, dk, 320, 640);
        const bd = P.D.querySelector("#katman"), kot = [...P.D.querySelectorAll("#katman button.dugme")].filter(e => e.offsetParent), sorun = kot.filter(e => e.getBoundingClientRect().height < 44 || e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > 321 || e.getBoundingClientRect().left < -1 || /[a-zäöüß]\n[a-zäöüß]/i.test(e.innerText));
        T("UI 320px " + dk + ": menü düğmeleri sığar ve ≥44px", kot.length >= 6 && sorun.length === 0, sorun.map(e => e.textContent.trim()).join("|"));
        T("UI 320px " + dk + ": yatay kaydırma yok", P.D.documentElement.scrollWidth <= 320);
        P.son();
      }

      // 9.9 duraklat + maraton
      P = await cerceve({ max: 5 }, "tr");
      tikla(P.D, '[data-a="oyna"]'); await bek(() => P.IC.faz() === "oyun" || P.IC.faz() === "balon"); await balonGec(P);
      tikla(P.D, "#b-dur"); await bek(() => P.IC.faz() === "duraklat");
      T("UI duraklat: panel açılır, devam eder", P.IC.faz() === "duraklat" && !!P.D.querySelector('[data-a="devamEt"]'));
      tikla(P.D, '[data-a="devamEt"]'); await bkl(100); T("UI duraklat: devamda oyun sürer", P.IC.faz() === "oyun");
      tikla(P.D, "#b-dur"); await bek(() => P.IC.faz() === "duraklat"); tikla(P.D, '[data-a="kosuMenu"]'); await bek(() => P.IC.faz() === "menu");
      T("UI duraklat: menüye çıkış", P.IC.faz() === "menu");
      tikla(P.D, '[data-a="maraton"]'); await bek(() => P.IC.faz() === "oyun" || P.IC.faz() === "balon"); await balonGec(P);
      T("UI maraton: başlar (mod=maraton, süreli)", P.IC._test.O().mod === "maraton" && P.IC._test.O().kalan !== null);
      P.IC._test.bitir(); await bek(() => P.IC.faz() === "sonuc", 4000);
      T("UI maraton: süre dolunca sonuç paneli, menüye dön düğmesi", P.IC.faz() === "sonuc" && !!P.D.querySelector('[data-a="menuyeDon"]'));
      T("UI akış: konsol hatası yok", P.hata.length === 0, P.hata.join("|"));
      P.son();
    } catch (e) { T("UI akışları istisna fırlattı", false, String(e && e.stack || e).slice(0, 300)); }
    geriKoy();
    T("test sonu: yalnız bu oyunun anahtarları geri konuldu", Object.keys(yedek).every(k => localStorage.getItem(k) === yedek[k]));
  }

  // ---- 8. sw.js listesi ↔ dosyalar ----
  function bitirTest() {
    const el = document.createElement("div"); window.TEST = { ok, bad, hatalar };
    document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad);
    cik.textContent = document.title + "\n" + hatalar.map(h => "✗ " + h).join("\n") + (bad ? "\n\n" : "\n") + satirlar.join("\n");
  }
  fetch("../sw.js").then(r => r.text()).then(s => {
    const m = /DOSYALAR\s*=\s*\[([^\]]*)\]/.exec(s), dosyalar = m ? m[1].match(/"[^"]+"/g).map(x => x.slice(1, -1)) : [];
    T("sw.js DOSYALAR okunur", dosyalar.length > 20);
    T("sw.js ONBELLEK sabiti var", /const ONBELLEK = "inatci-karinca-v\d+"/.test(s));
    return Promise.all(dosyalar.map(d => fetch(d.indexOf("/") === 0 ? d : "../" + d).then(r => ({ d, ok: r.ok })).catch(() => ({ d, ok: false })))).then(l => {
      const yok = l.filter(x => !x.ok).map(x => x.d); T("sw.js'teki her dosya sunulur", yok.length === 0, yok.join(","));
    });
  }).catch(e => { T("sw.js sınaması", false, String(e)); }).then(() => fetch("../index.html").then(r => r.text()).then(h => {
    const l = (h.match(/<script src="([^"]+)"/g) || []).map(x => x.slice(13, -1)).filter(x => x.indexOf("/") !== 0);
    return fetch("../sw.js").then(r => r.text()).then(s => { const eksik = l.filter(x => s.indexOf("./" + x) < 0); T("index.html betikleri sw.js listesinde", eksik.length === 0, eksik.join(",")); });
  })).catch(e => { T("index.html sınaması", false, String(e)); }).then(arayuz).then(bitirTest);
})();

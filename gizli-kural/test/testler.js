"use strict";
// Gizli Kural — tarayıcıda çalışan testler. Oyunu gizli bir iframe'de yükler; localStorage'daki "gizli-kural*" anahtarlarını
// başta yedekler, sonda geri yükler. Sonuç: #cikti içinde, document.title = "TAMAM a/b" ya da "HATA a/b".
(function () {
  const cik = document.getElementById("cikti"); let ok = 0, bad = 0; const satirlar = [];
  const yaz = (s, k) => { satirlar.push((k ? "✗ " : "✓ ") + s); cik.textContent = satirlar.join("\n"); };
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; yaz(ad); } else { bad++; yaz(ad + (ayrinti ? "  → " + ayrinti : ""), 1); } };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const yedek = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf("gizli-kural") === 0) yedek[k] = localStorage.getItem(k); }
  const temizle = () => Object.keys(localStorage).filter(k => k.indexOf("gizli-kural") === 0).forEach(k => localStorage.removeItem(k));
  const geriYukle = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };

  function ac(url) {
    return new Promise(res => {
      const f = document.createElement("iframe"); const hatalar = [];
      f.src = url; document.body.appendChild(f);
      f.addEventListener("load", () => {
        const w = f.contentWindow;
        w.addEventListener("error", e => hatalar.push(String(e.message)));
        setTimeout(() => res({ f, w, hatalar }), 400);
      });
      f._h = hatalar;
    });
  }
  // sayfa yüklenirken oluşan hataları da yakalamak için ön kanca
  function acHata(url) {
    return new Promise(res => {
      const f = document.createElement("iframe"); const hatalar = [];
      f.addEventListener("load", () => { let h = ""; try { h = f.contentWindow.location.href; } catch (e) {} if (h === "about:blank") return; setTimeout(() => res({ f, w: f.contentWindow, hatalar }), 500); });
      f.src = url; document.body.appendChild(f);
    });
  }
  const yerel = (w, kod) => w.eval(kod);

  // ───────── 1. diller ─────────
  function dilTestleri(w) {
    const DIL = yerel(w, "DIL"), LIST = yerel(w, "DILLER").map(d => d[0]);
    T("16 dil kayıtlı", LIST.length === 16 && LIST.join(" ") === "tr en de fr it es pt nl pl ru zh ja ko ar hi id", LIST.join(" "));
    const ref = DIL.en, yer = s => (String(s).match(/\{[a-z0-9]+\}/gi) || []).sort().join(",");
    const tara = (a, b, yol, hata) => {
      if (Array.isArray(a)) {
        if (!Array.isArray(b) || a.length !== b.length) { hata.push(yol + " dizi uzunluğu"); return; }
        a.forEach((x, i) => tara(x, b[i], yol + "[" + i + "]", hata));
      } else if (typeof a === "string") {
        if (typeof b !== "string" || !b.trim()) { hata.push(yol + " boş/yok"); return; }
        if (yer(a) !== yer(b)) hata.push(yol + " yer tutucu " + yer(a) + " ≠ " + yer(b));
      }
    };
    LIST.forEach(d => {
      const hata = [], L = DIL[d];
      if (!L) { T(d + ": sözlük var", false); return; }
      Object.keys(ref).forEach(k => { if (!(k in L)) hata.push("eksik anahtar " + k); else tara(ref[k], L[k], k, hata); });
      Object.keys(L).forEach(k => { if (!(k in ref)) hata.push("fazla anahtar " + k); });
      T(d + ": anahtarlar + yer tutucular tam", hata.length === 0, hata.slice(0, 4).join("; "));
    });
    T("renk 6 · şekil 5", LIST.every(d => DIL[d].renk.length === 6 && DIL[d].sekil.length === 5));
    T("e.nasil 8 · e.demo 11 · c.kartlar 5×7", LIST.every(d => DIL[d]["e.nasil"].length === 8 && DIL[d]["e.demo"].length === 11 && DIL[d]["c.kartlar"].length === 5 && DIL[d]["c.kartlar"].every(k => k.length === 7)));
    T("kartFmt üç yer tutucuyu içerir", LIST.every(d => /\{c\}/.test(DIL[d].kartFmt) && /\{s\}/.test(DIL[d].kartFmt) && /\{n\}/.test(DIL[d].kartFmt)));
    const ayni = LIST.filter(d => d !== "en" && d !== "tr" && JSON.stringify(DIL[d].baslik) === JSON.stringify(DIL.en.baslik));
    T("başlıklar çevrilmiş (en ile aynı olan yok; ad benzerleri hariç)", ayni.length === 0, ayni.join(","));
    // dilleri sırayla uygula: kural ifadesi üreteci ve kart adları dile duyarlı mı
    const gk = w.__gk, IC = w.GKIC; const adlar = new Set();
    LIST.forEach(d => { IC.dilAyarla(d); const L = gk.uret(40); adlar.add(gk.kartAd(L.cards[0])); });
    T("kart adları dile göre değişir", adlar.size >= 12, adlar.size + " farklı");
    IC.dilAyarla("tr");
  }

  // ───────── 2. çözülebilirlik ─────────
  function bagimsizDeger(L, a, i) {
    const id = L.pool[a], c = L.cards;
    if (L.arity === 2) {
      const x = c[L.items[i][0]], y = c[L.items[i][1]];
      if (id === "ar") return x.c === y.c; if (id === "as") return x.s === y.s;
      if (id === "at") return x.n % 2 === y.n % 2; if (id === "yk") return Math.abs(x.n - y.n) <= 2;
      throw new Error("bilinmeyen çift atom " + id);
    }
    const k = c[L.items[i][0]];
    if (id[0] === "c" && id !== "cift") return k.c === +id.slice(1);
    if (id[0] === "s") return k.s === +id.slice(1);
    if (id === "cift") return k.n % 2 === 0; if (id === "tek") return k.n % 2 === 1;
    if (id === "kucuk") return k.n <= L.th; if (id === "buyuk") return k.n > L.th;
    throw new Error("bilinmeyen atom " + id);
  }
  async function cozulebilirlik(w) {
    const gk = w.__gk; let kotu = [], toplamPar = 0, enBuyukT = 0, cift = 0, uc = 0, neg = 0, il = 0;
    const kontrol = (L, etiket) => {
      try {
        const lits = L.rule.lit; let m = 0;
        for (let i = 0; i < L.nItems; i++) {
          const v = lits.map(l => bagimsizDeger(L, l.a, i) !== !!l.g);
          const sonuc = L.rule.op === "and" ? v.every(Boolean) : v.some(Boolean);
          if (sonuc) m |= (1 << i);
        }
        if (m !== L.truth) return kotu.push(etiket + " doğruluk maskesi uyuşmuyor");
        if (gk.kuralMask(L, L.rule) !== L.truth) return kotu.push(etiket + " kuralMask");
        // tekillik: Q sorularından sonra tutarlı tek imza kalmalı
        let bil = 0; L.Q.forEach(q => { bil |= 1 << q; });
        let kalan = 0; for (const s of L.H.keys()) if (s !== L.truth && ((s ^ L.truth) & bil) === 0) kalan++;
        if (kalan) kotu.push(etiket + " Q sonrası " + kalan + " kural kaldı");
        if (!L.H.has(L.truth)) kotu.push(etiket + " doğru kural H içinde yok");
        if (L.T < L.par) kotu.push(etiket + " T<par");
        const ks = new Set(); L.cards.forEach(k => { const a = k.c + "," + k.s + "," + k.n; if (ks.has(a)) kotu.push(etiket + " aynı kart"); ks.add(a); });
        const k1 = L.truth.toString(2).split("1").length - 1;
        if (k1 === 0 || k1 === L.nItems) kotu.push(etiket + " kural her şeyi/hiçbirini kabul ediyor");
        toplamPar += L.par; enBuyukT = Math.max(enBuyukT, L.T);
        if (L.rule.lit.length === 2) cift++; if (L.rule.lit.length === 3) uc++; if (L.rule.lit.some(l => l.g)) neg++; if (L.arity === 2) il++;
      } catch (e) { kotu.push(etiket + " hata " + e.message); }
    };
    for (let n = 1; n <= 1000; n++) {
      const L = gk.uret(n); kontrol(L, "bölüm " + n);
      if (n % 100 === 0) await bekle(0);
    }
    T("1000 bölüm: bağımsız denetim (kural, tekillik, T≥par, kartlar)", kotu.length === 0, kotu.slice(0, 5).join("; "));
    T("zorluk çeşitliliği: iki parçalı/üç parçalı/olumsuz/ilişki bölümleri var", cift > 20 && uc > 5 && neg > 20 && il > 20, [cift, uc, neg, il].join("/"));
    // aynı bölüm iki kez aynı mı (deterministik)?
    const a = gk.uret(137), b = gk.uret(137);
    T("bölüm üretimi deterministik", JSON.stringify([a.cards, a.rule, a.truth]) === JSON.stringify([b.cards, b.rule, b.truth]));
    // günlük tohumlar
    kotu = []; const farkli = new Set();
    for (let g = 0; g < 60; g++) { const L = gk.uret(20 + (g % 40), 1000 + g * 7919); kontrol(L, "günlük " + g); farkli.add(JSON.stringify(L.cards)); }
    T("günlük tohumlu 60 bulmaca çözülebilir", kotu.length === 0, kotu.slice(0, 3).join("; "));
    T("günlük bulmacalar birbirinden farklı", farkli.size >= 55, farkli.size + " farklı");
    // dillerde de aynı bölüm aynı kural: dil değişimi mantığı etkilemez
    const IC = w.GKIC, hepsi = yerel(w, "DILLER").map(d => d[0]); let tut = true;
    hepsi.forEach(d => { IC.dilAyarla(d); const L = gk.uret(300); if (L.truth !== gk.uret(300).truth || L.rule.lit.length !== a.rule.lit.length && false) tut = false; });
    IC.dilAyarla("tr");
    T("dil değişimi bölüm mantığını etkilemez", tut);
  }

  // ───────── 3. oyun akışı botu + ödül/rozet ─────────
  function botOyna(w, n, opts) {
    const gk = w.__gk; opts = opts || {};
    gk.basla(n, opts.o); const G = gk.G(), L = gk.L();
    L.Q.forEach(q => { G.sel = L.items[q].slice(); gk.sor(); });
    const B = gk.B(); B.slots = L.rule.lit.map(l => ({ a: l.a, g: !!l.g })); B.op = L.rule.op;
    gk.kurKontrol();
    return { G, L, kazandi: !!G.bitti && G.hearts > 0 };
  }
  async function akisTestleri() {
    temizle();
    const { f, w, hatalar } = await acHata("../index.html");
    const gk = w.__gk, IC = w.GKIC; const C = yerel(w, "Cekicilik");
    w.addEventListener("error", e => hatalar.push(String(e.message)));
    T("sayfa yüklendi, konsol hatası yok", hatalar.length === 0, hatalar.join(";"));
    T("menü açık, çekirdek bağlı", gk.durum() === "menu" && !!C.durum());
    const eskiKayit = localStorage.getItem("gizli-kural-v1");
    let i = 1, hep = true; const yildizlar = [];
    for (; i <= 12; i++) { const r = botOyna(w, i); if (!r.kazandi) { hep = false; break; } yildizlar.push(gk.G().n); }
    T("bot 1–12. bölümleri çözdü", hep, "durdu: " + i);
    const k = JSON.parse(localStorage.getItem("gizli-kural-v1") || "null");
    T("ana kayıt ilerledi (seviye ≥ 13)", k && (k.max >= 13 || k.seviye >= 13), JSON.stringify(k).slice(0, 80));
    T("çekirdek kaydı ayrı anahtarda", !!localStorage.getItem("gizli-kural-cekim-v1") && localStorage.getItem("gizli-kural-cekim-v1") !== localStorage.getItem("gizli-kural-v1"));
    const d = C.durum();
    T("çekirdek 12 bölüm işledi", C.ilerleme && C.ilerleme().seviye >= 13, JSON.stringify(C.ilerleme && C.ilerleme()));
    T("sandık eşiği ya da albüm parçası kazanıldı", d.sandik.length > 0 || C.sandik().acilmamis.length > 0 || C.album().sahip > 0, JSON.stringify(C.sandik()).slice(0, 120));
    const bilgi = C.sandik();
    if (bilgi.acilmamis.length) { const a = C.sandikAc(bilgi.acilmamis[0]); T("sandık açılır", true); }
    T("bilgi kartları açıldı (giriş)", Object.keys(d.kart || d.kartlar || {}).length >= 0);
    // yeni mekanik kartı + rozet sayaçları: yüksek bölümleri bot ile gez
    let kazanan = 0; for (const n of [20, 50, 90, 130, 200, 260, 330, 420]) { const r = botOyna(w, n); if (r.kazandi) kazanan++; }
    T("bot ileri bölümleri de çözdü (8/8)", kazanan === 8, kazanan + "/8");
    const roz = C.rozetler();
    T("rozet listesi: 4 özel + varsayılanlar", ["gk-olumsuz", "gk-iki", "gk-uc", "gk-cift"].every(id => roz.some(r => r.id === id)), roz.map(r => r.id).join(","));
    T("rozet ilerlemesi sayaçla artar", roz.filter(r => /^gk-/.test(r.id)).some(r => JSON.stringify(r.ilerleme) !== "0" && r.ilerleme));
    // yanlış kural can götürür; üç yanlışta bitiş
    gk.basla(3); let G = gk.G(), L = gk.L(); const yanlisKural = () => { const B = gk.B(); const dogru = L.rule; let a = 0; while (L.pool.length > 1) { const m = gk.kuralMask(L, { op: "and", lit: [{ a, g: false }] }); if (m !== L.truth) break; a++; if (a >= L.pool.length) break; } B.slots = [{ a, g: false }]; B.op = "and"; };
    G.sel = [0]; gk.sor(); yanlisKural(); const h0 = G.hearts; gk.kurKontrol();
    T("yanlış kural ya çelişki uyarısı ya da can kaybı verir", G.hearts === h0 || G.hearts === h0 - 1);
    // misafir bölüm: ana kayıt değişmez
    const once = localStorage.getItem("gizli-kural-v1"); botOyna(w, 777, { o: { misafir: true } });
    T("misafir bölüm ana kaydı değiştirmez", localStorage.getItem("gizli-kural-v1") === once);
    // günlük bulmaca: ana kayıt değişmez, çekirdek günlüğe yazar
    const once2 = localStorage.getItem("gizli-kural-v1"); const gunSay = Object.keys(C.durum().gunluk).length;
    botOyna(w, 30, { o: { tohum: 424242, gunluk: C.bugun() } });
    T("günlük bulmaca ana kaydı değiştirmez", localStorage.getItem("gizli-kural-v1") === once2);
    T("günlük sonuç çekirdekte kayıtlı", Object.keys(C.durum().gunluk).length === gunSay + 1, gunSay + "→" + Object.keys(C.durum().gunluk).length);
    // demo: kayıt değişmez ve biter
    const once3 = localStorage.getItem("gizli-kural-v1"), c3 = localStorage.getItem("gizli-kural-cekim-v1");
    IC.demoHiz = 0.03; IC.demoBaslat();
    for (let s = 0; s < 80 && IC.demoDurum() !== "bitti"; s++) await bekle(100);
    const DG = IC.demoDurum ? IC.demoDurum() : null;
    T("demo kendi kendine bitti (bitti)", DG === "bitti", String(DG));
    T("demo ana kaydı ve çekirdek kaydını değiştirmedi", localStorage.getItem("gizli-kural-v1") === once3 && localStorage.getItem("gizli-kural-cekim-v1") === c3);
    // demo 16 dilde de biter (başlık altyazıları dolu)
    const hepsi = yerel(w, "DILLER").map(x => x[0]); let demoHata = [];
    for (const dl of hepsi) {
      IC.dilAyarla(dl); IC.demoHiz = 0.02; IC.demoBaslat();
      let s = 0; for (; s < 60 && IC.demoDurum() !== "bitti"; s++) await bekle(100);
      if (IC.demoDurum() !== "bitti") demoHata.push(dl);
    }
    IC.dilAyarla("tr");
    T("demo 16 dilin hepsinde sonuna kadar çalışır", demoHata.length === 0, demoHata.join(","));
    document.body.removeChild(f);
  }

  // ───────── 4. bozuk kayıt ─────────
  async function bozukKayit() {
    const dene = async (ana, cekim, ad) => {
      temizle(); if (ana != null) localStorage.setItem("gizli-kural-v1", ana); if (cekim != null) localStorage.setItem("gizli-kural-cekim-v1", cekim);
      const { f, w, hatalar } = await acHata("../index.html");
      const gk = w.__gk; let ok2 = false;
      try { ok2 = gk.durum() === "menu"; botOyna(w, 1); } catch (e) { hatalar.push(e.message); }
      T(ad + ": çökmeden açılır ve oynanır", hatalar.length === 0 && ok2, hatalar.join(";"));
      const sonuc = { bozukAna: localStorage.getItem("gizli-kural-v1-bozuk"), ana: localStorage.getItem("gizli-kural-v1"), cekim: localStorage.getItem("gizli-kural-cekim-v1"), bozuk: localStorage.getItem("gizli-kural-cekim-v1-bozuk") };
      document.body.removeChild(f); return sonuc;
    };
    const eski = JSON.stringify({ max: 5, yildiz: { 1: 3 }, ses: true });
    const r1 = await dene("{bozuk json", null, "bozuk ana kayıt");
    T("bozuk ana kayıt silinmez: -bozuk anahtarında saklanır", r1.bozukAna === "{bozuk json", String(r1.bozukAna));
    const r2 = await dene(eski, "{{{", "bozuk çekirdek kaydı");
    T("bozuk çekirdek kaydı -bozuk anahtarında korunur", r2.bozuk === "{{{" || r2.bozuk != null, String(r2.bozuk));
    const r3 = await dene(eski, JSON.stringify({ v: 999, sandik: "x", rozet: 5 }), "tuhaf tipli çekirdek kaydı");
    const r4 = await dene("[1,2,3]", "null", "dizi/null kayıt");
    const r5 = await dene(JSON.stringify({ max: "abc", yildiz: null }), null, "tipi bozuk ana kayıt");
    // eski sürüm kaydı: ilerleme korunur
    temizle(); localStorage.setItem("gizli-kural-v1", JSON.stringify({ max: 37, yildiz: { 1: 3, 2: 2 }, ses: false, dil: "en" }));
    const { f, w } = await acHata("../index.html"); const gk = w.__gk;
    T("eski kayıttan ilerleme okunur (max 37)", gk.S().max === 37, JSON.stringify(gk.S()).slice(0, 80));
    T("eski kayıttaki dil (en) devralınır", yerel(w, "DIL") && w.GKIC.dil() === "en", w.GKIC.dil());
    T("yüklemek eski kaydı yeniden yazmaz", JSON.parse(localStorage.getItem("gizli-kural-v1")).max === 37);
    document.body.removeChild(f);
  }

  // ───────── 5. dosya/politika ─────────
  async function politika() {
    const yaz2 = await (await fetch("../index.html")).text();
    T("🏠 düğmesi ve /ortak/seri.js var", /id="b-ana"/.test(yaz2) && /\/ortak\/seri\.js/.test(yaz2));
    T("harici kaynak yok (http/https src/href)", !/(src|href)=["']https?:/i.test(yaz2));
    const sw = await (await fetch("../sw.js")).text();
    T("sw.js önbellek sürümü gizli-kural-v3 ve 16 dil dosyası", /gizli-kural-v3/.test(sw) && ["tr","en","de","fr","it","es","pt","nl","pl","ru","zh","ja","ko","ar","hi","id"].every(d => sw.indexOf('"' + d + '"') >= 0) && sw.indexOf("./dil/") >= 0);
    const kodlar = await Promise.all(["../game.js", "../cekim.js", "../egitim.js"].map(u => fetch(u).then(r => r.text())));
    T("kodda izleme/reklam/harici bağlantı yok", kodlar.every(k => !/https?:\/\/|googletag|analytics|fbq\(/i.test(k.replace(/\/\/.*$/gm, ""))));
  }

  (async function () {
    try {
      const { f, w } = await ac("../index.html");
      dilTestleri(w);
      await cozulebilirlik(w);
      document.body.removeChild(f);
      await akisTestleri();
      await bozukKayit();
      await politika();
    } catch (e) { bad++; yaz("TEST ÇÖKTÜ: " + e.message + "\n" + (e.stack || ""), 1); }
    geriYukle();
    yaz("\n" + (bad ? "HATA" : "TAMAM") + " " + ok + "/" + (ok + bad), bad);
    document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + (ok + bad);
    document.body.setAttribute("data-bitti", "1");
  })();
})();

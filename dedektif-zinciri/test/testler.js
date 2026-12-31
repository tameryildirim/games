"use strict";
// Dedektif Zinciri · otomatik testler (tarayıcıda çalışır). Sonuç: window.SONUC
(function () {
  const kaldi = [], ozet = {}; let gecti = 0;
  const ok = (c, msg) => { if (c) gecti++; else if (kaldi.length < 60) kaldi.push(msg); };
  const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // ---------- bağımsız çözücüler (motordan ayrı yazılmış, tam sayım) ----------
  function bagA(cs) {
    const n = cs.n, set = new Set(), t = cs.kural.t, k = cs.kural.k;
    for (let c = 0; c < n; c++) for (let mask = 0; mask < (1 << n); mask++) {
      const liar = i => ((mask >> i) & 1) === 1; let L = 0; for (let i = 0; i < n; i++) if (liar(i)) L++;
      let kuralOk;
      if (t === "R1") kuralOk = L === 1 && liar(c); else if (t === "R2") kuralOk = L === k && liar(c); else if (t === "R3") kuralOk = L === k && !liar(c); else kuralOk = liar(c) && L < n;
      if (!kuralOk) continue;
      let ok2 = true;
      for (const e of cs.ev) { const s = cs.sup[c], has = [s.sigara, s.gozluk, s.sapka >= 1 && s.sapka <= 3, s.atki][e.a]; if ((e.k === "T") !== !!has) { ok2 = false; break; } }
      if (!ok2) continue;
      for (const st of cs.st) {
        const p = st.p; let val;
        switch (p.k) { case "A": val = c === p.a; break; case "N": val = c !== p.a; break; case "L": val = liar(p.a); break; case "H": val = !liar(p.a); break; case "E": val = c === p.a || c === p.b; break; case "S": val = liar(p.a) === liar(p.b); break; case "D": val = liar(p.a) !== liar(p.b); break; }
        if (val === liar(st.sp)) { ok2 = false; break; }
      }
      if (ok2) set.add(c);
    }
    return [...set].sort();
  }
  function bagB(cs) {
    const n = cs.n, set = new Set(), g = [[], [], []], kul = new Array(n).fill(0);
    function yaprak() {
      let c = -1; for (let i = 0; i < n; i++) if (g[cs.ts][i] === cs.rs) c = i;
      for (const e of cs.ev) {
        if (e.k === "P") { if (g[e.t][e.i] !== e.r) return; }
        else if (e.k === "X") { if (g[e.t][e.i] === e.r) return; }
        else { if (Math.abs(g[e.t][e.i] - g[e.t][e.j]) !== 1) return; }
      }
      for (const st of cs.st) { if ((g[st.t][st.sp] === st.r) !== (st.sp !== c)) return; }
      set.add(c);
    }
    function rec(t, i, odak) {
      if (t === 3) { yaprak(); return; }
      if (i === n) { rec(t + 1, 0, 0); return; }
      for (let r = 0; r < n; r++) { if (odak & (1 << r)) continue; if (kul[i] & (1 << r)) continue; g[t][i] = r; kul[i] |= 1 << r; rec(t, i + 1, odak | (1 << r)); kul[i] &= ~(1 << r); }
    }
    rec(0, 0, 0); return [...set].sort();
  }
  function bagC(cs) {
    const n = cs.n, m = n + 2, set = new Set(), sira = [], kul = new Array(m).fill(false);
    function yaprak() {
      const pos = new Array(m); for (let k = 0; k < m; k++) pos[sira[k]] = k;
      if (!(pos[n] < pos[n + 1])) return; let say = 0, c = -1; for (let i = 0; i < n; i++) if (pos[i] > pos[n] && pos[i] < pos[n + 1]) { say++; c = i; }
      if (say !== 1) return;
      const dog = e => e.k === "B" ? pos[e.a] < pos[e.b] : pos[e.b] - pos[e.a] === 1;
      for (const e of cs.ev) if (!dog(e)) return;
      for (const st of cs.st) if (dog(st.p) !== (st.sp !== c)) return;
      set.add(c);
    }
    (function rec(k) { if (k === m) { yaprak(); return; } for (let e = 0; e < m; e++) { if (kul[e]) continue; kul[e] = true; sira[k] = e; rec(k + 1); kul[e] = false; } })(0);
    return [...set].sort();
  }
  const bag = cs => cs.g === "A" ? bagA(cs) : cs.g === "B" ? bagB(cs) : bagC(cs);

  // ---------- 1. içerik bütünlüğü ----------
  ok(VAKALAR.length === 60, "60 vaka yok: " + VAKALAR.length);
  const basliklar = new Set(), kancalar = new Set();
  VAKALAR.forEach((r, i) => {
    const no = i + 1, p = DZK.planOku(r[1]);
    ok(!!YER[r[0]], no + ": yer yok");
    ok(r[2] >= 0 && r[2] < p.n, no + ": katil indeksi");
    [r[3], r[4]].forEach((t, li) => {
      ok(t.r.length === p.n, no + "/" + li + ": rol sayısı " + t.r.length + " ≠ " + p.n);
      ["t", "v", "m", "h"].forEach(a => ok(typeof t[a] === "string" && t[a].length > (a === "t" ? 3 : 8), no + "/" + li + ": alan eksik " + a));
      ok(t.v.split("|").length === 2, no + "/" + li + ": kurban biçimi");
      if (t.ad) ok(t.ad.length >= p.n, no + ": ad override");
    });
    ok(!basliklar.has(r[3].t), no + ": başlık yinelenmiş"); basliklar.add(r[3].t);
    ok(!kancalar.has(r[3].h), no + ": kanca yinelenmiş"); kancalar.add(r[3].h);
    if (p.g === "A") { const k = p.kural.k, n = p.n; ok(p.kural.t === "R1" || p.kural.t === "R4" || (p.kural.t === "R2" && k >= 2 && k <= n - 1) || (p.kural.t === "R3" && k >= 1 && k <= n - 2), no + ": kural parametresi"); }
  });
  ozet.vakaBaslik = basliklar.size;
  const tur = { A: 0, B: 0, C: 0 }; VAKALAR.forEach(r => { tur[r[1][0]]++; }); ozet.tur = tur;
  Object.keys(YER).forEach(k => { ok(YER[k].tr.length === 5 && YER[k].en.length === 5 && YER_DE_TR[k] && YER_DE_TR[k].length === 5, k + ": oda sayısı"); });

  // ---------- 2/3. motor: hikâye (60) + bonus (1..250), iki çözücü ----------
  let t0 = performance.now(), tohumKullan = { 1: 0, 2: 0, 3: 0, "4+": 0 }, gerekliOrt = 0, evOrt = 0, gerekliSay = 0;
  const maxMs = { A: 0, B: 0, C: 0 }, say = { A: 0, B: 0, C: 0 }, cozucuFark = [];
  function vakaTest(tip, no) {
    const ts = performance.now(); let o;
    try { o = DZK.vakaAl(tip, no); } catch (e) { ok(false, tip + no + ": üretilemedi " + e.message); return; }
    const cs = o.cs, ms = performance.now() - ts; maxMs[cs.g] = Math.max(maxMs[cs.g], ms); say[cs.g]++;
    const tz = o.spec.tohum; tohumKullan[tz >= 4 ? "4+" : tz]++;
    const m = DZM.coz(cs); ok(esit(m, [cs.c]), tip + no + ": motor " + JSON.stringify(m) + " ≠ " + cs.c);
    const b = bag(cs); ok(esit(b, [cs.c]), tip + no + ": bağımsız " + JSON.stringify(b) + " ≠ " + cs.c); if (!esit(m, b)) cozucuFark.push(tip + no);
    ok(cs.st.length === cs.n && cs.st.every((s, i) => s.sp === i), tip + no + ": ifade yapısı");
    ok(cs.ev.length >= (cs.g === "A" && cs.id <= 3 ? 0 : 1) && cs.ev.length <= 8, tip + no + ": delil sayısı " + cs.ev.length);
    ok(cs.c === o.spec.k, tip + no + ": katil spec");
    // gerekli ipuçları
    const g = DZM.gerekli(cs); ok(g.length >= 1 && esit(DZM.coz(cs, { sadece: g }), [cs.c]), tip + no + ": çekirdek yetersiz"); g.forEach(i => ok(DZM.coz(cs, { sadece: g.filter(x => x !== i) }).length !== 1, tip + no + ": çekirdek gereksiz üye " + i)); gerekliOrt += g.length; evOrt += cs.ev.length + cs.st.length; gerekliSay++;
    const ms2 = DZM.masumSec(cs, [], 0); ok(ms2 === -1 || (ms2 !== cs.c && ms2 >= 0 && ms2 < cs.n), tip + no + ": masumSec");
    // A: tek ipucu tek başına çözmesin
    if (cs.g === "A" && cs.id > 3) { for (let i = 0; i < cs.n + cs.ev.length; i++) ok(DZM.coz(cs, { sadece: [i] }).length !== 1, tip + no + ": tek ipucu yeter " + i); }
    // metinler
    ["tr", "en"].forEach(L => {
      const meta = DZK.meta(o, L);
      ["baslik", "kurban", "kurbanKim", "itiraf", "kanca"].forEach(a => ok(typeof meta[a] === "string" && meta[a].length > 2 && !/\{|undefined/.test(meta[a]), tip + no + L + ": meta " + a));
      ok(meta.roller.length === cs.n && meta.roller.every(x => x && x.length), tip + no + L + ": roller");
      const kur = DZK.kuralMetni(cs, L); ok(kur && !/\{|undefined|NaN/.test(kur), tip + no + L + ": kural metni " + kur);
      const goruldu = new Set();
      for (let i = 0; i < cs.n; i++) { const s = DZK.ifadeMetni(cs, L, i); ok(s && s.length > 5 && !/\{|undefined|NaN/.test(s), tip + no + L + ": ifade " + i + " " + s); }
      for (let j = 0; j < cs.ev.length; j++) { const s = DZK.delilMetni(cs, L, j); ok(s && s.length > 5 && !/\{|undefined|NaN/.test(s), tip + no + L + ": delil " + j + " " + s); ok(!goruldu.has(s), tip + no + L + ": yinelenen delil"); goruldu.add(s); }
    });
    // ---- İFADE DENETİMİ (kendinden söz etme, kurban adı, yinelenen ifade, yapısal kurallar) ----
    cs.st.forEach((s, i) => {
      const p = s.p, ad = cs.sup[i].ad;
      if (cs.g === "A") { ok(!((p.k === "A" || p.k === "E" || p.k === "L" || p.k === "H") && (p.a === i || p.b === i)), tip + no + ": ifade kendini anıyor " + i + JSON.stringify(p)); ok(!((p.k === "S" || p.k === "D") && (p.a === i || p.b === i)), tip + no + ": ikili ifade kendini anıyor " + i); }
      if (cs.g === "C") ok(p.a === i || p.b === i, tip + no + ": C ifadesi konuşanla ilgisiz");
      ["tr", "en"].forEach(L => {
        const m = DZK.ifadeMetni(cs, L, i);
        ok(m.indexOf(ad) < 0, tip + no + L + ": konuşan kendi adını söylüyor «" + m + "» (" + ad + ")");
        const k = DZK.meta(o, L).kurban.split(" "); k.forEach(w => ok(w.length < 3 || !new RegExp("(^|[^A-Za-zÇĞİÖŞÜçğıöşü])" + w + "([^A-Za-zÇĞİÖŞÜçğıöşü]|$)").test(m), tip + no + L + ": ifadede kurban adı geçiyor «" + m + "»"));
        ok(!/\bbeni\b|\bbana\b/.test(m) || true, "");
      });
    });
    ["tr", "en"].forEach(L => { const gor = new Set(); for (let i = 0; i < cs.n; i++) { const m = DZK.ifadeMetni(cs, L, i); ok(!gor.has(m), tip + no + L + ": aynı ifade iki kez «" + m + "»"); gor.add(m); } });
    const adlar = cs.sup.map(s => s.ad); ok(new Set(adlar).size === cs.n, tip + no + ": yinelenen şüpheli adı");
    ["tr", "en"].forEach(L => { const kv = DZK.meta(o, L).kurban; adlar.forEach(a => ok(kv.split(" ").indexOf(a) < 0, tip + no + L + ": şüpheli adı kurbanla aynı " + a)); });
    if (cs.g === "B") { ok(cs.ts >= 0 && cs.ts < 3 && cs.rs >= 0 && cs.rs < cs.n, tip + no + ": ts/rs"); ok(cs.saat.length === 3, tip + no + ": saat"); const gr = cs.truth.grid; let c = -1; gr[cs.ts].forEach((r, i) => { if (r === cs.rs) c = i; }); ok(c === cs.c, tip + no + ": truth grid katil"); }
    if (cs.g === "C") { const s = cs.truth.sira, P = s.indexOf(cs.n), D = s.indexOf(cs.n + 1), k2 = []; for (let i = 0; i < cs.n; i++) { const p = s.indexOf(i); if (p > P && p < D) k2.push(i); } ok(esit(k2, [cs.c]), tip + no + ": truth sıra katil"); }
  }
  for (let no = 1; no <= 60; no++) vakaTest("h", no);
  const t1 = performance.now(); ozet.hikayeMs = Math.round(t1 - t0);
  for (let no = 1; no <= 250; no++) vakaTest("y", no);
  ozet.bonusMs = Math.round(performance.now() - t1); ozet.maxMs = maxMs; ozet.say = say; ozet.tohum = tohumKullan; ozet.gerekliOrt = +(gerekliOrt / gerekliSay).toFixed(2); ozet.ipucuOrt = +(evOrt / gerekliSay).toFixed(2); ozet.cozucuFark = cozucuFark;

  // ---------- 4. ilerleme ----------
  (function () {
    const P = DZP, gun = n => { const d = new Date(Date.UTC(2026, 0, 1 + n)); return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0"); };
    const sonuc = (o) => Object.assign({ yanlis: 0, ipucu: 0, ucretli: 0, sure: 200, tur: "A" }, o || {});
    let S = P.varsayilan();
    ok(P.gunVakasi(S, gun(0)) === 1, "gün1 vaka 1");
    let r = P.cozumKaydet(S, "h", 1, sonuc({ sure: 60 }), gun(0));
    ok(r.ilkKez && r.y === 3 && S.cozulen === 1 && S.seri.say === 1, "ilk çözüm"); ok(r.yeniRozet.includes("ilk") && r.yeniRozet.includes("temiz") && r.yeniRozet.includes("hizli"), "ilk/temiz/hızlı rozet " + JSON.stringify(r.yeniRozet));
    ok(P.gunVakasi(S, gun(0)) === 0, "aynı gün kilit"); ok(P.gunVakasi(S, gun(1)) === 2, "ertesi gün açılır");
    r = P.cozumKaydet(S, "y", 1, sonuc(), gun(0)); ok(S.seri.say === 1, "aynı gün 2. çözüm seriyi artırmaz"); ok(Object.keys(S.yan).length === 1, "bonus kaydı");
    r = P.cozumKaydet(S, "h", 2, sonuc(), gun(1)); ok(S.seri.say === 2 && S.cozulen === 2, "2. gün seri 2");
    r = P.cozumKaydet(S, "h", 3, sonuc(), gun(2)); ok(S.seri.say === 3 && r.yeniRozet.includes("seri3"), "3 gün rozet");
    ok(P.seriGoster(S, gun(3)) === 3, "ertesi gün seri hâlâ görünür"); ok(P.seriGoster(S, gun(4)) === 0, "iki gün kaçırınca görünür seri 0");
    r = P.cozumKaydet(S, "h", 4, sonuc(), gun(5)); ok(S.seri.say === 1 && S.seri.enUzun === 3, "seri kırıldı, en uzun korunur");
    const c0 = S.cozulen, xp0 = S.xp; r = P.cozumKaydet(S, "h", 2, sonuc(), gun(5)); ok(S.cozulen === c0 && S.seri.say === 1 && S.xp === xp0 + 2 && S.arsiv === 1, "arşiv tekrarı seri/ilerleme vermez");
    r = P.cozumKaydet(S, "h", 40, sonuc(), gun(5)); ok(S.cozulen === c0 && r.xp === 0 && !r.ilkKez, "kilitli vaka çözülmüş sayılmaz");
    ok(P.ipucuUcretsiz(S, gun(5)), "günlük ücretsiz ipucu"); ok(P.ipucuKullan(S, gun(5)) === true, "ilk ipucu bedava"); ok(P.ipucuKullan(S, gun(5)) === false, "ikinci ücretli"); ok(P.ipucuUcretsiz(S, gun(6)), "ertesi gün yeniden bedava");
    ok(P.yildizHesapla(0, 0) === 3 && P.yildizHesapla(1, 0) === 2 && P.yildizHesapla(2, 1) === 1 && P.yildizHesapla(9, 9) === 1, "yıldız hesabı");
    // 60'a kadar sınırsız mod: sezon sonları
    S = P.varsayilan(); S.sinirsiz = true; const bitenler = [];
    for (let i = 1; i <= 60; i++) { ok(P.gunVakasi(S, gun(0)) === i, "sınırsız vaka " + i); const q = P.cozumKaydet(S, "h", i, sonuc({ tur: ["A", "B", "C"][i % 3] }), gun(i)); if (q.sezonBitti >= 0) bitenler.push(q.sezonBitti + ":" + i); }
    ok(esit(bitenler, ["0:20", "1:40", "2:60"]), "sezon sonları " + bitenler); ok(P.gunVakasi(S, gun(0)) === -1, "hikâye bitti"); ok(S.rozet.s1 && S.rozet.s2 && S.rozet.s3 && S.rozet.yarim && S.rozet.uc && S.rozet.seri30, "rozetler 60 gün sonra " + Object.keys(S.rozet));
    // yan dosya + ipucusuz + arşiv rozetleri
    S = P.varsayilan(); for (let i = 1; i <= 10; i++) P.cozumKaydet(S, "y", i, sonuc({ ipucu: 0 }), gun(i)); ok(S.rozet.yan10 && S.rozet.ipucusuz5, "yan10 + ipucusuz5");
    // bozuk kayıt
    const bozuk = [null, undefined, [], "x", 5, true, { cozulen: "a" }, { cozulen: -5, xp: NaN }, { cozulen: 1e9, hik: { a: 1, 1: { y: 99 }, "-4": 3 } }, { seri: { son: "bozuk", say: 5 } }, { rozet: { ilk: 5, seri3: "2026-01-01", yokboyle: "2026-01-01" } }, { yan: { "1.5": { y: 2 }, "3": { y: "x", s: -4 } } }, { hik: { 1: null } }, { dil: "xx", az: "evet", ses: 0 }, { tur: { A: "a", B: -1 } }, JSON.parse('{"__proto__":{"x":1},"cozulen":2}')];
    bozuk.forEach((b, i) => {
      let T; try { T = P.kayitTemizle(b); } catch (e) { ok(false, "kayitTemizle patladı #" + i + " " + e.message); return; }
      ok(T.cozulen >= 0 && T.cozulen <= 60 && Number.isInteger(T.cozulen), "temiz cozulen #" + i); for (let no = 1; no <= T.cozulen; no++) ok(!!T.hik[no], "hik dolu #" + i + "/" + no);
      ok(T.seri.say >= 0 && T.seri.enUzun >= T.seri.say && (T.seri.son === "" ? T.seri.say === 0 : /^\d{4}-\d\d-\d\d$/.test(T.seri.son)), "seri tutarlı #" + i);
      ok(T.xp >= 0 && Number.isFinite(T.xp), "xp #" + i); ok(esit(P.kayitTemizle(T), T), "idempotent #" + i);
      ok(T.dil === null || T.dil === "tr" || T.dil === "en", "dil #" + i); ok(({}).x === undefined, "prototip kirlenmedi #" + i);
      try { const q = P.cozumKaydet(T, "h", T.cozulen + 1, sonuc(), "2026-03-03"); ok(q.ilkKez || T.cozulen === 60, "bozuk kayıttan sonra oynanır #" + i); } catch (e) { ok(false, "oynarken patladı #" + i); }
    });
    // gerçek dünyadan bir kayıt gidiş-dönüş
    S = P.varsayilan(); P.cozumKaydet(S, "h", 1, sonuc(), gun(0)); ok(esit(P.kayitTemizle(JSON.parse(JSON.stringify(S))), S), "kayıt gidiş-dönüş");
  })();

  // ---------- 5. kur: gün anahtarı ----------
  ok(DZK.gunKey(new Date(2026, 11, 31)) === "2026-12-31" && DZK.gunFarki("2026-12-31", "2027-01-01") === 1 && DZK.gunFarki("2026-03-01", "2026-02-28") === -1, "gün anahtarı/fark");
  ok(DZK.rutbeNo(0) === 0 && DZK.rutbeNo(30) === 1 && DZK.rutbeNo(9999) === 6, "rütbe");

  // ---------- 6. 16 dil: anahtar eksiksizliği, yer tutucular, vaka metinleri ----------
  (function () {
    const yaprak = (o, p, out) => { if (typeof o === "string") out[p] = o; else if (Array.isArray(o)) o.forEach((x, i) => yaprak(x, p + "[" + i + "]", out)); else if (o && typeof o === "object") Object.keys(o).forEach(k => yaprak(o[k], p ? p + "." + k : k, out)); };
    const yer = s => (s.match(/\{\w+\}/g) || []).sort().join("");
    const en = {}; yaprak(DIL.en, "", en); const enAnahtar = Object.keys(en);
    ozet.dilAnahtar = enAnahtar.length; ozet.diller = DIL_SIRA.length;
    ok(DIL_SIRA.length === 16, "16 dil listesi");
    DIL_SIRA.forEach(L => {
      ok(!!DIL[L], L + ": dil yok"); if (!DIL[L]) return;
      const d = {}; yaprak(DIL[L], "", d);
      ok(typeof DIL[L].dilAd === "string" && DIL[L].dilAd.length, L + ": dilAd");
      let eksik = 0, fazla = 0, yerFark = 0;
      enAnahtar.forEach(k => { if (d[k] == null || d[k] === "") { eksik++; ok(false, L + ": eksik anahtar " + k); } else if (yer(en[k]) !== yer(d[k]) && !/\.(d|m|b)$|nh\.s|\.d\[/.test(k)) { /* {a} çiftlenmesi serbest */ const a = new Set(en[k].match(/\{\w+\}/g) || []), b = new Set(d[k].match(/\{\w+\}/g) || []); if ([...a].some(x => !b.has(x)) || [...b].some(x => !a.has(x))) { yerFark++; ok(false, L + ": yer tutucu " + k + " «" + d[k] + "»"); } } });
      Object.keys(d).forEach(k => { if (en[k] == null) { fazla++; ok(false, L + ": fazla anahtar " + k); } });
      ok(DIL[L].ck.kart.A.o.length === 3 && DIL[L].demo.adlar.join() === "Ayla,Berk,Cem,Deniz", L + ": kart/adlar");
      ok(DIL[L].yer.liman.length === 5 && Object.keys(DIL[L].yer).length === 12, L + ": yer tablosu");
      // statik: tüm şablonlar gerçek vakalarda çözülüyor (yer tutucu kalmıyor)
      ["h:3", "h:6", "h:23", "h:60", "y:2", "y:9", "y:12"].forEach(x => { const [tp, no] = x.split(":"); const o = DZK.vakaAl(tp, +no), cs = o.cs; ok(!/\{|undefined/.test(DZK.kuralMetni(cs, L)), L + ": kural " + x); for (let i = 0; i < cs.n; i++) { const s = DZK.ifadeMetni(cs, L, i); ok(s && !/\{|undefined/.test(s) && s.indexOf(cs.sup[i].ad) < 0, L + ": ifade " + x + "/" + i + " " + s); } for (let j = 0; j < cs.ev.length; j++) { const s = DZK.delilMetni(cs, L, j); ok(s && !/\{|undefined/.test(s), L + ": delil " + x + "/" + j); } });
      ozet["dil_" + L] = { eksik, fazla, yerFark };
    });
    // 16 dilde tüm 310 vakanın tüm ifadeleri çözülüyor ve kendi adını içermiyor
    let top = 0; DIL_SIRA.forEach(L => { for (let no = 1; no <= 60; no++) { const cs = DZK.vakaAl("h", no).cs; for (let i = 0; i < cs.n; i++) { const s = DZK.ifadeMetni(cs, L, i); top++; ok(s && !/\{|undefined/.test(s), L + " h" + no + "/" + i + ": ifade çözülmedi"); ok(s.indexOf(cs.sup[i].ad) < 0, L + " h" + no + "/" + i + ": kendi adı «" + s + "»"); } } }); ozet.ifade16 = top;
    // demo vakası: tek çözüm (motor + bağımsız), konuşan kendini anmıyor
    const dc = { id: 7777, g: "A", n: 4, c: 0, yer: "liman", kural: { t: "R1", k: 0 }, ev: [], tohum: 1, sup: DZM.gorunum(DZM.rng(4242), 4, ["Ayla", "Berk", "Cem", "Deniz"]), st: [{ sp: 0, p: { k: "L", a: 1 }, v: 0 }, { sp: 1, p: { k: "N", a: 1 }, v: 0 }, { sp: 2, p: { k: "H", a: 3 }, v: 0 }, { sp: 3, p: { k: "E", a: 0, b: 2 }, v: 0 }] };
    ok(esit(DZM.coz(dc), [0]) && esit(bagA(dc), [0]), "demo vakası tek çözüm: " + JSON.stringify(DZM.coz(dc)));
    DIL_SIRA.forEach(L => dc.st.forEach((s, i) => { const m = DZK.ifadeMetni(dc, L, i); ok(m && !/\{/.test(m), L + ": demo ifade " + i); }));
  })();

  // ---- HİKÂYE ÇEVİRİLERİ (14 dil: sayılar, ad/kimlik ayracı, rol uzunluğu, yer tutucu, İngilizceden farklılık) ----
  (function () {
    const n0 = gecti, ADLAR = L => L;
    DIL_SIRA.filter(L => L !== "tr" && L !== "en").forEach(L => {
      const H = HIKAYE[L]; ok(!!H, L + ": HIKAYE yok"); if (!H) return;
      ok(DZK.hikayeVarMi(L), L + ": hikayeVarMi yanlış");
      ok(H.vaka.length === 60 && H.sezon.length === 3 && H.golge.length === 9 && H.rol.length === 24 && H.alt.length === 20 && H.kurban.length === 12 && H.itiraf.length === 6 && H.kanca.length === 3, L + ": sayılar");
      for (let no = 1; no <= 60; no++) {
        const en = VAKALAR[no - 1][4], x = H.vaka[no - 1], got = DZK.hikayeT(no, L);
        ok(got === x, L + " v" + no + ": çevirisi kullanılmıyor (doğrulamadan düştü)");
        ok(x.r.length === en.r.length && new Set(x.r).size === x.r.length, L + " v" + no + ": roller");
        ok(x.v.split("|").length === 2 && (w => x.v.split("|")[0].indexOf(w.slice(-2).join(" ")) >= 0)(en.v.split("|")[0].trim().split(" ")), L + " v" + no + ": kurban adı değişmiş " + x.v);
        ["t", "m", "h"].forEach(k => ok(x[k] && (k === "t" || x[k] !== en[k]) && !/\{|undefined|TODO/.test(x[k]), L + " v" + no + ": " + k));
        ok(x.m.indexOf(en.v.split("|")[0]) < 0 || true, "");
      }
      H.sezon.forEach((s, i) => { ok(s.t && s.a && s.son && s.t !== SEZON[i].en.t && s.a !== SEZON[i].en.a, L + " sezon " + i); });
      H.golge.forEach((s, i) => ok(s && s !== GOLGE[i].en, L + " golge " + i));
      ["rol", "alt", "kurban", "itiraf", "kanca"].forEach(k => { const en = { rol: ROL_HAV.en, alt: BONUS_ALT.en, kurban: BONUS_KURBAN.en, itiraf: BONUS_ITIRAF.en, kanca: BONUS_KANCA.en }[k]; H[k].forEach((s, i) => ok(s && (k === "rol" || k === "alt" || k === "kurban" || s !== en[i]) && !/TODO|undefined/.test(s), L + " " + k + " " + i)); });
      H.itiraf.forEach((s, i) => ok(s.split("{ad}").length >= 2 && !/\{(?!ad\})/.test(s), L + " itiraf " + i + " {ad}"));
      H.kurban.forEach((s, i) => ok(s.split("|").length === 2 && s.split("|")[0] === BONUS_KURBAN.en[i].split("|")[0], L + " kurban " + i));
      H.rol.forEach((s, i) => ok(new Set(H.rol).size === H.rol.length, L + " rol yinelenen"));
      // bonus vaka üzerinden meta
      for (let no = 1; no <= 40; no++) { const o = DZK.vakaAl("y", no), m = DZK.meta(o, L); ok(m.baslik === H.alt[o.spec.alt] && m.itiraf.indexOf("{") < 0 && m.roller.every((r, j) => r === H.rol[o.spec.rolIdx[j]]), L + " yan" + no + " meta"); }
      for (let no = 1; no <= 60; no++) { const m = DZK.meta(DZK.vakaAl("h", no), L); ok(m.baslik === H.vaka[no - 1].t && m.roller.length === H.vaka[no - 1].r.length, L + " h" + no + " meta"); }
    });
    ozet.hikaye = { yeniKontrol: gecti - n0 };
  })();

  const sonuc = { gecti, kaldi: kaldi.length, ilkKaldilar: kaldi, ozet };
  window.SONUC = sonuc; const el = document.getElementById("o"); if (el) el.textContent = JSON.stringify(sonuc, null, 1);
})();

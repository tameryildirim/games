"use strict";
// Dedektif Zinciri · vaka kurucu (saf; DOM yok). Hikâye kaydı + motor → oynanabilir vaka ve metinler.
const DZK = (() => {
  const M = DZM;
  const YER_KEYS = Object.keys(YER);
  const STORY_N = VAKALAR.length; // 60

  function planOku(s) {
    const g = s[0], n = +s[1], m = /R(\d)(?::(\d))?/.exec(s);
    return { g, n, kural: g === "A" ? { t: m ? "R" + m[1] : "R1", k: m && m[2] ? +m[2] : 0 } : { t: g, k: 0 } };
  }
  // kurban adlarının hiçbir parçası şüpheli adı olarak kullanılmaz (Aylin kurban + Aylin şüpheli karışıklığı)
  const KURBAN_PARCA = new Set();
  VAKALAR.forEach(r => [r[3], r[4]].forEach(t => t.v.split("|")[0].split(" ").forEach(x => KURBAN_PARCA.add(x))));
  [BONUS_KURBAN.tr, BONUS_KURBAN.en].forEach(l => l.forEach(s => s.split("|")[0].split(" ").forEach(x => KURBAN_PARCA.add(x))));
  function adlar(id, n, ek) {
    if (ek) return ek.slice(0, n);
    const r = M.rng(M.hash(id, 4242));
    return M.shuffle(r, ISIMLER.filter(x => !KURBAN_PARCA.has(x))).slice(0, n);
  }
  function specHikaye(no) {
    const rec = VAKALAR[no - 1]; if (!rec) throw new Error("vaka yok: " + no);
    const p = planOku(rec[1]);
    return { tip: "h", no, id: no, g: p.g, n: p.n, k: rec[2], yer: rec[0], kural: p.kural, isimler: adlar(no, p.n, rec[3].ad), tohum: 1 };
  }
  function specBonus(num) {
    const id = 1000 + num, r = M.rng(M.hash(num, 777));
    const gr = r(), g = num <= 2 ? "A" : gr < .4 ? "A" : gr < .7 ? "B" : "C";
    let n = 4; const x = r();
    if (g === "A") n = num <= 4 ? 4 : num <= 14 ? (x < .55 ? 4 : 5) : (x < .35 ? 4 : x < .7 ? 5 : 6); else n = x < .6 ? 4 : 5;
    let kural = { t: g, k: 0 };
    if (g === "A") {
      const y = r();
      if (n === 4) kural = y < .5 ? { t: "R1", k: 0 } : y < .8 ? { t: "R2", k: 2 } : { t: "R3", k: 1 };
      else if (n === 5) kural = y < .3 ? { t: "R1", k: 0 } : y < .55 ? { t: "R2", k: 2 } : y < .8 ? { t: "R3", k: 1 + (r() < .5 ? 1 : 0) } : { t: "R4", k: 0 };
      else kural = y < .33 ? { t: "R2", k: 3 } : y < .66 ? { t: "R3", k: 2 + (r() < .5 ? 1 : 0) } : { t: "R4", k: 0 };
    }
    const yer = YER_KEYS[Math.floor(r() * YER_KEYS.length)], k = Math.floor(r() * n);
    const rolIdx = M.shuffle(r, Array.from({ length: ROL_HAV.tr.length }, (_, i) => i)).slice(0, n);
    return { tip: "y", no: num, id, g, n, k, yer, kural, isimler: adlar(id, n), tohum: 1, rolIdx, alt: Math.floor(r() * BONUS_ALT.tr.length), kurban: Math.floor(r() * BONUS_KURBAN.tr.length), itiraf: Math.floor(r() * BONUS_ITIRAF.tr.length), kanca: Math.floor(r() * BONUS_KANCA.tr.length) };
  }
  const ifadeMetni = (cs, lang, i) => sunum(cs, lang, "st", i);
  const onbellek = new Map();
  function vakaAl(tip, no) {
    const key = tip + no; if (onbellek.has(key)) return onbellek.get(key);
    const spec = tip === "h" ? specHikaye(no) : specBonus(no);
    let cs = null, hata = null;
    for (let tz = 1; tz <= 6 && !cs; tz++) { try { cs = M.uret(Object.assign({}, spec, { tohum: tz })); spec.tohum = tz; } catch (e) { hata = e; } }
    if (!cs) throw hata || new Error("vaka üretilemedi " + key);
    // aynı cümle iki şüpheliden duyulmasın: yalnız söz kalıbı (v) değiştirilir; mantık aynı kalır
    { const gor = new Set(); for (let i = 0; i < cs.st.length; i++) { let kt = 0; const anahtar = () => ifadeMetni(cs, "tr", i) + "|" + ifadeMetni(cs, "en", i); while (gor.has(anahtar()) && kt < 3) { cs.st[i].v = (cs.st[i].v + 1) % 3; kt++; } gor.add(anahtar()); } }
    const o = { spec, cs, tip, no, id: spec.id };
    onbellek.set(key, o); return o;
  }

  // ---------- metinler ----------
  const dl = lang => (DIL[lang] || DIL.en);
  const dget = (lang, ...yol) => { let a = dl(lang), b = DIL.en; for (const k of yol) { a = a == null ? a : a[k]; b = b == null ? b : b[k]; } return a != null ? a : b; };
  // ---------- hikâye metni çözümleme: tr/en vakalar.js'te, diğer 14 dil HIKAYE.<kod> içinde; eksik/bozuk kayıt İngilizceye düşer ----------
  const HK = lang => (lang === "tr" || lang === "en") ? null : (HIKAYE[lang] || null);
  const dolu = s => typeof s === "string" && s.length > 0;
  function hikayeT(no, lang) {
    const rec = VAKALAR[no - 1]; if (lang === "tr") return rec[3];
    const H = HK(lang), x = H && Array.isArray(H.vaka) ? H.vaka[no - 1] : null;
    return x && dolu(x.t) && dolu(x.v) && x.v.indexOf("|") > 0 && dolu(x.m) && dolu(x.h) && Array.isArray(x.r) && x.r.length === rec[4].r.length && x.r.every(dolu) ? x : rec[4];
  }
  function bonusL(lang) {
    const L = lang === "tr" ? "tr" : "en", H = HK(lang), p = (k, tab) => (H && Array.isArray(H[k]) && H[k].length === tab[L].length && H[k].every(dolu)) ? H[k] : tab[L];
    return { rol: p("rol", ROL_HAV), alt: p("alt", BONUS_ALT), kurban: p("kurban", BONUS_KURBAN), itiraf: p("itiraf", BONUS_ITIRAF), kanca: p("kanca", BONUS_KANCA) };
  }
  function sezonMetni(i, lang) {
    const s = SEZON[i]; if (lang === "tr") return { t: s.tr.t, a: s.tr.a, son: s.son.tr };
    const H = HK(lang), x = H && Array.isArray(H.sezon) ? H.sezon[i] : null;
    return x && dolu(x.t) && dolu(x.a) && dolu(x.son) ? x : { t: s.en.t, a: s.en.a, son: s.son.en };
  }
  function golgeMetni(i, lang) {
    const g = GOLGE[i]; if (lang === "tr") return g.tr;
    const H = HK(lang); return H && Array.isArray(H.golge) && dolu(H.golge[i]) ? H.golge[i] : g.en;
  }
  const hikayeVarMi = lang => lang === "tr" || lang === "en" || !!(HK(lang) && Array.isArray(HK(lang).vaka) && HK(lang).vaka.length === VAKALAR.length);
  function meta(o, lang) {
    const sp = o.spec;
    if (sp.tip === "h") {
      const t = hikayeT(sp.no, lang), [kad, kim] = t.v.split("|");
      return { baslik: t.t, kurban: kad, kurbanKim: kim, roller: t.r, itiraf: t.m, kanca: t.h };
    }
    const B = bonusL(lang), [kad, kim] = B.kurban[sp.kurban].split("|"), s = o.cs.sup[o.cs.c].ad;
    return { baslik: B.alt[sp.alt], kurban: kad, kurbanKim: kim, roller: sp.rolIdx.map(i => B.rol[i]), itiraf: B.itiraf[sp.itiraf].split("{ad}").join(s), kanca: B.kanca[sp.kanca] };
  }
  const yerAdi = (yer, i, lang) => { if (lang === "tr") return YER[yer].tr[i]; const l = DIL[lang]; return l && l.yer && l.yer[yer] ? l.yer[yer][i] : YER[yer].en[i]; };
  const yerDe = (yer, i, lang) => lang === "tr" ? YER_DE_TR[yer][i] : doldur(dget(lang, "yerIn"), { r: yerAdi(yer, i, lang) });
  const doldur = (s, o) => { for (const k in o) s = s.split("{" + k + "}").join(o[k]); return s; };
  const ad = (cs, i) => cs.sup[i].ad;
  const meK = (lang, k) => ((dl(lang).C || {}).me || {})[k] || DIL.en.C.me[k];

  function kuralMetni(cs, lang) {
    if (cs.g === "A") return doldur(dget(lang, "A", "kural", cs.kural.t), { k: cs.kural.k });
    if (cs.g === "B") return doldur(dget(lang, "B", "kural"), { t: cs.saat[cs.ts], r: yerDe(cs.yer, cs.rs, lang) });
    return dget(lang, "C", "kural");
  }
  function sunum(cs, lang, kind, i) {
    // kind: "st" | "ev"
    const v = (kind === "st" ? cs.st[i] : cs.ev[i]);
    if (cs.g === "A") {
      if (kind === "ev") { const arr = dget(lang, "A", "ob", v.k); return arr[v.a]; }
      const p = v.p, key = p.k === "A" && p.a === v.sp ? "A0" : p.k === "N" && p.a === v.sp ? "N0" : p.k, arr = dget(lang, "A", "st", key);
      return doldur(arr[v.v % arr.length], { a: p.a != null ? ad(cs, p.a) : "", b: p.b != null ? ad(cs, p.b) : "" });
    }
    if (cs.g === "B") {
      if (kind === "st") { const arr = dget(lang, "B", "claim"); return doldur(arr[v.v % arr.length], { t: cs.saat[v.t], r: yerDe(cs.yer, v.r, lang) }); }
      const arr = dget(lang, "B", v.k);
      return doldur(arr[v.v % arr.length], { t: cs.saat[v.t], a: ad(cs, v.i), b: v.j != null ? ad(cs, v.j) : "", r: v.r != null ? yerDe(cs.yer, v.r, lang) : "" });
    }
    // C
    const n = cs.n, P = n, D = n + 1, p = kind === "st" ? v.p : v, a = p.a, b = p.b;
    let key, who;
    if (p.k === "B") { if (b === P) { key = "Bp"; who = a; } else if (a === P) { key = "pB"; who = b; } else if (b === D) { key = "Bd"; who = a; } else if (a === D) { key = "dB"; who = b; } else key = "B"; }
    else { if (b === P) { key = "Zp"; who = a; } else if (a === P) { key = "pZ"; who = b; } else if (b === D) { key = "Zd"; who = a; } else if (a === D) { key = "dZ"; who = b; } else key = "Z"; }
    // ifade veren kişi olayın öznesiyse kendinden 1. tekil kişiyle söz eder (üçüncü kişi gibi kendi adını anmaz)
    let arr = dget(lang, "C", key), tpl = { a: who != null ? ad(cs, who) : ad(cs, a), b: b != null && who == null ? ad(cs, b) : "" };
    if (kind === "st") {
      if (who != null) { if (who === v.sp) arr = meK(lang, key); }
      else if (a === v.sp) { arr = meK(lang, key + "_a"); tpl = { b: ad(cs, b) }; }
      else if (b === v.sp) { arr = meK(lang, key + "_b"); tpl = { a: ad(cs, a) }; }
    }
    const txt = doldur(arr[v.v % arr.length], tpl);
    return kind === "ev" ? dget(lang, "C", "kaynak")[v.v % 3] + ": " + txt : txt;
  }
  const delilMetni = (cs, lang, j) => sunum(cs, lang, "ev", j);
  const delilTipi = (cs, j) => cs.g === "A" ? "nesne" : cs.g === "B" ? (cs.ev[j].k === "J" ? "mekan" : "zaman") : "zaman";
  const olayAdi = (cs, e, lang) => e < cs.n ? ad(cs, e) : (e === cs.n ? dget(lang, "C", "etkP") : dget(lang, "C", "etkD"));

  // ---------- günlük akış (saf) ----------
  function gunKey(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function gunFarki(a, b) { // b - a (gün), iki "YYYY-MM-DD"
    const pa = a.split("-").map(Number), pb = b.split("-").map(Number);
    return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
  }
  const RUTBE_ESIK = [0, 30, 80, 160, 300, 500, 800];
  const rutbeNo = xp => { let r = 0; RUTBE_ESIK.forEach((e, i) => { if (xp >= e) r = i; }); return r; };
  return { hikayeT, bonusL, sezonMetni, golgeMetni, hikayeVarMi, planOku, specHikaye, specBonus, vakaAl, meta, yerAdi, yerDe, kuralMetni, ifadeMetni, delilMetni, delilTipi, olayAdi, gunKey, gunFarki, rutbeNo, RUTBE_ESIK, STORY_N, YER_KEYS, dget };
})();
if (typeof module !== "undefined") module.exports = DZK;

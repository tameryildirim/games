// Koloni Gecesi · 16 dilde metin eksiksizliği ve yer tutucu uyumu. Oyun sayfasında (index.html) çalıştırılır; ifade bir JSON döndürür.
(() => {
  const KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"], ATLA = new Set(["nasilMetni"]);
  const yt = s => (String(s).match(/\{\w+\}/g) || []).sort().join("|");
  const rapor = { diller: KODLAR.length, eksik: [], tip: [], yerTutucu: [], bos: [], uzunluk: [], aynıTr: {}, anahtarSayisi: {} };
  function say(o) { let n = 0; (function g(x) { if (typeof x === "string") n++; else if (x && typeof x === "object") Object.keys(x).forEach(k => g(x[k])); })(o); return n; }
  function karsilastir(kod, yol, a, b) {   // a = tr (referans), b = dil
    if (typeof a === "string") {
      if (typeof b !== "string") { rapor.tip.push(kod + ":" + yol); return; }
      if (!b.trim()) rapor.bos.push(kod + ":" + yol);
      if (yt(a) !== yt(b)) rapor.yerTutucu.push(kod + ":" + yol + " tr=" + yt(a) + " dil=" + yt(b));
      if (kod !== "tr" && kod !== "en" && a === b && a.length > 12) rapor.aynıTr[kod] = (rapor.aynıTr[kod] || 0) + 1;
    } else if (Array.isArray(a)) {
      if (!Array.isArray(b)) { rapor.tip.push(kod + ":" + yol); return; }
      if (a.length !== b.length) rapor.uzunluk.push(kod + ":" + yol + " " + a.length + "≠" + b.length);
      a.forEach((x, i) => karsilastir(kod, yol + "[" + i + "]", x, b[i]));
    } else if (a && typeof a === "object") {
      if (!b || typeof b !== "object") { rapor.tip.push(kod + ":" + yol); return; }
      Object.keys(a).forEach(k => { if (!(k in b)) rapor.eksik.push(kod + ":" + yol + "." + k); else karsilastir(kod, yol + "." + k, a[k], b[k]); });
    }
  }
  KODLAR.forEach(kod => {
    const d = DIL[kod]; if (!d) { rapor.eksik.push(kod + ":(dil yok)"); return; }
    rapor.anahtarSayisi[kod] = say(d);
    Object.keys(DIL.tr).forEach(k => { if (ATLA.has(k)) return; if (!(k in d)) rapor.eksik.push(kod + ":" + k); else karsilastir(kod, k, DIL.tr[k], d[k]); });
  });
  // a[0] kartlarda doğru cevap: her dilde 3 seçenek
  KODLAR.forEach(kod => { const k = DIL[kod].kartlar; if (!k) return; Object.keys(DIL.tr.kartlar).forEach(id => { if (!k[id] || !Array.isArray(k[id].a) || k[id].a.length !== 3) rapor.uzunluk.push(kod + ":kartlar." + id + ".a"); }); });
  rapor.tamam = !rapor.eksik.length && !rapor.tip.length && !rapor.yerTutucu.length && !rapor.bos.length && !rapor.uzunluk.length;
  const kisalt = l => l.length > 12 ? l.slice(0, 12).concat(["… +" + (l.length - 12)]) : l;
  ["eksik", "tip", "yerTutucu", "bos", "uzunluk"].forEach(k => { rapor[k] = kisalt(rapor[k]); });
  return JSON.stringify(rapor);
})()

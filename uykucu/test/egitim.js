"use strict";
// Uykucu · eğitim katmanı (Aşama 3) testleri (test/egitim.html): dil/egitim.js bütünlüğü.
(function () {
  const sonuclar = [];
  const TEST = window.TEST = { bitti: false, gecen: 0, toplam: 0, hatalar: [] };
  function dene(ad, f) {
    TEST.toplam++;
    let ok = false, not = "";
    try { const r = f(); ok = r === true || (r && r.ok === true); not = r && r.not ? r.not : ""; }
    catch (e) { ok = false; not = "istisna: " + (e && e.message); }
    if (ok) TEST.gecen++; else TEST.hatalar.push(ad + " — " + not);
    sonuclar.push({ ad, ok, not });
  }
  const KART = ["yastik", "tektas", "mobilya", "sifre", "yun", "kutular", "golge", "kanepe", "yercekimi", "balik", "uyku", "kedi", "ay"];
  const ALAN = ["baslik", "metin", "hayat", "soru", "s1", "s2", "s3"];
  const EK = ["cek.kolayGorunum", "cek.ogretmen", "egt.ruyalar", "egt.kez", "egt.enaz", "egt.konus", "egt.israr", "egt.son14", "r.kanepe.ipucu"];
  const anahtarlar = KART.flatMap(k => ALAN.map(a => "kart." + k + "." + a)).concat(EK);
  const yer = s => (String(s).match(/\{[a-z]+\}/g) || []).sort().join(",");
  dene("anahtar sayısı 13×7+9 = 100", () => anahtarlar.length === 100);
  DIL_SIRA.forEach(dl => {
    dene(dl + ": 100 anahtarın hepsi var ve boş değil", () => { const yok = anahtarlar.filter(a => !(DILLER[dl] && typeof DILLER[dl][a] === "string" && DILLER[dl][a].trim())); return { ok: !yok.length, not: yok.slice(0, 5).join(" ") }; });
    dene(dl + ": yer tutucular Türkçe ile eşit", () => { const kot = anahtarlar.filter(a => yer(DILLER[dl][a]) !== yer(DILLER.tr[a])); return { ok: !kot.length, not: kot.join(" ") }; });
    dene(dl + ": her kartın 3 seçeneği birbirinden farklı", () => { const kot = KART.filter(k => new Set([1, 2, 3].map(i => DILLER[dl]["kart." + k + ".s" + i])).size !== 3); return { ok: !kot.length, not: kot.join(" ") }; });
    dene(dl + ": ipucu satırında ✓ işareti (renk körü)", () => DILLER[dl]["r.kanepe.ipucu"].includes("✓"));
    if (dl !== "tr") dene(dl + ": kart metinleri Türkçeden farklı (çevrilmiş)", () => { const ayni = KART.filter(k => DILLER[dl]["kart." + k + ".metin"] === DILLER.tr["kart." + k + ".metin"]); return { ok: !ayni.length, not: ayni.join(" ") }; });
  });
  dene("kart başlığı en çok 40 harf (dar ekranda pencere başlığı)", () => { const kot = []; DIL_SIRA.forEach(dl => KART.forEach(k => { if ([...DILLER[dl]["kart." + k + ".baslik"]].length > 40) kot.push(dl + ":" + k); })); return { ok: !kot.length, not: kot.join(" ") }; });
  const el = document.getElementById("sonuc");
  const satir = s => "<div class='" + (s.ok ? "gecti" : "kaldi") + "'>" + (s.ok ? "✓ " : "✗ ") + s.ad + (s.ok || !s.not ? "" : " — " + String(s.not).replace(/</g, "&lt;")) + "</div>";
  el.innerHTML = "<h2>" + TEST.gecen + " / " + TEST.toplam + " geçti</h2>" + sonuclar.map(satir).join("");
  TEST.bitti = true;
})();

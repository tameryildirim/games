"use strict";
// Bukalemun · ses (BKSES). WebAudio; bağlam yalnız ilk kullanıcı girişinden sonra açılır. Arka plan müziği yok:
// müzik dokunuş ve isabet olaylarından doğar (her dokunuş bir basamak yükselir, isabet akoru çözer, seri uzadıkça katman eklenir).
const BKSES = (() => {
  const DIZI = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
  const KALIP = [3, 5, 4, 2, 3, 5, 6, 4];
  // saf işlevler (test edilir)
  const tabanIndeks = seri => (seri <= 6 ? Math.max(0, seri - 1) : KALIP[(seri - 7) % 8]);
  const basamak = (seri, sayi) => DIZI[Math.min(9, tabanIndeks(seri) + Math.max(1, sayi) - 1)];
  const nota = seri => DIZI[tabanIndeks(seri)] * 2;

  let ac = null, izin = false, acik = () => true;
  function ctx() {
    if (!izin || !acik()) return null;
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === "suspended") { try { ac.resume().catch(() => {}); } catch (e) {} }
    return ac;
  }
  function ton(f, d, tip, v, kay, gecikme) {
    const a = ctx(); if (!a) return;
    try {
      const o = a.createOscillator(), g = a.createGain(), n = a.currentTime + (gecikme || 0);
      o.type = tip || "triangle"; o.frequency.setValueAtTime(f, n); if (kay) o.frequency.linearRampToValueAtTime(kay, n + d);
      g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(v || .06, n + .008); g.gain.exponentialRampToValueAtTime(.0001, n + d);
      o.connect(g); g.connect(a.destination); o.start(n); o.stop(n + d + .03);
    } catch (e) { /* ses hatası oyunu durdurmaz */ }
  }
  const dizi = (l, ad, tip, v) => l.forEach((f, i) => ton(f, ad || .13, tip || "triangle", v || .06, 0, i * (ad || .13) * .8));
  const S = {
    dokun(seri, sayi) { ton(basamak(seri + 1, sayi), .09, "triangle", .07); },
    isabet(seri) {
      const f = nota(seri); ton(f, .2, "triangle", .08);
      if (seri >= 5) ton(f / 4, .24, "sine", .08);
      if (seri >= 10) ton(f * 1.5, .18, "triangle", .03);
      if (seri >= 15) { ton(f * 1.25, .07, "triangle", .035, 0, .07); ton(f * 1.5, .07, "triangle", .035, 0, .13); }
      if (seri >= 20) ton(f * 2, .05, "sine", .03, 0, .04);
    },
    altin() { ton(1047, .1, "triangle", .06, 0, .05); ton(1568, .16, "triangle", .06, 0, .13); },
    carpan() { dizi([523, 659, 784], .09); },
    iska() { ton(170, .22, "sawtooth", .06, 90); },
    yaprak() { ton(420, .25, "sine", .04, 180, .12); },
    yaprakGeri() { dizi([523, 659, 880], .11); },
    ters() { ton(600, .12, "triangle", .05, 300); ton(300, .14, "triangle", .05, 600, .12); },
    buyume() { dizi([392, 523, 659, 784], .08); },
    esik() { dizi([784, 1047], .1); },
    zafer() { dizi([523, 659, 784, 1047, 1319], .13); },
    yenilgi() { dizi([392, 330, 262, 196], .16, "triangle", .05); },
    rozet() { dizi([784, 988, 1175, 1568], .1); },
    tik() { ton(700, .04, "triangle", .04); },
    ok() { ton(520, .06, "triangle", .05); ton(780, .08, "triangle", .05, 0, .055); }
  };
  const cal = (ad, a, b) => { try { if (S[ad]) S[ad](a, b); } catch (e) { /* sessiz */ } };
  return { DIZI, KALIP, tabanIndeks, basamak, nota, cal,
    izinVer() { izin = true; }, acikMi(f) { acik = f; } };
})();
if (typeof module !== "undefined" && module.exports) module.exports = BKSES;

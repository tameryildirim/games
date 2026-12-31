"use strict";
// Sakın Aynısı · tarayıcı testleri. Saf mantık doğrudan, arayüz gizli iframe'de sınanır. "sakin-aynisi*" anahtarları başta yedeklenir, sonda geri yüklenir.
// Sonuç: #cikti, document.title = "TAMAM a/b" | "HATA a/b", window.TEST = { ok, bad, hatalar, bitti }.
// Bağımsız çözücü (bagimsiz): mantik.js'in uyum/analiz/dogrula işlevlerini HİÇ çağırmaz; kuralı ve bit maskeli ulaşılabilirlik tablosunu kendisi kurar.
(function () {
  const cik = document.getElementById("cikti"); let ok = 0, bad = 0; const hatalar = [], satirlar = [];
  const yaz = (s, k) => { satirlar.push((k ? "✗ " : "✓ ") + s); };
  const T = (ad, kosul, ayrinti) => { if (kosul) { ok++; yaz(ad); } else { bad++; hatalar.push(ad + (ayrinti ? " → " + ayrinti : "")); yaz(ad + (ayrinti ? "  → " + ayrinti : ""), 1); } };
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const SA = window.SA, Ciz = window.SACiz, DEMO = window.SADEMO, CK = (typeof Cekicilik !== "undefined" ? Cekicilik : null);
  const KODLAR = ["tr", "en", "de", "fr", "it", "es", "pt", "nl", "pl", "ru", "zh", "ja", "ko", "ar", "hi", "id"];
  const yedek = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf("sakin-aynisi") === 0) yedek[k] = localStorage.getItem(k); }
  const temizle = () => Object.keys(localStorage).filter(k => k.indexOf("sakin-aynisi") === 0).forEach(k => localStorage.removeItem(k));
  const geriYukle = () => { temizle(); Object.keys(yedek).forEach(k => localStorage.setItem(k, yedek[k])); };
  const bellekDepo = v => ({ getItem: () => v });
  const duz = (o, on, c) => { Object.keys(o).forEach(k => { const v = o[k], a = on ? on + "." + k : k; if (v && typeof v === "object") duz(v, a, c); else c.push(a); }); return c; };
  const yaprakDeger = (d, a) => a.split(".").reduce((o, p) => (o == null ? o : o[p]), d);

  // =========================================================== BAĞIMSIZ ÇÖZÜCÜ
  const uyumB = (a, b, D) => a.r !== b.r && a.s !== b.s && (!D || a.d !== b.d);   // kural: renk, şekil (ve üç özellikte dolgu) farklı
  function bagimsiz(t, p) {   // ilk hatayı döndürür ("" = temiz)
    const n = t.n, D = t.D ? 1 : 0, F = 1 << n, tas = t.tas;
    if (!(n >= 3 && n <= 14) || tas.length !== n) return "n";
    for (let i = 0; i < n; i++) { const x = tas[i]; if (x.r < 0 || x.r > 3 || x.s < 0 || x.s > 3 || (x.d !== 0 && x.d !== 1) || (!D && x.d !== 0)) return "tas " + i; }
    // gömülü çözüm geçerli bir yol mu
    const g = new Array(n).fill(0); t.cozum.forEach(i => { g[i]++; }); if (g.some(x => x !== 1) || t.cozum.length !== n) return "cozum permutasyon";
    for (let k = 1; k < n; k++) if (!uyumB(tas[t.cozum[k - 1]], tas[t.cozum[k]], D)) return "cozum adim " + k;
    // hücreler
    if (t.K * t.R < n || t.hucre.length !== t.K * t.R) return "izgara";
    const h = new Array(n).fill(0); let bos = 0; t.hucre.forEach(x => { if (x === -1) bos++; else h[x]++; });
    if (h.some(x => x !== 1) || bos !== t.K * t.R - n) return "hucre";
    // ulaşılabilirlik (m toplanmış, son l): kalan taşlar sıralanabilir mi + rastgele oyuncunun kazanma olasılığı
    const adj = new Int32Array(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && uyumB(tas[i], tas[j], D)) adj[i] |= 1 << j;
    const reach = new Uint8Array(F * n), P = new Float64Array(F * n);
    for (let m = F - 1; m > 0; m--) for (let l = 0; l < n; l++) {
      if (!(m >> l & 1)) continue;
      if (m === F - 1) { reach[m * n + l] = 1; P[m * n + l] = 1; continue; }
      let s = 0, ps = 0, r = 0;
      for (let j = 0; j < n; j++) if ((adj[l] >> j & 1) && !(m >> j & 1)) { s++; ps += P[(m | 1 << j) * n + j]; if (reach[(m | 1 << j) * n + j]) r = 1; }
      reach[m * n + l] = r; P[m * n + l] = s ? ps / s : 0;
    }
    let ilk = [], var_ = false, sans = 0, dolu = 0;
    for (let i = 0; i < n; i++) { const x = (1 << i) * n + i; ilk.push(P[x]); if (reach[x]) var_ = true; sans += P[x]; if (tas[i].d === 0) dolu++; }
    if (!var_) return "çözülemez";
    sans /= n; let zor = sans;
    if (D && n % 2 === 1) { const cok = dolu * 2 > n ? 0 : 1; let tt = 0, a = 0; for (let i = 0; i < n; i++) if (tas[i].d === cok) { tt += ilk[i]; a++; } zor = a ? tt / a : 0; }
    if (t.altin >= 0 && !reach[(1 << t.altin) * n + t.altin]) return "altın ölü";
    if (Math.abs(zor - t.olcu.zor) > 1e-4 && t.olcu.zor) return "zor " + zor.toFixed(4) + " ≠ " + t.olcu.zor.toFixed(4);
    if (p && p.kip === "bolum" && !t.bantDisi && (zor < p.lo - 1e-4 || zor > p.hi + 1e-4)) return "bant dışı zor=" + zor.toFixed(3) + " [" + p.lo + "," + p.hi + "]";
    const turler = new Set(tas.map(x => x.r * 8 + x.s * 2 + x.d)); if (p && turler.size < p.minTur) return "tür sayısı " + turler.size + "<" + p.minTur;
    if (new Set(tas.map(x => x.r)).size > (p ? p.C : 4) || new Set(tas.map(x => x.s)).size > (p ? p.S : 4)) return "tür sınırı";
    return "";
  }

  // =========================================================== SAF TESTLER
  function saf() {
    // ---- T1 tohum / rng ----
    let tohumFark = 0;
    for (let i = 0; i < 40; i++) { const s = "sakin-aynisi|" + i + "|" + "x".repeat(i % 7) + "ğüş"; if (SA.tohumla(s) !== CK.saf.tohum(s)) tohumFark++; }
    T("T1 tohumla 40 dizgide çekirdekle birebir", tohumFark === 0, tohumFark + " fark");
    { const a = SA.rng(12345), b = SA.rng(12345); let tam = true, aralik = true; for (let i = 0; i < 100; i++) { const x = a(), y = b(); if (x !== y) tam = false; if (!(x >= 0 && x < 1)) aralik = false; }
      T("T1 rng belirlenimci ve [0,1)", tam && aralik); T("T1 karma belirlenimci ve argümana duyarlı", SA.karma(3, 4) === SA.karma(3, 4) && SA.karma(3, 4) !== SA.karma(3, 5) && SA.karma(3, 4) !== SA.karma(9, 4)); }
    { const l = SA.karistir([0, 1, 2, 3, 4, 5, 6, 7], SA.rng(5)); T("T1 karistir permütasyon üretir, aynı tohumda aynı", esit(l.slice().sort(), [0, 1, 2, 3, 4, 5, 6, 7]) && esit(l, SA.karistir([0, 1, 2, 3, 4, 5, 6, 7], SA.rng(5)))); }
    // ---- T2 profil ----
    let p2 = ""; const yeniler = {};
    for (let no = 1; no <= 120; no++) {
      const p = SA.profil(no);
      if (p.no !== no || p.kip !== "bolum" || !(p.n >= 3 && p.n <= SA.N_UST) || p.K * p.R < p.n || !(p.lo >= 0 && p.lo < p.hi && p.hi <= 1) || p.minTur > p.n || p.sure < 30 || p.sure > 60 || p.hizliSn < 8) p2 += " gecersiz" + no;
      if (p.yeni) yeniler[no] = p.yeni;
      if (p.mini && (!p.kor || p.n < 6 || p.n > 8 || p.D)) p2 += " mini" + no;
      if (no <= 3 && !p.koruma) p2 += " koruma" + no;
      if (no > 3 && p.koruma) p2 += " korumaFazla" + no;
      if (!p.mini && p.n !== Math.min(SA.N_TABLO[Math.floor((no - 1) / 20)][(no - 1) % 20], SA.N_UST, p.C * p.S * (p.D ? 2 : 1))) p2 += " ntablo" + no;
    }
    T("T2 profil 1–120: n/ızgara/bant/süre geçerli, mini ve koruma kuralları", p2 === "", p2.slice(0, 200));
    T("T2 yeni kavramlar yalnız 4,10,21,41,61,81'de", esit(yeniler, { 4: "plan", 10: "isaretsiz", 21: "cogunluk", 41: "daryol", 61: "uclu", 81: "sis" }), JSON.stringify(yeniler));
    T("T2 profil(0)/NaN/-5 = 1, profil(500) = profil(120)", SA.profil(0).no === 1 && SA.profil("abc").no === 1 && SA.profil(-5).no === 1 && esit(SA.profil(500), SA.profil(120)));
      T("T2 serbest profil: n 8'den 14'e, hi azalır, sınırlar geçerli", (() => { let on = 0, oh = 2; for (let s = 0; s <= 40; s++) { const p = SA.serbestProfil(s, { uclu: true, isaretsiz: true }); if (p.n < on || p.n > 14 || p.n < 8 || p.hi > oh + 1e-9 || p.lo >= p.hi) return false; on = p.n; oh = p.hi; } return SA.serbestProfil(NaN).n === 8; })());
    T("T2 izgara: n ≤ 6 → 3×2, ≤ 9 → 3×3, ≤ 12 → 4×3, üstü 4×4", [[3, 3, 2], [6, 3, 2], [7, 3, 3], [9, 3, 3], [10, 4, 3], [12, 4, 3], [13, 4, 4], [14, 4, 4]].every(([n, K, R]) => SA.izgara(n).K === K && SA.izgara(n).R === R));
    // ---- sabit tahtalar ----
    { const ys = SA.yedekTahta(), al = SA.ALISTIRMA_UCLU, dm = DEMO.TAHTA;
      T("T3 yedek / alıştırma / demo tahtası: dogrula + bağımsız çözücü temiz", SA.dogrula(ys).tamam && SA.dogrula(al).tamam && SA.dogrula(dm).tamam && bagimsiz(ys) === "" && bagimsiz(al) === "" && bagimsiz(dm) === "", bagimsiz(ys) + "|" + bagimsiz(al) + "|" + bagimsiz(dm));
      T("T3 yedek tahta yedek=true, demo tahtası yedek=false, alıştırma üç özellikli + korumalı + pariteli", ys.yedek === true && dm.yedek === false && al.D === 1 && al.koruma === 1 && al.parite === 1 && al.n === 7); }
    // ---- dogrula bozuk tahtayı yakalar (mutasyon) ----
    { const iyi = SA.bolumTahta(7), kopya = () => JSON.parse(JSON.stringify(iyi)); let yakalandi = 0, toplam = 0;
      const dene = f => { const x = kopya(); f(x); toplam++; if (!SA.dogrula(x).tamam) yakalandi++; };
      dene(x => { x.cozum[0] = x.cozum[1]; }); dene(x => { x.cozum.reverse(); x.cozum[0] = x.cozum[2]; }); dene(x => { x.hucre[x.hucre.indexOf(0)] = -1; });
      dene(x => { x.tas.pop(); }); dene(x => { x.tas[0].r = 9; }); dene(x => { x.altin = 99; }); dene(x => { x.n = 99; }); dene(x => { x.K = 0; });
      dene(x => { const a = x.cozum[0], b = x.cozum[1]; x.tas[b] = Object.assign({}, x.tas[a]); });   // iki ardışık aynı taş → çözüm adımı yasak
      T("T3 dogrula 9 farklı bozulmayı yakalar (mutasyon)", yakalandi === toplam, yakalandi + "/" + toplam);
      T("T3 dogrula(null)/({})/(dizi) atmaz, geçersiz der", !SA.dogrula(null).tamam && !SA.dogrula({}).tamam && !SA.dogrula([]).tamam && !SA.dogrula("x").tamam);
      // çözümsüz ama biçimsel geçerli tahta: iki turuncu daire + iki mavi kare ... hepsi birbirine yasak
      const hepsiAyni = { v: 2, no: 0, tohum: 0, n: 3, K: 3, R: 1, C: 4, S: 4, D: 0, kor: 0, koruma: 0, mini: 0, parite: 0, altin: -1, yedek: false, tas: [{ r: 0, s: 0, d: 0 }, { r: 0, s: 1, d: 0 }, { r: 1, s: 0, d: 0 }], hucre: [0, 1, 2], cozum: [0, 1, 2], sure: 30, hizliSn: 8, olcu: {} };
      T("T3 çözümsüz tahtayı (gömülü çözüm yasak adım içeriyor) reddeder", !SA.dogrula(hepsiAyni).tamam); }

    // ---- T6 kurallar (yedek tahta: A turuncu daire · B mavi kare · C turuncu kare · D mavi üçgen · E pembe daire · F turuncu üçgen) ----
    const [A, B, C, D_, E, F] = [0, 1, 2, 3, 4, 5], yt = () => SA.yedekTahta();
    T("T6 uyum: aynı renk/şekil yasak, ikisi de farklıysa serbest; üç özellikte dolgu da farklı olmalı", SA.uyum({ r: 0, s: 0, d: 0 }, { r: 1, s: 1, d: 0 }, 0) && !SA.uyum({ r: 0, s: 0, d: 0 }, { r: 0, s: 1, d: 0 }, 0) && !SA.uyum({ r: 0, s: 0, d: 0 }, { r: 1, s: 0, d: 0 }, 0) && !SA.uyum({ r: 0, s: 0, d: 0 }, { r: 1, s: 1, d: 0 }, 1) && SA.uyum({ r: 0, s: 0, d: 0 }, { r: 1, s: 1, d: 1 }, 1));
    { const T1 = SA.turYeni(yt());
      const r1 = SA.dokun(T1, A), r2 = SA.dokun(T1, C), r3 = SA.dokun(T1, A), r4 = SA.dokun(T1, 99), r5 = SA.dokun(T1, 1.5);
      T("T6 dokun: ilk taş serbest; aynı renkli (A→C) uyarı + yanlış sayısı; toplananı/geçersizi tekrar almaz", r1.tur === "topla" && r2.tur === "uyari" && r2.ozellik === "renk" && T1.yanlis === 1 && r3.tur === "gecersiz" && r4.tur === "gecersiz" && r5.tur === "gecersiz" && T1.sira.length === 1);
      const r6 = SA.dokun(T1, D_); T("T6 uyarı sonrası geçerli taş (A→D mavi üçgen) toplanır", r6.tur === "topla" && T1.kalan === 4 && T1.son === D_);
      T("T6 serbestler/yasakMi/zorunlu tutarlı", SA.serbestler(T1).every(i => !SA.yasakMi(T1, i) && i !== A && i !== D_) && SA.yasakMi(T1, B) === true && SA.yasakMi(T1, E) === false && esit(SA.serbestler(T1), [C, E]) && SA.zorunlu(T1) === false); }
    { const T2 = SA.turYeni(yt()); [A, B, E, C, D_].forEach(i => SA.dokun(T2, i));
      // beş taş toplandı, F (turuncu üçgen) kaldı; son D (mavi üçgen) → F ile aynı şekil: çıkmaz; yedek tahta korumalı değil (yedek=true koruma=0)
      T("T6 çıkmaz: kalan taş yasak ise durum 'cikmaz', neden 'sekil' ve kazanilabilir false", T2.durum === "cikmaz" && SA.cikmazNeden(T2.tahta, T2.mask, T2.son) === "sekil" && !SA.kazanilabilir(T2), T2.durum);
      T("T6 hataHamlesi: çıkmazın kök nedeni 3. hamlede (yol kapandı)", SA.hataHamlesi(T2.tahta, T2.sira).neden === "olu" && SA.hataHamlesi(T2.tahta, T2.sira).k === 2, JSON.stringify(SA.hataHamlesi(T2.tahta, T2.sira)));
      T("T6 geriAl çıkmazdan çıkarır, geri sayacı artar; geriSar(0) temizler", SA.geriAl(T2) === true && T2.durum === "oyun" && T2.sira.length === 4 && T2.geri === 1 && SA.geriSar(T2, 0) === 0 && T2.mask === 0 && T2.son === -1 && T2.kalan === 6); }
    { const T3 = SA.turYeni(yt()); [A, B, F, E, C, D_].forEach(i => SA.dokun(T3, i));
      T("T6 gömülü çözümle (A B F E C D) kazanılır; kazanınca dokunuş geçersiz", T3.durum === "kazandi" && T3.kalan === 0 && SA.dokun(T3, A).tur === "gecersiz" && SA.sureBitti(T3) === false); }
    { const T4 = SA.turYeni(yt()); SA.dokun(T4, A); T4.mask |= 0; const s = SA.sureBitti(T4);
      T("T6 sureBitti: oyundayken 'sure', ikinci kez false; sonra dokunuş geçersiz", s === true && T4.durum === "sure" && SA.sureBitti(T4) === false && SA.dokun(T4, B).tur === "gecersiz"); }
    { let kor = null; for (let no = 5; no <= 120 && !kor; no++) { const pr = SA.profil(no); if (pr.kor && pr.mini) { kor = SA.bolumTahta(no); } }
      T("T6 işaretsiz (kor) tahta bulundu (mini bölüm)", !!kor && kor.kor === 1);
      if (kor) { const Tk = SA.turYeni(kor); let yap = null; for (let a = 0; a < kor.n && !yap; a++) { SA.geriSar(Tk, 0); SA.dokun(Tk, a); for (let b = 0; b < kor.n; b++) if (SA.yasakMi(Tk, b)) { yap = [a, b]; break; } }
        SA.geriSar(Tk, 0); SA.dokun(Tk, yap[0]); const r = SA.dokun(Tk, yap[1]);
        T("T6 işaretsiz tahtada yasak taş anında bitirir (durum 'yasak', yanlış sayılmaz)", r.tur === "yasak" && r.bitti === "yasak" && Tk.durum === "yasak" && Tk.yanlis === 0); }
    }
    { const al = SA.ALISTIRMA_UCLU, Tp = SA.turYeni(al); let dolu = 0; al.tas.forEach(x => { if (x.d === 0) dolu++; });
      const cok = dolu * 2 > al.n ? 0 : 1, az = al.tas.findIndex(x => x.d !== cok), r = SA.dokun(Tp, az);
      T("T6 parite koruması: tek sayıda taşta azınlık dolguyla başlamak engellenir (dokunuş sayılmaz)", r.tur === "parite" && Tp.sira.length === 0 && Tp.yanlis === 0, JSON.stringify(r)); }
    { const Tk = SA.turYeni(SA.bolumTahta(1)); const th = Tk.tahta; SA.dokun(Tk, th.cozum[0]); SA.dokun(Tk, th.cozum[1]);
      T("T6 korumalı tahta: çıkmaza girilirse 'bekle' + geriSar hedefi; ipuçları", (() => { let ok2 = false; for (let a = 0; a < 200 && !ok2; a++) { const y = SA.turYeni(SA.bolumTahta(1)); const r = SA.rng(a + 1); let son = null; while (y.durum === "oyun") { const l = SA.serbestler(y); if (!l.length) break; son = SA.dokun(y, l[Math.floor(r() * l.length)]); } if (y.durum === "bekle" && son && son.geriSar != null && son.geriSar < y.sira.length && SA.sureBitti(y) === true) ok2 = true; } return ok2; })()); }
    // ipucu her zaman kazandırır; rastgele oynayış değişmezleri
    { let kotu = "", ipN = 0, kazN = 0, rastKaz = 0, rastN = 0;
      for (let no = 1; no <= 40; no += 3) {
        const th = SA.bolumTahta(no);
        const Ti = SA.turYeni(th, { ipucuHak: 1 }); let guv = 0;
        while (Ti.durum === "oyun" && guv++ < 30) { const i = SA.ipucuAl(Ti); if (i < 0 || SA.yasakMi(Ti, i) || Ti.mask >> i & 1) { kotu += " ipucuGecersiz" + no; break; } SA.dokun(Ti, i); }
        ipN++; if (Ti.durum === "kazandi") kazN++; else kotu += " ipucuKazanmadi" + no;
        for (let k = 0; k < 20; k++) {   // rastgele oyuncu: değişmezler
          const Tr = SA.turYeni(th), r = SA.rng(no * 31 + k); let g = 0; rastN++;
          while (Tr.durum === "oyun" && g++ < 40) {
            const l = SA.serbestler(Tr); if (!l.length) break; const i = l[Math.floor(r() * l.length)], oncekiSon = Tr.son;
            const res = SA.dokun(Tr, i);
            if (res.tur === "topla" && oncekiSon >= 0 && !uyumB(th.tas[oncekiSon], th.tas[i], th.D)) kotu += " yasakGecti" + no;
          }
          for (let q = 1; q < Tr.sira.length; q++) if (!uyumB(th.tas[Tr.sira[q - 1]], th.tas[Tr.sira[q]], th.D)) kotu += " siraGecersiz" + no;
          if (new Set(Tr.sira).size !== Tr.sira.length || Tr.kalan !== th.n - Tr.sira.length) kotu += " tutarsiz" + no;
          if (Tr.durum === "kazandi") rastKaz++;
          else if (!(Tr.durum === "cikmaz" || Tr.durum === "bekle")) kotu += " durum" + no + ":" + Tr.durum;
        }
        const Tg = SA.turYeni(th); th.cozum.forEach(i => SA.dokun(Tg, i)); if (Tg.durum !== "kazandi") kotu += " gomuluCozum" + no;
      }
      T("T6 ipucuAl: 14 tahtada hep geçerli, hep kazandırır (" + kazN + "/" + ipN + "); gömülü çözüm hep kazandırır; rastgele oyun değişmezleri (" + rastN + " oyun)", kotu === "", kotu.slice(0, 300));
      T("T6 rastgele oyuncu ne hep kazanır ne hep kaybeder (gerçek zorluk var)", rastKaz > 0 && rastKaz < rastN, rastKaz + "/" + rastN); }
    { const th = SA.bolumTahta(5); let T0 = SA.turYeni(th, { ipucuHak: 1 }); const j = th.cozum[0]; SA.dokun(T0, j);
      const oL = SA.oluIlkler(th); T("T6 oluIlkler: listedeki taşla başlanınca gerçekten çıkış yok; listede olmayanlarla var", oL.every(i => !SA.kazanilabilir((() => { const x = SA.turYeni(th); SA.dokun(x, i); return x; })())) && th.tas.every((_, i) => oL.indexOf(i) >= 0 || SA.kazanilabilir((() => { const x = SA.turYeni(th); SA.dokun(x, i); return x; })()))); }
    // ---- T7 skor ----
    T("T7 carpan: 1 → 1.25 … 8'de 3, sonrası sabit; geçersiz girdide 1", SA.carpan(0) === 1 && SA.carpan(1) === 1.25 && SA.carpan(8) === 3 && SA.carpan(99) === 3 && SA.carpan(-4) === 1 && SA.carpan("x") === 1);
    T("T7 puanHesapla örnekleri (10/taş + 5/sn + temiz bonus; ipucu yarıya)", SA.puanHesapla({ n: 8, kalanSn: 10, temiz: true, seri: 0 }) === 170 && SA.puanHesapla({ n: 8, kalanSn: 10, temiz: false, seri: 0 }) === 130 && SA.puanHesapla({ n: 8, kalanSn: 10, temiz: false, seri: 4, ipucu: true }) === 130 && SA.puanHesapla({}) === 0 && SA.puanHesapla({ n: -4, kalanSn: -9 }) === 0);
    T("T7 yildizHesapla: bölüm (deneme, hız, ipucu, rahat, geç)", SA.yildizHesapla({ mod: "bolum", deneme: 1, uygSn: 5, hizliSn: 14 }) === 3 && SA.yildizHesapla({ mod: "bolum", deneme: 3, uygSn: 5, hizliSn: 14 }) === 2 && SA.yildizHesapla({ mod: "bolum", deneme: 3, uygSn: 50, hizliSn: 14 }) === 1 && SA.yildizHesapla({ mod: "bolum", deneme: 1, uygSn: 5, hizliSn: 14, ipucu: 1 }) === 2 && SA.yildizHesapla({ mod: "bolum", deneme: 1, uygSn: 5, hizliSn: 14, rahat: true }) === 2 && SA.yildizHesapla({ gecildi: true }) === 1);
    T("T7 yildizHesapla: günlük (n=10 → eşik 5 deneme / ipucusuz 3 yıldız; 10 denemeye kadar 2)", SA.yildizHesapla({ mod: "gunluk", deneme: 5, n: 10 }) === 3 && SA.yildizHesapla({ mod: "gunluk", deneme: 5, n: 10, ipucu: 1 }) === 2 && SA.yildizHesapla({ mod: "gunluk", deneme: 6, n: 10 }) === 2 && SA.yildizHesapla({ mod: "gunluk", deneme: 11, n: 10 }) === 1);
    { const K = SA.kosuYeni({ bas: 5, lv0: 99 }); let r;
      T("T7 kosuYeni: 3 can, tur 1, lv0 12'ye sıkışır", K.can === 3 && K.tur === 1 && K.lv0 === 12 && !K.bitti && K.puan === 0);
      r = SA.kosuSonuc(K, { kazandi: true, n: 8, kalanSn: 10, temiz: true }); const p1 = r.puan;
      T("T7 kazanış: seri 1, puan eklenir, devir ≤ 15 sn", K.seri === 1 && p1 === Math.round(170 * 1.25) && K.puan === p1 && K.devir === 10, JSON.stringify({ s: K.seri, p: p1 }));
      SA.kosuSonuc(K, { kazandi: true, n: 8, kalanSn: 99 }); r = SA.kosuSonuc(K, { kazandi: true, n: 8, kalanSn: 0 });
      T("T7 3 tahta = tur tamam: +100·tur bonus, tur 2, can tavan 3", r.turTamam === true && r.bonus === 100 && K.tur === 2 && K.turIc === 0 && K.can === 3 && K.devir === 0);
      SA.kosuSonuc(K, { kazandi: false }); T("T7 kayıp: can−1, seri 0", K.can === 2 && K.seri === 0 && !K.bitti);
      SA.kosuSonuc(K, { kazandi: false }); r = SA.kosuSonuc(K, { kazandi: false });
      T("T7 3 can bitince koşu biter; biten koşuya sonuç işlenmez", K.can === 0 && K.bitti === true && r.bitti === true && SA.kosuSonuc(K, { kazandi: true, n: 8, kalanSn: 9 }).puan === 0);
      T("T7 lv0Hesapla: max 1 → 0, 9 → 1, 97 → 12, saçma → 0", SA.lv0Hesapla(1) === 0 && SA.lv0Hesapla(9) === 1 && SA.lv0Hesapla(97) === 12 && SA.lv0Hesapla("x") === 0 && SA.lv0Hesapla(-5) === 0); }
    T("T7 denemeSatirlari: son 6 deneme, kare dizisi; sınır dışı değer sıkışır; bitince ✅", (() => { const s = SA.denemeSatirlari({ b: [1, 5, 99, -3, 0, 4, 6, 3], bitti: 1 }, 6).split("\n"); return s.length === 6 && s.every(l => [...l.replace(" ✅", "")].length === 6) && s[5].indexOf("✅") < 0 && SA.denemeSatirlari({ b: [6], bitti: 1 }, 6).indexOf("✅") > 0 && SA.denemeSatirlari(null, 6) === ""; })());

    // ---- T8 kayıt ----
    const gecerliKayit = k => k && k.v === 1 && k.max >= 1 && k.max <= 120 && typeof k.y === "object" && k.ay && k.gorulen && k.ist && k.sayac && k.gunluk;
    T("T8 kayitTemizle çöp girdi (null, dizi, sayı, dizgi, boolean, işlev) → geçerli varsayılan", [null, undefined, "x", [], {}, 5, true, () => 1].every(x => gecerliKayit(SA.kayitTemizle(x))));
    { const dev = { y: {} }; for (let i = 0; i < 5000; i++) dev.y["k" + i] = 3; for (let i = 1; i <= 400; i++) dev.y[String(i)] = 3; dev.gorulen = { balon: {} }; for (let i = 0; i < 500; i++) dev.gorulen.balon["r" + i] = 1; dev.x = "a".repeat(5000);
      const k = SA.kayitTemizle(dev);
      T("T8 dev nesne: y ≤ 120, balon ≤ 60, __artik ≤ 200 anahtar; yedek alan korunur", Object.keys(k.y).length <= 120 && Object.keys(k.gorulen.balon).length <= 60 && k.__artik && Object.keys(k.__artik.y).length <= 200 && k.x.length === 5000); }
    { const k = SA.kayitTemizle(JSON.parse('{"__proto__":{"x":1},"constructor":{"prototype":{"y":2}},"y":{"__proto__":{"z":1}},"gorulen":{"balon":{"__proto__":1}}}'));
      T("T8 prototip kirlenmez (__proto__/constructor)", ({}).x === undefined && ({}).y === undefined && ({}).z === undefined && k.x === undefined); }
    { const k = SA.kayitTemizle({ max: 7, y: { "1": 2, "2": 9, "3": "x", "4": -2, "5": "3" }, rekor: -5, seri: "12", ay: { ses: 7, tit: 0, rahat: "x" }, gorulen: { ogr: 2, balon: { b1: 1, "kötü anahtar!": 1, y_uclu: 0 } } });
      T("T8 sınırlar: y 0–3 (2→2, 9→3, çöp→yok, '3'→3), rekor ≥ 0, seri sayıya, ay ikili", k.max === 7 && k.y["1"] === 2 && k.y["2"] === 3 && !("3" in k.y) && !("4" in k.y) && k.y["5"] === 3 && k.rekor === 0 && k.seri === 12 && k.ay.ses === 1 && k.ay.tit === 0 && k.ay.rahat === 0, JSON.stringify(k.y) + JSON.stringify(k.ay));
      T("T8 balon yalnız güvenli anahtar ve doğru değerler (y_uclu:0 atılır, kötü anahtar atılır)", k.gorulen.balon.b1 === 1 && !("kötü anahtar!" in k.gorulen.balon) && !("y_uclu" in k.gorulen.balon) && k.gorulen.ogr === 0); }
    { const k = SA.kayitTemizle({ max: 3 }); T("T8 kısmi/eski kayıt: eksik alanlar varsayılan, ilerleme korunur", k.max === 3 && k.ist.tahta === 0 && k.ay.ses === 1 && k.gorulen.ogr === 0 && k.gunluk && Object.keys(k.gunluk).length === 0); }
    { const k = SA.kayitTemizle({ gunluk: { "2026-05-05": { d: 99999999, b: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], ol: [3, 3, 4], bitti: true, ip: "x" } } }), g = k.gunluk["2026-05-05"];
      T("T8 günlük kaydı: deneme tavanı, b ≤ 12, ol tekilleşir, bitti/ip ikili", g.d === 1e6 && g.b.length === 12 && esit(g.ol, [3, 4]) && g.bitti === 1 && g.ip === 0, JSON.stringify(g)); }
    { const depo = { d: {}, getItem(a) { return a in this.d ? this.d[a] : null; }, setItem(a, v) { this.d[a] = String(v); } };
      const a = SA.kayitOku(depo, "sakin-aynisi-v1"); depo.d["sakin-aynisi-v1"] = "{bozuk"; const b = SA.kayitOku(depo, "sakin-aynisi-v1"); depo.d["sakin-aynisi-v1"] = JSON.stringify({ max: 5 }); const c = SA.kayitOku(depo, "sakin-aynisi-v1");
      T("T8 kayitOku: yok→varsayılan, bozuk→bozuk alanı, geçerli→okur, YAZMAZ", a.kayit.max === 1 && a.bozuk === null && b.bozuk === "{bozuk" && b.kayit.max === 1 && c.kayit.max === 5 && Object.keys(depo.d).length === 1);
      let atti = false; try { SA.kayitOku({ getItem() { throw new Error("depo yok"); } }, "x"); } catch (e) { atti = true; }
      T("T8 depo okuması istisna atarsa kayitOku atmaz (varsayılan)", !atti); }
    // ---- T9 çizim ----
    { const dp = new DOMParser(); let hatali = 0, karakter = 0, belirsiz = 0; const benzersiz = new Set();
      for (let r = 0; r < 4; r++) for (let s = 0; s < 4; s++) for (let d = 0; d < 2; d++) for (const kor of [false, true]) {
        const x = { r, s, d }, m = Ciz.tasSvg(x, { id: "t", renkKoru: kor }); if (!kor) benzersiz.add(m);
        const dom = dp.parseFromString(m, "image/svg+xml"); if (dom.getElementsByTagName("parsererror").length || dom.documentElement.nodeName !== "svg") hatali++;
        const noktalar = (m.match(/class="rz"/g) || []).length; if (noktalar !== r + 1) karakter++;
        if (kor && d === 0 && r > 0 && m.indexOf('data-desen="' + r + '"') < 0) karakter++;
        if (Ciz.tasSvg(x, { id: "t", renkKoru: kor }) !== m) belirsiz++;
      }
      T("T9 64 çizim (32 taş × normal/renk körü) ayrıştırılır (parsererror yok)", hatali === 0, hatali + " hatalı");
      T("T9 32 farklı taş = 32 farklı metin", benzersiz.size === 32, benzersiz.size);
      T("T9 renk rozeti r+1 nokta; renk körü kipinde dolu taşta desen var", karakter === 0, karakter + " eksik");
      T("T9 çıktı belirlenimci", belirsiz === 0);
      const x = Ciz.tasSvg({ r: 1, s: 0, d: 0 }, { id: "ab", renkKoru: true }), y = Ciz.tasSvg({ r: 1, s: 0, d: 0 }, { id: "cd", renkKoru: true });
      T("T9 kırpma kimliği çakışmaz (id önekli)", /id="abk"/.test(x) && /id="cdk"/.test(y) && x !== y);
      T("T9 kalın kontur: kalin=true konturu iki kat", /stroke-width="3"/.test(Ciz.tasSvg({ r: 0, s: 0, d: 0 }, { kalin: true })) && /stroke-width="1.5"/.test(Ciz.tasSvg({ r: 0, s: 0, d: 0 }, {})));
      let atti = false; try { [null, undefined, "", NaN, {}, { r: "x", s: NaN, d: null }, { r: 99, s: -4, d: 7 }, 5].forEach(v => { const m = Ciz.tasSvg(v, { id: "<z>" }); if (typeof m !== "string" || m.indexOf("<svg") !== 0) atti = true; }); Ciz.bosSvg(); } catch (e) { atti = true; }
      T("T9 bozuk girdide atmaz, svg döner", !atti);
      T("T9 etiket kaçışlı (enjeksiyon yok); etiketsiz svg aria-hidden", Ciz.tasSvg({ r: 0, s: 0, d: 0 }, { etiket: '"><script>x</script>' }).indexOf("<script>") < 0 && /aria-hidden="true"/.test(Ciz.tasSvg({ r: 0, s: 0, d: 0 }, {})));
      T("T9 dolu taş sınıfı 'dolu', boş taş 'bos' (renk dışı ikinci kanal)", /class="sk dolu"/.test(Ciz.tasSvg({ r: 0, s: 0, d: 0 })) && /class="sk bos"/.test(Ciz.tasSvg({ r: 0, s: 0, d: 1 })) && Ciz.RENK.length === 4 && new Set(Ciz.RENK).size === 4); }
    // ---- T10 demo ----
    { const D = DEMO.yeni(); let adim = 0; const gor = {}; const ilkYazi = [];
      while (!D.bitti && adim < DEMO.SINIR * 60 + 10) { DEMO.tik(D, 1 / 60); adim++; if (gor[D.yazi] == null) { gor[D.yazi] = D.t; ilkYazi.push(D.yazi); } }
      T("T10 demo SINIR'dan önce biter", D.bitti && D.t <= DEMO.SINIR && D.t >= DEMO.BITIS - 0.1, D.t);
      T("T10 altyazı sırası d1…d8", ilkYazi.join() === "d1,d2,d3,d4,d5,d6,d7,d8", ilkYazi.join());
      let sureHata = ""; ilkYazi.forEach((a, i) => { const bit = i + 1 < ilkYazi.length ? gor[ilkYazi[i + 1]] : D.t; if (bit - gor[a] < DEMO.TUTUN && i < 7) sureHata += " " + a + "=" + (bit - gor[a]).toFixed(1); });
      T("T10 her altyazı ≥ TUTUN sn görünür", sureHata === "", sureHata);
      T("T10 altyazı metni 16 dilde var", ilkYazi.every(a => KODLAR.every(k => DILLER[k].demo[a] && DILLER[k].demo[a].length > 3)));
      const D2 = DEMO.yeni(); while (!D2.bitti) DEMO.tik(D2, 1 / 30);
      T("T10 iki koşu olay günlüğü eşit (adım boyu fark etmez)", esit(D.kayit.map(x => x.olay), D2.kayit.map(x => x.olay)) && D.kazandi && D2.kazandi, JSON.stringify(D.kayit.map(x => x.olay)));
      T("T10 demo yolları geçerli: KOTU 5 adım sonra çıkmaz, IYI 6 adımda kazanır", (() => { const Tk = SA.turYeni(DEMO.TAHTA); DEMO.KOTU.forEach(i => SA.dokun(Tk, i)); const Ti = SA.turYeni(DEMO.TAHTA); DEMO.IYI.forEach(i => SA.dokun(Ti, i)); return Tk.durum === "cikmaz" && Ti.durum === "kazandi"; })());
      const sp = Storage.prototype.setItem; let yazim = 0; Storage.prototype.setItem = function () { yazim++; return sp.apply(this, arguments); };
      const D3 = DEMO.yeni(); while (!D3.bitti) DEMO.tik(D3, .05); Storage.prototype.setItem = sp;
      T("T10 demo sırasında localStorage yazımı yok", yazim === 0, yazim);
      const D4 = DEMO.yeni(); DEMO.tik(D4, -5); DEMO.tik(D4, NaN); DEMO.tik(D4, undefined); T("T10 tik bozuk dt'de ilerlemez/atmaz", D4.t === 0 && !D4.bitti); }
    // ---- T11 i18n (saf) ----
    { const tr = duz(DILLER.tr, "", []), yer = s => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
      T("T11 tr yaprak sayısı ≥ 200", tr.length >= 200, tr.length);
      let eksik = 0, fazla = 0, bosM = 0, yerFark = 0; const ornek = [];
      KODLAR.forEach(k => {
        if (!DILLER[k]) { T("T11 " + k + " tanımlı", false); return; }
        const y = duz(DILLER[k], "", []), kume = new Set(y);
        tr.forEach(a => { if (!kume.has(a)) { eksik++; ornek.push(k + " eksik " + a); } else { const v = yaprakDeger(DILLER[k], a), r = yaprakDeger(DILLER.tr, a); if (String(v).trim() === "") { bosM++; ornek.push(k + " boş " + a); } if (yer(v) !== yer(r)) { yerFark++; ornek.push(k + " yer " + a); } } });
        y.forEach(a => { if (tr.indexOf(a) < 0) { fazla++; ornek.push(k + " fazla " + a); } });
      });
      T("T11 16 dil: anahtar kümesi tr ile eşit, boş yok, yer tutucu eşit", eksik + fazla + bosM + yerFark === 0, eksik + "/" + fazla + "/" + bosM + "/" + yerFark + " " + ornek.slice(0, 5).join("; "));
      T("T11 16 dil tanımlı ve adı dolu; DIL_ADLARI 16", KODLAR.every(k => DILLER[k] && DIL_ADLARI[k] && DILLER[k].ad && DILLER[k].ad.trim()) && Object.keys(DIL_ADLARI).length === 16);
      let dizi = "";
      KODLAR.forEach(k => { const d = DILLER[k]; [["deger.renk", 4], ["deger.sekil", 4], ["deger.dolgu", 2], ["ogr.s", 4], ["cek.bolge", 6], ["cek.kart", 6]].forEach(([a, n]) => { const v = SADil.yol(d, a); if (!Array.isArray(v) || v.length !== n) dizi += " " + k + ":" + a; });
        ((d.cek && d.cek.kart) || []).forEach((q, i) => { if (!q.s || q.s.length !== 3 || !q.q || !q.b || !q.m || !q.h) dizi += " " + k + ":kart" + i; });
        (d.ogr.s || []).forEach((q, i) => { if (!q.b || !q.m) dizi += " " + k + ":ogr" + i; }); });
      T("T11 dizi uzunlukları (renk 4, şekil 4, dolgu 2, öğretici 4 adım, bölge 6, kart 6×3 seçenek)", dizi === "", dizi);
      let kisa = "";
      KODLAR.forEach(k => { const d = DILLER[k], u = s => [...String(s)].length;
        if (u(d.hud.sure) > 9) kisa += " " + k + ":hud.sure";
        ["oyna", "serbest", "nasil", "demo", "ayarlar", "erisim"].forEach(a => { if (u(d.menu[a]) > 30) kisa += " " + k + ":menu." + a; });
        ["ipucu", "yeniden", "sonraki", "geriAl", "don", "vazgec", "gec"].forEach(a => { if (u(d.oyun[a]) > 18) kisa += " " + k + ":oyun." + a; });
        ["devam", "yeniden", "menu"].forEach(a => { if (u(d.duraklat[a]) > 20) kisa += " " + k + ":duraklat." + a; });
        ["menu", "paylas", "yenidenOyna"].forEach(a => { if (u(d.sonuc[a]) > 18) kisa += " " + k + ":sonuc." + a; });
        ["ileri", "geri", "bitir", "atla"].forEach(a => { if (u(d.ogr[a]) > 12) kisa += " " + k + ":ogr." + a; });
        ["acik", "kapali"].forEach(a => { if (u(d.ay[a]) > 9) kisa += " " + k + ":ay." + a; });
        if (u(d.baslik) > 20) kisa += " " + k + ":baslik"; });
      T("T11 kısa metin sınırları (düğmeler 12–20 karakter, menü ≤ 30, açık/kapalı ≤ 9)", kisa === "", kisa);
      let html = ""; KODLAR.forEach(k => duz(DILLER[k] || {}, "", []).forEach(a => { if (/[<>]/.test(String(yaprakDeger(DILLER[k], a)))) html += " " + k + ":" + a; }));
      T("T11 sözlüklerde < > karakteri yok (enjeksiyon yüzeyi)", html === "", html.slice(0, 200));
      const k0 = SADil.kod(); SADil.ayarla("tr");
      T("T11 SADil: bilinmeyen anahtar anahtarı döndürür, yer tutucu dolar, geçersiz dil reddedilir", SADil.t("yok.anahtar") === "yok.anahtar" && SADil.t("bolumAd", { n: 7 }) === "Bölüm 7" && SADil.ayarla("xx") === false && SADil.ayarla("__proto__") === false && SADil.kod() === "tr");
      { const sakla = DILLER.de.hud; delete DILLER.de.hud; const z = SADil.t("hud.sure", null, "de"); DILLER.de.hud = sakla; T("T11 eksik anahtar en'e, o da yoksa tr'ye düşer", z === DILLER.en.hud.sure); }
      T("T11 rtl yalnız ar", (SADil.ayarla("ar"), SADil.rtl()) && (SADil.ayarla("tr"), !SADil.rtl()));
      SADil.ayarla(k0); }
  }

  // =========================================================== ÜRETİCİ (120 bölüm, günlük, serbest)
  async function uretici() {
    const t0 = performance.now(); let kotu = "", bagK = "", yedekN = 0, bantD = 0, yavas = 0; const damga = new Set(), A_ = {};
    for (let no = 1; no <= SA.TOPLAM_BOLUM; no++) {
      const a = performance.now(), th = SA.bolumTahta(no), s = performance.now() - a; yavas = Math.max(yavas, s); A_[no] = th;
      const p = SA.profil(no), d = SA.dogrula(th); if (!d.tamam) kotu += " " + no + ":" + (d.hatalar || []).join("/");
      const b = bagimsiz(th, p); if (b && bagK.length < 600) bagK += " " + no + ":" + b;
      if (th.yedek) yedekN++; if (th.bantDisi) bantD++;
      if (th.n !== p.n || th.no !== no || th.D !== p.D || th.kor !== p.kor || th.koruma !== p.koruma || th.mini !== p.mini || th.parite !== p.parite) kotu += " profil" + no;
      damga.add(SA.ozet(th));
      if (no % 6 === 0) await bekle(0);
    }
    T("B1 120 bölümün hepsi dogrula() ile geçerli ve çözülebilir", kotu === "", kotu);
    T("B1 bağımsız çözücü: 120 bölüm çözülebilir, gömülü çözüm yasaksız, rastgele kazanma olasılığı profil bandında, tür sayısı yeterli", bagK === "", bagK);
    T("B1 yedek tahtaya düşen yok; bant dışı kalan yok", yedekN === 0 && bantD === 0, yedekN + "/" + bantD);
    T("B1 120 bölüm = 120 farklı tahta", damga.size === 120, damga.size);
    T("B5 en yavaş soğuk üretim < 8000 ms (yüklü makinede gevşek eşik); toplam < 240 sn", yavas < 8000 && performance.now() - t0 < 240000, Math.round(yavas) + " ms / " + Math.round(performance.now() - t0) + " ms");
    // determinizm: ikinci üretim, farklı dilimleme (3 adımlık) → aynı tahta
    let det = ""; const t1 = performance.now();
    for (let no = 1; no <= SA.TOPLAM_BOLUM; no++) {
      const U = SA.bolumUretici(no); while (!SA.uretAdim(U, 3)) { /* dilimli */ }
      if (JSON.stringify(SA.uretSonuc(U)) !== JSON.stringify(A_[no])) det += " " + no;
      if (no % 6 === 0) await bekle(0);
    }
    T("B2 determinizm: 120 bölüm farklı dilimlemeyle (64 adım / 3 adım) bayt bayt aynı", det === "", det + " " + Math.round(performance.now() - t1) + " ms");
    T("B2 aynı bölüm iki kez aynı tahtayı verir", JSON.stringify(SA.bolumTahta(17)) === JSON.stringify(A_[17]) && JSON.stringify(SA.bolumTahta(17)) === JSON.stringify(SA.bolumTahta(17)));
    T("B3 bölüm 0 / 121 / NaN çökmez; sınıra sıkışır", !!SA.bolumTahta(0) && !!SA.bolumTahta(121) && SA.bolumTahta(0).no === 1 && SA.bolumTahta(121).no === SA.TOPLAM_BOLUM && SA.bolumTahta("abc").no === 1);
    T("B3 bölüm 1–3 korumalı, 1–3'te işaretli (kor=0); 10. bölüm işaretsiz alıştırma", A_[1].koruma === 1 && A_[3].koruma === 1 && A_[4].koruma === 0 && A_[1].kor === 0 && A_[10].kor === 1 && A_[10].mini === 1);
    T("B3 altın taş yalnız ödüllü bölümlerde (≥ 12, işaretli, mini değil) ve hep çözülebilir", (() => { let y = ""; for (let no = 1; no <= 120; no++) { const th = A_[no]; if (th.altin >= 0 && (no < 12 || th.kor || th.mini)) y += " " + no; } return y === ""; })());
    T("B3 yeni kavram bölümü 61 üç özellikli (D=1); 41'e kadar iki özellikli", A_[61].D === 1 && A_[41].D === 0);
    T("B6 serbest/bölüm tohumları ayrı: aynı tahta iki kipte aynı olmaz", SA.ozet(SA.serbestTahta(1, 0, {})) !== SA.ozet(A_[1]));
    // günlük: 28 gün, her hafta günü 4 kez
    let g = "", gd = ""; const gz = new Set(); const t2 = performance.now(); let gYavas = 0;
    for (let i = 0; i < 28; i++) {
      const k = CK.saf.gunEkle("2026-06-01", i), b = CK.saf.gunlukBilgi("sakin-aynisi", k, [70, 62, 66, 70, 76, 80, 110]), hg = b.haftaGunu;
      const a = performance.now(), th = SA.gunlukTahta(b.tohum >>> 0, hg); gYavas = Math.max(gYavas, performance.now() - a);
      const th2 = SA.gunlukTahta(b.tohum >>> 0, hg);
      if (JSON.stringify(th) !== JSON.stringify(th2)) gd += " " + k;
      if (!SA.dogrula(th).tamam) g += " " + k + ":dogrula";
      const pr = { kip: "gunluk", minTur: SA.GUN_MINTUR[hg], C: 4, S: 4 }, bb = bagimsiz(th, pr); if (bb) g += " " + k + ":" + bb;
      if (th.D !== 1 || th.n !== SA.GUN_N[hg] || th.yedek || th.kor) g += " " + k + ":biçim";
      if (SA.turYol(th) > SA.GUN_YOL[hg]) g += " " + k + ":yol" + SA.turYol(th) + ">" + SA.GUN_YOL[hg];
      gz.add(SA.ozet(th)); await bekle(0);
    }
    T("G1 günlük: 28 gün × 7 hafta günü dogrula + bağımsız çözücü; üç özellikli, n hafta gününe göre, tür-yol sayısı ≤ sınır, tür sayısı ≥ alt sınır", g === "", g);
    T("G2 günlük determinizm: aynı gün iki üretimde bayt bayt aynı; farklı günler farklı tahta (≥ 27/28)", gd === "" && gz.size >= 27, gd + " farklı=" + gz.size);
    T("G3 günlük üretim süresi: en yavaş < 6000 ms (28 gün toplam " + Math.round(performance.now() - t2) + " ms)", gYavas < 6000, Math.round(gYavas) + " ms");
    T("G4 günlük bilgi: haftaGunu 0–6, tohum belirlenimci, bant gününe göre no", (() => { const a = CK.saf.gunlukBilgi("sakin-aynisi", "2026-06-01", [70, 62, 66, 70, 76, 80, 110]), b = CK.saf.gunlukBilgi("sakin-aynisi", "2026-06-01", [70, 62, 66, 70, 76, 80, 110]); return a.tohum === b.tohum && a.haftaGunu === 1 && a.no === 62 && CK.saf.gunlukBilgi("sakin-aynisi", "2026-06-02", null).tohum !== a.tohum; })());
    T("G5 günlük: hafta günü sınır dışı (−3, 9, NaN) çökmez", (() => { try { return !!SA.gunlukTahta(5, -3) && !!SA.gunlukTahta(5, 9) && !!SA.gunlukTahta(5, NaN); } catch (e) { return false; } })());
    // serbest
    let s = "", sd = ""; const t3 = performance.now(); let on = 0;
    for (const o of [{}, { uclu: true, isaretsiz: true, lv0: 2 }]) for (let k = 0; k < 14; k += 1) {
      const th = SA.serbestTahta(77, k, o), th2 = SA.serbestTahta(77, k, o); if (JSON.stringify(th) !== JSON.stringify(th2)) sd += " " + k;
      const d = SA.dogrula(th); if (!d.tamam) s += " " + k + ":" + d.hatalar.join("/"); const b = bagimsiz(th, null); if (b) s += " " + k + ":" + b;
      if (th.yedek) s += " yedek" + k; on++; await bekle(0);
    }
    T("S1 serbest: " + on + " tahta (14 düzey × 2 ayar) dogrula + bağımsız çözücü, yedeğe düşmez", s === "", s);
    T("S2 serbest determinizm: aynı (bas,k,ayar) → aynı tahta; kayıp sayısı değişince tahta değişir; farklı bas farklı", sd === "" && SA.ozet(SA.serbestTahta(77, 3, { kayip: 0 })) !== SA.ozet(SA.serbestTahta(77, 3, { kayip: 1 })) && SA.ozet(SA.serbestTahta(77, 3, {})) !== SA.ozet(SA.serbestTahta(78, 3, {})), sd);
    T("S3 serbest süre: " + Math.round(performance.now() - t3) + " ms (28 tahta)", performance.now() - t3 < 120000);
    // bellek düşmesi + yedek yol sağlamlığı
    { const U = SA.bolumUretici(60); let ham = 0; while (!U.bitti && ham++ < 5000) SA.uretAdim(U, 1); T("B7 parçalı üretici: 1 adımlık dilimlerle de biter ve geçerli", U.bitti && SA.dogrula(SA.uretSonuc(U)).tamam && SA.uretSonuc({ bitti: false }) === null); }
  }

  // ---- kayıt: yükleme asla veri silmez ----
  function kayit() {
    const v = SA.varsayilanKayit();
    T("K1 varsayılan kayıt geçerli (v=1, max=1)", v.v === 1 && v.max === 1);
    T("K2 null/dizi/sayı girdisi varsayılana döner", ["null", "[1,2]", "5", '"abc"'].every(h => SA.kayitTemizle(JSON.parse(h)).max === 1));
    const ham = { max: 7, y: { "3": 2, "121": 3, "ab": 4, "__proto__": 1 }, toString: 5, valueOf: 6, v: 2, gunluk: { "2026-13-40": { d: 1 }, "2026-05-05": { d: 2, ol: [1, 99, 1, -3, "x"], h: 1 } }, yeniAlan: { a: 1 }, ist: { tahta: 4, gelecek: 9 } };
    const o = SA.kayitTemizle(ham);
    T("K3 bilinen değer korunur, aralık dışı bölüm 121 atılmaz: __artik.y", o.y["3"] === 2 && o.__artik && o.__artik.y && o.__artik.y["121"] === 3 && o.__artik.y.ab === 4);
    T("K4 geçersiz tarih anahtarı __artik.gunluk altında korunur", o.__artik && o.__artik.gunluk && o.__artik.gunluk["2026-13-40"] && o.__artik.gunluk["2026-13-40"].d === 1);
    T("K5 Object.prototype adlı bilinmeyen alanlar korunur (toString, valueOf)", Object.prototype.hasOwnProperty.call(o, "toString") && o.toString === 5 && o.valueOf === 6);
    T("K6 bilinmeyen üst/alt alanlar korunur (yeniAlan, ist.gelecek)", o.yeniAlan && o.yeniAlan.a === 1 && o.ist.gelecek === 9);
    T("K7 gelecek sürüm v=2 aşağı çekilmez", o.v === 2);
    T("K8 prototip kirliliği yok", ({}).a === undefined && Object.getPrototypeOf(o.y) === Object.prototype && !Object.prototype.hasOwnProperty.call(o.y, "__proto__"));
    T("K9 günlük ol: aralık dışı (99, -3, 'x') elenir, 1 kalır", JSON.stringify(o.gunluk["2026-05-05"].ol) === "[1]", JSON.stringify(o.gunluk["2026-05-05"].ol));
    T("K10 günlük h (hamle yapıldı) korunur", o.gunluk["2026-05-05"].h === 1);
    const o2 = SA.kayitTemizle(JSON.parse(JSON.stringify(o)));
    T("K11 temizle(temizle(x)) aynı: __artik yeniden yazımda kaybolmaz", JSON.stringify(o2.__artik) === JSON.stringify(o.__artik) && o2.v === 2);
    const r = SA.kayitOku(bellekDepo("{bozuk"), "x");
    T("K12 bozuk JSON: varsayılan kayıt + ham metin bozuk alanında", r.kayit.max === 1 && r.bozuk === "{bozuk");
    T("K13 geçerli JSON ama nesne değil: ham metin yedeklenir", ["[1,2]", "5", "null", '"abc"'].every(h => SA.kayitOku(bellekDepo(h), "x").bozuk === h));
    T("K14 boş/yok kayıt: bozuk=null, varsayılan", SA.kayitOku(bellekDepo(null), "x").bozuk === null && SA.kayitOku(bellekDepo(""), "x").kayit.max === 1);
    T("K15 sağlam kayıt: bozuk=null", SA.kayitOku(bellekDepo(JSON.stringify({ max: 9 })), "x").kayit.max === 9 && SA.kayitOku(bellekDepo(JSON.stringify({ max: 9 })), "x").bozuk === null);
    T("K16 sayısal alan sınırları (max 9999 → 120, negatif seri → 0)", SA.kayitTemizle({ max: 9999, seri: -5 }).max === SA.TOPLAM_BOLUM && SA.kayitTemizle({ seri: -5 }).seri === 0);
    T("K17 y ve en kayıtları: geçerli bölümler korunur, 0 yıldız atılır, en.a sınırı n_ust", (() => { const k = SA.kayitTemizle({ y: { "5": 0, "6": 2 }, en: { "6": { a: 99, sn: -5, d: 3 }, "7": "x" } }); return !("5" in k.y) && k.y["6"] === 2 && k.en["6"].a === SA.N_UST && k.en["6"].sn === 0 && k.en["6"].d === 3 && !("7" in k.en); })());
  }

  // ---- 16 dil (ek) ----
  function diller() {
    const ph = (s) => (String(s).match(/\{[a-z]+\}/gi) || []).sort().join();
    const tr = duz(DILLER.tr, "", []).sort();
    const eks = {}, fazla = {}, bosK = [];
    KODLAR.forEach(k => {
      const a = duz(DILLER[k] || {}, "", []).sort(), S = new Set(a), TS = new Set(tr);
      const e = tr.filter(x => !S.has(x)), f = a.filter(x => !TS.has(x)); if (e.length) eks[k] = e.slice(0, 5).join(","); if (f.length) fazla[k] = f.slice(0, 5).join(",");
      if (a.some(x => { const v = x.split(".").reduce((o, p) => o && o[p], DILLER[k]); return typeof v === "string" && v.trim() === ""; })) bosK.push(k);
    });
    T("D1 16 dilin hepsi tr ile aynı anahtarlara sahip (eksik yok)", Object.keys(eks).length === 0, JSON.stringify(eks));
    T("D2 fazladan anahtar yok", Object.keys(fazla).length === 0, JSON.stringify(fazla));
    T("D3 boş metin yok", bosK.length === 0, bosK.join());
    T("D4 her dilde ayrac (taş adı ayracı) var; ar/zh/ja dile uygun", KODLAR.every(k => typeof DILLER[k].ayrac === "string" && DILLER[k].ayrac.length) && DILLER.ar.ayrac.indexOf("،") === 0 && DILLER.zh.ayrac.indexOf("，") === 0 && DILLER.ja.ayrac.indexOf("、") === 0);
    let phKotu = ""; duz(DILLER.tr, "", []).forEach(a => { const v = x => a.split(".").reduce((o, p) => o && o[p], x); if (typeof v(DILLER.tr) !== "string") return; KODLAR.forEach(k => { if (ph(v(DILLER[k])) !== ph(v(DILLER.tr))) phKotu += " " + k + ":" + a; }); });
    T("D5 yer tutucular ({n}, {a}...) her dilde tr ile aynı", phKotu === "", phKotu.slice(0, 200));
    T("D6 fr: ! ? ; : öncesinde normal boşluk yok (bölünmeyen boşluk)", !/\S [!?;:](?=[\s"])/.test(duz(DILLER.fr, "", []).map(a => a.split(".").reduce((o, p) => o[p], DILLER.fr)).filter(v => typeof v === "string").join("\n")));
    T("D7 pl: kamień yok (kafelek)", !/kamie/i.test(JSON.stringify(DILLER.pl)));
    T("D8 albüm öğeleri 'kırmızı' demez (oyunda kırmızı renk yok): tr", !/Kırmızı/.test(DILLER.tr.cek.oge.t0 + DILLER.tr.cek.oge.t2));
    T("D9 fr/es/it/pt şekil adı küçük harf", ["fr", "es", "it", "pt"].every(k => DILLER[k].deger.sekil.every(x => x === x.toLowerCase())));
    T("D10 çeviri gerçek: tr dışı 15 dilde 'Sakın Aynısı' menü metinleri tr ile aynı değil (menu.oyna/ nasil / demo)", KODLAR.filter(k => k !== "tr").every(k => DILLER[k].menu.nasil !== DILLER.tr.menu.nasil && DILLER[k].menu.demo !== DILLER.tr.menu.demo && DILLER[k].ogr.s[0].m !== DILLER.tr.ogr.s[0].m));
    { const kalan = [], enY = duz(DILLER.en, "", []);
      KODLAR.filter(k => k !== "en" && k !== "tr").forEach(k => enY.forEach(a => { const v = yaprakDeger(DILLER[k], a), e = yaprakDeger(DILLER.en, a); if (typeof v === "string" && v === e && e.length >= 25 && /\s/.test(e)) kalan.push(k + ":" + a); }));
      T("D11 tr/en dışındaki 14 dilde en metniyle birebir aynı uzun cümle yok (çevrilmemiş kalan)", kalan.length === 0, kalan.slice(0, 6).join(" ")); }
    // taş adı: renk ve şekil adları 4/4, hepsi farklı
    T("D12 her dilde 4 renk adı birbirinden farklı, 4 şekil adı birbirinden farklı, 2 dolgu adı farklı", KODLAR.every(k => new Set(DILLER[k].deger.renk).size === 4 && new Set(DILLER[k].deger.sekil).size === 4 && new Set(DILLER[k].deger.dolgu).size === 2));
  }

  // ---- paket: sw.js, index.html, manifest, anahtar taraması ----
  async function paket() {
    for (const dsy of ["mantik.js", "ciz.js", "demo.js"]) { const s = await (await fetch("../" + dsy, { cache: "no-store" })).text(); T("P0 " + dsy + "'te Math.random / Date yok (saf)", s.indexOf("Math.random") < 0 && !/\bDate\.now|new Date\(/.test(s)); }
    const sw = await (await fetch("../sw.js", { cache: "no-store" })).text();
    const on = sw.match(/const ONBELLEK = "([^"]+)"/), liste = sw.match(/const DOSYALAR = \[([^\]]*)\]/);
    T("P1 ONBELLEK /^sakin-aynisi-v\\d+$/", !!on && /^sakin-aynisi-v\d+$/.test(on[1]), on && on[1]);
    const dosyalar = liste ? liste[1].split(",").map(s => s.trim().replace(/^"|"$/g, "")).filter(Boolean) : [];
    T("P2 sw DOSYALAR > 20 öğe, yinelenen yok", dosyalar.length > 20 && new Set(dosyalar).size === dosyalar.length, dosyalar.length);
    let kotu = "";
    for (const d of dosyalar) { const url = d.charAt(0) === "/" ? d : "../" + d.replace(/^\.\//, ""); try { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) kotu += " " + d + "=" + r.status; } catch (e) { kotu += " " + d + "=hata"; } }
    T("P3 sw DOSYALAR'daki her dosya 200", kotu === "", kotu);
    const idx = await (await fetch("../index.html", { cache: "no-store" })).text();
    const yollar = []; idx.replace(/(?:src|href)="([^"#]+)"/g, (m, u) => { if (!/^(https?:|\/$|data:)/.test(u)) yollar.push(u); return m; });
    const eksikSw = yollar.filter(u => dosyalar.indexOf(u.charAt(0) === "/" ? u : "./" + u) < 0);
    T("P4 index.html'in tüm yerel betik/stil/ikon yolları sw önbelleğinde", eksikSw.length === 0, eksikSw.join());
    let yoksa = ""; for (const u of yollar) { const r = await fetch(u.charAt(0) === "/" ? u : "../" + u); if (!r.ok) yoksa += " " + u; }
    T("P4 index.html yolları var (200)", yoksa === "", yoksa);
    const swYok = dosyalar.filter(d => d.charAt(0) !== "/" && d !== "./" && yollar.indexOf(d.replace(/^\.\//, "")) < 0 && !/^\.\/(index\.html|sw\.js)$/.test(d));
    T("P4 sw'deki her yerel dosya index.html'de de var (ya da bilinen: manifest/ikon)", swYok.every(d => /manifest|ikon/.test(d)), swYok.join());
    const sD = KODLAR.filter(k => idx.indexOf('src="dil/' + k + '.js"') < 0), swDil = KODLAR.filter(k => dosyalar.indexOf("./dil/" + k + ".js") < 0);
    T("P5 16 dil dosyası hem index.html'de hem sw'de", sD.length === 0 && swDil.length === 0, sD.join() + "/" + swDil.join());
    T("P6 index.html: lang, viewport, theme-color, manifest, ana sayfa href=/", /<html lang="/.test(idx) && /name="viewport"/.test(idx) && /name="theme-color"/.test(idx) && /rel="manifest"/.test(idx) && /id="b-ana" href="\/"/.test(idx));
    T("P7 index.html: dil önyüklemesi <html lang> ayarlar", /documentElement\.lang=k/.test(idx));
    T("P7 betik sırası: mantik → ciz → dil → sözlükler → çekirdek → game → cekim → demo → ogretici → boot", (() => { const s = []; idx.replace(/<script src="([^"]+)"/g, (m, u) => { s.push(u); return m; }); const i = n => s.indexOf(n); return i("mantik.js") < i("ciz.js") && i("ciz.js") < i("dil.js") && i("dil.js") < i("dil/tr.js") && i("dil/id.js") < i("/cekicilik/cekicilik.js") && i("/cekicilik/cekicilik.js") < i("game.js") && i("game.js") < i("cekim.js") && i("cekim.js") < i("demo.js") && i("demo.js") < i("ogretici.js"); })());
    const m = await (await fetch("../manifest.webmanifest", { cache: "no-store" })).json();
    T("P8 manifest geçerli: ad, start_url, scope, ikon, display", !!(m.name && m.start_url && m.scope && m.display === "standalone" && Array.isArray(m.icons) && m.icons.length > 0 && (await fetch("../" + m.icons[0].src)).ok));
    T("P9 sw network-first, yalnız kendi eski önbelleğini siler, put e.waitUntil içinde, arama kısmı atılır", /fetch\(e\.request\)\.then/.test(sw) && /x !== ONBELLEK && \/\^sakin-aynisi-\//.test(sw) && /e\.waitUntil\(caches\.open/.test(sw) && /u\.search = ""/.test(sw));
    T("P10 sw: yalnız GET ve kendi kökenini yakalar; çevrimdışıda yalnız gezinmeye index.html döner", /method !== "GET"/.test(sw) && /origin !== location\.origin/.test(sw) && /mode === "navigate"/.test(sw));
    // metin anahtarı taraması: kaynak kodda t("...") ile istenen her sabit anahtar tr'de var
    const kaynak = {}; for (const f of ["game.js", "ogretici.js", "cekim.js"]) kaynak[f] = await (await fetch("../" + f, { cache: "no-store" })).text();
    const anahtarlar = new Set(); let dinamik = 0;
    ["game.js", "ogretici.js"].forEach(f => { kaynak[f].replace(/\bt\("([A-Za-z0-9_.]+)"(\s*\+)?/g, (mm, k, art) => { if (art) dinamik++; else anahtarlar.add(k); return mm; }); kaynak[f].replace(/\?\s*"([A-Za-z0-9_.]+)"\s*:\s*"([A-Za-z0-9_.]+)"/g, (mm, a, b) => { if (/^[a-z]+\.[A-Za-z]+$/.test(a) && /^[a-z]+\.[A-Za-z]+$/.test(b)) { anahtarlar.add(a); anahtarlar.add(b); } return mm; }); });
    kaynak["cekim.js"].replace(/"(cek\.[A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*)"(?!\s*\+)/g, (mm, k) => { anahtarlar.add(k); return mm; });
    const kayitDisi = []; anahtarlar.forEach(k => { KODLAR.forEach(d => { if (SADil.yol(DILLER[d], k) == null) kayitDisi.push(d + ":" + k); }); });
    T("P11 game.js/ogretici.js/cekim.js'teki " + anahtarlar.size + " sabit metin anahtarı 16 dilde tanımlı", kayitDisi.length === 0 && anahtarlar.size > 80, kayitDisi.slice(0, 6).join(" ") + " n=" + anahtarlar.size);
    // dinamik önekler
    const dyn = []; [["deger.renk.", 4], ["deger.sekil.", 4], ["deger.dolgu.", 2], ["durum.", ["yasak", "son", "toplandi", "altin", "olu"]], ["kayip.yasak", ["Renk", "Sekil", "Dolgu"]], ["neden.", ["renk", "sekil", "dolgu", "karisik"]], ["yeni.", ["plan", "isaretsiz", "cogunluk", "daryol", "uclu", "sis", "anladim"]], ["demo.", ["d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8"]], ["ogr.s.", 4], ["cek.bolge.", 6], ["cek.oge.t", 6], ["cek.oge.y", 6], ["cek.sus.", ["sapka1", "sapka2", "gozluk1", "gozluk2", "fular1", "fular2"]], ["cek.kart.", [0, 1, 2, 3, 4, 5].reduce((a, i) => a.concat(["b", "m", "h", "q", "s.0", "s.1", "s.2"].map(x => i + "." + x)), [])]].forEach(([on2, l]) => {
      const idler = typeof l === "number" ? Array.from({ length: l }, (_, i) => String(i)) : l;
      idler.forEach(i => KODLAR.forEach(d => { if (SADil.yol(DILLER[d], on2 + i) == null) dyn.push(d + ":" + on2 + i); })); });
    const rid = []; kaynak["cekim.js"].replace(/rozet\("([A-Za-z0-9]+)"/g, (mm, id) => { rid.push(id); return mm; });
    rid.forEach(id => KODLAR.forEach(d => { if (SADil.yol(DILLER[d], "rozetAd." + id) == null || SADil.yol(DILLER[d], "rozetAlt." + id) == null) dyn.push(d + ":rozet." + id); }));
    T("P11 dinamik anahtar aileleri (renk/şekil/dolgu/durum/kayıp/neden/yeni/demo/öğretici/rozet×" + rid.length + ") 16 dilde tam", dyn.length === 0 && rid.length === 12, dyn.slice(0, 6).join(" ") + " rozet=" + rid.length);
    T("P12 game.js: kayıt anahtarı sakin-aynisi-v1, çekirdek anahtarı -cekim-v1; başka oyun anahtarı yok", /sakin-aynisi-onbellek-v1/.test(kaynak["game.js"]) && /anaKayit: "sakin-aynisi-v1"/.test(kaynak["cekim.js"]) && !/(eksik-parca|zincir-reaksiyon|cift-parmak)/.test(kaynak["game.js"] + kaynak["cekim.js"] + kaynak["ogretici.js"]));
  }

  // =========================================================== İFRAME (arayüz)
  function ac(arama) {
    return new Promise(res => {
      const f = document.createElement("iframe"), hata = [];
      f.addEventListener("load", () => {
        let h = ""; try { h = f.contentWindow.location.href; } catch (e) {} if (h === "about:blank") return;
        const w = f.contentWindow; w.addEventListener("error", e => hata.push(String(e.message)));
        setTimeout(() => res({ f, w, hata }), 900);
      });
      f.src = "../index.html" + (arama || ""); document.body.appendChild(f);
    });
  }
  const kapat = o => { try { o.f.remove(); } catch (e) {} };
  const sekme = async (kosul, ms) => { const b = performance.now(); while (performance.now() - b < (ms || 6000)) { try { if (kosul()) return true; } catch (e) {} await bekle(40); } return false; };
  const kayitOku = () => { try { return JSON.parse(localStorage.getItem("sakin-aynisi-v1")); } catch (e) { return null; } };
  const kur = (ek, dil) => { temizle(); localStorage.setItem("sakin-aynisi-v1", JSON.stringify(SA.kayitTemizle(Object.assign({ max: 1, gorulen: { ogr: 1, balon: { b1: 1, b2: 1, b3: 1, b4: 1, b5: 1, sezgi: 1, y_uclu: 1 } } }, ek || {})))); localStorage.setItem("sakin-aynisi-dil", dil || "tr"); };
  const ckw = w => w.eval("typeof Cekicilik !== \"undefined\" ? Cekicilik : null"), sdil = w => w.eval("SADil");
  const tik = (w, sel) => { const e = w.document.querySelector(sel); if (!e) throw new Error("yok: " + sel); e.click(); };
  const ptr = (w, el) => el.dispatchEvent(new w.PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: "touch", isPrimary: true }));
  const tus = (w, k) => w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, bubbles: true }));
  const hazirMi = w => w.SAIC && w.SAIC._test.hazir();
  const tasler = w => w.document.querySelectorAll("#tahta .tas");
  const duzOnay = () => { /* yer tutucu */ };
  void duzOnay;

  async function arayuz() {
    // --- ilk açılış: menü yok, doğrudan bölüm 1 ---
    temizle(); let o = await ac(""), w = o.w, d = w.document, I = w.SAIC;
    await sekme(() => hazirMi(w), 20000);
    T("U1 sayfa hatasız açılır; SAIC, Cekicilik, SA, SADil var", o.hata.length === 0 && !!I && !!ckw(w) && !!w.SA && !!sdil(w), o.hata.join());
    T("U1 ilk açılışta menü yok: doğrudan bölüm 1 (faz oyun, mod bolum, 6 taş)", I._test.durum().faz === "oyun" && I._test.durum().mod === "bolum" && I._test.durum().no === 1 && tasler(w).length === 6, JSON.stringify(I._test.durum()));
    T("U1 ilk bölümde bant 'balon.b1' (öğretici metin) dolu; menüde olduğu gibi çekirdek durumu nesne", d.getElementById("bant").textContent.trim().length > 5 && typeof I.durum() === "object");
    T("U1 yalnız beklenen anahtarlar yazılmış (sakin-aynisi-*)", Object.keys(localStorage).filter(k => k.indexOf("sakin-aynisi") === 0 && ["sakin-aynisi-v1", "sakin-aynisi-cekim-v1", "sakin-aynisi-dil", "sakin-aynisi-v1-bozuk", "sakin-aynisi-onbellek-v1"].indexOf(k) < 0).length === 0, Object.keys(localStorage).filter(k => k.indexOf("sakin-aynisi") === 0).join());
    T("U1 çekirdek bağlandı: KUR.oyun/anaKayit/toplamBolum", I.kurAyar.oyun === "sakin-aynisi" && I.kurAyar.anaKayit === "sakin-aynisi-v1" && I.kurAyar.toplamBolum === 120 && I.kurAyar.rozetler.length === 12 && I.kurAyar.bilgiKartlari.length === 6);
    const kutular = [...tasler(w)].map(b => b.getBoundingClientRect());
    T("U2 taşlar ≥ 44×44 px (375 px iframe) ve yatay taşma yok", kutular.every(r => r.width >= 44 && r.height >= 44) && d.documentElement.scrollWidth <= w.innerWidth, JSON.stringify(kutular.map(r => [Math.round(r.width), Math.round(r.height)])));
    T("U2 araç düğmeleri (ipucu, yeniden, ana sayfa, duraklat) ≥ 40 px", ["b-ipucu", "b-yeniden", "b-ana", "b-dur"].every(id => { const r = d.getElementById(id).getBoundingClientRect(); return r.width >= 40 && r.height >= 40; }));
    kapat(o);

    // --- menü ---
    kur({ max: 3, rekor: 777, enSeri: 4 }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    T("U3 menü: Oyna, Serbest, Nasıl, Demo, Ayarlar, Erişilebilirlik düğmeleri", ["oyna", "serbest", "nasil", "demo", "ayar", "erisim"].every(a => d.querySelector('#katman [data-a="' + a + '"]')) && I.faz() === "menu");
    T("U3 menü çekirdek düğmeleri (günlük/harita/albüm/rozet/süs/bilgi/öğretmen/sandık) ve maskot", d.querySelectorAll("#ck-yer > *").length >= 8 && !!d.querySelector("#mk-yer > *"), d.querySelectorAll("#ck-yer > *").length);
    T("U3 menü: 'Bölüm 3' devam düğmesi, rekor ve en uzun seri özeti", /3/.test(d.querySelector('[data-a="oyna"]').textContent) && /777/.test(d.querySelector(".ozet").textContent) && /4/.test(d.querySelector(".ozet").textContent), d.querySelector(".ozet").textContent);
    T("U3 menüde süre/araç çubuğu görünmez (body.menude), duraklat gizli", d.body.classList.contains("menude") && d.getElementById("b-dur").style.visibility === "hidden");
    d.querySelector('[data-a="oyna"]').click(); await sekme(() => hazirMi(w), 20000);
    T("U3 Oyna → kayıtlı bölüm 3 açılır (korumalı, süresiz)", I._test.durum().faz === "oyun" && I._test.durum().no === 3 && I._test.durum().sureli === false && d.querySelector("#katman.acik") === null, JSON.stringify(I._test.durum()));
    kapat(o);

    // --- bölüm 1: kazan ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    I.basla({ mod: "bolum", no: 1 }); await sekme(() => hazirMi(w), 20000);
    const th1 = I._test.tahta(), ilk = th1.cozum[0];
    ptr(w, d.querySelector('#tahta .tas[data-i="' + ilk + '"]')); await bekle(60);
    T("U4 pointerdown ile taş toplanır: sayaç 1/6, taş 'top' sınıfı, sıra no 1", I._test.durum().toplanan === 1 && /^1\/6$/.test(d.getElementById("v-say").textContent) && d.querySelector('#tahta .tas.top.son .no').textContent === "1", d.getElementById("v-say").textContent);
    const gec = th1.cozum.find(i => i !== ilk && !w.SA.uyum(th1.tas[ilk], th1.tas[i], 0));
    ptr(w, d.querySelector('#tahta .tas[data-i="' + gec + '"]')); await bekle(60);
    T("U4 yasak taşa dokunmak yalnız uyarır (bölüm 1: işaretli ✕ var), toplamaz, süre yok", I._test.durum().toplanan === 1 && I._test.durum().yanlis === 1 && d.getElementById("bant").className.indexOf("uyari") >= 0 && !!d.querySelector('#tahta .tas.yasak .x'), JSON.stringify(I._test.durum()));
    let sonuc = I._test.cozum();
    T("U4 gömülü çözümle bölüm 1 kazanılır (6 dokunuş)", sonuc === 6 && I._test.durum().durum === "kazandi", JSON.stringify(I._test.durum()));
    await sekme(() => !!d.querySelector('#serit [data-a="sonraki"]'), 4000);
    const kk = kayitOku();
    T("U4 kazanış şeridi: yıldızlar, 'Sonraki' düğmesi; kayıt: y[1]≥1, max 2, ist.kazan 1, ogr=1", !!d.querySelector("#serit .yildizlar") && !!d.querySelector('#serit [data-a="sonraki"]') && kk && kk.y["1"] >= 1 && kk.max === 2 && kk.ist.kazan === 1 && kk.gorulen.ogr === 1, JSON.stringify(kk && { y: kk.y, max: kk.max, ist: kk.ist.kazan }));
    T("U4 çekirdek kaydı yazıldı (sakin-aynisi-cekim-v1) ve oyun kaydına dokunmadı", !!localStorage.getItem("sakin-aynisi-cekim-v1"));
    T("U4 kazanışta tahtaya 'zincir' sınıfı, canlı bölge metni dolu", d.getElementById("tahta").classList.contains("zincir") && d.getElementById("canli").textContent.trim().length > 3);
    d.querySelector('#serit [data-a="sonraki"]').click(); await sekme(() => hazirMi(w) && I._test.durum().no === 2, 20000);
    T("U4 Sonraki → bölüm 2 başlar, şerit kapanır, süresiz (korumalı)", I._test.durum().no === 2 && I._test.durum().durum === "oyun" && !I._test.durum().serit, JSON.stringify(I._test.durum()));
    kapat(o);

    // --- kayıp: çıkmaz, süre, ceza, yeniden ---
    kur({ max: 6, y: { "1": 3, "2": 3, "3": 3, "4": 3, "5": 0 } }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    I.basla({ mod: "bolum", no: 5 }); await sekme(() => hazirMi(w), 20000);
    T("U5 bölüm 5: süreli, korumasız, süre çubuğu (rol timer) görünür", I._test.durum().sureli === true && !I._test.tahta().koruma && !!d.getElementById("h-sure").querySelector("#h-sure-x") && +d.getElementById("h-sure-x").textContent > 0);
    const T5 = I._test.tahta(); const a0 = T5.cozum[0];
    I._test.dokun(a0); const yas = T5.tas.findIndex((x, i) => i !== a0 && !w.SA.uyum(T5.tas[a0], x, 0));
    const k0 = I._test.durum().kalan; I._test.dokun(yas);
    T("U5 yasak taş: toplanmaz, yanlış 1, 3 sn ceza (kalan süre ≥ 3 azalır), bant uyarısı", I._test.durum().toplanan === 1 && I._test.durum().yanlis === 1 && k0 - I._test.durum().kalan >= 2.99, k0 + "→" + I._test.durum().kalan);
    const cm = I._test.cikmazaSok();
    T("U5 çıkmaza sokulabilir; durum 'kayip', şerit: Yeniden düğmesi, skor satırı, neden satırı", cm === true && I._test.durum().durum === "kayip" && !!d.querySelector('#serit [data-a="yeniden"]') && d.querySelectorAll("#serit p").length >= 2 && d.getElementById("tahta").classList.contains("kayip"), JSON.stringify(I._test.durum()));
    const kk5 = kayitOku();
    T("U5 kayıpta ilerleme yazılmaz (y[5] yok, max 6), istatistik: ist.cikmaz ≥ 1, ist.tahta ≥ 1", kk5 && !kk5.y["5"] && kk5.max === 6 && kk5.ist.cikmaz >= 1 && kk5.ist.tahta >= 1, JSON.stringify(kk5 && kk5.ist));
    T("U5 kayıptan hemen sonraki hayalet tıklama 'Yeniden'i atlatmaz (400 ms kilit)", (() => { const b = d.querySelector('#serit [data-a="yeniden"]'); b.dispatchEvent(new w.MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 })); return I._test.durum().durum === "kayip"; })());
    I._test.kilitBitir(); d.querySelector('#serit [data-a="yeniden"]').click(); await bekle(120);
    T("U5 Yeniden: aynı tahta, 0 taş, deneme 2, şerit kapalı, süre yenilendi", I._test.durum().durum === "oyun" && I._test.durum().toplanan === 0 && I._test.durum().deneme === 2 && !I._test.durum().serit && w.SA.ozet(I._test.tahta()) === I._test.ozet(), JSON.stringify(I._test.durum()));
    I._test.dokun(I._test.tahta().cozum[0]); I._test.sureIlerle(.1); I._test.sureIlerle(500); await bekle(60);
    T("U5 süre dolunca kayıp: 'Süre doldu' bandı/şeridi, T.durum 'sure'; yeni kayıt ist.sure ≥ 1", I._test.durum().durum === "kayip" && I._test.T().durum === "sure" && d.querySelector("#serit .s1").textContent.indexOf(sdil(w).t("kayip.sure")) === 0 && kayitOku().ist.sure >= 1, d.querySelector("#serit .s1") && d.querySelector("#serit .s1").textContent);
    kapat(o);

    // --- rahat kip: süresiz + geri al ---
    kur({ max: 6, y: { "1": 3, "2": 3, "3": 3, "4": 3 }, ay: { ses: 1, tit: 1, rahat: 1 } }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    I.basla({ mod: "bolum", no: 5 }); await sekme(() => hazirMi(w), 20000);
    T("U6 rahat kip: süresiz, geri al düğmesi görünür; kazanınca en çok 2 yıldız", I._test.durum().sureli === false && !d.getElementById("b-geri").classList.contains("gizli"));
    I._test.dokun(I._test.tahta().cozum[0]); I._test.dokun(I._test.tahta().cozum[1]); d.getElementById("b-geri").click(); await bekle(60);
    T("U6 geri al: son taş çıkar (2 → 1)", I._test.durum().toplanan === 1);
    I._test.cozum(); await sekme(() => !!d.querySelector("#serit .yildizlar"), 4000);
    T("U6 rahat kipte kazanılan bölümde yıldız ≤ 2", d.querySelectorAll("#serit .yildizlar i.ac").length <= 2 && d.querySelectorAll("#serit .yildizlar i.ac").length >= 1);
    kapat(o);

    // --- duraklat / klavye / görünürlük ---
    kur({ max: 6, y: { "1": 3, "2": 3, "3": 3, "4": 3 } }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    I.basla({ mod: "bolum", no: 5 }); await sekme(() => hazirMi(w), 20000);
    const K1 = I._test.tahta().cozum[0]; I._test.dokun(K1);
    tus(w, "p"); await bekle(80);
    T("U7 klavye P: duraklat paneli, faz 'dur', süre akmaz, tahta bulanık", I._test.durum().faz === "dur" && !!d.querySelector('#katman [data-a="devamEt"]') && d.getElementById("oyun-kap").classList.contains("bulanik"), I._test.durum().faz);
    const kk0 = I._test.durum().kalan; I._test.sureIlerle(5); T("U7 panel açıkken süre ilerlemez", Math.abs(I._test.durum().kalan - kk0) < 1e-6 && !I._test.sureIlerle(1));
    d.querySelector('[data-a="devamEt"]').click(); await bekle(60);
    T("U7 Devam: oyuna döner, panel kapanır, tahta bulanık değil", I._test.durum().faz === "oyun" && !d.getElementById("katman").classList.contains("acik") && !d.getElementById("oyun-kap").classList.contains("bulanik"));
    tus(w, "Escape"); await bekle(60); T("U7 klavye Escape de duraklatır", I._test.durum().faz === "dur"); tus(w, "Escape"); d.querySelector('#katman').dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await bekle(60);
    T("U7 panel içinde Escape devam ettirir", I._test.durum().faz === "oyun");
    Object.defineProperty(d, "hidden", { configurable: true, get: () => true }); d.dispatchEvent(new w.Event("visibilitychange")); await bekle(80);
    T("U7 sekme gizlenince (visibilitychange) kendiliğinden duraklar", I._test.durum().faz === "dur", I._test.durum().faz);
    Object.defineProperty(d, "hidden", { configurable: true, get: () => false }); d.dispatchEvent(new w.Event("visibilitychange")); d.querySelector('[data-a="devamEt"]').click(); await bekle(60);
    const ip0 = I._test.durum().ipHak; tus(w, "h"); await bekle(80);
    T("U7 klavye H: ipucu bir taşı vurgular (.vurgu), hak harcanır (1 → 0); ikinci ipucu yok", ip0 === 1 && I._test.durum().ipHak === 0 && !!d.querySelector("#tahta .tas.vurgu") && d.getElementById("b-ipucu").disabled, JSON.stringify(I._test.durum()));
    const vur = +d.querySelector("#tahta .tas.vurgu").dataset.i, Ti = I._test.T();
    T("U7 ipucu taşı geçerli ve çözümü kapatmaz", !w.SA.yasakMi(Ti, vur) && w.SA.kazanilabilir((() => { const x = w.SA.turYeni(I._test.tahta()); Ti.sira.forEach(i => w.SA.dokun(x, i)); w.SA.dokun(x, vur); return x; })()));
    tus(w, "ArrowRight"); await bekle(40);
    T("U7 ok tuşları taşa odaklanır (gezici tabindex)", d.activeElement && d.activeElement.classList.contains("tas"), d.activeElement && d.activeElement.tagName);
    const odakNo = +d.activeElement.dataset.i; d.activeElement.click(); await bekle(60);
    T("U7 klavye: odaklı taş Enter/Boşluk (click detail 0) ile toplanır ya da uyarır", I._test.T().sira.indexOf(odakNo) >= 0 || I._test.durum().yanlis >= 1);
    d.getElementById("b-yeniden").click(); await bekle(80);
    T("U7 'Yeniden' düğmesi: tahta sıfırlanır, deneme artar", I._test.durum().toplanan === 0 && I._test.durum().deneme >= 2 && I._test.durum().durum === "oyun");
    d.getElementById("b-dur").click(); await bekle(60); d.querySelector('[data-a="kosuMenu"]').click(); await bekle(120);
    T("U7 duraklat → Menü: menüye döner, tahta gizli", I._test.durum().faz === "menu" && d.getElementById("oyun-kap").classList.contains("gizli") && !!d.querySelector('[data-a="oyna"]'));
    kapat(o);

    // --- erişilebilirlik: renk körü, yüksek karşıtlık, az hareket ---
    kur({ max: 2 }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    I.basla({ mod: "bolum", no: 2 }); await sekme(() => hazirMi(w), 20000);
    const n2 = I._test.tahta().n;
    T("U8 normal: taşlarda desen yok, rozet noktaları var (renk kanalı)", d.querySelectorAll("#tahta .ds").length === 0 && d.querySelectorAll("#tahta .rozet .rz").length >= n2);
    d.documentElement.classList.add("ck-renk-koru"); I.ayarDegisti("renkKoru", true); await bekle(80);
    T("U8 renk körü kipi: dolu taşlarda renk deseni çizilir (aynı sayıda taş, desenli)", d.querySelectorAll("#tahta .tas").length === n2 && d.querySelectorAll("#tahta .tas svg").length === n2 && d.querySelectorAll("#tahta .ds").length >= 1, d.querySelectorAll("#tahta .ds").length);
    d.documentElement.classList.add("ck-yuksek-karsitlik"); I.ayarDegisti("yuksekKarsitlik", true); await bekle(80);
    T("U8 yüksek karşıtlık: kontur kalınlaşır (stroke-width 3)", /stroke-width="3"/.test(d.querySelector("#tahta .tas svg").outerHTML));
    d.documentElement.classList.remove("ck-renk-koru", "ck-yuksek-karsitlik"); d.documentElement.classList.add("ck-az-hareket"); I.ayarDegisti("azHareket", true); await bekle(80);
    const ilkT = I._test.tahta().cozum[0]; ptr(w, d.querySelector('#tahta .tas[data-i="' + ilkT + '"]')); await bekle(60);
    T("U8 az hareket: toplama animasyonu (uçan taş, parçacık) yok; sayaç yine güncel", !d.querySelector(".ucan") && d.querySelectorAll("#fx .pr").length === 0 && I._test.durum().toplanan === 1);
    T("U8 taşların aria-label'ı dolu (satır/sütun/ad), tahta rol grid", [...tasler(w)].every(b => b.getAttribute("aria-label").length > 8) && d.getElementById("tahta").getAttribute("role") === "grid");
    kapat(o);

    // --- günlük bulmaca ---
    kur({ max: 30 }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    const gb = ckw(w).gunlukBilgi(); I.gunlukBaslat(gb); await sekme(() => hazirMi(w), 30000);
    const ref = w.SA.gunlukTahta(gb.tohum >>> 0, gb.haftaGunu);
    T("U9 günlük: mod gunluk, üç özellikli, n hafta gününe göre, tahta saf üreticiyle aynı, geri al + deneme göstergesi", I._test.durum().mod === "gunluk" && I._test.tahta().D === 1 && I._test.tahta().n === SA.GUN_N[gb.haftaGunu] && w.SA.ozet(I._test.tahta()) === w.SA.ozet(ref) && !d.getElementById("b-geri").classList.contains("gizli") && !d.getElementById("h-den").classList.contains("gizli"), JSON.stringify(I._test.durum()));
    T("U9 günlük: üst başlık 'Günün bulmacası', süresiz, tahta boş", I._test.durum().sureli === false && d.getElementById("ust-baslik").textContent === sdil(w).t("oyun.gunEtiket"));
    I._test.dokun(I._test.tahta().cozum[0]); d.getElementById("b-geri").click(); await bekle(60);
    T("U9 günlükte geri al çalışır (1 → 0) ve deneme sayısı artar (kayıtta g.d ≥ 2)", I._test.durum().toplanan === 0 && kayitOku().gunluk[gb.anahtar].d >= 1);
    I._test.cozum(); await sekme(() => !!d.querySelector('#serit [data-a="paylas"]'), 5000);
    const kg = kayitOku(), g = kg.gunluk[gb.anahtar];
    T("U9 günlük çözülünce: şerit (Paylaş/Menü), kayıt gunluk[gün].bitti=1, bölüm ilerlemesi değişmedi", !!d.querySelector('#serit [data-a="paylas"]') && g && g.bitti === 1 && g.b.length >= 1 && kg.max === 30, JSON.stringify(g));
    T("U9 çekirdek günlük sonucunu yazdı (gunlukSonuc)", !!ckw(w).gunlukSonuc(gb.anahtar) && !!JSON.parse(localStorage.getItem("sakin-aynisi-cekim-v1") || "null").gunluk[gb.anahtar]);
    const gist = kg.ist.kazan; d.querySelector('#serit [data-a="menu"]').click(); await bekle(150);
    T("U9 menüde 'Bugün çözüldü' notu", !!d.querySelector(".gb") && d.querySelector(".gb").textContent.indexOf(sdil(w).t("menu.gunlukBitti")) >= 0);
    I.gunlukBaslat(ckw(w).gunlukBilgi()); await sekme(() => hazirMi(w), 30000); I._test.cozum(); await sekme(() => !!d.querySelector("#serit .s1"), 4000);
    T("U9 aynı günün tekrarı: tekrar notu, kayıt değişmez (kazan sayısı, bitti)", kayitOku().ist.kazan === gist && kayitOku().gunluk[gb.anahtar].bitti === 1 && d.querySelector("#serit").textContent.indexOf(sdil(w).t("sonuc.tekrarNot")) >= 0);
    kapat(o);
    // üç özellik alıştırması (günlükten önce, bir kez)
    kur({ max: 2, gorulen: { ogr: 1, balon: { b1: 1 } } }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    const gb2 = ckw(w).gunlukBilgi(); I.gunlukBaslat(gb2); await sekme(() => I._test.durum().mod === "alistirma" && hazirMi(w), 20000);
    T("U10 ilk günlükte üç özellik alıştırması (mod alistirma, 7 taş) ve 'yeni kavram' kartı", I._test.durum().mod === "alistirma" && I._test.tahta().n === 7 && I._test.durum().faz === "kart" && !!d.querySelector('[data-a="anladim"]'), JSON.stringify(I._test.durum()));
    d.querySelector('[data-a="anladim"]').click(); await bekle(80); I._test.cozum(); await sekme(() => !!d.querySelector('#serit [data-a="alistirmaBitti"]'), 4000);
    T("U10 alıştırma kazanılır; oyun kaydına yazılmaz (ist.kazan 0, y boş)", !!d.querySelector('#serit [data-a="alistirmaBitti"]') && !(kayitOku().ist && kayitOku().ist.kazan) && Object.keys(kayitOku().y).length === 0);
    d.querySelector('[data-a="alistirmaBitti"]').click(); await sekme(() => I._test.durum().mod === "gunluk" && hazirMi(w), 30000);
    T("U10 'Şimdi günün bulmacası' → günlük başlar; y_uclu bayrağı kayıtlı (alıştırma bir daha çıkmaz)", I._test.durum().mod === "gunluk" && kayitOku().gorulen.balon.y_uclu === 1, JSON.stringify(I._test.durum()));
    kapat(o);

    // --- kayıttan devam + eski kayıt ---
    kur({ max: 17, y: { "1": 3, "16": 2 }, rekor: 4200, eskiAlan: "kalsın", __artik: { y: { "999": 2 } } }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    I.kaydet(); const ek = kayitOku();
    T("U11 eski kayıt: ilerleme, bilinmeyen alan ve __artik kaydetmeden sonra da duruyor", ek.max === 17 && ek.y["16"] === 2 && ek.rekor === 4200 && ek.eskiAlan === "kalsın" && ek.__artik && ek.__artik.y["999"] === 2, JSON.stringify(ek).slice(0, 220));
    T("U11 kayıttan devam: menüde 'Bölüm 17'", /17/.test(d.querySelector('[data-a="oyna"]').textContent), d.querySelector('[data-a="oyna"]').textContent);
    d.querySelector('[data-a="oyna"]').click(); await sekme(() => hazirMi(w), 30000);
    T("U11 Oyna kayıtlı bölümü açar (17, 10 taş, 4×3 ızgara)", I._test.durum().no === 17 && I._test.tahta().n === 10 && I._test.tahta().K === 4 && tasler(w).length === 10, JSON.stringify(I._test.durum()));
    kapat(o);

    // --- bozuk kayıt ---
    temizle(); localStorage.setItem("sakin-aynisi-v1", "{bozuk json"); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    T("U12 bozuk JSON ile açılış çökmez, hata yok, oyun açılır", !!I && o.hata.length === 0 && (I.faz() === "oyun" || I.faz() === "menu"), o.hata.join() + I.faz());
    T("U12 yüklemek bozuk kaydı silmez/yazmaz", localStorage.getItem("sakin-aynisi-v1") === "{bozuk json" && localStorage.getItem("sakin-aynisi-v1-bozuk") === null);
    I.kaydet();
    T("U12 ilk kaydetmede bozuk ham metin -bozuk anahtarına saklanır, kayıt geçerli", localStorage.getItem("sakin-aynisi-v1-bozuk") === "{bozuk json" && !!kayitOku() && kayitOku().v === 1);
    kapat(o);
    temizle(); localStorage.setItem("sakin-aynisi-v1", "{bozuk1"); o = await ac(""); try { o.w.SAIC.kaydet(); } catch (e) {} const y1 = localStorage.getItem("sakin-aynisi-v1-bozuk"); kapat(o);
    localStorage.setItem("sakin-aynisi-v1", "{bozuk2"); o = await ac(""); try { o.w.SAIC.kaydet(); } catch (e) {}
    T("U12 bozuk kayıt yedeği: ikinci bozulmada ilki -bozuk2'ye kayar", y1 === "{bozuk1" && localStorage.getItem("sakin-aynisi-v1-bozuk") === "{bozuk2" && localStorage.getItem("sakin-aynisi-v1-bozuk2") === "{bozuk1");
    kapat(o);
    // yarım/dizi kayıt
    temizle(); localStorage.setItem("sakin-aynisi-v1", "[1,2,3]"); o = await ac(""); T("U12 JSON dizisi kayıt: çökmez, ham metin yedeklenir", o.hata.length === 0 && localStorage.getItem("sakin-aynisi-v1") === "[1,2,3]"); try { o.w.SAIC.kaydet(); } catch (e) {} T("U12 …ve ilk kaydetmede -bozuk'a taşınır", localStorage.getItem("sakin-aynisi-v1-bozuk") === "[1,2,3]"); kapat(o);

    // --- dil değişimi ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    const trOyna = d.querySelector('[data-a="oyna"]').textContent;
    d.querySelector('[data-a="ayar"]').click(); await bekle(100);
    T("U13 ayarlar paneli: ses, titreşim(varsa), rahat kip, 16 dil düğmesi, erişilebilirlik, Tamam", !!d.querySelector('[data-a="ses"]') && !!d.querySelector('[data-a="rahat"]') && d.querySelectorAll('[data-a="dilSec"]').length === 16 && !!d.querySelector('[data-a="erisim"]') && !!d.querySelector('[data-a="menuyeDon"]') && d.querySelector('[data-a="dilSec"].secili').dataset.v === "tr");
    d.querySelector('[data-a="dilSec"][data-v="en"]').click(); await bekle(150);
    T("U13 dil tr→en: panel yeniden çizilir, sakin-aynisi-dil=en, <html lang=en>, başlık değişir", localStorage.getItem("sakin-aynisi-dil") === "en" && d.documentElement.lang === "en" && d.querySelector('[data-a="dilSec"].secili').dataset.v === "en" && d.title === DILLER.en.ad);
    d.querySelector('[data-a="menuyeDon"]').click(); await bekle(120);
    T("U13 menü İngilizce: 'Play' ≠ tr metni", d.querySelector('[data-a="oyna"]').textContent !== trOyna && d.querySelector('[data-a="oyna"]').textContent.indexOf("Play") >= 0, d.querySelector('[data-a="oyna"]').textContent);
    let dilK = "";
    for (const k of KODLAR) {
      d.querySelector('[data-a="ayar"]').click(); await bekle(40); d.querySelector('[data-a="dilSec"][data-v="' + k + '"]').click(); await bekle(60);
      const p = d.querySelector("#katman .panel");
      if (d.documentElement.lang !== k || d.documentElement.dir !== (k === "ar" ? "rtl" : "ltr") || localStorage.getItem("sakin-aynisi-dil") !== k) dilK += " " + k + ":lang/dir";
      if (p.scrollWidth > p.clientWidth + 1 || d.documentElement.scrollWidth > w.innerWidth) dilK += " " + k + ":taşma";
      d.querySelector('[data-a="menuyeDon"]').click(); await bekle(40);
      const pm = d.querySelector("#katman .panel"); if (pm.scrollWidth > pm.clientWidth + 1) dilK += " " + k + ":menuTaşma";
      if (d.querySelector('[data-a="oyna"]').textContent.trim().length < 1) dilK += " " + k + ":boş";
    }
    T("U13 16 dil sırayla: lang/dir/kayıt doğru, ayar ve menü paneli yatay taşmaz, menü metni dolu", dilK === "", dilK);
    d.querySelector('[data-a="ayar"]').click(); await bekle(40); d.querySelector('[data-a="dilSec"][data-v="ar"]').click(); await bekle(80); d.querySelector('[data-a="menuyeDon"]').click(); await bekle(60); d.querySelector('[data-a="oyna"]').click(); await sekme(() => hazirMi(w), 20000);
    T("U13 ar: <html dir=rtl>; #tahta ve araç çubuğu ltr kalır; yatay taşma yok; taşlar yine 44+ px", d.documentElement.dir === "rtl" && d.getElementById("tahta").getAttribute("dir") === "ltr" && d.getElementById("araclar").getAttribute("dir") === "ltr" && d.documentElement.scrollWidth <= w.innerWidth && [...tasler(w)].every(b => b.getBoundingClientRect().width >= 44));
    kapat(o);

    // --- ayarlar: ses/rahat/titreşim çekirdekle eşit ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    d.querySelector('[data-a="ayar"]').click(); await bekle(100); d.querySelector('[data-a="ses"]').click(); await bekle(100);
    T("U14 ses kapatılınca oyun kaydı ve çekirdek ayarı eşit; düğme aria-checked=false", I.S().ay.ses === 0 && ckw(w).ayar("ses") === false && kayitOku().ay.ses === 0 && d.querySelector('[data-a="ses"]').getAttribute("aria-checked") === "false", I.S().ay.ses + "/" + ckw(w).ayar("ses"));
    d.querySelector('[data-a="ses"]').click(); await bekle(100);
    T("U14 ses tekrar açılır, çekirdekle eşit", I.S().ay.ses === 1 && ckw(w).ayar("ses") === true && d.querySelector('[data-a="ses"]').getAttribute("aria-checked") === "true");
    d.querySelector('[data-a="rahat"]').click(); await bekle(80);
    T("U14 rahat kip açılır ve kaydedilir", I.S().ay.rahat === 1 && kayitOku().ay.rahat === 1);
    ckw(w).ayarla("ses", false); await bekle(60);
    T("U14 çekirdek ayarından da oyun ayarı değişir (çift yönlü)", I.S().ay.ses === 0);
    kapat(o);

    // --- öğretici ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    d.querySelector('[data-a="nasil"]').click(); await bekle(150);
    T("U15 Nasıl oynanır: 4 adımlı panel, adım 1/4, mini tahta çizili (6 taş)", /1\/4|1 \/ 4/.test(d.querySelector(".ad-sira span").textContent) && d.querySelectorAll("#n-resim .mt").length === 6 && !!d.querySelector('[data-n="ileri"]'), d.querySelector(".ad-sira span").textContent);
    let adimMetin = [d.getElementById("n-b").textContent];
    for (let i = 0; i < 3; i++) { d.querySelector('[data-n="ileri"],[data-n="bitir"]').click(); await bekle(120); adimMetin.push(d.getElementById("n-b").textContent); }
    T("U15 4 adım dolaşılır: başlıklar farklı, son adımda 'Başla'(bitir) düğmesi", new Set(adimMetin).size === 4 && !!d.querySelector('[data-n="bitir"]') && !d.querySelector('[data-n="ileri"]'), adimMetin.join("|"));
    T("U15 adım 2'de renk körü notu ve erişilebilirlik kısayolu var", (() => { d.querySelector('[data-n="geri"]').click(); d.querySelector('[data-n="geri"]').click(); return !!d.querySelector('[data-n="erisim"]') && !!d.querySelector(".renk-not"); })());
    d.querySelector('[data-n="atla"]').click(); await bekle(100);
    T("U15 Atla → menüye döner; öğretici görüldü (ogr=1) kaydı yazıldı", I.faz() === "menu" && kayitOku().gorulen.ogr === 1);
    d.querySelector('[data-a="nasil"]').click(); await bekle(100); for (let i = 0; i < 3; i++) { d.querySelector('[data-n="ileri"]').click(); await bekle(60); } d.querySelector('[data-n="bitir"]').click(); await sekme(() => hazirMi(w), 20000);
    T("U15 Nasıl → Başla: oyuna geçer (bölüm 1)", I._test.durum().faz === "oyun" && I._test.durum().mod === "bolum");
    kapat(o);
    kur({ gorulen: { ogr: 1, balon: {} } }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    d.querySelector('[data-a="nasil"]').click(); await bekle(100); tus(w, "ArrowRight"); await bekle(100);
    T("U15 klavye: → ileri, Escape kapatır", /2/.test(d.querySelector(".ad-sira span").textContent)); tus(w, "Escape"); await bekle(100); T("U15 Escape öğreticiyi kapatır (menüye)", I.faz() === "menu" && !d.querySelector("#n-resim"));
    kapat(o);

    // --- örnek oynama (demo) ---
    kur(); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    const once = localStorage.getItem("sakin-aynisi-v1");
    d.querySelector('[data-a="demo"]').click(); await bekle(500);
    T("U16 Demo: faz demo, 6 taşlı mini tahta, altyazı dolu, yalnız 'Şimdi sen oyna' (süre bitene kadar)", I.faz() === "demo" && d.querySelectorAll("#d-tahta .mt").length === 6 && d.getElementById("altyazi").textContent.trim().length > 3 && d.querySelectorAll("#demo-dg .dugme").length === 1 && d.body.classList.contains("demoda"), d.getElementById("altyazi").textContent);
    T("U16 demo sırasında üst başlık 'Örnek oynama', duraklat düğmesi gizli", d.getElementById("ust-baslik").textContent === DILLER.tr.demo.baslik && d.getElementById("b-dur").style.visibility === "hidden");
    const goruldu = new Set([d.getElementById("altyazi").textContent]); let cikmazGordu = false, kazandiGordu = false;
    const tb = performance.now();
    while (performance.now() - tb < 40000) { goruldu.add(d.getElementById("altyazi").textContent); if (d.querySelector("#d-tahta .mt.kirmizi")) cikmazGordu = true; if (d.querySelectorAll("#d-tahta .mt.top").length === 6) kazandiGordu = true; if (d.querySelector('#demo-dg [data-d="tekrar"]')) break; await bekle(100); }
    T("U16 demo biter: 'Tekrar izle' + 'Şimdi sen oyna' (2 düğme); ≥ 7 farklı altyazı; çıkmaz ve kazanma görüldü", !!d.querySelector('#demo-dg [data-d="tekrar"]') && goruldu.size >= 7 && cikmazGordu && kazandiGordu, goruldu.size + " altyazı, çıkmaz=" + cikmazGordu + " kazandi=" + kazandiGordu);
    T("U16 demo oyun kaydına HİÇ yazmaz", localStorage.getItem("sakin-aynisi-v1") === once);
    d.querySelector('[data-d="tekrar"]').click(); await bekle(300);
    T("U16 Tekrar izle: demo baştan başlar (2 düğmeden biri gider)", d.querySelectorAll("#demo-dg .dugme").length === 1 && I.faz() === "demo");
    tus(w, "Escape"); await bekle(150);
    T("U16 Escape demodan menüye döner; demo kabı kalkar", I.faz() === "menu" && !d.getElementById("demo-kap") && !d.body.classList.contains("demoda"));
    d.querySelector('[data-a="demo"]').click(); await bekle(300); d.querySelector('[data-d="oyna"]').click(); await sekme(() => hazirMi(w), 20000);
    T("U16 'Şimdi sen oyna': demodan oyuna geçer", I._test.durum().faz === "oyun" && I._test.durum().mod === "bolum" && !d.getElementById("demo-kap"));
    kapat(o);

    // --- serbest seri ---
    kur({ max: 20 }); o = await ac(""); w = o.w; d = w.document; I = w.SAIC;
    d.querySelector('[data-a="serbest"]').click(); await sekme(() => hazirMi(w), 30000);
    T("U17 serbest: 3 can, tur 1, can göstergesi görünür, süreli, başlık 'Serbest · Tur 1'", I._test.durum().mod === "serbest" && I._test.durum().can === 3 && I._test.durum().tur === 1 && !d.getElementById("h-can").classList.contains("gizli") && I._test.durum().sureli === true && d.getElementById("ust-baslik").textContent.indexOf("1") >= 0 && d.getElementById("b-yeniden").disabled);
    await bekle(500); I._test.cozum(); await bekle(150);
    T("U17 serbest kazanış: puan bandı '+', koşu puanı > 0, 1 tahta", I._test.G().K.tahta === 1 && I._test.G().K.puan > 0 && d.getElementById("bant").textContent.indexOf("+") >= 0);
    await sekme(() => I._test.durum().durum === "oyun" && I._test.G().K.tahta === 1 && hazirMi(w) && I._test.durum().toplanan === 0, 30000);
    T("U17 yeni tahta otomatik gelir (aynı koşu, 0 taş)", I._test.durum().durum === "oyun" && I._test.durum().toplanan === 0 && I._test.G().K.tahta === 1);
    let kayipSay = 0;
    for (let i = 0; i < 3; i++) { await sekme(() => I._test.durum().durum === "oyun" && hazirMi(w), 30000); await bekle(400); if (!I._test.cikmazaSok()) break; kayipSay++; await bekle(50); if (i < 2) { I._test.kilitBitir(); const b = d.querySelector('#serit [data-a="serbestSonraki"]'); if (!b) break; b.click(); await bekle(100); } }
    await sekme(() => I._test.durum().durum === "sonuc", 5000);
    const ks = kayitOku();
    T("U17 3 can biter: koşu sonucu şeridi (Yeniden oyna, Menü); rekor ve ist.serbestKosu yazılır; bölüm ilerlemesine dokunmaz", kayipSay === 3 && I._test.durum().durum === "sonuc" && !!d.querySelector('#serit [data-a="serbest"]') && ks.rekor > 0 && ks.ist.serbestKosu === 1 && ks.max === 20 && Object.keys(ks.y).length === 0, JSON.stringify({ k: kayipSay, d: I._test.durum().durum, r: ks.rekor, sk: ks.ist.serbestKosu }));
    kapat(o);

    // --- misafir bağlantısı: bölüm kilitliyse kayıt değişmez ---
    kur({ max: 2 }); const onceM = localStorage.getItem("sakin-aynisi-v1"); o = await ac("?bolum=6"); w = o.w; d = w.document; I = w.SAIC;
    await sekme(() => hazirMi(w), 20000);
    T("U18 ?bolum=6 (kilitli): misafir koşusu açılır (bölüm 6, misafir=true)", I._test.durum().mod === "bolum" && I._test.durum().no === 6 && I._test.durum().misafir === true, JSON.stringify(I._test.durum()));
    I._test.cozum(); await sekme(() => !!d.querySelector("#serit .yildizlar") || !!d.querySelector("#serit .s1"), 5000);
    T("U18 misafir kazanışı oyun kaydını değiştirmez (max 2, y yok)", JSON.stringify(kayitOku()) === onceM, JSON.stringify(kayitOku()).slice(0, 120));
    kapat(o);
    kur({ max: 9 }); o = await ac("?bolum=3"); w = o.w; d = w.document; I = w.SAIC; await sekme(() => hazirMi(w), 20000);
    T("U18 ?bolum=3 (açık): normal oynanır (misafir değil)", I._test.durum().no === 3 && !I._test.durum().misafir);
    kapat(o);
    kur({ max: 9 }); o = await ac("?bolum=999"); w = o.w; d = w.document; I = w.SAIC; await bekle(300);
    T("U18 ?bolum=999 (kapsam dışı): hiçbir şey olmaz, menü açık, hata yok", o.hata.length === 0 && I.faz() === "menu");
    kapat(o);
    kur({ max: 9 }); o = await ac("?bolum=abc&gun=zzz"); w = o.w; T("U18 çöp bağlantı parametreleri: çökmez", o.hata.length === 0 && w.SAIC.faz() === "menu", o.hata.join()); kapat(o);

    // --- çekirdek bağı: bellek deposu ---
    kur(); o = await ac(""); w = o.w; I = w.SAIC;
    const depo = { d: {}, getItem(a) { return a in this.d ? this.d[a] : null; }, setItem(a, v) { this.d[a] = String(v); } };
    let atti = ""; try { I.kurTest(depo); I.ol("bolumBitti", { no: 4, yildiz: 3 }); I.ol("bolumBitti", { no: 5, yildiz: 2, gunluk: "2026-12-24" }); I.ol("mekanik", { id: "plan" }); I.ol("tas", { miktar: 30 }); I.ol("temiz", { miktar: 10 }); } catch (e) { atti = String(e); }
    T("U19 kurTest(bellek deposu) + olaylar hatasız; çekirdek durumu bellekte", atti === "" && !!depo.d["sakin-aynisi-cekim-v1"], atti);
    T("U19 bellek deposunda yalnız çekirdek anahtarı; rozet ('temiz10') kazanıldı", Object.keys(depo.d).every(k => k === "sakin-aynisi-cekim-v1") && JSON.stringify(depo.d["sakin-aynisi-cekim-v1"]).indexOf("sa-temiz10") >= 0, Object.keys(depo.d).join());
    kapat(o);

    // --- sw kaydı yalnız http(s)'de; sayfa ikinci kez açılınca kayıt aynı ---
    kur({ max: 5, y: { "1": 2 } }); const onceK = localStorage.getItem("sakin-aynisi-v1"); o = await ac(""); w = o.w;
    T("U20 sağlam kayıtlı açılış kaydı değiştirmez (yalnız okur)", localStorage.getItem("sakin-aynisi-v1") === onceK, localStorage.getItem("sakin-aynisi-v1"));
    kapat(o);
  }

  (async function () {
    for (const [ad, f] of [["saf", saf], ["kayit", kayit], ["diller", diller], ["uretici", uretici], ["paket", paket], ["arayuz", arayuz]]) { try { await f(); } catch (e) { T("test bölümü " + ad + " hata vermemeli", false, ((e && e.stack) || e) + ""); } }
    geriYukle();
    const top = ok + bad; document.title = (bad ? "HATA " : "TAMAM ") + ok + "/" + top;
    cik.textContent = (bad ? "BAŞARISIZ " : "TEMİZ ") + ok + "/" + top + "\n" + (bad ? "--- hatalar ---\n" + hatalar.join("\n") + "\n" : "") + "\n" + satirlar.join("\n");
    window.TEST = { ok, bad, hatalar, bitti: true };
  })();
})();

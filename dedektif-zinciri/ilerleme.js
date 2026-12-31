"use strict";
// Dedektif Zinciri · ilerleme, günlük akış, seri, rozet, puan (saf; DOM yok). Kayıt bozuksa güvenle sıfırlanır.
const DZP = (() => {
  const STORY = 60, SEZON_BOL = 20;
  const sayi = (x, a, b, d) => (typeof x === "number" && isFinite(x)) ? Math.max(a, Math.min(b, Math.floor(x))) : d;
  const gunMu = x => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x);
  const ROZETLER = ["ilk", "seri3", "seri7", "seri14", "seri30", "temiz", "ipucusuz5", "hizli", "s1", "s2", "s3", "yan10", "arsiv5", "yarim", "uc"];

  function varsayilan() {
    return { v: 1, cozulen: 0, hik: {}, yan: {}, yanSon: 0, sonGun: "", seri: { son: "", say: 0, enUzun: 0 }, ip: { gun: "", kul: 0 }, xp: 0, rozet: {}, ipucusuz: 0, arsiv: 0, tur: { A: 0, B: 0, C: 0 },
      ses: true, muz: true, dil: null, az: null, sinirsiz: false, nasilGor: false, demoGor: false, balonGor: false, ipB: 0 };
  }
  function sonucTemizle(o) {
    if (!o || typeof o !== "object") return null;
    return { y: sayi(o.y, 1, 3, 1), s: sayi(o.s, 0, 99999, 0), i: sayi(o.i, 0, 99, 0) };
  }
  function kayitTemizle(raw) {
    const S = varsayilan();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return S;
    S.cozulen = sayi(raw.cozulen, 0, STORY, 0);
    if (raw.hik && typeof raw.hik === "object") for (const k in raw.hik) { const no = +k; if (Number.isInteger(no) && no >= 1 && no <= S.cozulen) { const r = sonucTemizle(raw.hik[k]); if (r) S.hik[no] = r; } }
    // çözülen sayısı ile sonuç kaydı tutarsızsa, eksik olanları 1 yıldızla doldur (ilerleme kaybolmasın)
    for (let no = 1; no <= S.cozulen; no++) if (!S.hik[no]) S.hik[no] = { y: 1, s: 0, i: 0 };
    if (raw.yan && typeof raw.yan === "object") for (const k in raw.yan) { const no = +k; if (Number.isInteger(no) && no >= 1 && no <= 99999) { const r = sonucTemizle(raw.yan[k]); if (r) S.yan[no] = r; } }
    S.yanSon = sayi(raw.yanSon, 0, 99999, 0);
    S.sonGun = gunMu(raw.sonGun) ? raw.sonGun : "";
    if (raw.seri && typeof raw.seri === "object") { S.seri.son = gunMu(raw.seri.son) ? raw.seri.son : ""; S.seri.say = sayi(raw.seri.say, 0, 99999, 0); S.seri.enUzun = Math.max(S.seri.say, sayi(raw.seri.enUzun, 0, 99999, 0)); }
    if (!S.seri.son) S.seri.say = 0;
    if (raw.ip && typeof raw.ip === "object") { S.ip.gun = gunMu(raw.ip.gun) ? raw.ip.gun : ""; S.ip.kul = sayi(raw.ip.kul, 0, 99, 0); }
    S.xp = sayi(raw.xp, 0, 9999999, 0);
    if (raw.rozet && typeof raw.rozet === "object") ROZETLER.forEach(id => { if (typeof raw.rozet[id] === "string") S.rozet[id] = gunMu(raw.rozet[id]) ? raw.rozet[id] : "0000-00-00"; });
    S.ipucusuz = sayi(raw.ipucusuz, 0, 99999, 0); S.arsiv = sayi(raw.arsiv, 0, 99999, 0);
    if (raw.tur && typeof raw.tur === "object") ["A", "B", "C"].forEach(g => { S.tur[g] = sayi(raw.tur[g], 0, 99999, 0); });
    S.ses = raw.ses !== false; S.muz = raw.muz !== false; S.dil = typeof raw.dil === "string" && /^[a-z]{2}$/.test(raw.dil) && (typeof DIL_SIRA === "undefined" ? (raw.dil === "tr" || raw.dil === "en") : DIL_SIRA.indexOf(raw.dil) >= 0) ? raw.dil : null;
    S.az = raw.az === true ? true : raw.az === false ? false : null; S.sinirsiz = raw.sinirsiz === true; S.nasilGor = raw.nasilGor === true; S.demoGor = raw.demoGor === true; S.balonGor = raw.balonGor === true; S.ipB = sayi(raw.ipB, 0, 99, 0);
    return S;
  }
  const gunFarki = (a, b) => { const pa = a.split("-").map(Number), pb = b.split("-").map(Number); return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000); };

  // bugün görünen seri: dün ya da bugün çözüldüyse sürer, değilse 0
  function seriGoster(S, bugun) { if (!S.seri.son) return 0; const f = gunFarki(S.seri.son, bugun); return f <= 1 && f >= 0 ? S.seri.say : 0; }
  // günün hikâye vakası: açıksa vaka no, kilitliyse 0, hikâye bittiyse -1
  function gunVakasi(S, bugun) {
    const no = S.cozulen + 1; if (no > STORY) return -1;
    if (S.sinirsiz) return no;
    return S.sonGun === bugun ? 0 : no;
  }
  const seriArttir = (S, bugun) => {
    const f = S.seri.son ? gunFarki(S.seri.son, bugun) : 99;
    if (f === 0) return; // aynı gün
    S.seri.say = f === 1 ? S.seri.say + 1 : 1; S.seri.son = bugun; S.seri.enUzun = Math.max(S.seri.enUzun, S.seri.say);
  };
  // ücretsiz günlük ipucu: bugün hiç kullanılmadıysa
  function ipucuUcretsiz(S, bugun) { return !(S.ip.gun === bugun && S.ip.kul >= 1) || S.ipB > 0; }
  function ipucuKullan(S, bugun) { let bedava = !(S.ip.gun === bugun && S.ip.kul >= 1); if (!bedava && S.ipB > 0) { S.ipB--; bedava = true; } if (S.ip.gun !== bugun) { S.ip.gun = bugun; S.ip.kul = 0; } S.ip.kul++; return bedava; }
  const yildizHesapla = (yanlis, ucretliIpucu) => Math.max(1, Math.min(3, 3 - Math.max(0, yanlis) - Math.max(0, ucretliIpucu)));
  const sezonNo = no => Math.floor((no - 1) / SEZON_BOL);

  // rozetleri değerlendir (yeni kazanılanları döndürür)
  function rozetBak(S, bugun, ctx) {
    const yeni = [], ver = id => { if (!S.rozet[id]) { S.rozet[id] = bugun; yeni.push(id); } };
    const sy = S.seri.say;
    if (S.cozulen + Object.keys(S.yan).length >= 1) ver("ilk");
    if (sy >= 3) ver("seri3"); if (sy >= 7) ver("seri7"); if (sy >= 14) ver("seri14"); if (sy >= 30) ver("seri30");
    if (ctx && ctx.yanlis === 0 && ctx.ipucu === 0) ver("temiz");
    if (S.ipucusuz >= 5) ver("ipucusuz5");
    if (ctx && ctx.sure > 0 && ctx.sure < 90) ver("hizli");
    if (S.cozulen >= 20) ver("s1"); if (S.cozulen >= 40) ver("s2"); if (S.cozulen >= 60) ver("s3");
    if (Object.keys(S.yan).length >= 10) ver("yan10");
    if (S.arsiv >= 5) ver("arsiv5");
    if (S.cozulen >= 30) ver("yarim");
    if (S.tur.A > 0 && S.tur.B > 0 && S.tur.C > 0) ver("uc");
    return yeni;
  }

  // çözüm kaydı. tip "h" | "y"; no; sonuc {yanlis, ipucu(toplam), ucretli, sure(sn), tur}
  function cozumKaydet(S, tip, no, sonuc, bugun) {
    const y = yildizHesapla(sonuc.yanlis, sonuc.ucretli), kayit = { y, s: Math.max(0, Math.floor(sonuc.sure || 0)), i: sonuc.ipucu || 0 };
    const out = { y, xp: 0, ilkKez: false, yeniRozet: [], mozaik: false, sezonBitti: -1, seri: 0 };
    if (tip === "h") {
      if (no === S.cozulen + 1 && no <= STORY) {
        out.ilkKez = true; S.cozulen = no; S.sonGun = bugun; S.hik[no] = kayit; out.xp = 10 * y + 5; out.mozaik = true;
        if (no % SEZON_BOL === 0) out.sezonBitti = sezonNo(no);
      } else if (no <= S.cozulen) {
        const eski = S.hik[no]; if (!eski || y > eski.y) S.hik[no] = kayit; S.arsiv++; out.xp = 2;
      } else return out; // kilitli vaka çözülmüş sayılmaz
    } else {
      if (!S.yan[no]) { out.ilkKez = true; S.yan[no] = kayit; S.yanSon = Math.max(S.yanSon, no); out.xp = 6 * y; }
      else { const eski = S.yan[no]; if (y > eski.y) S.yan[no] = kayit; out.xp = 1; }
    }
    if (out.ilkKez) {
      seriArttir(S, bugun); if (sonuc.tur && S.tur[sonuc.tur] != null) S.tur[sonuc.tur]++;
      if (sonuc.ipucu === 0) S.ipucusuz++;
    }
    S.xp += out.xp; out.seri = S.seri.say;
    out.yeniRozet = rozetBak(S, bugun, { yanlis: sonuc.yanlis, ipucu: sonuc.ipucu, sure: out.ilkKez ? sonuc.sure : 0 });
    return out;
  }
  const mozaikSay = S => S.cozulen;
  return { STORY, ROZETLER, varsayilan, kayitTemizle, seriGoster, gunVakasi, ipucuUcretsiz, ipucuKullan, yildizHesapla, cozumKaydet, rozetBak, gunFarki, sezonNo, mozaikSay };
})();
if (typeof module !== "undefined") module.exports = DZP;

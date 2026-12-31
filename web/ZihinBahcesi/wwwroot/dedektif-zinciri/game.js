"use strict";
// Dedektif Zinciri · oyun kabuğu: ekranlar, ses, kayıt, döngü. Mantık: motor.js / kur.js / ilerleme.js; çizim: cizim.js.
(() => {
  const KAYIT = "dedektif-zinciri-v1";

  // ---------- durum ----------
  let S = DZP.varsayilan(), lang = "tr", ekran = "menu", V = null, SK = null, paused = false, T = 0, bugunSabit = null, sonSayfa = 0;
  const $ = id => document.getElementById(id);
  const tuval = $("tuval"), ctx = tuval.getContext("2d");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const bugun = () => bugunSabit || DZK.gunKey();
  const t = (k, o) => { let s = (DIL[lang] || DIL.en)[k]; if (s == null) s = DIL.en[k]; if (s == null) s = k; if (typeof s === "string" && o) for (const q in o) s = s.split("{" + q + "}").join(o[q]); return s; };
  const az = () => S.az === null ? !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) : S.az;
  function dilBul() { if (S.dil && DIL[S.dil]) return S.dil; const liste = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"]); for (const l of liste) { const kod = String(l || "").toLowerCase().split(/[-_]/)[0]; if (DIL[kod]) return kod; } return "en"; }

  function yukle() {
    let raw = null;
    try { const s = localStorage.getItem(KAYIT); raw = s ? JSON.parse(s) : null; } catch (e) { raw = null; }
    S = DZP.kayitTemizle(raw); lang = dilBul();
  }
  function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(S)); } catch (e) { } }

  // ---------- ses ----------
  let AC = null, master = null, yagmurG = null, muzTimer = null, adim = 0, sonNota = 0;
  const NOTA = { A2: 110, C3: 130.8, D3: 146.8, E3: 164.8, F2: 87.3, G2: 98, A3: 220, B3: 246.9, C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, A4: 440 };
  const BAS = ["A2", "A2", "F2", "F2", "G2", "G2", "E3", "E3"], LEAD = ["", "E4", "", "D4", "C4", "", "", "B3", "", "C4", "", "E4", "D4", "", "", ""];
  function sesKur() {
    if (AC) { if (AC.state === "suspended") AC.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C();
      master = AC.createGain(); master.gain.value = .7; master.connect(AC.destination);
      const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); let p = 0;
      for (let i = 0; i < len; i++) { p = p * .6 + (Math.random() * 2 - 1) * .4; d[i] = p; }
      const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; const bp = AC.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2400; bp.Q.value = .4;
      yagmurG = AC.createGain(); yagmurG.gain.value = 0; src.connect(bp); bp.connect(yagmurG); yagmurG.connect(master); src.start();
      muzikAyarla();
    } catch (e) { AC = null; }
  }
  function ton(f, d, tip, v, w) {
    if (!AC || !S.ses) return;
    try { const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + (w || 0); o.type = tip || "square"; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .08, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + d + .02); } catch (e) { }
  }
  const SFX = {
    tik: () => ton(640, .05, "square", .05), sec: () => ton(420, .06, "triangle", .07), isaret: () => ton(520, .05, "square", .05),
    sayfa: () => { ton(300, .05, "triangle", .06); ton(380, .05, "triangle", .05, .05); },
    ipucu: () => { ton(660, .1, "sine", .09); ton(880, .16, "sine", .08, .09); },
    yanlis: () => { ton(180, .22, "sawtooth", .08); ton(130, .3, "sawtooth", .08, .14); },
    dogru: () => { [523, 659, 784, 1047].forEach((f, i) => ton(f, .22, "triangle", .09, i * .11)); },
    rozet: () => { [784, 988, 1175].forEach((f, i) => ton(f, .16, "sine", .08, i * .09)); }
  };
  function muzikAyarla() {
    if (!AC) return; const ac = S.muz && !paused && document.visibilityState !== "hidden";
    yagmurG.gain.setTargetAtTime(ac ? .05 : 0, AC.currentTime, .3);
    if (ac && !muzTimer) { sonNota = AC.currentTime + .1; muzTimer = setInterval(muzikIsle, 250); }
    if (!ac && muzTimer) { clearInterval(muzTimer); muzTimer = null; }
  }
  function muzikIsle() {
    if (!AC) return; const beat = 60 / 66;
    while (sonNota < AC.currentTime + .6) {
      const a = adim % 16, w = sonNota - AC.currentTime;
      if (a % 2 === 0) { const f = NOTA[BAS[(a / 2) % 8]]; if (f) { const o = AC.createOscillator(), g = AC.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0, sonNota); g.gain.linearRampToValueAtTime(.06, sonNota + .03); g.gain.exponentialRampToValueAtTime(.0001, sonNota + beat * 1.8); o.connect(g); g.connect(master); o.start(sonNota); o.stop(sonNota + beat * 1.9); } }
      const l = NOTA[LEAD[a]]; if (l) { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = l; g.gain.setValueAtTime(0, sonNota); g.gain.linearRampToValueAtTime(.035, sonNota + .04); g.gain.exponentialRampToValueAtTime(.0001, sonNota + beat * .9); o.connect(g); g.connect(master); o.start(sonNota); o.stop(sonNota + beat); }
      sonNota += beat / 2; adim++; void w;
    }
  }

  // ---------- panel ----------
  const katman = $("katman"), masa = $("masa");
  function panel(html) { katman.innerHTML = '<div class="panel" role="dialog" aria-modal="true">' + html + "</div>"; katman.hidden = false; const p = katman.firstChild; p.scrollTop = 0; }
  function panelKapat() { katman.hidden = true; katman.innerHTML = ""; }
  const yildiz = y => "★".repeat(y) + "☆".repeat(3 - y);
  const hucreAd = (cs, i) => esc(cs.sup[i].ad);
  const META = o => o.demo ? dzEgitim.demoMeta() : DZK.meta(o, lang);

  // ---------- menü ----------
  function menuCiz() {
    ekran = "menu"; V = null; SK = null; panelKapat(); $("b-dur").hidden = true; $("b-menu").hidden = true;
    $("ust-baslik").textContent = t("baslik"); olcekle();
    const gv = DZP.gunVakasi(S, bugun()), seri = DZP.seriGoster(S, bugun()), rn = DZK.rutbeNo(S.xp), esik = DZK.RUTBE_ESIK, sonraki = rn < 6 ? esik[rn + 1] : esik[6], yuz = rn >= 6 ? 100 : Math.round((S.xp - esik[rn]) / (sonraki - esik[rn]) * 100);
    let gun;
    if (gv === -1) gun = '<div class="kart"><b>' + t("zincirBitti") + "</b><div class=alt>" + t("hikayeBitti") + "</div></div>";
    else if (gv === 0) gun = '<div class="kart"><b>' + t("bugunBitti") + "</b><div class=alt>" + t("yarin") + "</div></div>";
    else { const o = DZK.vakaAl("h", gv), m = META(o); gun = '<button class="dugme birincil buyuk" data-a="hik" data-n="' + gv + '"><small>' + t("gunVaka") + " · " + t("vakaNo", { n: gv }) + "</small><span>" + esc(m.baslik) + "</span><em>" + t("tur")[o.cs.g] + " · " + t("turAlt")[o.cs.g] + "</em></button>"; }
    const yn = S.yanSon + 1;
    masa.innerHTML =
      '<div class="durum"><div class="seri' + (seri ? " var" : "") + '"><b>' + (seri ? "🔥 " + t("seri", { n: seri }) : t("seriYok")) + "</b>" + (S.seri.enUzun ? "<small>" + t("enUzun", { n: S.seri.enUzun }) + "</small>" : "") + '</div><div class="rutbe"><b>' + t("rutbe") + ": " + t("rutbeler")[rn] + '</b><div class="cubuk"><i style="width:' + yuz + '%"></i></div><small>' + t("xp", { n: S.xp }) + "</small></div></div>" +
      gun +
      '<div class="izgara2"><button class="dugme" data-a="bonus"><b>🗂 ' + t("yanDosya") + "</b><small>" + t("yanNo", { n: yn }) + "</small></button>" +
      '<button class="dugme" data-a="arsiv"><b>📚 ' + t("arsiv") + "</b><small>" + S.cozulen + "/60</small></button>" +
      '<button class="dugme" data-a="golge"><b>⚓ ' + t("golge") + "</b><small>" + t("mozaikAlt", { n: S.cozulen }) + "</small></button>" +
      '<button class="dugme" data-a="rozetler"><b>🏅 ' + t("rozetler") + "</b><small>" + Object.keys(S.rozet).length + "/" + DZP.ROZETLER.length + "</small></button></div>" +
      '<div class="ck-yuva" id="ck-yuva"></div><div class="alt-bar"><button class="dugme kucuk" data-a="nasil">' + t("nasilBtn") + '</button><button class="dugme kucuk" data-a="demo">' + t("demoBtn") + '</button><button class="dugme kucuk" data-a="ayar">⚙ ' + t("ayarlar") + "</button></div>";
    if (typeof dzCekim !== "undefined" && dzCekim) { const y = $("ck-yuva"); ["harita", "sandik", "album", "susler", "bilgi", "ogretmen"].forEach(e => { try { y.appendChild(dzCekim.dugme(e)); } catch (x) { } }); }
    if (!S.nasilGor) { S.nasilGor = true; kaydet(); dzEgitim.oner(); }
  }

  // ---------- arşiv, sırdaş, rozetler, ayarlar ----------
  function arsivPanel() {
    let h = "<h2>📚 " + t("arsiv") + "</h2>";
    if (!S.cozulen) h += "<p class=alt>" + t("arsivBos") + "</p>";
    else { h += '<div class="ar">'; for (let no = 1; no <= S.cozulen; no++) { const r = S.hik[no]; h += '<button class="ark" data-a="hik" data-n="' + no + '"><b>' + no + "</b><i>" + yildiz(r ? r.y : 1) + "</i></button>"; } h += "</div><p class=alt>" + t("arsivNot") + "</p>"; }
    panel(h + '<div class="btnler"><button class="dugme" data-a="kapat">' + t("kapat") + "</button></div>");
  }
  function golgePanel(yeni) {
    const acik = S.cozulen; let h = "<h2>⚓ " + t("mozaik") + '</h2><canvas id="moz" width="320" height="192" class="moz"></canvas><p class="alt">' + t("mozaikAlt", { n: acik }) + "</p><h3>" + t("bilgiler") + "</h3><ul class=gol>";
    GOLGE.forEach(g => { h += g.at <= acik ? "<li>" + esc(DZK.golgeMetni(GOLGE.indexOf(g), lang)) + "</li>" : '<li class="kapali">' + t("kapaliBelge") + " (" + t("vakaNo", { n: g.at }) + ")</li>"; });
    h += "</ul>";
    if (acik) { h += "<h3>" + t("belgeler") + "</h3><ul class=gol>"; for (let no = Math.max(1, acik - 4); no <= acik; no++) { const r = VAKALAR[no - 1]; h += "<li><b>" + t("vakaNo", { n: no }) + ":</b> " + esc(DZK.hikayeT(no, lang).h) + "</li>"; } h += "</ul>"; }
    panel(h + '<div class="btnler"><button class="dugme" data-a="kapat">' + t("kapat") + "</button></div>");
    mozCiz.yeni = yeni == null ? -1 : yeni; mozCiz.acik = acik;
  }
  const mozCiz = { yeni: -1, acik: 0 };
  function mozKare() {
    const c = $("moz"); if (!c) return; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; DZC.bagla(x); DZC.mozaik(0, 0, 4, mozCiz.acik, mozCiz.yeni, T, az()); DZC.bagla(ctx);
  }
  function rozetPanel() {
    let h = "<h2>🏅 " + t("rozetler") + '</h2><div class="rozetler">';
    DZP.ROZETLER.forEach(id => { const r = DZK.dget(lang, "rozet", id), ak = S.rozet[id]; h += '<div class="rz' + (ak ? " ak" : "") + '"><b>' + (ak ? "🏅 " : "🔒 ") + esc(r[0]) + "</b><small>" + esc(r[1]) + "</small></div>"; });
    panel(h + '</div><div class="btnler"><button class="dugme" data-a="kapat">' + t("kapat") + "</button></div>");
  }
  function ayarPanel() {
    const azA = S.az === null ? t("otomatik") : S.az ? t("acik") : t("kapali");
    panel("<h2>⚙ " + t("ayarlar") + '</h2><div class="ayar"><button class="dugme" data-a="a-ses">' + t("ayarSes") + ": " + (S.ses ? t("acik") : t("kapali")) + '</button><button class="dugme" data-a="a-muz">' + t("ayarMuzik") + ": " + (S.muz ? t("acik") : t("kapali")) + '</button><button class="dugme" data-a="a-az">' + t("ayarAz") + ": " + azA + '</button></div><h3>' + t("dilSec") + '</h3><div class="dil-liste">' + DIL_SIRA.filter(k => DIL[k]).map(k => '<button class="dugme kucuk' + (k === lang ? " secili" : "") + '" lang="' + k + '" dir="' + (k === "ar" ? "rtl" : "ltr") + '" data-a="dil" data-k="' + k + '">' + esc(DIL[k].dilAd) + "</button>").join("") + '</div>' + (DZK.hikayeVarMi(lang) ? "" : "<p class=alt>" + t("hikayeNot") + "</p>") + '<div class="ayar">' + (typeof dzCekim !== "undefined" && dzCekim ? '<button class="dugme" data-a="ck-ayar">♿ ' + t("ayarlar") + " · " + t("ogretmen") + "</button>" : "") + '<button class="dugme" data-a="a-sinir">' + t("ayarSinirsiz") + ": " + (S.sinirsiz ? t("acik") : t("kapali")) + "</button></div><p class=alt>" + t("ayarSinirsizAlt") + '</p><div class="btnler"><button class="dugme birincil" data-a="kapat">' + t("kapat") + "</button></div>");
  }

  // ---------- vaka ----------
  function vakaAc(tip, no) {
    if (tip === "h" && (no < 1 || no > S.cozulen + 1 || no > 60)) return;
    if (tip === "h" && no === S.cozulen + 1 && DZP.gunVakasi(S, bugun()) !== no) return; // günlük sınır
    let o; try { o = DZK.vakaAl(tip, no); } catch (e) { return; }
    const cs = o.cs, n = cs.n;
    V = { tip, no, o, cs, sec: 0, m: new Array(n).fill(0), yanlis: 0, ipucu: 0, ucretli: 0, sure: 0, sekme: "ifade", vS: -1, vD: -1, grid: Array.from({ length: n }, () => [-1, -1, -1]), sira: [], bitti: false, mesaj: "", g: null, vStage: 0 };
    ekran = "vaka"; panelKapat(); $("b-dur").hidden = false; $("b-menu").hidden = false;
    SK = { cs, V: DZC.hazirla(cs), T: 0, az: az(), kazandi: false, polisT: 0, sec: 0, masum: new Array(n).fill(false), isaret: new Array(n).fill(0), konus: -1, konusT: 0, vurgu: -1, lambaX: 112 };
    olcekle(); masaCiz();
    if (typeof dzCekim !== "undefined" && dzCekim && !(tip === "h" && no === 1 && !S.balonGor)) dzCekim.mekanik(cs.g);
    const sez = tip === "h" && no === S.cozulen + 1 && no % 20 === 1; if (sez) sezonGiris(Math.floor((no - 1) / 20));
    if (tip === "h" && no === 1) dzEgitim.balonlar();
  }
  function sezonGiris(i) { const s = DZK.sezonMetni(i, lang); panel("<h2>" + esc(s.t) + "</h2><p>" + esc(s.a) + '</p><div class="btnler"><button class="dugme birincil" data-a="kapat">' + t("basla") + "</button></div>"); }
  function ogret() { if (V.tip !== "h" || V.no > 3) return ""; return '<div class="ipucu">' + t("ogret" + V.cs.g) + "</div>"; }
  function masaCiz() {
    if (!V) return; const cs = V.cs, m = META(V.o), n = cs.n, top = masa.scrollTop;
    const bedava = DZP.ipucuUcretsiz(S, bugun());
    let h = '<div class="vbas"><b>' + (V.tip === "demo" ? "▶ " : (V.tip === "h" ? t("vakaNo", { n: V.no }) : t("yanNo", { n: V.no })) + " · ") + esc(m.baslik) + "</b><small>" + t("tur")[cs.g] + " · " + t("kurban") + ": " + esc(m.kurban) + " (" + esc(m.kurbanKim) + ")</small></div>";
    h += '<div class="kural"><b>' + t("kural") + ":</b> " + esc(DZK.kuralMetni(cs, lang)) + "</div>" + ogret();
    h += '<div class="sekmeler" role="tablist">' + [["ifade", "sekmeIfade"], ["delil", "sekmeDelil"], ["defter", "sekmeDefter"]].map(a => '<button role="tab" class="sek' + (V.sekme === a[0] ? " ak" : "") + '" data-a="sek" data-k="' + a[0] + '">' + t(a[1]) + (a[0] === "delil" && cs.ev.length ? " (" + cs.ev.length + ")" : "") + "</button>").join("") + "</div>";
    if (V.sekme === "ifade") {
      h += '<div class="supheliler">';
      for (let i = 0; i < n; i++) h += '<button class="supheli' + (i === V.sec ? " ak" : "") + (V.m[i] === 3 ? " el" : "") + (V.vS === i ? " vur" : "") + '" data-a="sup" data-i="' + i + '"><b>' + hucreAd(cs, i) + "</b><small>" + esc(m.roller[i]) + "</small>" + (V.m[i] ? '<i class="mk m' + V.m[i] + '">' + ["", t("yalanci"), t("durust"), "✗"][V.m[i]] + "</i>" : "") + "</button>";
      h += "</div>";
      h += '<div class="konu"><div class="soz">« ' + esc(DZK.ifadeMetni(cs, lang, V.sec)) + ' »</div><div class="isr"><button class="dugme kucuk" data-a="isaret" data-i="' + V.sec + '">' + t("isaretYok") + " → " + [t("yalanci"), t("durust"), t("elenmis"), t("isaretYok")][V.m[V.sec]] + "</button></div></div>";
    } else if (V.sekme === "delil") {
      h += '<div class="deliller">'; if (!cs.ev.length) h += "<p class=alt>—</p>";
      cs.ev.forEach((e, j) => { h += '<div class="delil' + (V.vD === j ? " vur" : "") + '"><img alt="" src="' + DZC.ikon(DZK.delilTipi(cs, j)) + '"><div><small>' + t("delilTek") + " " + (j + 1) + "</small>" + esc(DZK.delilMetni(cs, lang, j)) + "</div></div>"; });
      h += "</div>";
    } else {
      h += defter(cs, m);
    }
    if (V.mesaj) h += '<div class="ipucu mesaj">' + esc(V.mesaj) + "</div>";
    h += '<div class="eylem"><button class="dugme" data-a="ipucu">💡 ' + t("ipucuBtn") + " <small>" + (bedava ? t("ipucuHak", { n: 1 }) : t("ipucuUcret")) + '</small></button><button class="dugme birincil" data-a="sucla">🔎 ' + t("suclaBtn") + ": " + hucreAd(cs, V.sec) + "</button></div>";
    masa.innerHTML = h; masa.scrollTop = top;
  }
  function defter(cs, m) {
    const n = cs.n; let h = '<div class="defter"><b>' + t("defter") + "</b>";
    if (cs.g === "A") {
      h += "<p class=alt>" + t("sekmeIfade") + ": " + t("isaretYok") + " / " + t("yalanci") + " / " + t("durust") + " / " + t("elenmis") + '</p><div class="liste">';
      for (let i = 0; i < n; i++) h += '<div class="satir"><span><b>' + hucreAd(cs, i) + "</b> <small>" + esc(m.roller[i]) + '</small></span><button class="dugme kucuk' + (V.m[i] ? " m" + V.m[i] : "") + '" data-a="isaret" data-i="' + i + '">' + [t("isaretYok"), t("yalanci"), t("durust"), "✗ " + t("elenmis")][V.m[i]] + "</button></div>";
      h += "</div>";
    } else if (cs.g === "B") {
      const L = "ABCDE";
      h += "<p class=alt>" + t("B").tabloIpucu + '</p><div class="tabwrap"><table class="tablo"><tr><th></th>' + cs.saat.map((s, ti) => '<th class="' + (ti === cs.ts ? "suc" : "") + '">' + s + "</th>").join("") + "</tr>";
      for (let i = 0; i < n; i++) { h += "<tr><th>" + hucreAd(cs, i) + "</th>"; for (let ti = 0; ti < 3; ti++) { const r = V.grid[i][ti]; h += '<td><button class="hc' + (r >= 0 && ti === cs.ts && r === cs.rs ? " hed" : "") + '" data-a="hucre" data-i="' + i + '" data-t="' + ti + '">' + (r >= 0 ? L[r] : "·") + "</button></td>"; } h += "</tr>"; }
      h += '</table></div><ul class="lej">'; for (let r = 0; r < n; r++) h += "<li><b>" + L[r] + "</b> = " + esc(DZK.yerAdi(cs.yer, r, lang)) + (r === cs.rs ? " ◀ " + cs.saat[cs.ts] : "") + "</li>"; h += "</ul>";
    } else {
      h += "<p class=alt>" + t("C").cizelgeBos + '</p><div class="cizelge">';
      if (V.sira.length) V.sira.forEach((e, k) => { h += '<button class="olay sirada' + (e >= n ? " ozel" : "") + '" data-a="olay" data-e="' + e + '"><i>' + (k + 1) + "</i>" + esc(DZK.olayAdi(cs, e, lang)) + "</button>"; }); else h += "<span class=alt>—</span>";
      h += '</div><div class="olaylar">';
      for (let e = 0; e < n + 2; e++) if (!V.sira.includes(e)) h += '<button class="olay' + (e >= n ? " ozel" : "") + '" data-a="olay" data-e="' + e + '">' + (e === n ? "☎ " : e === n + 1 ? "☠ " : "") + esc(DZK.olayAdi(cs, e, lang)) + "</button>";
      h += '</div><button class="dugme kucuk" data-a="temizle">' + t("C").cizelgeTemizle + "</button>";
    }
    return h + "</div>";
  }

  function sec(i) { if (!V || V.bitti) return; V.sec = Math.max(0, Math.min(V.cs.n - 1, i)); SK.konus = V.sec; SK.konusT = 1.2; SFX.sec(); masaCiz(); }
  function isaretDon(i) { if (!V || V.bitti) return; V.m[i] = (V.m[i] + 1) % 4; syncSK(); SFX.isaret(); masaCiz(); }
  function syncSK() { if (!V) return; SK.sec = V.sec; SK.masum = V.m.map(x => x === 3); SK.isaret = V.m.map(x => x === 1 ? 2 : x === 2 ? 3 : 0); SK.vurgu = V.vS; }

  function ipucuVer() {
    if (!V || V.bitti) return; const cs = V.cs; if (!V.g) V.g = DZM.gerekli(cs);
    let act = null;
    if (V.vStage === 0 && V.g.length) act = { k: "v", i: V.g[0] };
    else { const el = []; V.m.forEach((x, i) => { if (x === 3) el.push(i); }); const ms = DZM.masumSec(cs, el, V.vStage); if (ms >= 0) act = { k: "m", i: ms }; else if (V.g.length) act = { k: "v", i: V.g[V.vStage % V.g.length] }; }
    if (!act) { V.mesaj = t("ipucuYok"); masaCiz(); return; }
    const bedava = DZP.ipucuKullan(S, bugun()); if (!bedava) V.ucretli++; V.ipucu++; V.vStage++; kaydet(); SFX.ipucu(); if (typeof dzCekim !== "undefined" && dzCekim) dzCekim.ipucu();
    if (act.k === "v") { if (act.i < cs.n) { V.vS = act.i; V.vD = -1; V.sekme = "ifade"; V.sec = act.i; V.mesaj = t("ipucuIfade", { ad: cs.sup[act.i].ad }); } else { V.vD = act.i - cs.n; V.vS = -1; V.sekme = "delil"; V.mesaj = t("ipucuDelil", { no: V.vD + 1 }); } }
    else { V.m[act.i] = 3; V.vS = -1; V.mesaj = t("ipucuMasum", { ad: cs.sup[act.i].ad }) + (bedava ? "" : " (" + t("ipucuUcret") + ")"); }
    syncSK(); masaCiz();
  }
  function suclaPanel() { if (!V || V.bitti) return; panel("<h2>" + t("onay", { ad: esc(V.cs.sup[V.sec].ad) }) + '</h2><div class="btnler"><button class="dugme birincil" data-a="onay">' + t("evet") + '</button><button class="dugme" data-a="kapat">' + t("vazgec") + "</button></div>"); }
  function suclaOnay() {
    if (!V || V.bitti) return; panelKapat(); const cs = V.cs, i = V.sec;
    if (i === cs.c) { dogru(); return; }
    V.yanlis++; V.m[i] = 3; V.vS = -1; SFX.yanlis(); V.mesaj = t("yanlisAlt", { ad: cs.sup[i].ad });
    const kal = []; for (let q = 0; q < cs.n; q++) if (V.m[q] !== 3) kal.push(q); if (kal.length) V.sec = kal[0];
    syncSK(); SK.konus = V.sec; masaCiz();
  }
  function dogru() {
    V.bitti = true; SK.kazandi = true; SK.polisT = 0; SFX.dogru();
    if (V.tip === "demo") { masaCiz(); return; }   // demo: oyuncu kaydına hiçbir şey yazılmaz
    const res = DZP.cozumKaydet(S, V.tip, V.no, { yanlis: V.yanlis, ipucu: V.ipucu, ucretli: V.ucretli, sure: V.sure, tur: V.cs.g }, bugun()); kaydet();
    if (typeof dzCekim !== "undefined" && dzCekim) dzCekim.bitti({ tip: V.tip, no: V.no, res, cs: V.cs, ipucu: V.ipucu, yanlis: V.yanlis, sure: V.sure });
    V.sonuc = res; masaCiz(); setTimeout(() => { if (V && V.bitti && ekran === "vaka") sonucPanel(res); }, az() ? 300 : 1300);
  }
  function sonucPanel(res) {
    const cs = V.cs, m = META(V.o), story = V.tip === "h";
    let h = "<h2>" + t("dogru") + '</h2><div class="yil">' + yildiz(res.y) + "</div><p><b>" + t("tutuklandi", { ad: esc(cs.sup[cs.c].ad) }) + "</b></p>";
    h += '<div class="itiraf"><small>' + t("itiraf") + "</small>« " + esc(m.itiraf) + " »</div>";
    h += '<p class="stat">' + t("sure") + ": " + t("zamanSn", { n: Math.round(V.sure) }) + " · " + t("ipucuSay") + ": " + V.ipucu + " · " + t("yanlisSay") + ": " + V.yanlis + "</p>";
    h += '<p class="xp">' + t("xpKazandi", { n: res.xp }) + (res.ilkKez ? " · " + t("seriArtti", { n: res.seri }) : "") + "</p>";
    if (res.yeniRozet.length) { SFX.rozet(); h += '<div class="yenir">' + res.yeniRozet.map(id => "🏅 " + t("rozetKazandi") + ": <b>" + esc(DZK.dget(lang, "rozet", id)[0]) + "</b>").join("<br>") + "</div>"; }
    if (story && res.ilkKez) { h += '<div class="belge"><small>' + t("yeniBelge") + "</small>" + esc(m.kanca) + "</div><p class=alt>" + t("mozaikParca") + '</p><canvas id="moz" width="320" height="192" class="moz"></canvas>'; if (res.sezonBitti >= 0) h += '<div class="belge sezon"><b>' + t("sezonBitti") + "</b> " + esc(DZK.sezonMetni(res.sezonBitti, lang).son) + "</div>"; }
    const yn = S.yanSon + 1, sinirsiz = S.sinirsiz && S.cozulen < 60;
    h += '<div class="btnler">';
    if (story && res.ilkKez && typeof dzCekim !== "undefined" && dzCekim) h += '<button class="dugme" data-a="paylas" data-n="' + V.no + '">🔗 ' + dzCekim.C.metin("arkadasaGonder") + "</button>";
    if (story && !res.ilkKez) h += '<button class="dugme birincil" data-a="arsiv">' + t("arsiv") + "</button>";
    else if (sinirsiz && story) h += '<button class="dugme birincil" data-a="hik" data-n="' + (S.cozulen + 1) + '">' + t("sonraki") + '</button><button class="dugme" data-a="bonus">' + t("yanNo", { n: yn }) + "</button>";
    else h += '<button class="dugme birincil" data-a="bonus">' + t("bonusAcik") + ": " + t("yanNo", { n: yn }) + "</button>";
    h += '<button class="dugme" data-a="menu">' + t("menu") + "</button></div>";
    panel(h);
    if (story && res.ilkKez) { mozCiz.acik = S.cozulen; mozCiz.yeni = S.cozulen - 1; }
  }

  // ---------- çizim döngüsü ----------
  function olcekle() {
    const w = $("sahnekap").clientWidth || 224, dpr = window.devicePixelRatio || 1, k = Math.max(1, Math.round(w * dpr / 224));
    if (tuval.width !== 224 * k) { tuval.width = 224 * k; tuval.height = 104 * k; }
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.imageSmoothingEnabled = false; DZC.bagla(ctx);
  }
  let menuV = null, son = 0;
  function dongu(ts) {
    const dt = Math.min(.1, (ts - son) / 1000 || 0); son = ts;
    if (!paused) { T += dt; if (ekran === "vaka" && V && !V.bitti && katman.hidden) V.sure += dt; }
    DZC.bagla(ctx);
    if (ekran === "vaka" && SK) { SK.T = T; SK.az = az(); SK.polisT += paused ? 0 : dt; SK.konusT = Math.max(0, SK.konusT - dt); if (SK.az) SK.lambaX = SK.sec >= 0 ? Math.round((SK.sec + .5) * 224 / V.cs.n) : 112; SK.sec = V.sec; DZC.sahne(SK); }
    else { if (!menuV) menuV = DZC.hazirla({ id: 7, yer: "liman" }); DZC.ofis({ V: menuV, T, az: az(), rutbe: DZK.rutbeNo(S.xp) }); }
    if (!katman.hidden) mozKare();
    requestAnimationFrame(dongu);
  }

  // ---------- duraklat ----------
  function durdur(ac) {
    if (ac === undefined) ac = !paused; paused = ac; document.body.classList.toggle("dur", paused); $("b-dur").textContent = paused ? "▶" : "⏸";
    muzikAyarla();
    if (paused) panel("<h2>⏸ " + t("duraklatildi") + '</h2><div class="btnler"><button class="dugme birincil" data-a="devam">' + t("devam") + '</button><button class="dugme" data-a="menu">' + t("menu") + '</button><button class="dugme" data-a="ayar">' + t("ayarlar") + "</button></div>"); else if (katman.querySelector("[data-a=devam]")) panelKapat();
  }

  // ---------- olaylar ----------
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b) return; sesKur(); const a = b.dataset.a, d = b.dataset;
    switch (a) {
      case "hik": panelKapat(); SFX.tik(); vakaAc("h", +d.n); break;
      case "bonus": panelKapat(); SFX.tik(); vakaAc("y", S.yanSon + 1); break;
      case "arsiv": SFX.sayfa(); arsivPanel(); break;
      case "golge": SFX.sayfa(); golgePanel(); break;
      case "rozetler": SFX.sayfa(); if (typeof dzCekim !== "undefined" && dzCekim) dzCekim.ac("rozetler"); else rozetPanel(); break;
      case "nasil": dzEgitim.nhPanel(0); break;
      case "ayar": ayarPanel(); break;
      case "paylas": if (typeof dzCekim !== "undefined" && dzCekim) dzCekim.paylas(+d.n); break;
      case "kapat": panelKapat(); break;
      case "menu": if (paused) { paused = false; document.body.classList.remove("dur"); $("b-dur").textContent = "⏸"; muzikAyarla(); } SFX.tik(); menuCiz(); break;
      case "devam": durdur(false); break;
      case "sek": V.sekme = d.k; SFX.tik(); masaCiz(); break;
      case "sup": sec(+d.i); break;
      case "isaret": isaretDon(+d.i); break;
      case "ipucu": ipucuVer(); break;
      case "sucla": SFX.tik(); suclaPanel(); break;
      case "onay": suclaOnay(); break;
      case "hucre": { const i = +d.i, ti = +d.t, n = V.cs.n; V.grid[i][ti] = V.grid[i][ti] + 1 >= n ? -1 : V.grid[i][ti] + 1; SFX.isaret(); masaCiz(); break; }
      case "olay": { const ev = +d.e, k = V.sira.indexOf(ev); if (k >= 0) V.sira.splice(k, 1); else V.sira.push(ev); SFX.isaret(); masaCiz(); break; }
      case "temizle": V.sira = []; masaCiz(); break;
      case "a-ses": S.ses = !S.ses; kaydet(); ayarPanel(); break;
      case "a-muz": S.muz = !S.muz; kaydet(); muzikAyarla(); ayarPanel(); break;
      case "a-az": S.az = S.az === null ? true : S.az === true ? false : null; kaydet(); uygula(); ayarPanel(); break;
      case "dil": if (DIL[d.k]) { S.dil = d.k; lang = d.k; kaydet(); uygula(); ayarPanel(); } break;
      case "ck-ayar": if (typeof dzCekim !== "undefined" && dzCekim) dzCekim.ac("ayarlar"); break;
      case "a-sinir": S.sinirsiz = !S.sinirsiz; kaydet(); ayarPanel(); break;
    }
  });
  $("b-dur").addEventListener("click", () => { sesKur(); if (ekran === "vaka") durdur(); });
  $("b-menu").addEventListener("click", () => { sesKur(); menuCiz(); });
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
    if (k === "Escape") { if (!katman.hidden) { if (paused) durdur(false); else panelKapat(); } return; }
    if (ekran !== "vaka" || !V || !katman.hidden) return;
    if (k === "ArrowLeft") { sec(V.sec - 1); e.preventDefault(); } else if (k === "ArrowRight") { sec(V.sec + 1); e.preventDefault(); }
    else if (k >= "1" && k <= "6") sec(+k - 1); else if (k === "h" || k === "H") ipucuVer(); else if (k === "p" || k === "P") durdur();
    else if ((k === "Enter") && document.activeElement === document.body) suclaPanel();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && ekran === "vaka" && V && !V.bitti && !paused) durdur(true); else muzikAyarla(); });
  window.addEventListener("resize", olcekle);
  function uygula() { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; if (typeof dzCekim !== "undefined" && dzCekim) dzCekim.dilDegisti(); document.title = t("ad"); document.body.classList.toggle("az", az()); if (ekran === "menu") menuCiz(); else if (V) masaCiz(); $("ust-baslik").textContent = ekran === "menu" ? t("baslik") : $("ust-baslik").textContent; $("b-ana").title = t("ana"); $("b-ana").setAttribute("aria-label", t("ana")); $("b-dur").title = t("dur"); $("b-menu").title = t("menu"); }

  // ---------- başlat ----------
  yukle();
  dzEgitim.kur({ S: () => S, V: () => V, lang: () => lang, t, panel, panelKapat, kaydet, katmanGizli: () => katman.hidden, balonSon: () => { if (V && V.cs && typeof dzCekim !== "undefined" && dzCekim) dzCekim.mekanik(V.cs.g); }, menuyeDon: () => { if (paused) { paused = false; document.body.classList.remove("dur"); } menuCiz(); },
    demoAc(cs, meta) { const o = { demo: true, spec: { tip: "d", no: 0, id: 7777 }, cs }; V = { tip: "demo", no: 0, o, cs, sec: 0, m: new Array(cs.n).fill(0), yanlis: 0, ipucu: 0, ucretli: 0, sure: 0, sekme: "ifade", vS: -1, vD: -1, grid: [], sira: [], bitti: false, mesaj: "", g: null, vStage: 0 }; ekran = "vaka"; panelKapat(); $("b-dur").hidden = true; $("b-menu").hidden = true; SK = { cs, V: DZC.hazirla(cs), T: 0, az: az(), kazandi: false, polisT: 0, sec: 0, masum: new Array(cs.n).fill(false), isaret: new Array(cs.n).fill(0), konus: -1, konusT: 0, vurgu: -1, lambaX: 112 }; olcekle(); masaCiz(); },
    demoKapat() { if (V && V.tip === "demo") { V = null; SK = null; } } });
  if (typeof dzCekim !== "undefined" && dzCekim) { try { dzCekim.kur({ S: () => S, lang: () => lang, t, kaydet, bolumAc: (no) => { if (no >= 1 && no <= S.cozulen) { panelKapat(); vakaAc("h", no); } else if (no === S.cozulen + 1) { if (DZP.gunVakasi(S, bugun()) === no) { panelKapat(); vakaAc("h", no); } else { menuCiz(); } } }, ses: tur => { const f = { dokun: "tik", ac: "sayfa", kazan: "dogru", hata: "yanlis", sandik: "rozet", tik: "tik" }[tur]; if (f && SFX[f]) SFX[f](); }, az: () => uygula() }); } catch (e) { console.error(e); } }
  uygula();
  menuCiz();
  requestAnimationFrame(dongu);
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => { });
  // test köprüsü (oyuncuya görünmez; yalnız komut satırı testleri için)
  window.DZ = {
    egitim: dzEgitim, cekim: typeof dzCekim !== "undefined" ? dzCekim : null, demoHizli(x) { dzEgitim.hizAyarla(x); }, dil(k) { S.dil = k; lang = k; uygula(); },
    get S() { return S; }, get V() { return V; }, get ekran() { return ekran; }, bugunAyarla(s) { bugunSabit = s; }, ac: vakaAc, menu: menuCiz, sec, ipucu: ipucuVer, sucla: suclaPanel, onay: suclaOnay, kaydet, yukle, golge: golgePanel, rozet: rozetPanel, arsiv: arsivPanel, ayar: ayarPanel,
    sifirla(raw) { try { localStorage.setItem(KAYIT, typeof raw === "string" ? raw : JSON.stringify(raw)); } catch (e) { } yukle(); uygula(); menuCiz(); }
  };
})();

"use strict";
// Kök · çekicilik çizimleri (aşama 1): bölge temaları, albüm öğeleri (53), bölge sonu sahnesi, Kıvrım (rehber solucan).
// Görüntü dosyası yok: hepsi canvas. Oyun nesnelerinin renkleri (su, mineral, kök) hiç değişmez; temalar yalnız arka plandır.
var KokCizim = (() => {   // var: game.js window.KokCizim ile güvenle sorar
  const TAM = Math.PI * 2;
  // 10 tema (TASARIM-CEKICILIK § 1.2.2). ust/alt: toprak; gok: gökyüzü; cim: yüzey bandı; renk: haritadaki bölge vurgusu.
  // Kum Tepeleri ve Bozkır'ın üst tonu krem kökle 4.5:1 karşıtlık için tasarımdakinden biraz koyu (#9a6b3a → #7a522d, #7a5a35 → #72542f).
  const TEMA = [
    { ust: "#6b4a2e", alt: "#24170e", gok: ["#7fc4e8", "#d9eef5"], cim: ["#5f9a43", "#77b552", "#6aa84f"], renk: "#d08a4f", yuzey: "bahce" },
    { ust: "#6e5232", alt: "#2a1d10", gok: ["#86c8ea", "#e4f3f2"], cim: ["#5d9c40", "#7cbc55", "#69ad4b"], renk: "#e8c547", yuzey: "cayir" },
    { ust: "#4f3a26", alt: "#1d140c", gok: ["#8cbfd8", "#dcebe6"], cim: ["#6b5a2e", "#8a6f36", "#7a8a3e"], renk: "#c79a68", yuzey: "orman" },
    { ust: "#5d5348", alt: "#1f1b17", gok: ["#9bb8cc", "#e2e9ee"], cim: ["#6e7a5c", "#8a9672", "#5f8a52"], renk: "#9fc4d8", yuzey: "kaya" },
    { ust: "#5e4a36", alt: "#22190f", gok: ["#7ec2e6", "#dff1f4"], cim: ["#c9b48a", "#ddca9c", "#6aa84f"], renk: "#6fb7c9", yuzey: "dere" },
    { ust: "#7a522d", alt: "#4a2f17", gok: ["#f0b46c", "#fbe3b4"], cim: ["#d9b06a", "#ecc884", "#b9935a"], renk: "#e7a95a", yuzey: "kum" },
    { ust: "#72542f", alt: "#2e2012", gok: ["#9fcbe6", "#f3e7c6"], cim: ["#b8a03c", "#d4bd55", "#c2a947"], renk: "#d9b44a", yuzey: "bozkir" },
    { ust: "#5a4b3e", alt: "#1e1915", gok: ["#8fb6d9", "#e1eef6"], cim: ["#5b7a4a", "#748f5e", "#4f6e40"], renk: "#8fb07a", yuzey: "dag" },
    { ust: "#4a3624", alt: "#170f08", gok: ["#93c4a6", "#dcefd9"], cim: ["#3f8a3e", "#5aa852", "#4c9a48"], renk: "#d77fb0", yuzey: "yagmur" },
    { ust: "#5b5a5e", alt: "#22232a", gok: ["#c3d5e6", "#eef3f7"], cim: ["#dfe8ee", "#f6fafc", "#9fb3a8"], renk: "#c9d6e6", yuzey: "tundra" },
  ];
  const HATIRA_EMOJI = ["🥕", "🌼", "🌰", "💎", "🐚", "🌵", "🌾", "🌲", "🌺", "🌸"];
  const temaNo = no => ((Math.ceil(Math.max(1, no) / 20) - 1) % 10 + 10) % 10;
  const karistir = (a, b, k) => {
    const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    const x = p(a), y = p(b);
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("");
  };
  // haritadaki bölge kutusunun zemini: gökyüzü · çim · toprak kesiti (çekirdek %28 opaklıkla serer)
  const zeminCss = i => { const t = TEMA[i]; return `linear-gradient(180deg, ${t.gok[0]} 0, ${t.gok[1]} 16%, ${t.cim[1]} 16%, ${t.cim[0]} 20%, ${t.ust} 20%, ${t.alt} 100%)`; };

  // ---------------- küçük yardımcılar ----------------
  const daire = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAM); };
  const elips = (c, x, y, rx, ry, a) => { c.beginPath(); c.ellipse(x, y, rx, ry, a || 0, 0, TAM); };
  const doldur = (c, r) => { c.fillStyle = r; c.fill(); };
  const ciz = (c, r, k) => { c.strokeStyle = r; c.lineWidth = k; c.stroke(); };
  const HAT = "#3a2416";
  // birim kutu: (0,0) merkez, yarıçap 1. pay: kenar boşluğu
  function birim(c, w, h, f, pay) {
    c.save(); c.translate(w / 2, h / 2); const s = Math.min(w, h) / 2 * (pay || 0.94); c.scale(s, s);
    c.lineJoin = "round"; c.lineCap = "round"; f(c); c.restore();
  }
  function goz(c, x, y, r) { daire(c, x, y, r); doldur(c, "#20140c"); daire(c, x - r * 0.35, y - r * 0.4, r * 0.38); doldur(c, "#fff"); }
  function yanak(c, x, y, r) { elips(c, x, y, r, r * 0.6); doldur(c, "rgba(255,120,140,.45)"); }
  function yildizYol(c, x, y, r1, r2, n) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : r1; i ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    c.closePath();
  }
  function yazi(c, s, x, y, boy, renk) {   // ölçekli birim kutuda okunaklı yazı: yazı tipini aygıt pikseline göre kurar
    const m = c.getTransform(), olc = Math.hypot(m.a, m.b) || 1;
    c.save(); c.translate(x, y); c.scale(1 / olc, 1 / olc); c.font = "800 " + Math.max(6, Math.round(boy * olc)) + "px system-ui, sans-serif";
    c.fillStyle = renk; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, 0, 0); c.restore();
  }
  function piril(c, x, y, r, a) { c.save(); c.globalAlpha *= a == null ? 1 : a; yildizYol(c, x, y, r, r * 0.3, 4); doldur(c, "#fffbe6"); c.restore(); }

  // ---------------- Set F: bölge hatıraları + kademe çerçevesi ----------------
  const KADEME = [null, ["#a8784a", "#7a5230"], ["#d08a45", "#8f5521"], ["#e3e8ee", "#8f9aa6"], ["#ffd65a", "#c08a12"], ["#bff3ff", "#55b8d8"]];
  function kademeCerceve(c, k) {
    k = Math.max(1, Math.min(5, k | 0));
    const [a, b] = KADEME[k], g = c.createLinearGradient(-1, -1, 1, 1);
    g.addColorStop(0, a); g.addColorStop(1, b);
    c.beginPath(); c.arc(0, 0, 0.93, 0, TAM); c.arc(0, 0, 0.78, 0, TAM, true); c.fillStyle = g; c.fill("evenodd");
    daire(c, 0, 0, 0.93); ciz(c, "rgba(40,24,12,.55)", 0.035);
    if (k === 1) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 0.82 + i * 0.04, 0.4 + i, 1.1 + i); ciz(c, "rgba(80,50,25,.45)", 0.018); }
    if (k >= 4) for (let i = 0; i < 8; i++) { const a2 = i / 8 * TAM; daire(c, Math.cos(a2) * 0.855, Math.sin(a2) * 0.855, 0.03); doldur(c, k === 5 ? "#ffffff" : "#fff3b0"); }
    if (k === 5) { piril(c, 0.62, -0.62, 0.16); piril(c, -0.7, 0.5, 0.1); }
  }
  const HATIRA = [
    c => {   // havuç
      c.save(); c.rotate(-0.55);
      c.beginPath(); c.moveTo(-0.2, -0.3); c.quadraticCurveTo(0, -0.38, 0.2, -0.3); c.quadraticCurveTo(0.12, 0.2, 0.02, 0.6); c.quadraticCurveTo(0, 0.64, -0.02, 0.6); c.quadraticCurveTo(-0.12, 0.2, -0.2, -0.3); c.closePath();
      doldur(c, "#f08a2c"); ciz(c, "#b85a14", 0.04);
      for (let i = 0; i < 4; i++) { const y = -0.15 + i * 0.17, w = 0.15 - i * 0.03; c.beginPath(); c.moveTo(-w, y); c.lineTo(-w * 0.2, y + 0.03); ciz(c, "#c8611a", 0.03); }
      [-0.45, 0, 0.45].forEach(a => { elips(c, Math.sin(a) * 0.16, -0.5, 0.07, 0.2, a); doldur(c, "#5fb04a"); ciz(c, "#3d7a2e", 0.025); });
      c.restore();
    },
    c => {   // papatya
      for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAM); elips(c, 0, -0.38, 0.12, 0.26); doldur(c, "#ffffff"); ciz(c, "#c9c0b0", 0.025); c.restore(); }
      daire(c, 0, 0, 0.2); doldur(c, "#f5c518"); ciz(c, "#c99a0c", 0.03);
      for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.11 * Math.sqrt((i + 1) / 7); daire(c, Math.cos(a) * r, Math.sin(a) * r, 0.022); doldur(c, "#c98a0a"); }
    },
    c => {   // meşe palamudu
      elips(c, 0, 0.12, 0.33, 0.42); doldur(c, "#c98d4b"); ciz(c, "#7a4f22", 0.04);
      elips(c, -0.11, 0.08, 0.07, 0.18, 0.2); doldur(c, "rgba(255,240,210,.45)");
      c.beginPath(); c.ellipse(0, -0.2, 0.4, 0.24, 0, Math.PI, 0); c.quadraticCurveTo(0, -0.02, -0.4, -0.2); c.closePath(); doldur(c, "#7a5230"); ciz(c, "#4a2f18", 0.04);
      for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 0.1, -0.4); c.lineTo(i * 0.1 + 0.06, -0.12); ciz(c, "rgba(40,24,10,.45)", 0.02); }
      c.beginPath(); c.moveTo(0, -0.42); c.quadraticCurveTo(0.04, -0.58, 0.14, -0.62); ciz(c, "#4a2f18", 0.06);
    },
    c => {   // sarkıt kristali
      c.beginPath(); c.moveTo(-0.5, -0.5); c.quadraticCurveTo(0, -0.64, 0.5, -0.5); c.lineTo(0.42, -0.36); c.lineTo(-0.42, -0.36); c.closePath(); doldur(c, "#7a7268"); ciz(c, "#4a443e", 0.035);
      [[-0.22, 0.26, 0.11], [0.04, 0.62, 0.15], [0.27, 0.2, 0.1]].forEach(([x, boy, g]) => {
        c.beginPath(); c.moveTo(x - g, -0.38); c.lineTo(x + g, -0.38); c.lineTo(x + g * 0.6, -0.38 + boy * 0.75); c.lineTo(x, -0.38 + boy); c.lineTo(x - g * 0.6, -0.38 + boy * 0.75); c.closePath();
        doldur(c, "#a9dcf5"); ciz(c, "#4f97bd", 0.03);
        c.beginPath(); c.moveTo(x - g * 0.3, -0.36); c.lineTo(x - g * 0.15, -0.38 + boy * 0.7); ciz(c, "rgba(255,255,255,.8)", 0.03);
      });
      daire(c, 0.04, 0.34, 0.035); doldur(c, "#d8f2ff");
    },
    c => {   // dere çakılı
      [[0, 0.32, 0.5, 0.2, "#8d96a0"], [-0.06, 0.03, 0.38, 0.17, "#b3a594"], [0.04, -0.24, 0.26, 0.14, "#9fb0b8"]].forEach(([x, y, rx, ry, r]) => {
        elips(c, x, y, rx, ry); doldur(c, r); ciz(c, "#4c4c50", 0.035);
        elips(c, x - rx * 0.35, y - ry * 0.35, rx * 0.35, ry * 0.3); doldur(c, "rgba(255,255,255,.35)");
      });
    },
    c => {   // kaktüs çiçeği
      c.beginPath(); c.moveTo(-0.16, 0.62); c.lineTo(-0.16, -0.2); c.quadraticCurveTo(0, -0.42, 0.16, -0.2); c.lineTo(0.16, 0.62); c.closePath(); doldur(c, "#4fa34a"); ciz(c, "#2e6b2c", 0.04);
      c.beginPath(); c.moveTo(-0.16, 0.2); c.lineTo(-0.36, 0.2); c.quadraticCurveTo(-0.46, 0.18, -0.44, 0.0); c.lineTo(-0.44, -0.12); c.quadraticCurveTo(-0.36, -0.2, -0.3, -0.12); c.lineTo(-0.3, 0.06); c.lineTo(-0.16, 0.06); doldur(c, "#4fa34a"); ciz(c, "#2e6b2c", 0.04);
      c.beginPath(); c.moveTo(0.16, 0.34); c.lineTo(0.34, 0.34); c.quadraticCurveTo(0.44, 0.32, 0.42, 0.16); c.lineTo(0.42, 0.06); c.quadraticCurveTo(0.34, -0.02, 0.28, 0.06); c.lineTo(0.28, 0.2); c.lineTo(0.16, 0.2); doldur(c, "#4fa34a"); ciz(c, "#2e6b2c", 0.04);
      c.beginPath(); c.moveTo(0, -0.3); c.lineTo(0, 0.55); ciz(c, "rgba(30,80,30,.4)", 0.025);
      for (let i = 0; i < 6; i++) { c.save(); c.translate(0, -0.42); c.rotate(i / 6 * TAM); elips(c, 0, -0.12, 0.08, 0.14); doldur(c, "#ff6fa8"); ciz(c, "#c23d78", 0.02); c.restore(); }
      daire(c, 0, -0.42, 0.06); doldur(c, "#ffe066");
    },
    c => {   // buğday başağı
      c.save(); c.rotate(0.25);
      c.beginPath(); c.moveTo(0, 0.7); c.quadraticCurveTo(0.04, 0.2, 0, -0.1); ciz(c, "#b88a2c", 0.05);
      for (let i = 0; i < 6; i++) {
        const y = -0.12 - i * 0.1;
        [-1, 1].forEach(s => { elips(c, s * 0.08, y, 0.07, 0.12, s * 0.5); doldur(c, "#e7b84a"); ciz(c, "#a0761c", 0.02); c.beginPath(); c.moveTo(s * 0.12, y - 0.06); c.lineTo(s * 0.26, y - 0.28); ciz(c, "#c99a3c", 0.015); });
      }
      elips(c, 0, -0.74, 0.06, 0.1); doldur(c, "#e7b84a"); ciz(c, "#a0761c", 0.02);
      c.restore();
    },
    c => {   // çam kozalağı
      elips(c, 0, 0.06, 0.34, 0.55); doldur(c, "#8a5a2e"); ciz(c, "#4a2e14", 0.04);
      for (let r = 0; r < 6; r++) {
        const y = -0.36 + r * 0.15, w = 0.3 * Math.sin(Math.PI * (r + 0.6) / 6.6);
        for (let k = -2; k <= 2; k++) { const x = k * w * 0.42 + (r % 2 ? w * 0.2 : 0); if (Math.abs(x) > w) continue; c.beginPath(); c.arc(x, y, 0.08, 0.15, Math.PI - 0.15); ciz(c, "#c9925a", 0.035); }
      }
      c.beginPath(); c.moveTo(0, -0.48); c.lineTo(0.02, -0.66); ciz(c, "#4a2e14", 0.05);
    },
    c => {   // orkide
      [[0, -0.36, 0], [0.34, -0.06, 1.3], [-0.34, -0.06, -1.3], [0.22, 0.28, 2.4], [-0.22, 0.28, -2.4]].forEach(([x, y, a], i) => {
        elips(c, x, y, i ? 0.18 : 0.16, i ? 0.26 : 0.28, a); doldur(c, i > 2 ? "#e98fd0" : "#f4b6e4"); ciz(c, "#a34a8e", 0.025);
      });
      c.beginPath(); c.moveTo(-0.14, 0.02); c.quadraticCurveTo(0, 0.46, 0.14, 0.02); c.quadraticCurveTo(0, 0.12, -0.14, 0.02); doldur(c, "#b0307c"); ciz(c, "#6e1a4c", 0.02);
      daire(c, 0, -0.02, 0.07); doldur(c, "#ffd84a");
    },
    c => {   // kutup gelinciği
      c.beginPath(); c.moveTo(0, 0.7); c.quadraticCurveTo(-0.06, 0.4, 0, 0.12); ciz(c, "#4f8a3a", 0.05);
      [[-0.22, -0.02, -0.5], [0.22, -0.02, 0.5], [0, -0.18, 0], [0, 0.06, 0]].forEach(([x, y, a], i) => { elips(c, x, y, 0.26, 0.24, a); doldur(c, i === 3 ? "#ffe066" : "#ffd23a"); ciz(c, "#c99a0c", 0.03); });
      daire(c, 0, -0.02, 0.09); doldur(c, "#7fae3c"); ciz(c, "#4f7a22", 0.02);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAM; daire(c, Math.cos(a) * 0.12, -0.02 + Math.sin(a) * 0.12, 0.02); doldur(c, "#e6a800"); }
    },
  ];
  function hatira(c, tema, kademe, cerceve) {
    if (cerceve !== false) kademeCerceve(c, kademe);
    c.save(); c.scale(0.95, 0.95); HATIRA[tema](c); c.restore();
  }

  // ---------------- Set D: toprak dostları ----------------
  const DOST = {
    solucan: c => {
      c.beginPath(); c.moveTo(-0.62, 0.3); c.bezierCurveTo(-0.4, -0.1, -0.1, 0.5, 0.15, 0.12); c.bezierCurveTo(0.3, -0.1, 0.4, -0.25, 0.52, -0.2);
      ciz(c, HAT, 0.34); ciz(c, "#e88aa0", 0.26);
      c.beginPath(); c.moveTo(-0.6, 0.27); c.bezierCurveTo(-0.4, -0.13, -0.1, 0.47, 0.15, 0.09); ciz(c, "rgba(255,230,235,.55)", 0.06);
      [-0.38, -0.12, 0.12].forEach(x => { daire(c, x, x === -0.12 ? 0.25 : x < 0 ? 0.17 : 0.1, 0.12); ciz(c, "rgba(160,60,80,.35)", 0.025); });
      daire(c, 0.55, -0.2, 0.2); doldur(c, "#ef97ab"); ciz(c, HAT, 0.04);
      goz(c, 0.5, -0.26, 0.05); goz(c, 0.64, -0.25, 0.05); yanak(c, 0.47, -0.13, 0.05);
      c.beginPath(); c.arc(0.58, -0.16, 0.06, 0.2, Math.PI - 0.2); ciz(c, HAT, 0.025);
    },
    mantar: c => {
      for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-0.08 + i * 0.03, 0.5); c.quadraticCurveTo(-0.5 + i * 0.16, 0.62, -0.62 + i * 0.2, 0.78); ciz(c, "rgba(250,245,230,.9)", 0.025); }
      c.beginPath(); c.moveTo(-0.14, 0.52); c.lineTo(-0.11, 0.0); c.lineTo(0.11, 0.0); c.lineTo(0.14, 0.52); c.quadraticCurveTo(0, 0.6, -0.14, 0.52); doldur(c, "#f3e6cc"); ciz(c, HAT, 0.04);
      c.beginPath(); c.ellipse(0, 0.02, 0.6, 0.52, 0, Math.PI, 0); c.quadraticCurveTo(0, 0.12, -0.6, 0.02); c.closePath(); doldur(c, "#d9483b"); ciz(c, HAT, 0.045);
      [[-0.3, -0.18, 0.09], [0.08, -0.32, 0.1], [0.34, -0.1, 0.08], [-0.05, -0.08, 0.06]].forEach(([x, y, r]) => { daire(c, x, y, r); doldur(c, "#fff4ea"); });
      goz(c, -0.05, 0.22, 0.04); goz(c, 0.06, 0.22, 0.04);
    },
    karinca: c => {
      [[-0.45, 0.2, 0.62, 0.28], [0, 0.1, 0.62, -0.28], [0.4, 0.06, 0.62, 0.1]].forEach(([x, y, x2, y2]) => { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x * 0.6, 0.05); c.lineTo(x + s * 0.06, 0.36); c.lineTo(x + s * 0.12, 0.5); ciz(c, HAT, 0.04); } });
      elips(c, -0.42, 0.04, 0.27, 0.21); doldur(c, "#4a3024"); ciz(c, HAT, 0.04);
      elips(c, -0.04, 0.0, 0.16, 0.13); doldur(c, "#5a3a2a"); ciz(c, HAT, 0.04);
      daire(c, 0.3, -0.08, 0.18); doldur(c, "#5a3a2a"); ciz(c, HAT, 0.04);
      c.beginPath(); c.moveTo(0.36, -0.24); c.quadraticCurveTo(0.42, -0.5, 0.58, -0.52); ciz(c, HAT, 0.03);
      c.beginPath(); c.moveTo(0.26, -0.25); c.quadraticCurveTo(0.24, -0.5, 0.36, -0.58); ciz(c, HAT, 0.03);
      daire(c, 0.36, -0.1, 0.055); doldur(c, "#fff"); daire(c, 0.38, -0.1, 0.03); doldur(c, "#120a06");
      elips(c, -0.5, -0.04, 0.08, 0.05, -0.4); doldur(c, "rgba(255,220,190,.35)");
    },
    ugur: c => {
      for (const s of [-1, 1]) for (const k of [-0.3, 0, 0.3]) { c.beginPath(); c.moveTo(k, 0.2); c.lineTo(k + s * 0.08 + k * 0.4, 0.5); ciz(c, HAT, 0.04); }
      daire(c, 0, -0.38, 0.22); doldur(c, "#20140c");
      c.beginPath(); c.arc(0, 0.04, 0.55, 0, TAM); doldur(c, "#e0362b"); ciz(c, HAT, 0.045);
      c.beginPath(); c.moveTo(0, -0.5); c.lineTo(0, 0.58); ciz(c, "#20140c", 0.04);
      [[-0.26, -0.16, 0.1], [0.26, -0.16, 0.1], [-0.32, 0.18, 0.11], [0.32, 0.18, 0.11], [-0.14, 0.38, 0.08], [0.14, 0.38, 0.08]].forEach(([x, y, r]) => { daire(c, x, y, r); doldur(c, "#20140c"); });
      elips(c, -0.22, -0.3, 0.12, 0.07, -0.5); doldur(c, "rgba(255,255,255,.4)");
      daire(c, -0.08, -0.44, 0.045); doldur(c, "#fff"); daire(c, 0.08, -0.44, 0.045); doldur(c, "#fff");
    },
    salyangoz: c => {
      c.beginPath(); c.moveTo(-0.66, 0.46); c.quadraticCurveTo(-0.2, 0.36, 0.3, 0.42); c.quadraticCurveTo(0.5, 0.42, 0.52, 0.12); c.lineTo(0.56, -0.14); c.quadraticCurveTo(0.66, -0.2, 0.68, -0.04); c.lineTo(0.66, 0.42); c.quadraticCurveTo(0.6, 0.56, 0.3, 0.56); c.lineTo(-0.5, 0.56); c.quadraticCurveTo(-0.68, 0.54, -0.66, 0.46);
      doldur(c, "#d9c49a"); ciz(c, HAT, 0.04);
      c.beginPath(); c.moveTo(0.58, -0.12); c.lineTo(0.5, -0.4); ciz(c, HAT, 0.03); c.beginPath(); c.moveTo(0.64, -0.12); c.lineTo(0.72, -0.38); ciz(c, HAT, 0.03);
      daire(c, 0.5, -0.42, 0.045); doldur(c, "#20140c"); daire(c, 0.72, -0.4, 0.045); doldur(c, "#20140c");
      daire(c, -0.14, 0.08, 0.42); doldur(c, "#c77b3a"); ciz(c, HAT, 0.045);
      c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAM * 2.3, r = 0.36 * (1 - i / 66); i ? c.lineTo(-0.14 + Math.cos(a) * r, 0.08 + Math.sin(a) * r) : c.moveTo(-0.14 + r, 0.08); } ciz(c, "#7e4618", 0.04);
      elips(c, -0.3, -0.12, 0.1, 0.06, -0.6); doldur(c, "rgba(255,240,220,.4)");
      yanak(c, 0.6, 0.18, 0.05);
    },
    tirtil: c => {
      const p = [[-0.56, 0.3], [-0.32, 0.16], [-0.08, 0.22], [0.16, 0.12]];
      p.forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 0.05, y + 0.14); c.lineTo(x - 0.06, y + 0.24); ciz(c, HAT, 0.035); c.beginPath(); c.moveTo(x + 0.05, y + 0.14); c.lineTo(x + 0.06, y + 0.24); ciz(c, HAT, 0.035); });
      p.forEach(([x, y], i) => { daire(c, x, y, 0.17); doldur(c, i % 2 ? "#7cc64f" : "#92d65e"); ciz(c, "#3d7a2e", 0.035); daire(c, x - 0.04, y - 0.06, 0.04); doldur(c, "rgba(255,255,255,.45)"); });
      daire(c, 0.42, -0.04, 0.22); doldur(c, "#5fae3e"); ciz(c, "#2e6b2c", 0.04);
      c.beginPath(); c.moveTo(0.36, -0.22); c.quadraticCurveTo(0.3, -0.44, 0.38, -0.5); ciz(c, HAT, 0.03); c.beginPath(); c.moveTo(0.5, -0.22); c.quadraticCurveTo(0.58, -0.44, 0.52, -0.52); ciz(c, HAT, 0.03);
      daire(c, 0.38, -0.5, 0.04); doldur(c, "#ff8a3a"); daire(c, 0.52, -0.52, 0.04); doldur(c, "#ff8a3a");
      goz(c, 0.36, -0.06, 0.05); goz(c, 0.5, -0.06, 0.05); yanak(c, 0.32, 0.06, 0.05);
      c.beginPath(); c.arc(0.44, 0.04, 0.06, 0.2, Math.PI - 0.2); ciz(c, HAT, 0.025);
    },
    kostebek: c => {
      elips(c, -0.04, 0.12, 0.6, 0.42); doldur(c, "#5d5662"); ciz(c, HAT, 0.045);
      elips(c, -0.14, -0.02, 0.36, 0.2, -0.2); doldur(c, "rgba(255,255,255,.12)");
      [-1, 1].forEach(s => { c.save(); c.translate(s * 0.42, 0.38); c.rotate(s * 0.5); elips(c, 0, 0, 0.18, 0.12); doldur(c, "#f2a7b4"); ciz(c, HAT, 0.03); for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * 0.08, 0.06); c.lineTo(k * 0.1, 0.16); ciz(c, "#fff3e8", 0.03); } c.restore(); });
      elips(c, 0.46, 0.02, 0.12, 0.09); doldur(c, "#f58fa2"); ciz(c, HAT, 0.03);
      [[0.48, -0.06, 0.74, -0.16], [0.5, 0.04, 0.76, 0.04], [0.48, 0.1, 0.72, 0.2]].forEach(([a, b, x, y]) => { c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); ciz(c, "rgba(240,230,220,.8)", 0.015); });
      daire(c, 0.24, -0.1, 0.035); doldur(c, "#120a06"); daire(c, 0.06, -0.12, 0.035); doldur(c, "#120a06");
      yanak(c, 0.3, 0.06, 0.05);
    },
    agustos: c => {
      c.save(); c.rotate(-0.2);
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.2, -0.12); c.lineTo(s * 0.46, -0.28); c.lineTo(s * 0.52, -0.06); ciz(c, "#6e4a24", 0.07); c.beginPath(); c.moveTo(s * 0.2, 0.18); c.lineTo(s * 0.42, 0.34); c.lineTo(s * 0.4, 0.52); ciz(c, "#6e4a24", 0.05); }
      elips(c, 0, 0.18, 0.26, 0.42); doldur(c, "#b07d42"); ciz(c, HAT, 0.04);
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-0.24 + i * 0.01, 0.12 + i * 0.12); c.quadraticCurveTo(0, 0.18 + i * 0.12, 0.24 - i * 0.01, 0.12 + i * 0.12); ciz(c, "rgba(70,40,15,.5)", 0.025); }
      elips(c, 0, -0.32, 0.26, 0.2); doldur(c, "#c48f50"); ciz(c, HAT, 0.04);
      goz(c, -0.15, -0.38, 0.07); goz(c, 0.15, -0.38, 0.07);
      c.beginPath(); c.arc(0, -0.28, 0.07, 0.3, Math.PI - 0.3); ciz(c, HAT, 0.025);
      c.restore();
    },
  };

  // ---------------- Set E: orman konukları ----------------
  const KONUK = {
    serce: c => {
      c.beginPath(); c.moveTo(-0.3, 0.12); c.lineTo(-0.72, 0.0); c.lineTo(-0.66, 0.22); c.closePath(); doldur(c, "#7a5230"); ciz(c, HAT, 0.035);
      elips(c, -0.02, 0.1, 0.42, 0.34); doldur(c, "#a8754a"); ciz(c, HAT, 0.045);
      elips(c, 0.06, 0.22, 0.28, 0.2); doldur(c, "#ecd8b8");
      c.beginPath(); c.moveTo(-0.3, 0.0); c.quadraticCurveTo(-0.02, -0.12, 0.14, 0.12); c.quadraticCurveTo(-0.12, 0.24, -0.3, 0.0); doldur(c, "#6e4628"); ciz(c, HAT, 0.03);
      daire(c, 0.34, -0.22, 0.22); doldur(c, "#a8754a"); ciz(c, HAT, 0.04);
      c.beginPath(); c.moveTo(0.52, -0.24); c.lineTo(0.68, -0.18); c.lineTo(0.52, -0.12); doldur(c, "#f2a53a"); ciz(c, HAT, 0.025);
      goz(c, 0.4, -0.26, 0.05); yanak(c, 0.36, -0.14, 0.05);
      [-0.04, 0.1].forEach(x => { c.beginPath(); c.moveTo(x, 0.42); c.lineTo(x, 0.6); ciz(c, "#c9822a", 0.035); });
    },
    kelebek: c => {
      [[-1, -0.34, 0.42, 0.34], [1, -0.34, 0.42, 0.34], [-1, 0.26, 0.3, 0.24], [1, 0.26, 0.3, 0.24]].forEach(([s, y, rx, ry], i) => {
        elips(c, s * rx * 0.85, y, rx, ry, s * (i < 2 ? -0.35 : 0.35)); doldur(c, i < 2 ? "#f39c34" : "#f7b84f"); ciz(c, "#3a2416", 0.05);
        daire(c, s * rx * 1.15, y - (i < 2 ? 0.1 : -0.04), 0.06); doldur(c, "#fff5dc");
        daire(c, s * rx * 0.75, y, i < 2 ? 0.1 : 0.07); doldur(c, "#7a3a12");
      });
      elips(c, 0, 0, 0.07, 0.42); doldur(c, "#3a2416");
      c.beginPath(); c.moveTo(-0.03, -0.38); c.quadraticCurveTo(-0.16, -0.62, -0.24, -0.64); ciz(c, HAT, 0.03); c.beginPath(); c.moveTo(0.03, -0.38); c.quadraticCurveTo(0.16, -0.62, 0.24, -0.64); ciz(c, HAT, 0.03);
    },
    sincap: c => {
      c.beginPath(); c.moveTo(-0.2, 0.5); c.bezierCurveTo(-0.9, 0.5, -0.8, -0.2, -0.5, -0.5); c.bezierCurveTo(-0.3, -0.7, -0.1, -0.5, -0.24, -0.34); c.bezierCurveTo(-0.5, -0.1, -0.5, 0.3, -0.12, 0.36); c.closePath();
      doldur(c, "#d6843f"); ciz(c, HAT, 0.04);
      c.beginPath(); c.moveTo(-0.5, -0.36); c.bezierCurveTo(-0.66, 0.0, -0.56, 0.3, -0.3, 0.38); ciz(c, "rgba(255,220,170,.5)", 0.05);
      elips(c, 0.1, 0.18, 0.3, 0.36); doldur(c, "#c8743a"); ciz(c, HAT, 0.04);
      elips(c, 0.16, 0.24, 0.16, 0.24); doldur(c, "#f1d2a6");
      daire(c, 0.24, -0.28, 0.24); doldur(c, "#c8743a"); ciz(c, HAT, 0.04);
      c.beginPath(); c.moveTo(0.1, -0.44); c.lineTo(0.12, -0.66); c.lineTo(0.26, -0.48); doldur(c, "#c8743a"); ciz(c, HAT, 0.03);
      goz(c, 0.32, -0.32, 0.05); yanak(c, 0.36, -0.2, 0.05); daire(c, 0.47, -0.25, 0.03); doldur(c, "#3a2416");
      elips(c, 0.3, 0.06, 0.1, 0.12); doldur(c, "#a06a34"); ciz(c, HAT, 0.025);
      c.beginPath(); c.ellipse(0.3, 0.0, 0.1, 0.05, 0, Math.PI, 0); doldur(c, "#6e4628");
    },
    ari: c => {
      [-1, 1].forEach(s => { elips(c, s * 0.2, -0.32, 0.2, 0.28, s * 0.5); doldur(c, "rgba(220,240,255,.85)"); ciz(c, "#7aa6c2", 0.03); });
      elips(c, 0, 0.08, 0.5, 0.36); doldur(c, "#f5c518"); ciz(c, HAT, 0.045);
      [-0.18, 0.06, 0.3].forEach(x => { c.save(); c.beginPath(); c.ellipse(0, 0.08, 0.5, 0.36, 0, 0, TAM); c.clip(); c.fillStyle = "#2a1c10"; c.fillRect(x - 0.06, -0.4, 0.12, 0.9); c.restore(); });
      elips(c, 0, 0.08, 0.5, 0.36); ciz(c, HAT, 0.045);
      c.beginPath(); c.moveTo(-0.5, 0.08); c.lineTo(-0.66, 0.1); ciz(c, HAT, 0.05);
      daire(c, 0.52, -0.02, 0.2); doldur(c, "#2a1c10");
      daire(c, 0.58, -0.06, 0.06); doldur(c, "#fff"); daire(c, 0.6, -0.06, 0.03); doldur(c, "#120a06");
      c.beginPath(); c.moveTo(0.56, -0.2); c.quadraticCurveTo(0.6, -0.4, 0.7, -0.42); ciz(c, HAT, 0.03);
    },
    kirpi: c => {
      c.beginPath();
      for (let i = 0; i <= 18; i++) { const a = Math.PI + i / 18 * Math.PI, r = i % 2 ? 0.52 : 0.68; c.lineTo(-0.1 + Math.cos(a) * r, 0.32 + Math.sin(a) * r * 0.9); }
      c.closePath(); doldur(c, "#6e4a2c"); ciz(c, HAT, 0.04);
      for (let i = 1; i < 18; i += 2) { const a = Math.PI + i / 18 * Math.PI; c.beginPath(); c.moveTo(-0.1 + Math.cos(a) * 0.3, 0.32 + Math.sin(a) * 0.27); c.lineTo(-0.1 + Math.cos(a) * 0.5, 0.32 + Math.sin(a) * 0.45); ciz(c, "#a07448", 0.03); }
      c.beginPath(); c.moveTo(0.3, 0.06); c.quadraticCurveTo(0.7, 0.12, 0.72, 0.3); c.quadraticCurveTo(0.6, 0.4, 0.28, 0.36); c.closePath(); doldur(c, "#e6cfa8"); ciz(c, HAT, 0.04);
      daire(c, 0.73, 0.28, 0.05); doldur(c, "#20140c");
      goz(c, 0.48, 0.16, 0.045); yanak(c, 0.5, 0.28, 0.05);
      [-0.4, -0.1, 0.2].forEach(x => { elips(c, x, 0.36, 0.07, 0.05); doldur(c, "#4a3020"); });
    },
    tavsan: c => {
      [[0.06, -0.5, -0.2], [0.26, -0.48, 0.25]].forEach(([x, y, a]) => { elips(c, x, y, 0.1, 0.3, a); doldur(c, "#dcd6cc"); ciz(c, HAT, 0.035); elips(c, x, y + 0.02, 0.05, 0.2, a); doldur(c, "#f4b4c0"); });
      daire(c, -0.5, 0.26, 0.13); doldur(c, "#ffffff"); ciz(c, HAT, 0.03);
      elips(c, -0.12, 0.24, 0.42, 0.32); doldur(c, "#dcd6cc"); ciz(c, HAT, 0.045);
      daire(c, 0.2, -0.14, 0.24); doldur(c, "#dcd6cc"); ciz(c, HAT, 0.04);
      goz(c, 0.26, -0.18, 0.05); yanak(c, 0.28, -0.04, 0.05);
      elips(c, 0.42, -0.08, 0.04, 0.03); doldur(c, "#f58fa2");
      elips(c, 0.1, 0.5, 0.14, 0.06); doldur(c, "#dcd6cc"); ciz(c, HAT, 0.03);
    },
    baykus: c => {
      c.beginPath(); c.moveTo(-0.36, -0.42); c.lineTo(-0.28, -0.66); c.lineTo(-0.1, -0.5); c.lineTo(0.1, -0.5); c.lineTo(0.28, -0.66); c.lineTo(0.36, -0.42); c.closePath(); doldur(c, "#8a6240"); ciz(c, HAT, 0.035);
      elips(c, 0, 0.06, 0.48, 0.6); doldur(c, "#8a6240"); ciz(c, HAT, 0.045);
      elips(c, 0, 0.26, 0.3, 0.36); doldur(c, "#d9b98a");
      for (let r = 0; r < 3; r++) for (let k = -1; k <= 1; k++) { c.beginPath(); c.arc(k * 0.12 + (r % 2) * 0.06 - 0.03, 0.12 + r * 0.14, 0.05, 0.2, Math.PI - 0.2); ciz(c, "#8a6240", 0.025); }
      [-0.18, 0.18].forEach(x => { daire(c, x, -0.24, 0.16); doldur(c, "#fff3c4"); ciz(c, "#c9922a", 0.035); daire(c, x, -0.24, 0.08); doldur(c, "#20140c"); daire(c, x - 0.03, -0.27, 0.03); doldur(c, "#fff"); });
      c.beginPath(); c.moveTo(-0.06, -0.12); c.lineTo(0.06, -0.12); c.lineTo(0, 0.0); c.closePath(); doldur(c, "#f2a53a");
      [-0.12, 0.12].forEach(x => { c.beginPath(); c.moveTo(x - 0.06, 0.66); c.lineTo(x + 0.06, 0.66); ciz(c, "#c9822a", 0.05); });
    },
    geyik: c => {
      [[-0.36, 0.22], [-0.2, 0.24], [0.2, 0.22], [0.34, 0.24]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 0.02, 0.66); ciz(c, "#7a4f22", 0.07); });
      elips(c, -0.02, 0.12, 0.48, 0.24); doldur(c, "#b07a45"); ciz(c, HAT, 0.045);
      [[-0.24, 0.06], [-0.04, 0.02], [0.14, 0.08], [-0.14, 0.16]].forEach(([x, y]) => { daire(c, x, y, 0.035); doldur(c, "#f6e6c8"); });
      c.beginPath(); c.moveTo(0.3, 0.0); c.lineTo(0.42, -0.3); c.lineTo(0.56, -0.24); c.lineTo(0.46, 0.06); c.closePath(); doldur(c, "#b07a45"); ciz(c, HAT, 0.04);
      elips(c, 0.52, -0.32, 0.17, 0.12, 0.3); doldur(c, "#b07a45"); ciz(c, HAT, 0.04);
      daire(c, 0.68, -0.26, 0.04); doldur(c, "#20140c"); goz(c, 0.52, -0.36, 0.04);
      c.beginPath(); c.moveTo(0.44, -0.42); c.lineTo(0.34, -0.66); c.moveTo(0.38, -0.56); c.lineTo(0.24, -0.62); c.moveTo(0.36, -0.62); c.lineTo(0.38, -0.78);
      c.moveTo(0.54, -0.42); c.lineTo(0.62, -0.66); c.moveTo(0.6, -0.58); c.lineTo(0.74, -0.62); c.moveTo(0.62, -0.66); c.lineTo(0.62, -0.8); ciz(c, "#6e4a24", 0.045);
      c.beginPath(); c.moveTo(-0.5, 0.06); c.lineTo(-0.6, -0.02); ciz(c, "#f6e6c8", 0.06);
    },
  };

  // ---------------- Set G: orman manzaraları (kartpostal) ----------------
  function kart(c, f) {
    c.save(); c.beginPath(); c.roundRect ? c.roundRect(-0.86, -0.86, 1.72, 1.72, 0.32) : c.rect(-0.86, -0.86, 1.72, 1.72); c.clip(); f(c); c.restore();
    c.beginPath(); c.roundRect ? c.roundRect(-0.86, -0.86, 1.72, 1.72, 0.32) : c.rect(-0.86, -0.86, 1.72, 1.72); ciz(c, "rgba(40,24,12,.7)", 0.05);
  }
  const gokBoya = (c, a, b, y) => { const g = c.createLinearGradient(0, -0.9, 0, y); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); };
  const MANZARA = {
    golet: c => kart(c, c => {
      gokBoya(c, "#8fd0f0", "#e2f4f6", 0.1); c.fillStyle = "#6aa84f"; c.fillRect(-1, -0.05, 2, 1.1);
      elips(c, 0.02, 0.36, 0.7, 0.3); doldur(c, "#4fa3d6"); elips(c, 0.02, 0.36, 0.7, 0.3); ciz(c, "#2f6f98", 0.04);
      [0.18, 0.3].forEach(r => { elips(c, -0.2, 0.36, r, r * 0.4); ciz(c, "rgba(255,255,255,.5)", 0.02); });
      c.beginPath(); c.arc(0.3, 0.4, 0.12, 0.4, TAM - 0.2); c.lineTo(0.3, 0.4); doldur(c, "#3f9a4a");
      daire(c, 0.34, 0.32, 0.04); doldur(c, "#ff9ec4");
      for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-0.66 + i * 0.07, 0.3); c.lineTo(-0.7 + i * 0.09, -0.12 - i * 0.04); ciz(c, "#4f7a2e", 0.035); elips(c, -0.7 + i * 0.09, -0.12 - i * 0.04, 0.03, 0.08); doldur(c, "#7a4f22"); }
      daire(c, 0.5, -0.5, 0.14); doldur(c, "#fff0b0");
    }),
    selale: c => kart(c, c => {
      gokBoya(c, "#9fd6f2", "#e6f6f8", 0.2); c.fillStyle = "#6aa84f"; c.fillRect(-1, 0.4, 2, 0.6);
      c.beginPath(); c.moveTo(-1, -0.4); c.lineTo(-0.2, -0.46); c.lineTo(-0.16, 0.5); c.lineTo(-1, 0.5); doldur(c, "#8a8378");
      c.beginPath(); c.moveTo(1, -0.3); c.lineTo(0.22, -0.46); c.lineTo(0.18, 0.5); c.lineTo(1, 0.5); doldur(c, "#7a7368");
      c.fillStyle = "#5f9a43"; c.fillRect(-1, -0.5, 0.82, 0.08); c.fillRect(0.2, -0.5, 0.8, 0.08);
      const g = c.createLinearGradient(0, -0.46, 0, 0.5); g.addColorStop(0, "#bfe8ff"); g.addColorStop(1, "#6fc0ec"); c.fillStyle = g; c.fillRect(-0.2, -0.46, 0.4, 0.96);
      for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-0.16 + i * 0.08, -0.44); c.lineTo(-0.16 + i * 0.08, 0.46); ciz(c, "rgba(255,255,255,.6)", 0.02); }
      elips(c, 0, 0.6, 0.6, 0.2); doldur(c, "#4fa3d6");
      [[-0.22, 0.48], [0, 0.44], [0.22, 0.48], [-0.1, 0.52], [0.12, 0.52]].forEach(([x, y]) => { daire(c, x, y, 0.09); doldur(c, "rgba(255,255,255,.85)"); });
    }),
    gokkusagi: c => kart(c, c => {
      gokBoya(c, "#7fc4ec", "#dff3f8", 0.6); c.fillStyle = "#6aa84f"; c.fillRect(-1, 0.56, 2, 0.5);
      ["#ff5a5a", "#ff9f3a", "#ffd84a", "#6fd36b", "#4fa3ff", "#9a6bff"].forEach((r, i) => { c.beginPath(); c.arc(0, 0.62, 0.74 - i * 0.08, Math.PI, 0); ciz(c, r, 0.085); });
      [[-0.56, 0.5], [0.58, 0.48]].forEach(([x, y]) => { daire(c, x, y, 0.16); daire(c, x + 0.16, y + 0.03, 0.12); doldur(c, "#ffffff"); daire(c, x - 0.15, y + 0.04, 0.11); doldur(c, "#ffffff"); });
    }),
    kuzey: c => kart(c, c => {
      gokBoya(c, "#0d1736", "#24345e", 0.6);
      for (let i = 0; i < 14; i++) { daire(c, ((i * 0.37) % 1.7) - 0.85, ((i * 0.53) % 0.9) - 0.85, 0.018); doldur(c, "#fffbe6"); }
      [["rgba(90,240,170,.55)", -0.2], ["rgba(120,200,255,.45)", -0.02], ["rgba(190,120,255,.4)", 0.14]].forEach(([r, y]) => {
        c.beginPath(); c.moveTo(-1, y); for (let x = -1; x <= 1.01; x += 0.1) c.lineTo(x, y + Math.sin(x * 4 + y * 9) * 0.12 - 0.3); c.lineTo(1, y + 0.1); for (let x = 1; x >= -1; x -= 0.1) c.lineTo(x, y + Math.sin(x * 4 + y * 9) * 0.12 + 0.02); c.closePath(); doldur(c, r);
      });
      c.fillStyle = "#e8f0f6"; c.fillRect(-1, 0.5, 2, 0.5);
      [-0.6, -0.3, 0.4, 0.66].forEach((x, i) => { c.beginPath(); c.moveTo(x, 0.1 + (i % 2) * 0.08); c.lineTo(x + 0.14, 0.54); c.lineTo(x - 0.14, 0.54); c.closePath(); doldur(c, "#1f3a2e"); });
    }),
    kadim: c => kart(c, c => {
      gokBoya(c, "#f2b47a", "#f8e2b8", 0.5); c.fillStyle = "#5f8f45"; c.fillRect(-1, 0.52, 2, 0.5);
      c.beginPath(); c.moveTo(-0.12, 0.56); c.quadraticCurveTo(-0.08, 0.1, -0.16, -0.1); c.lineTo(0.16, -0.1); c.quadraticCurveTo(0.08, 0.1, 0.14, 0.56); c.closePath(); doldur(c, "#5a3a20");
      [[-0.3, 0.6, -0.5, 0.66], [0.28, 0.6, 0.5, 0.68]].forEach(([a, b, x, y]) => { c.beginPath(); c.moveTo(a * 0.3, b - 0.06); c.quadraticCurveTo(a, b, x, y); ciz(c, "#5a3a20", 0.06); });
      [[0, -0.36, 0.5, "#3f7a36"], [-0.36, -0.2, 0.32, "#4f8f42"], [0.36, -0.2, 0.32, "#4f8f42"], [0, -0.56, 0.32, "#5fa64e"], [-0.18, -0.42, 0.24, "#6fb85a"], [0.2, -0.42, 0.24, "#6fb85a"]].forEach(([x, y, r, k]) => { daire(c, x, y, r); doldur(c, k); });
      for (let i = 0; i < 6; i++) piril(c, ((i * 0.41) % 1.2) - 0.6, -0.7 + ((i * 0.29) % 0.6), 0.05, 0.9);
    }),
  };

  // ---------------- Set C: mineraller ----------------
  function mineralTas(c, renk, sembol) {
    daire(c, 0, 0, 0.78); doldur(c, renk + "33");
    c.beginPath(); c.moveTo(0, -0.7); c.lineTo(0.46, -0.22); c.lineTo(0.3, 0.6); c.lineTo(-0.3, 0.6); c.lineTo(-0.46, -0.22); c.closePath(); doldur(c, renk); ciz(c, "rgba(30,20,12,.7)", 0.04);
    c.beginPath(); c.moveTo(0, -0.7); c.lineTo(0.18, -0.22); c.lineTo(0, 0.6); c.lineTo(-0.18, -0.22); c.closePath(); doldur(c, "rgba(255,255,255,.22)");
    c.beginPath(); c.moveTo(-0.46, -0.22); c.lineTo(0.46, -0.22); ciz(c, "rgba(30,20,12,.35)", 0.025);
    c.beginPath(); c.moveTo(0, -0.7); c.lineTo(-0.46, -0.22); c.lineTo(-0.18, -0.22); c.closePath(); doldur(c, "rgba(255,255,255,.45)");
    yazi(c, sembol, 0, 0.18, 0.34, "rgba(20,12,6,.82)");
    piril(c, 0.5, -0.56, 0.14);
  }

  // ---------------- Set B: kök biçimleri ----------------
  function kokYol(c, l, k) {
    c.beginPath(); l.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    ciz(c, "#3a2416", k + 0.05); c.strokeStyle = "#ead2a2"; c.lineWidth = k; c.stroke();
  }
  function tohumUst(c) {
    c.fillStyle = "#6aa84f"; c.fillRect(-0.86, -0.66, 1.72, 0.08);
    c.beginPath(); c.moveTo(0, -0.62); c.quadraticCurveTo(-0.04, -0.8, 0.04, -0.86); ciz(c, "#5f9a43", 0.05);
    elips(c, 0.1, -0.86, 0.08, 0.04, -0.4); doldur(c, "#8fd06a"); elips(c, -0.04, -0.82, 0.07, 0.035, 0.5); doldur(c, "#8fd06a");
    elips(c, 0, -0.58, 0.07, 0.09); doldur(c, "#8a5a2b"); ciz(c, HAT, 0.025);
  }
  function damla(c, x, y, r, soru) {
    c.beginPath(); c.moveTo(x, y - r * 1.5); c.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x + r, y + r * 0.2); c.arc(x, y + r * 0.2, r, 0, Math.PI); c.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.5);
    doldur(c, "#6cc4f0"); ciz(c, "#2f7fb0", 0.03);
    if (soru) yazi(c, "?", x, y + r * 0.25, r * 1.5, "#0f3550");
    else { daire(c, x - r * 0.35, y, r * 0.25); doldur(c, "rgba(255,255,255,.7)"); }
  }
  const KOK = {
    kazik: c => { tohumUst(c); kokYol(c, [[0, -0.55], [0.02, -0.1], [-0.02, 0.35], [0, 0.78]], 0.16); kokYol(c, [[0.01, 0.0], [0.2, 0.14]], 0.05); kokYol(c, [[-0.01, 0.3], [-0.2, 0.44]], 0.05); },
    sacak: c => { tohumUst(c); for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; kokYol(c, [[0, -0.55], [Math.sin(a) * 0.3, -0.2], [Math.sin(a) * 0.62, 0.3 - Math.abs(a) * 0.2]], 0.055); } },
    yayilan: c => { tohumUst(c); kokYol(c, [[0, -0.55], [-0.4, -0.38], [-0.8, -0.34]], 0.08); kokYol(c, [[0, -0.55], [0.4, -0.36], [0.82, -0.3]], 0.08); kokYol(c, [[-0.4, -0.38], [-0.5, -0.1]], 0.045); kokYol(c, [[0.4, -0.36], [0.56, -0.12]], 0.045); kokYol(c, [[0, -0.55], [0, -0.2]], 0.07); },
    kivrim: c => {
      tohumUst(c);
      elips(c, 0.06, -0.02, 0.24, 0.18); doldur(c, "#8a8378"); ciz(c, "#4a443e", 0.03);
      kokYol(c, [[0, -0.55], [-0.12, -0.36], [-0.34, -0.16], [-0.3, 0.12], [0.0, 0.26], [0.34, 0.24], [0.42, 0.46], [0.2, 0.7]], 0.09);
    },
    tek: c => { tohumUst(c); kokYol(c, [[0, -0.55], [-0.3, -0.2], [0.2, 0.15], [-0.15, 0.6]], 0.08); damla(c, -0.3, -0.2, 0.09); damla(c, 0.2, 0.15, 0.09); damla(c, -0.15, 0.62, 0.09); },
    catal: c => { tohumUst(c); kokYol(c, [[0, -0.55], [0, -0.1]], 0.11); kokYol(c, [[0, -0.12], [-0.4, 0.5]], 0.08); kokYol(c, [[0, -0.12], [0.42, 0.42]], 0.08); damla(c, -0.42, 0.56, 0.1); damla(c, 0.44, 0.48, 0.1); },
    tutumlu: c => { tohumUst(c); kokYol(c, [[0, -0.55], [0.06, -0.15]], 0.09); damla(c, 0.08, -0.04, 0.12); yazi(c, "✓", 0.5, 0.4, 0.34, "rgba(255,212,94,.95)"); },
    dedektif: c => {
      tohumUst(c); kokYol(c, [[0, -0.55], [-0.08, -0.15], [0.1, 0.2]], 0.08); damla(c, 0.12, 0.3, 0.12, true);
      daire(c, -0.34, 0.34, 0.2); doldur(c, "rgba(200,235,255,.35)"); daire(c, -0.34, 0.34, 0.2); ciz(c, "#3a2416", 0.06);
      c.beginPath(); c.moveTo(-0.48, 0.48); c.lineTo(-0.66, 0.68); ciz(c, "#7a4f22", 0.09);
    },
  };

  // ---------------- Set A: mevsim ağaçları (yedek simge; oyuncunun ağacı varsa o çizilir) ----------------
  const MEVSIM_TON = [["#7cc84f", "#5aa83e", "#ff9ec4"], ["#3f9a3e", "#2f7a30", "#ffd84a"], ["#e8862e", "#c9541c", "#ffcf5a"], ["#dcecf2", "#b9d3de", "#ffffff"]];
  function agacSimge(c, m, nadir) {
    const [a, b, f] = MEVSIM_TON[m];
    c.beginPath(); c.moveTo(-0.1, 0.72); c.quadraticCurveTo(-0.06, 0.2, -0.12, 0.0); c.lineTo(0.12, 0.0); c.quadraticCurveTo(0.06, 0.2, 0.1, 0.72); c.closePath(); doldur(c, "#6e4628"); ciz(c, HAT, 0.035);
    [[0, -0.3, 0.42, b], [-0.32, -0.08, 0.3, b], [0.32, -0.08, 0.3, b], [0, -0.42, 0.34, a], [-0.22, -0.2, 0.24, a], [0.22, -0.2, 0.24, a]].forEach(([x, y, r, k]) => { daire(c, x, y, r); doldur(c, k); });
    daire(c, 0, -0.26, 0.6); ciz(c, "rgba(30,40,20,.0)", 0.01);
    const fl = nadir ? "#c58cff" : f;
    [[-0.3, -0.3], [0.2, -0.5], [0.34, -0.14], [-0.1, -0.06], [0.0, -0.66]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) { daire(c, x + Math.cos(i * 1.256) * 0.05, y + Math.sin(i * 1.256) * 0.05, 0.045); doldur(c, fl); } daire(c, x, y, 0.035); doldur(c, "#fff2b0"); });
    if (m === 3) { c.beginPath(); c.ellipse(0, -0.62, 0.3, 0.1, 0, Math.PI, 0); doldur(c, "#ffffff"); }
    if (nadir) { piril(c, 0.5, -0.6, 0.14); piril(c, -0.52, -0.36, 0.1); }
  }

  // ---------------- tohum süsleri ve Kâşif şapkası (dükkân resmi) ----------------
  const TOHUM_RENK = { altin: ["#f6c945", "#b8860b"], kiraz: ["#ff8fb4", "#c2456e"], kar: ["#eef6fb", "#9fb7c6"], gokkusagi: null, gece: ["#6b5bd6", "#2a2070"], ates: ["#ff7a2e", "#b8320c"] };
  function tohumResim(c, tur) {
    const r = TOHUM_RENK[tur];
    c.save(); c.rotate(0.25);
    if (r) { const g = c.createLinearGradient(-0.4, -0.5, 0.4, 0.5); g.addColorStop(0, r[0]); g.addColorStop(1, r[1]); c.fillStyle = g; }
    else { const g = c.createLinearGradient(-0.4, -0.6, 0.4, 0.6); ["#ff5a5a", "#ffb03a", "#ffe04a", "#6fd36b", "#4fa3ff", "#9a6bff"].forEach((k, i) => g.addColorStop(i / 5, k)); c.fillStyle = g; }
    elips(c, 0, 0.08, 0.42, 0.56); c.fill(); ciz(c, HAT, 0.05);
    elips(c, -0.14, -0.12, 0.1, 0.2, 0.2); doldur(c, "rgba(255,255,255,.45)");
    c.restore();
    c.beginPath(); c.moveTo(0.02, -0.46); c.quadraticCurveTo(-0.06, -0.7, 0.08, -0.8); ciz(c, "#5f9a43", 0.07);
    elips(c, 0.22, -0.8, 0.16, 0.07, -0.4); doldur(c, "#8fd06a");
    if (tur === "gece") { piril(c, 0.42, -0.2, 0.14); piril(c, -0.4, 0.3, 0.1); }
    if (tur === "kar") { piril(c, 0.4, -0.3, 0.12); }
  }
  function kasifSapka(c) {
    c.beginPath(); c.ellipse(0, 0.22, 0.82, 0.22, 0, 0, TAM); doldur(c, "#b88a4a"); ciz(c, HAT, 0.04);
    c.beginPath(); c.moveTo(-0.46, 0.2); c.quadraticCurveTo(-0.44, -0.42, 0, -0.44); c.quadraticCurveTo(0.44, -0.42, 0.46, 0.2); c.closePath(); doldur(c, "#d6a95e"); ciz(c, HAT, 0.04);
    c.beginPath(); c.moveTo(-0.46, 0.08); c.quadraticCurveTo(0, 0.18, 0.46, 0.08); c.lineTo(0.46, 0.2); c.quadraticCurveTo(0, 0.3, -0.46, 0.2); c.closePath(); doldur(c, "#6e4a24");
    elips(c, 0.28, 0.0, 0.1, 0.18, 0.5); doldur(c, "#7fbf5a"); ciz(c, "#3d7a2e", 0.025);
  }

  // ---------------- bölge sonu sahnesi (çekirdeğin "Bölge tamamlandı" penceresi, 300×150) ----------------
  function yuzeySus(c, tema, w, y0, olc) {
    const T = TEMA[tema], r = rastgeleBasit(tema * 97 + 3);
    for (let i = 0; i < 9; i++) {
      const x = (i + 0.3 + r() * 0.4) * w / 9, s = olc * (0.8 + r() * 0.5);
      c.save(); c.translate(x, y0);
      switch (T.yuzey) {
        case "bahce": if (i % 3 === 0) { c.strokeStyle = "#4f9a3a"; c.lineWidth = 2 * s; for (const a of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(a * 6 * s, -8 * s, a * 9 * s, -14 * s); c.stroke(); } } break;
        case "cayir": if (i % 2 === 0) { c.strokeStyle = "#5d9c40"; c.lineWidth = 1.2 * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(1, -12 * s); c.stroke(); for (let k = 0; k < 8; k++) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(1 + Math.cos(k * 0.785) * 3 * s, -12 * s + Math.sin(k * 0.785) * 3 * s, 2 * s, 1.1 * s, k * 0.785, 0, TAM); c.fill(); } c.fillStyle = "#f5c518"; c.beginPath(); c.arc(1, -12 * s, 1.6 * s, 0, TAM); c.fill(); } break;
        case "orman": if (i % 3 === 1) { c.fillStyle = "#f3e6cc"; c.fillRect(-1.5 * s, -6 * s, 3 * s, 6 * s); c.fillStyle = "#c9483b"; c.beginPath(); c.ellipse(0, -6 * s, 6 * s, 4 * s, 0, Math.PI, 0); c.fill(); } else { c.fillStyle = ["#b8642a", "#d99a3a", "#8a4a20"][i % 3]; c.beginPath(); c.ellipse(0, -1, 4 * s, 1.6 * s, r(), 0, TAM); c.fill(); } break;
        case "kaya": c.fillStyle = "#8a8378"; c.beginPath(); c.ellipse(0, -2 * s, 7 * s, 4.5 * s, 0, Math.PI, 0); c.fill(); c.fillStyle = "#6f9a52"; c.beginPath(); c.ellipse(-2 * s, -5 * s, 4 * s, 1.6 * s, 0, 0, TAM); c.fill(); break;
        case "dere": if (i % 2) { c.strokeStyle = "#6e8a3a"; c.lineWidth = 1.6 * s; c.beginPath(); c.moveTo(0, 0); c.lineTo(-1, -16 * s); c.stroke(); c.fillStyle = "#7a4f22"; c.beginPath(); c.ellipse(-1, -16 * s, 1.6 * s, 4 * s, 0, 0, TAM); c.fill(); } break;
        case "kum": if (i % 4 === 1) { c.fillStyle = "#4fa34a"; c.fillRect(-2 * s, -12 * s, 4 * s, 12 * s); c.fillRect(-6 * s, -8 * s, 4 * s, 2 * s); c.fillRect(-6 * s, -12 * s, 2 * s, 5 * s); c.fillStyle = "#ff6fa8"; c.beginPath(); c.arc(0, -13 * s, 2 * s, 0, TAM); c.fill(); } break;
        case "bozkir": c.strokeStyle = "#c9a947"; c.lineWidth = 1.2 * s; for (const a of [-0.4, 0, 0.4]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(a * 8 * s, -10 * s); c.stroke(); } if (i % 3 === 2) { c.fillStyle = "#e0362b"; c.beginPath(); c.arc(2 * s, -11 * s, 2.4 * s, 0, TAM); c.fill(); } break;
        case "dag": if (i % 3 === 0) { c.fillStyle = "#2f5a32"; c.beginPath(); c.moveTo(0, -20 * s); c.lineTo(6 * s, 0); c.lineTo(-6 * s, 0); c.closePath(); c.fill(); } else { c.fillStyle = "#8a8378"; c.beginPath(); c.ellipse(0, -1, 4 * s, 3 * s, 0, Math.PI, 0); c.fill(); } break;
        case "yagmur": c.strokeStyle = "#2f7a30"; c.lineWidth = 1.4 * s; for (const a of [-0.7, -0.2, 0.3, 0.8]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(a * 6 * s, -10 * s, a * 12 * s, -12 * s); c.stroke(); } break;
        case "tundra": c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(0, -1, 7 * s, 2.4 * s, 0, Math.PI, 0); c.fill(); if (i % 3 === 0) { c.fillStyle = "#ffd23a"; c.beginPath(); c.arc(0, -6 * s, 2 * s, 0, TAM); c.fill(); } break;
      }
      c.restore();
    }
  }
  function rastgeleBasit(s) { let a = s >>> 0; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
  function bolgeSahnesi(tema) {
    return (c, w, h, t) => {
      const T = TEMA[tema], yz = h * 0.6;
      c.save();
      c.beginPath(); c.roundRect ? c.roundRect(0, 0, w, h, 18) : c.rect(0, 0, w, h); c.clip();
      let g = c.createLinearGradient(0, 0, 0, yz); g.addColorStop(0, T.gok[0]); g.addColorStop(1, T.gok[1]); c.fillStyle = g; c.fillRect(0, 0, w, yz);
      c.fillStyle = "rgba(255,248,214,.9)"; daire(c, w * 0.84, h * 0.2, h * 0.1); c.fill();
      g = c.createLinearGradient(0, yz, 0, h); g.addColorStop(0, T.ust); g.addColorStop(1, T.alt); c.fillStyle = g; c.fillRect(0, yz, w, h - yz);
      c.fillStyle = T.cim[0]; c.fillRect(0, yz - 3, w, 6); c.fillStyle = T.cim[1]; c.fillRect(0, yz - 4, w, 2);
      yuzeySus(c, tema, w, yz - 3, 1);
      const r = rastgeleBasit(tema * 31 + 7);
      for (let i = 0; i < 26; i++) { c.fillStyle = r() < 0.5 ? "rgba(255,220,170,.12)" : "rgba(0,0,0,.18)"; daire(c, r() * w, yz + 6 + r() * (h - yz), 0.8 + r() * 1.6); c.fill(); }
      // hatıra: süzülür, ışık halkası ve pırıltılar
      const k = kademeHesapla(tema), cy = h * 0.42 + Math.sin(t * 2) * 3, rr = h * 0.3;
      const isik = c.createRadialGradient(w / 2, cy, rr * 0.4, w / 2, cy, rr * 1.6); isik.addColorStop(0, "rgba(255,246,200,.75)"); isik.addColorStop(1, "rgba(255,246,200,0)");
      c.fillStyle = isik; c.fillRect(0, 0, w, h);
      c.save(); c.translate(w / 2, cy); c.scale(rr, rr); c.lineJoin = "round"; c.lineCap = "round"; daire(c, 0, 0, 0.8); doldur(c, "rgba(255,250,236,.55)"); hatira(c, tema, k); c.restore();
      for (let i = 0; i < 7; i++) { const a = t * 1.4 + i * 0.9, x = w * (0.14 + ((i * 0.137) % 0.72)), y = h * (0.12 + ((i * 0.29) % 0.4)); c.save(); c.translate(x, y); c.scale(6, 6); piril(c, 0, 0, 0.7 + 0.3 * Math.sin(a), 0.6 + 0.4 * Math.sin(a)); c.restore(); }
      c.restore();
    };
  }
  // kademe: bu temanın kaç devresi bitti (1 tahta … 5 kristal). Çekirdekte kademe yok; yalnız çizimdir (§ 0.5 Albüm).
  function kademeHesapla(tema) {
    let seviye = 1;
    try { seviye = Cekicilik.ilerleme().seviye; } catch (e) { try { seviye = kayit.seviye; } catch (x) {} }
    const biten = Math.floor((seviye - 1) / 20);
    let n = 0; for (let r = 1; r <= Math.min(biten, 50); r++) if ((r - 1) % 10 === tema) n++;
    return Math.max(1, Math.min(5, n));
  }

  // ---------------- Kıvrım: rehber solucan (çekirdeğin maskot.ciz'i; oyundaki konuşma balonu da bunu çizer, karakter.js) ----------------
  // Aşama 4 (§ 4.2): ince yuvarlak gözlük, başta küçük yaprak; bekleme: gövde salınımı (2 sn), 2–5 sn'de bir göz kırpma, etrafa bakma,
  // 15 sn'de bir gözlük düzeltme. Konuşurken ağız oynar (d.konus ya da kartın açılış anı). İfadeler: bekle · mutlu (neşeli) · saskin ·
  // uzgun · kutla + oyunun kendi balonunda merakli · dusunceli · teselli. Azaltılmış harekette hepsi durağan.
  function kivrim(c, w, h, d) {
    const t = d.t || 0, az = !!d.azHareket, it = d.ifadeT || 0;
    let ifade = d.ifade || "bekle"; if (ifade === "nese") ifade = "mutlu";
    const konus = !az && (!!d.konus || (ifade === "mutlu" && it < 1.5));
    const s = Math.min(w, h) / 100;
    c.save(); c.translate(w / 2, h / 2 + 10 * s); c.scale(s, s); c.lineCap = "round"; c.lineJoin = "round";
    let zip = 0, sal = Math.sin(t * Math.PI) * 3;
    if (!az) { if (ifade === "kutla") zip = -Math.abs(Math.sin(t * 6)) * 10; else if (ifade === "mutlu") zip = -Math.abs(Math.sin(t * 4)) * 4; else if (ifade === "uzgun" || ifade === "teselli") sal *= 0.3; }
    else sal = 0;
    c.translate(0, zip);
    // gölge
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(0, 34 - zip, 34, 6, 0, 0, TAM); c.fill();
    // gövde: kıvrımlı kalın çizgi, halka çizgileri
    const yol = () => { c.beginPath(); c.moveTo(-36, 26); c.bezierCurveTo(-30, 6 + sal, -10, 36, 4, 18); c.bezierCurveTo(14, 6, 16, -6, 14, -14); };
    yol(); c.strokeStyle = "#7a3a46"; c.lineWidth = 25; c.stroke();
    yol(); c.strokeStyle = "#ec93a6"; c.lineWidth = 20; c.stroke();
    c.beginPath(); c.moveTo(-34, 22); c.bezierCurveTo(-28, 3 + sal, -10, 31, 2, 14); c.strokeStyle = "rgba(255,232,238,.6)"; c.lineWidth = 5; c.stroke();
    [[-26, 20], [-14, 24], [-2, 22]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y + (x < -20 ? sal * 0.5 : 0), 9, -0.6, 0.6); c.strokeStyle = "rgba(150,60,80,.35)"; c.lineWidth = 1.6; c.stroke(); });
    // kuyruk ucu sallanır
    c.fillStyle = "#ec93a6"; c.beginPath(); c.arc(-37, 27 + (az ? 0 : Math.sin(t * 5) * 1.5), 6, 0, TAM); c.fill();
    // baş (merakli / teselli / dusunceli: hafif eğik)
    const bx = 14, by = -20, br = 19;
    const egim = ifade === "merakli" ? 0.14 : ifade === "teselli" ? -0.12 : ifade === "dusunceli" ? 0.07 : 0;
    c.save(); c.translate(bx, by); c.rotate(egim); c.translate(-bx, -by);
    const sus = d.susler || {}, susVar = id => Object.values(sus).some(x => x === id || (x && x.id === id));   // çekirdek süs nesnesi verir
    // baştaki yaprak (Kâşif şapkası takılıysa şapkanın altında kalır)
    if (!susVar("kasif")) {
      const ys = az ? 0 : Math.sin(t * 2) * 0.16;
      c.save(); c.translate(bx + 3, by - br + 2); c.rotate(ys);
      c.strokeStyle = "#4f8a34"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-1, -5, 2, -8); c.stroke();
      c.fillStyle = "#8fd06a"; c.strokeStyle = "#3f7a2a"; c.lineWidth = 1.2; c.beginPath(); c.ellipse(7, -10, 6.5, 3.2, -0.45, 0, TAM); c.fill(); c.stroke();
      c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(2.5, -8); c.lineTo(11, -11.6); c.stroke();
      c.restore();
    }
    c.fillStyle = "#f2a0b2"; c.strokeStyle = "#7a3a46"; c.lineWidth = 2.5; c.beginPath(); c.arc(bx, by, br, 0, TAM); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,240,244,.5)"; c.beginPath(); c.ellipse(bx - 7, by - 9, 7, 4, -0.5, 0, TAM); c.fill();
    // bakış: bekler gibi etrafa bakar; meraklıda yana, düşüncelide yukarı, üzgünde aşağı
    let px = 0.8, py = 0.6;
    if (!az) { px += Math.sin(t * 0.45) * 1.3 + (Math.sin(t * 0.17) > 0.75 ? 1.2 : 0); py += Math.sin(t * 0.31) * 0.6; }
    if (ifade === "merakli") { px = 2.1; py = -0.4; } else if (ifade === "dusunceli") { px = -1.7; py = -2; } else if (ifade === "uzgun") { px = 0.4; py = 1.8; }
    const kirp = !az && ((t + 0.8 * Math.sin(t * 0.37)) % 3.4) < 0.13;   // 2–5 sn'de bir, 130 ms
    const kapali = ifade === "mutlu" || ifade === "teselli" || kirp;
    const gzl = !az && t % 15 < 0.7 ? -2.4 * Math.sin(Math.PI * (t % 15) / 0.7) : 0;   // gözlük düzeltme
    [-7, 7].forEach(dx => {
      const gx = bx + dx, gy = by - 3, gr = ifade === "saskin" ? 6.2 : 5.3;
      if (kapali) {
        c.beginPath();
        if (ifade === "teselli") c.arc(gx, gy - 1.5, 3.8, 0.35, Math.PI - 0.35); else c.arc(gx, gy + 1, 4.3, Math.PI + 0.3, -0.3);
        c.strokeStyle = "#2a1410"; c.lineWidth = 2.5; c.stroke();
      } else {
        c.fillStyle = "#fff"; c.beginPath(); c.arc(gx, gy, gr, 0, TAM); c.fill(); c.strokeStyle = "#2a1410"; c.lineWidth = 1.3; c.stroke();
        c.fillStyle = "#2a1410"; c.beginPath(); c.arc(gx + px * 0.9, gy + py, gr * 0.56, 0, TAM); c.fill();
        c.fillStyle = "#fff"; c.beginPath(); c.arc(gx + px * 0.9 - 1.3, gy + py - 1.5, gr * 0.22, 0, TAM); c.fill();
      }
      // kaşlar
      c.strokeStyle = "#7a3a46"; c.lineWidth = 2;
      if (ifade === "uzgun") { c.beginPath(); c.moveTo(gx - 5, gy - 10 + (dx < 0 ? 2 : -1)); c.lineTo(gx + 5, gy - 10 + (dx < 0 ? -1 : 2)); c.stroke(); }
      else if (ifade === "merakli" && dx > 0) { c.beginPath(); c.arc(gx, gy - 7, 5, Math.PI + 0.5, -0.4); c.stroke(); }
      else if (ifade === "dusunceli") { c.beginPath(); c.moveTo(gx - 4.5, gy - 10.5 + (dx < 0 ? 0 : 1.5)); c.lineTo(gx + 4.5, gy - 10.5 + (dx < 0 ? 1.5 : 0)); c.stroke(); }
    });
    // gözlük: ince, yuvarlak çerçeve
    c.strokeStyle = "#5a2e26"; c.lineWidth = 1.5; c.fillStyle = "rgba(255,255,255,.13)";
    [-7.3, 7.3].forEach(dx => { c.beginPath(); c.arc(bx + dx, by - 3 + gzl, 7.1, 0, TAM); c.fill(); c.stroke(); });
    c.beginPath(); c.moveTo(bx - 1.6, by - 4.4 + gzl); c.quadraticCurveTo(bx, by - 6.2 + gzl, bx + 1.6, by - 4.4 + gzl); c.stroke();
    c.beginPath(); c.moveTo(bx - 14.3, by - 4 + gzl); c.lineTo(bx - 18.2, by - 6.5); c.moveTo(bx + 14.3, by - 4 + gzl); c.lineTo(bx + 18.2, by - 6.5); c.stroke();
    // yanaklar
    c.fillStyle = "rgba(255,110,130,.45)"; [-12, 12].forEach(dx => { c.beginPath(); c.ellipse(bx + dx, by + 7, 4, 2.6, 0, 0, TAM); c.fill(); });
    // ağız
    c.strokeStyle = "#5a1e2a"; c.lineWidth = 2.2; c.fillStyle = "#b8435c";
    if (konus && ifade !== "saskin") { const a = 1.2 + 2.6 * Math.abs(Math.sin(t * 13)); c.beginPath(); c.ellipse(bx, by + 8, 4.2, a, 0, 0, TAM); c.fill(); c.stroke(); }
    else if (ifade === "saskin") { c.beginPath(); c.ellipse(bx, by + 9, 3.4, 4.4, 0, 0, TAM); c.fill(); c.stroke(); }
    else if (ifade === "uzgun") { c.beginPath(); c.arc(bx, by + 13, 4.5, Math.PI + 0.5, -0.5); c.stroke(); }
    else if (ifade === "mutlu" || ifade === "kutla") { c.beginPath(); c.arc(bx, by + 6, 6.5, 0.15, Math.PI - 0.15); c.closePath(); c.fill(); c.stroke(); }
    else if (ifade === "merakli") { c.beginPath(); c.ellipse(bx + 2, by + 9, 2.4, 2.8, 0, 0, TAM); c.fill(); c.stroke(); }
    else if (ifade === "dusunceli") { c.beginPath(); c.moveTo(bx - 5, by + 9); c.quadraticCurveTo(bx - 2, by + 7.5, bx + 1, by + 9); c.quadraticCurveTo(bx + 3, by + 10.2, bx + 4, by + 9); c.stroke(); }
    else { c.beginPath(); c.arc(bx, by + 6, 5, 0.3, Math.PI - 0.3); c.stroke(); }
    c.restore();
    // kış (§ 2.6.1): kırmızı-beyaz atkı (kışın kendiliğinden ya da takılıysa) ve kar topu kulaklık
    const kis = !!(d.mevsim && d.mevsim.ad === "kis");
    if (kis || susVar("kis-atkisi")) {
      c.fillStyle = "#d8343f"; c.strokeStyle = "#7a1a22"; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(bx - 1, by + br - 1, 15, 5.5, -0.08, 0, TAM); c.fill(); c.stroke();
      c.beginPath(); c.roundRect(bx - 12, by + br + 1, 7, 17, 3); c.fill(); c.stroke();
      c.fillStyle = "#fff6ee"; [-9, -1, 7].forEach(dx => c.fillRect(bx + dx, by + br - 5, 3, 9)); c.fillRect(bx - 11, by + br + 10, 5, 3);
    }
    if (kis && !susVar("kasif")) {
      c.strokeStyle = "#f4f8fc"; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, br + 2, Math.PI + 0.35, -0.35); c.stroke();
      [-1, 1].forEach(k => { c.fillStyle = "#ffffff"; c.strokeStyle = "#a9c3dc"; c.lineWidth = 1.4; c.beginPath(); c.arc(bx + k * (br + 1), by - 3, 6.5, 0, TAM); c.fill(); c.stroke(); });
    }
    if (susVar("kasif")) { c.save(); c.translate(bx, by - br + 2); c.rotate(-0.15); c.scale(17, 17); kasifSapka(c); c.restore(); }
    // ifade süsleri: kutlamada kuyrukla çizilen yıldızlar, şaşkında "!", meraklıda "?", düşüncelide düşünce noktaları, teselli kalbi
    if (ifade === "kutla") { for (let i = 0; i < 4; i++) { const a = (az ? 0 : t * 2) + i * 1.57; c.save(); c.translate(Math.cos(a) * 44, -14 + Math.sin(a) * 22); c.scale(7, 7); yildizYol(c, 0, 0, 1, 0.45, 5); c.fillStyle = "#ffd45e"; c.fill(); c.strokeStyle = "#a8761a"; c.lineWidth = 0.15; c.stroke(); c.restore(); } }
    c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "rgba(42,20,16,.85)";
    if (ifade === "saskin" && it < 3) { c.fillStyle = "#ffd45e"; c.font = "900 18px system-ui"; c.strokeText("!", bx + 25, by - 14); c.fillText("!", bx + 25, by - 14); }
    if (ifade === "merakli") { c.fillStyle = "#ffd45e"; c.font = "900 17px system-ui"; const oy = az ? 0 : Math.sin(t * 3) * 1.5; c.strokeText("?", bx + 27, by - 15 + oy); c.fillText("?", bx + 27, by - 15 + oy); }
    if (ifade === "dusunceli") { c.fillStyle = "rgba(255,250,240,.92)"; [[22, -22, 2.2], [27, -29, 3], [34, -37, 4]].forEach(([x, y, r], i) => { c.globalAlpha = az ? 1 : 0.55 + 0.45 * Math.sin(t * 2.5 - i); c.beginPath(); c.arc(bx + x, by + y, r, 0, TAM); c.fill(); }); c.globalAlpha = 1; }
    if (ifade === "teselli") {
      const f = az ? 0 : (t * 6) % 8; c.save(); c.translate(bx + 26, by - 10 - f); c.globalAlpha = 1 - f / 10;
      c.fillStyle = "#ff7a92"; c.beginPath(); c.moveTo(0, 3); c.bezierCurveTo(-6, -1, -4, -6, 0, -3); c.bezierCurveTo(4, -6, 6, -1, 0, 3); c.fill(); c.restore();
    }
    c.restore();
  }

  // ---------------- Kök büyüteci: kaydedilmiş kökü küçük bir kesite çizer (paylaşım kartıyla aynı çizim) ----------------
  function kokMiniCiz(c, kok, x, y, olc, renk) {
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    (kok || []).forEach(l => {
      c.beginPath(); l.forEach(([dx, dy], i) => { const px = x + dx * olc, py = y + dy * olc; i ? c.lineTo(px, py) : c.moveTo(px, py); });
      c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 6; c.stroke();
      c.strokeStyle = renk || "#ead2a2"; c.lineWidth = 4; c.stroke();
    });
    c.restore();
  }

  return {
    TEMA, HATIRA_EMOJI, TOHUM_RENK, temaNo, karistir, zeminCss, birim, kademeHesapla, kademeCerceve, hatira, DOST, KONUK, MANZARA, mineralTas, KOK, agacSimge,
    tohumResim, kasifSapka, bolgeSahnesi, yuzeySus, kivrim, kokMiniCiz, piril, rastgeleBasit,
  };
})();

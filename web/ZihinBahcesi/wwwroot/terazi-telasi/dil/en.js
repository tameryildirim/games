"use strict";
// Terazi Telaşı · English
DILLER.en = {
  ad: "Scale Scramble", baslik: "SCALE SCRAMBLE", ana: "Home", dur: "Pause", kapat: "Close", tamam: "OK",
  hud: { puan: "SCORE", yuk: "LOAD", tam: "PERFECT", carpan: "COMBO", sinir: "LIMIT {n}", siradaki: "NEXT UP", fark: "GAP", gozAt: "Peek" },
  yan: { sol: "left", sag: "right", solB: "LEFT", sagB: "RIGHT", hizli: "Quick drop" },
  bolumAd: "Level {n}", yukNo: "{a}/{b}",
  menu: {
    oyna: "Play", devam: "Level {n}", gunluk: "Daily puzzle", gunlukAlt: "Same loads for everyone today", gunlukBitti: "Solved today ✓ · {a}/{b}", gunlukBittiKisa: "Solved today ✓",
    sonsuz: "Endless scale", sonsuzAlt: "Keep going until it tips", nasil: "How to play?", demo: "Watch a sample game", ayarlar: "Settings",
    rekor: "Best: {n}", damgalar: "⭐ {a} · 🏁 {b} · 👑 {k}", ilerleme: "{a}/{b} levels"
  },
  oyun: {
    hazir: "Ready!", basla: "Go!", hedef: "Goal: {n} perfect balances", tam: "Perfect balance!", tamX: "Perfect balance ×{n}", kilPayi: "Close call!", donus: "Great comeback!", gec: "Too late",
    tehlike: "Careful! You are at the limit", zincirBitti: "Combo broken", dalga: "Wave {n}", sonBolge: "Last {n} loads!", sonYuk: "Last load!", gunEtiket: "Daily puzzle", sonsuzEtiket: "Endless scale",
    onKarar: "Next load: {yan}", gizliFark: "Gap hidden", daraldi: "Limit shrank: {n}", genisledi: "Limit widened: {n}", cevir: "Turn your phone upright"
  },
  kurgu: { ayni: "Rhythm round: always the same number", merdiven: "Staircase: 1 + 2 = 3", yagmur: "Balloon shower" },
  gorev: { baslik: "Mission", hizli5: "Do at least 5 quick drops", zincir3: "Build a ×3 combo", sinirsiz: "Finish without touching the limit", sonTam: "Finish perfectly balanced", tamam: "Mission done! +1 ⭐", olmadi: "Mission missed this time" },
  ipucu: { iri: "First make one pan at least {k} heavier", tekerlek: "→ {n}" },
  ar: {
    sahne: "Scale", durumSol: "Gap {n}, left is heavier", durumSag: "Gap {n}, right is heavier", durumDenge: "Balanced", dusen: "Falling load: {deger}, heading to the {yan} pan",
    agirlik: "weight {n}", iri: "giant weight {n}", balon: "balloon minus {n}", ikiz: "twin {a} and {b}", solTus: "Send to the left pan", sagTus: "Send to the right pan", fitil: "Combo timer"
  },
  sonuc: {
    bolumTamam: "Level complete!", devrildi: "The scale tipped over!", birFark: "Tipped over by just one!", sonKalan: "Only {n} loads were left!", hedefKaldi: "{n} short of the goal!", gunTamam: "Daily puzzle solved!",
    sonsuzBitti: "The scale tipped over", mukemmel: "Perfect finish!", kusursuz: "Flawless! You reached the best possible", puan: "Score", tam: "Perfect balances", tamEniyi: "{a} / best {b}",
    eniyiNot: "Best: what is possible when the whole sequence is known.", zincirEn: "Longest combo", kilPayi: "Close calls", yuk: "Loads placed", dalga: "Wave", yildiz: "Stars", yeniRekor: "New record!", bolumRekor: "New level record!",
    yildizaKalan: "{k} more perfect balances for {n} stars", otopsiDiger: "If {deger} had gone to the {yan} pan, the gap would be {n}", otopsiAsil: "The real mistake was load {k}: {deger} should have gone to the {yan} pan",
    otopsiGec: "Too late: {deger} had already crossed the line.", otopsiKacan: "At load {k}, sending {deger} to the {yan} pan would give one more perfect balance", farkIzi: "Gap trail: {iz}", enIyi: "Best: {a} (−{b})", enIyiDalga: "Best wave: {n}", oncekiEn: "Previous best: {n}",
    ilkYildiz: "Stars show how close you came to the best possible result.", ilkGunluk: "Every day there is a daily puzzle with the same loads for everyone.",
    tekrar: "Try again", ucIcin: "Retry for 3 stars", sonraki: "Next level", yenidenOyna: "Play again", menu: "Menu", harita: "Map", paylas: "Share", gonder: "Send to a friend",
    gunZaten: "Your first try is saved; your best is kept too", gunDeneme: "Attempts: {n}"
  },
  paylas: { ilk: "First try {a}/{b}", eniyi: "best {a}/{b}" },
  yeni: {
    iri: "New: giant weight! It cannot go on an empty scale. Make the other pan heavier first, then send the giant to the light side.",
    balon: "New: balloon! It lightens the pan it is tied to. A −3 balloon takes 3 away from that pan.",
    tek: "New: fog! From now on you only see the very next load.",
    gizli: "New: the gap number is hidden! Keep the gap in your head; the tilt of the beam helps. Use 👁 to peek once per round.",
    ikiz: "New: twin weight! The bigger one goes to the side you tap, the smaller one to the other side. Its effect is the difference of the two.",
    anladim: "Got it"
  },
  ogr: {
    baslik: "How to play?", adim: "Step {a}/{b}", ileri: "Next", geri: "Back", bitir: "Start", atla: "Skip", izle: "Watch an example",
    s: [
      { b: "Keep the scale balanced", m: "Numbered loads fall from above. Send each one to the left or right pan and do not let the scale tip over." },
      { b: "Tap to pick a side", m: "Tap the left half of the screen and the load goes left; tap the right half and it goes right. If you do not tap, it lands on the side it started." },
      { b: "The lock line", m: "Once a load passes the thin line its side is locked. Decide before the line. Tap the same side again and the load drops at once." },
      { b: "Gap, limit and goal", m: "The number in the middle is the gap between the two pans. If the gap goes past the limit, the scale tips over. To clear a round, reach the goal number of perfect balances." },
      { b: "Perfect balance", m: "When the gap hits zero the pans empty and points rain down. The aim is not just to survive, but to reach zero often." },
      { b: "Combo and stars", m: "Chain perfect balances to grow the multiplier; quick drops do not wear the combo out. The closer you get to the best possible, the more stars you earn." },
      { b: "Look ahead", m: "Upcoming loads are shown at the top. Plan in advance. A daily puzzle with the same loads for everyone awaits you each day." }
    ]
  },
  demo: {
    baslik: "Sample game", atla: "Skip", tekrar: "Watch again", oyna: "Now you play",
    d1: "A 3 is falling. Let us send it left: gap 3, left is heavier.", d2: "A 2 is next. To the right: the gap drops to 1.", d3: "A 1 goes right: the gap is zero. Perfect balance! The pans are empty.",
    d4: "4 left, then 4 right: one more perfect balance. Multiplier ×2!", d5: "5 left and 1 left too: gap 6. We are at the limit and the scale is creaking!",
    d6: "A 6 is next. Sent right, it wipes the gap out: a great comeback!", d7: "A second tap on the same side drops the load at once.", d8: "The last load brought the gap to zero: a perfect finish. Now it is your turn!"
  },
  balon: {
    b1: "Tap left or right: the load goes to that pan.", b5: "Send the same number to the other pan.", b2: "Gap zero! The pans are empty and the points are yours.",
    b3: "You are near the limit. Send the next load to the lighter pan.", b4: "A load past the line cannot change sides. Tap earlier.",
    b6: "Perfect balances in a row: the multiplier grows!", b7: "Upcoming loads are at the top. Plan ahead.", hz: "Sure of your move? Tap ▼ to drop fast for bonus points.", ok: "While a load falls, you can pre-pick the side of the next one."
  },
  ay: {
    baslik: "Settings", ses: "Sound", tit: "Vibration", hiz: "Fall speed", hizTam: "Regular", hiz75: "Slow", hiz60: "Very slow", hizNot: "Stars stay the same at slower speeds.",
    tus: "On-screen buttons", dil: "Language", erisim: "Accessibility", acik: "On", kapali: "Off", tuslar: "Keyboard: ← → side, ↓ or Space quick drop, G peek, P pause, R restart"
  },
  duraklat: { baslik: "Paused", devam: "Resume", yeniden: "Start over", menu: "Back to menu", sayim: "{n}" },
  rozetAd: { tam50: "Balancer", tam500: "Balance Master", zincir3: "Triple Combo", zincir5: "Five Combo", kilpayi: "Close Call", sontam: "Clean Finish", kusursuz: "Flawless", iri: "Rock Carrier", balon: "Balloon Hunter", gizli: "Sharp Memory", sonsuz: "Endless Scale", usta: "Scale Master" },
  rozetAlt: {
    tam50: "Make 50 perfect balances.", tam500: "Make 500 perfect balances.", zincir3: "Build a combo of 3.", zincir5: "Build a combo of 5.", kilpayi: "Survive at the limit 10 times.", sontam: "Finish 10 rounds perfectly balanced.",
    kusursuz: "Reach the best possible in 5 rounds.", iri: "Finish 10 rounds with giant weights.", balon: "Finish 10 rounds with balloons.", gizli: "Finish 10 rounds with the gap hidden.", sonsuz: "Reach wave 8 on the endless scale.", usta: "Finish all 100 levels."
  },
  cek: {
    maskot: "Pan", yildiz: "Star", hesap: "Mental arithmetic", hafiza: "Working memory", hiz: "Speed",
    bolge: ["Market Stall", "Balloon Fair", "Foggy Pier", "Jeweller's Workshop", "Tower of Twins"],
    set: { yuk: "Loads", olcu: "Measuring Tools" },
    oge: { y0: "Apple", y1: "Brick", y2: "Rock", y3: "Bolt", y4: "Backpack", y5: "Barbell", o0: "Scale", o1: "Ruler", o2: "Stopwatch", o3: "Thermometer", o4: "Compass", o5: "Measuring spoon" },
    yuva: { sapka: "Hat", gozluk: "Glasses", fular: "Scarf" },
    sus: { sapka1: "Top hat", sapka2: "Crown", gozluk1: "Dark glasses", gozluk2: "Scholar glasses", fular1: "Woolly scarf", fular2: "Medal" },
    kart: [
      { b: "What is balance?", m: "A scale is balanced when both pans hold the same total. An equation works the same way: both sides of the equals sign carry the same value.", h: "Seesaws, kitchen scales, equations.", q: "There is 5 on the left and 2 on the right. How much do you add on the right to balance?", s: ["2", "3", "5"] },
      { b: "Finding the difference", m: "The difference is what remains when you subtract the smaller number from the bigger one. Know the difference and you know which load restores balance.", h: "Working out change, score gaps, temperature differences.", q: "There is 7 on the left and 4 on the right. What is the gap?", s: ["3", "4", "11"] },
      { b: "Prepare first", m: "A giant weight tips an empty scale. Make the other pan heavier first and the giant load straightens the scale. That is planning.", h: "Setting up a move in chess, sharing a heavy bag across both shoulders.", q: "The limit is 6 and the giant load is 8. How heavy must the other pan be at least?", s: ["0", "1", "2"] },
      { b: "Negative numbers", m: "A balloon is the opposite of a load: it subtracts from the pan it is tied to. Adding minus 3 is the same as taking 3 away.", h: "Temperatures below zero, debts, basement floors.", q: "The gap is 4 to the left. A −3 balloon is tied to the left pan. What is the gap now?", s: ["7", "1", "3"] },
      { b: "Looking ahead", m: "Seeing what comes next makes deciding easier. When you can see little, keeping the scale near the middle is safest.", h: "Watching the traffic light ahead, weather forecasts.", q: "If you cannot see the next load, which is safest?", s: ["Keeping the gap small", "Making the gap bigger", "Never tapping"] },
      { b: "Keeping it in mind", m: "When the number is hidden, update the gap yourself with every load: add or subtract and remember the result.", h: "Keeping a running total while shopping, counting a game score.", q: "The gap was 2 and 3 more landed on the heavy side. What is the new gap?", s: ["1", "3", "5"] },
      { b: "Difference of two numbers", m: "A twin weight puts a load on both pans at once. Only their difference changes anything: 9 and 6 act like a single 3.", h: "Goal difference between two teams, income versus spending.", q: "A twin of 8 and 5. If the bigger goes left, how much does the gap grow to the left?", s: ["13", "3", "5"] }
    ]
  }
};

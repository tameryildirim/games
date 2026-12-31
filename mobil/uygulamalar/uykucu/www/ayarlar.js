"use strict";
// Uykucu · Ayarlar: kedinin adı, tüy rengi, ses, titreşim, dil, öğretici ipuçlarını sıfırla.
// Hepsi oyun kaydında (uykucu-v1) tutulur; dil ayrı anahtarda (uykucu-dil).

// [ad etiketi, tüy rengi, ses, titreşim, ipuçlarını yeniden göster, sıfırlandı bildirimi, not, 5 renk adı]
const AYAR_METIN = {
  tr: ["Kedinin adı", "Tüy rengi", "Ses", "Titreşim", "Öğretici ipuçlarını yeniden göster", "İpuçları yeniden gösterilecek", "Kayıt yalnız bu cihazda saklanır.", "Tarçın", "Duman", "Gece", "Pamuk", "Fındık"],
  en: ["Cat's name", "Fur color", "Sound", "Vibration", "Show the tutorial hints again", "Hints will be shown again", "Your progress is saved only on this device.", "Cinnamon", "Smoke", "Midnight", "Cotton", "Hazel"],
  de: ["Name der Katze", "Fellfarbe", "Ton", "Vibration", "Anleitungstipps wieder zeigen", "Die Tipps werden wieder gezeigt", "Der Spielstand wird nur auf diesem Gerät gespeichert.", "Zimt", "Rauch", "Mitternacht", "Baumwolle", "Haselnuss"],
  fr: ["Nom du chat", "Couleur du pelage", "Son", "Vibration", "Revoir les astuces du tutoriel", "Les astuces seront de nouveau affichées", "La progression est enregistrée uniquement sur cet appareil.", "Cannelle", "Fumée", "Minuit", "Coton", "Noisette"],
  it: ["Nome del gatto", "Colore del pelo", "Suono", "Vibrazione", "Mostra di nuovo i suggerimenti iniziali", "I suggerimenti verranno mostrati di nuovo", "I progressi sono salvati solo su questo dispositivo.", "Cannella", "Fumo", "Mezzanotte", "Cotone", "Nocciola"],
  es: ["Nombre del gato", "Color del pelaje", "Sonido", "Vibración", "Volver a mostrar las pistas del tutorial", "Las pistas se mostrarán de nuevo", "El progreso se guarda solo en este dispositivo.", "Canela", "Humo", "Medianoche", "Algodón", "Avellana"],
  pt: ["Nome do gato", "Cor do pelo", "Som", "Vibração", "Voltar a mostrar as dicas do tutorial", "As dicas vão voltar a aparecer", "O progresso fica guardado só neste dispositivo.", "Canela", "Fumo", "Meia-noite", "Algodão", "Avelã"],
  nl: ["Naam van de kat", "Vachtkleur", "Geluid", "Trillen", "Uitleghints opnieuw tonen", "De hints worden opnieuw getoond", "Je voortgang wordt alleen op dit apparaat bewaard.", "Kaneel", "Rook", "Middernacht", "Katoen", "Hazelnoot"],
  pl: ["Imię kota", "Kolor futra", "Dźwięk", "Wibracje", "Pokaż ponownie podpowiedzi samouczka", "Podpowiedzi pojawią się ponownie", "Postęp zapisuje się tylko na tym urządzeniu.", "Cynamon", "Dym", "Północ", "Bawełna", "Orzech"],
  ru: ["Имя кошки", "Окрас", "Звук", "Вибрация", "Снова показывать обучающие подсказки", "Подсказки покажутся снова", "Прогресс хранится только на этом устройстве.", "Корица", "Дымка", "Полночь", "Хлопок", "Орешек"],
  zh: ["猫咪的名字", "毛色", "声音", "振动", "重新显示教学提示", "教学提示将重新显示", "进度只保存在这台设备上。", "肉桂", "烟灰", "午夜", "棉花", "榛果"],
  ja: ["ねこの名前", "毛の色", "サウンド", "バイブ", "チュートリアルのヒントをもう一度表示", "ヒントがまた表示されます", "進行状況はこの端末にだけ保存されます。", "シナモン", "スモーク", "ミッドナイト", "コットン", "ヘーゼル"],
  ko: ["고양이 이름", "털 색", "소리", "진동", "튜토리얼 힌트 다시 보기", "힌트가 다시 나타나요", "진행 상황은 이 기기에만 저장돼요.", "시나몬", "스모크", "한밤", "코튼", "헤이즐"],
  ar: ["اسم القط", "لون الفرو", "الصوت", "الاهتزاز", "أظهر تلميحات الشرح مجددًا", "ستظهر التلميحات مجددًا", "يُحفظ تقدّمك على هذا الجهاز فقط.", "قرفة", "دخاني", "منتصف الليل", "قطني", "بندقي"],
  hi: ["बिल्ली का नाम", "फ़र का रंग", "आवाज़", "कंपन", "ट्यूटोरियल संकेत फिर से दिखाएँ", "संकेत फिर से दिखेंगे", "प्रगति सिर्फ़ इसी डिवाइस पर सहेजी जाती है।", "दालचीनी", "धुआँ", "आधी रात", "रुई", "हेज़ल"],
  id: ["Nama kucing", "Warna bulu", "Suara", "Getar", "Tampilkan lagi petunjuk tutorial", "Petunjuk akan muncul lagi", "Progres hanya disimpan di perangkat ini.", "Kayu manis", "Asap", "Tengah malam", "Kapas", "Kemiri"],
};
const AYAR_ANAHTAR = ["ay.adEtiket", "ay.renk", "ay.ses", "ay.titresim", "ay.ipuclari", "ay.ipucuTamam", "ay.not", "ay.renk0", "ay.renk1", "ay.renk2", "ay.renk3", "ay.renk4"];
Object.entries(AYAR_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; AYAR_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });

(function () {
  const p = document.createElement("section");
  p.id = "ayar-panel"; p.className = "katman gizli"; p.setAttribute("role", "dialog");
  p.innerHTML = `<div class="kart ayar-kart">
    <h2>⚙️ <span data-t="ui.ayarlar"></span></h2>
    <label class="ayar-satir" for="ay-ad" data-t="ay.adEtiket"></label>
    <input id="ay-ad" type="text" maxlength="24" autocomplete="off" spellcheck="false" data-t-yer="ui.adYer">
    <div class="ayar-satir" data-t="ay.renk"></div>
    <div class="renkler" id="ay-renkler"></div>
    <div class="ayar-satir"><span>🔊 <span data-t="ay.ses"></span></span><button id="ay-ses" class="anahtar" type="button" role="switch"></button></div>
    <div class="ayar-satir"><span>📳 <span data-t="ay.titresim"></span></span><button id="ay-titresim" class="anahtar" type="button" role="switch"></button></div>
    <div class="ayar-satir"><span>🌐 <span data-t="ui.dil"></span></span><button id="ay-dil" class="ikincil ayar-dil" type="button"></button></div>
    <button id="ay-erisim" class="ikincil" type="button" data-t="cek.kolayGorunum"></button>
    <button id="ay-ogretmen" class="ikincil" type="button" data-t="cek.ogretmen"></button>
    <button id="ay-ipucu" class="ikincil" type="button" data-t="ay.ipuclari"></button>
    <p class="ayar-not" data-t="ay.not"></p>
    <button id="ay-kapat" class="birincil" type="button" data-t="ui.kapat"></button>
  </div>`;
  $("sahne").appendChild(p);

  const adK = $("ay-ad"), renkK = $("ay-renkler");
  KEDI_RENKLER.forEach((r, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "renk"; b.style.background = "radial-gradient(circle at 50% 40%, #fffaf2, #f1e2f4)";
    const tv = document.createElement("canvas"); tv.width = 88; tv.height = 88; tv.style.width = "100%"; tv.style.height = "100%"; tv.style.borderRadius = "50%";
    const c = tv.getContext("2d"); c.scale(2, 2); kediCiz(c, 22, 39, .56, "otur", { renk: r, goz: true });
    b.appendChild(tv);
    b.onclick = () => { kayit.renk = i; kaydet(); ayarlarYenile(); titre(8); ton(PENTA[4 + i], .2, "sine", .04); };
    renkK.appendChild(b);
  });
  adK.addEventListener("input", () => {
    kayit.ad = adK.value.trim().slice(0, 24); kaydet();
    const g = $("ad-giris"); if (g) g.value = kayit.ad;
    if (typeof ustYaz === "function" && durum === "oda") ustYaz();
  });
  adK.addEventListener("keydown", e => { if (e.key === "Enter") adK.blur(); });
  $("ay-ses").onclick = () => { sesBaslat(); sesAyarla(!kayit.ses); ayarlarYenile(); };
  $("ay-titresim").onclick = () => { kayit.titresim = !kayit.titresim; kaydet(); ayarlarYenile(); titre(20); };
  $("ay-dil").onclick = () => { sesBaslat(); dilListeAc(); };   // dil seçimi odanın üst çubuğundan buraya taşındı (girişte 🌐 duruyor)
  $("ay-ipucu").onclick = () => {
    Object.keys(kayit.ipucu).forEach(k => delete kayit.ipucu[k]); kaydet();
    ipucuGoster(t("ay.ipucuTamam"), 2.2); ton(880, .15, "sine", .04);
  };
  // çekirdek ekranları: erişilebilirlik ayarları + mola (♿), öğretmen / veli (🎓, çarpma sorusu kapısı)
  $("ay-erisim").onclick = () => { if (typeof Cekicilik === "undefined") return; ayarlarKapat(); Cekicilik.ac("ayarlar"); };
  $("ay-ogretmen").onclick = () => { if (typeof Cekicilik === "undefined") return; ayarlarKapat(); Cekicilik.ac("ogretmen"); };
  $("ay-kapat").onclick = ayarlarKapat;
  p.addEventListener("click", e => { if (e.target === p) ayarlarKapat(); });
})();

function ayarlarYenile() {
  const p = $("ay-ad"); if (!p) return;
  if (document.activeElement !== p) p.value = kayit.ad;
  $("ay-renkler").querySelectorAll(".renk").forEach((b, i) => {
    b.classList.toggle("secili", i === kayit.renk);
    b.setAttribute("aria-label", t("ay.renk" + i)); b.title = t("ay.renk" + i);
    b.setAttribute("aria-pressed", i === kayit.renk ? "true" : "false");
  });
  const s = $("ay-ses"), v = $("ay-titresim");
  s.classList.toggle("acik", kayit.ses); s.setAttribute("aria-checked", kayit.ses ? "true" : "false"); s.setAttribute("aria-label", t("ay.ses"));
  v.classList.toggle("acik", kayit.titresim); v.setAttribute("aria-checked", kayit.titresim ? "true" : "false"); v.setAttribute("aria-label", t("ay.titresim"));
  const dl = $("ay-dil"); dl.textContent = DIL_ADLARI[DIL]; dl.lang = DIL; dl.setAttribute("aria-label", t("ui.dil") + ": " + DIL_ADLARI[DIL]);
}
function ayarlarAc() { if (demo) return; ayarlarYenile(); goster("ayar-panel", true); }
function ayarlarKapat() {
  goster("ayar-panel", false);
  const g = $("ad-giris"); if (g) g.value = kayit.ad;
  if (durum === "oda") odaArayuz();
}
function ayarAcikMi() { const p = $("ay-ad") && $("ayar-panel"); return !!p && !p.classList.contains("gizli"); }

"use strict";
// Simit Sarayı · Ayarlar: müdavim adları (oyun atasın / ben seçeyim) ve adların ülkesi.
// Kayıt ayrı anahtarda: "simit-sarayi-ozel-isim" = { mod: "oto" | "ozel", ad: { id: "Ad" } }. Oyun kaydına dokunmaz.

const AYAR_METIN = {
  tr: ["Ayarlar", "Müdavim isimleri", "Oyun atasın", "Ben seçeyim", "İsimlerin ülkesi", "Boş bırakırsan oyun atar", "Sıfırla", "Kaydet"],
  en: ["Settings", "Regulars' names", "Let the game choose", "I'll choose", "Country for names", "Leave empty and the game picks", "Reset", "Save"],
  de: ["Einstellungen", "Namen der Stammgäste", "Spiel wählt", "Ich wähle", "Land der Namen", "Leer lassen, dann wählt das Spiel", "Zurücksetzen", "Speichern"],
  fr: ["Réglages", "Noms des habitués", "Le jeu choisit", "Je choisis", "Pays des noms", "Vide : le jeu choisit", "Réinitialiser", "Enregistrer"],
  it: ["Impostazioni", "Nomi dei clienti fedeli", "Sceglie il gioco", "Scelgo io", "Paese dei nomi", "Vuoto: sceglie il gioco", "Azzera", "Salva"],
  es: ["Ajustes", "Nombres de los habituales", "Que elija el juego", "Elijo yo", "País de los nombres", "Vacío: elige el juego", "Restablecer", "Guardar"],
  pt: ["Definições", "Nomes dos clientes habituais", "O jogo escolhe", "Eu escolho", "País dos nomes", "Vazio: o jogo escolhe", "Repor", "Guardar"],
  nl: ["Instellingen", "Namen van vaste klanten", "Spel kiest", "Ik kies", "Land van de namen", "Leeg: het spel kiest", "Herstellen", "Opslaan"],
  pl: ["Ustawienia", "Imiona stałych klientów", "Gra wybiera", "Ja wybieram", "Kraj imion", "Puste: gra wybierze", "Resetuj", "Zapisz"],
  ru: ["Настройки", "Имена постоянных гостей", "Выбирает игра", "Выбираю я", "Страна имён", "Пусто — выберет игра", "Сбросить", "Сохранить"],
  zh: ["设置", "常客名字", "由游戏决定", "我来取名", "名字的国家", "留空则由游戏决定", "重置", "保存"],
  ja: ["設定", "常連さんの名前", "ゲームにおまかせ", "自分で決める", "名前の国", "空欄ならゲームが決めます", "リセット", "保存"],
  ko: ["설정", "단골손님 이름", "게임이 정하기", "직접 정하기", "이름의 나라", "비워 두면 게임이 정해요", "초기화", "저장"],
  ar: ["الإعدادات", "أسماء الزبائن الدائمين", "تختار اللعبة", "أختار بنفسي", "بلد الأسماء", "اتركه فارغًا لتختار اللعبة", "إعادة ضبط", "حفظ"],
  hi: ["सेटिंग्स", "पक्के ग्राहकों के नाम", "खेल चुने", "मैं चुनूँ", "नामों का देश", "खाली छोड़ें तो खेल चुनेगा", "रीसेट", "सहेजें"],
  id: ["Pengaturan", "Nama langganan", "Biar game memilih", "Saya pilih", "Negara nama", "Kosongkan agar game memilih", "Atur ulang", "Simpan"],
};
const AYAR_ANAHTAR = ["ui.ayarlar", "ui.isimler", "ui.isimOto", "ui.isimOzel", "ui.isimUlke", "ui.isimIpucu", "ui.sifirla", "ui.kaydet"];
Object.entries(AYAR_METIN).forEach(([kod, l]) => { DILLER[kod] = DILLER[kod] || {}; AYAR_ANAHTAR.forEach((a, i) => DILLER[kod][a] = l[i]); });

const ULKE_BAYRAK = { tr: "🇹🇷", en: "🇬🇧", de: "🇩🇪", fr: "🇫🇷", it: "🇮🇹", es: "🇪🇸", pt: "🇵🇹", nl: "🇳🇱", pl: "🇵🇱", ru: "🇷🇺", zh: "🇨🇳", ja: "🇯🇵", ko: "🇰🇷", ar: "🇪🇬", hi: "🇮🇳", id: "🇮🇩" };

(function () {
  const p = document.createElement("div");
  p.id = "ayarlar"; p.className = "katman gizli";
  p.innerHTML = `<div class="kart ayar-kart">
    <h2>⚙️ <span id="ay-baslik"></span></h2>
    <h3 id="ay-isimler"></h3>
    <div class="ay-mod">
      <label><input type="radio" name="ay-mod" value="oto"> <span id="ay-oto"></span></label>
      <label><input type="radio" name="ay-mod" value="ozel"> <span id="ay-ozel"></span></label>
    </div>
    <label class="ay-ulke"><span id="ay-ulke-yazi"></span><select id="ay-ulke"></select></label>
    <div id="ay-liste"></div>
    <small id="ay-ipucu"></small>
    <div class="ay-dugmeler"><button id="ay-sifirla" class="ikincil" type="button"></button><button id="ay-kaydet" class="birincil" type="button"></button></div>
  </div>`;
  document.getElementById("uygulama").appendChild(p);
  const $a = id => document.getElementById(id);

  function doldur() {
    const oz = ozelIsimOku();
    $a("ay-baslik").textContent = t("ui.ayarlar");
    $a("ay-isimler").textContent = t("ui.isimler");
    $a("ay-oto").textContent = t("ui.isimOto");
    $a("ay-ozel").textContent = t("ui.isimOzel");
    $a("ay-ulke-yazi").textContent = t("ui.isimUlke");
    $a("ay-ipucu").textContent = t("ui.isimIpucu");
    $a("ay-sifirla").textContent = t("ui.sifirla");
    $a("ay-kaydet").textContent = t("ui.kaydet");
    const sec = $a("ay-ulke"); sec.innerHTML = "";
    Object.keys(DIL_ADLARI).forEach(k => { const o = document.createElement("option"); o.value = k; o.textContent = ULKE_BAYRAK[k] + " " + DIL_ADLARI[k]; sec.appendChild(o); });
    sec.value = isimDili();
    p.querySelectorAll('input[name="ay-mod"]').forEach(r => r.checked = r.value === oz.mod);
    listeCiz(oz);
  }
  // her müdavim: koddan çizilmiş portre + ad kutusu (boşsa ülkenin adı silik görünür)
  function listeCiz(oz) {
    const ozel = (p.querySelector('input[name="ay-mod"]:checked') || {}).value === "ozel";
    const l = $a("ay-liste"); l.innerHTML = "";
    Object.keys(MUDAVIMLER).forEach(id => {
      const s = document.createElement("label"); s.className = "ay-yolcu";
      const r = document.createElement("img"); r.className = "yuz"; r.alt = ""; r.src = portre(id);
      const g = document.createElement("input"); g.type = "text"; g.maxLength = 14; g.dataset.id = id;
      g.value = (oz.ad && oz.ad[id]) || ""; g.placeholder = isimAlUlke(id, "kisa", $a("ay-ulke").value);
      g.disabled = !ozel;
      s.appendChild(r); s.appendChild(g); l.appendChild(s);
    });
  }
  p.addEventListener("change", e => {
    if (e.target.name === "ay-mod" || e.target.id === "ay-ulke") listeCiz({ mod: "oto", ad: topla() });
  });
  p.addEventListener("click", e => { if (e.target === p) kapat(); });
  function topla() { const ad = {}; p.querySelectorAll("#ay-liste input").forEach(g => { const v = g.value.trim(); if (v) ad[g.dataset.id] = v.slice(0, 14); }); return ad; }
  function kapat() { p.classList.add("gizli"); if (typeof dilYenile === "function") dilYenile(); }
  $a("ay-sifirla").onclick = () => {
    p.querySelectorAll("#ay-liste input").forEach(g => g.value = "");
    $a("ay-ulke").value = DIL in DIL_ADLARI ? DIL : "en";
    p.querySelector('input[value="oto"]').checked = true;
    listeCiz({ mod: "oto", ad: {} });
  };
  $a("ay-kaydet").onclick = () => {
    const mod = (p.querySelector('input[name="ay-mod"]:checked') || {}).value || "oto";
    ozelIsimYaz({ mod, ad: topla() });
    isimAyarla($a("ay-ulke").value);
    kapat();
  };
  window.ayarlarAc = () => { doldur(); p.classList.remove("gizli"); };
})();

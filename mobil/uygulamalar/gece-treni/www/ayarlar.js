"use strict";
// Gece Treni · Ayarlar: yolcu adları (oyun atasın / ben seçeyim) ve ad-hat ülkesi.
// Kayıt ayrı anahtarda: "gece-treni-ozel-isim" = { mod: "oto" | "ozel", ad: { id: "Ad" } }. Oyun kaydına dokunmaz.

const AYAR_METIN = {
  tr: ["Ayarlar", "Yolcu isimleri", "Oyun atasın", "Ben seçeyim", "İsimlerin ve hattın ülkesi", "Boş bırakırsan oyun atar", "Sıfırla", "Kaydet"],
  en: ["Settings", "Passenger names", "Let the game choose", "I'll choose", "Country for names and route", "Leave empty and the game picks", "Reset", "Save"],
  de: ["Einstellungen", "Namen der Fahrgäste", "Spiel wählt", "Ich wähle", "Land für Namen und Strecke", "Leer lassen, dann wählt das Spiel", "Zurücksetzen", "Speichern"],
  fr: ["Réglages", "Noms des passagers", "Le jeu choisit", "Je choisis", "Pays des noms et de la ligne", "Vide : le jeu choisit", "Réinitialiser", "Enregistrer"],
  it: ["Impostazioni", "Nomi dei passeggeri", "Sceglie il gioco", "Scelgo io", "Paese di nomi e linea", "Vuoto: sceglie il gioco", "Azzera", "Salva"],
  es: ["Ajustes", "Nombres de pasajeros", "Que elija el juego", "Elijo yo", "País de nombres y ruta", "Vacío: elige el juego", "Restablecer", "Guardar"],
  pt: ["Definições", "Nomes dos passageiros", "O jogo escolhe", "Eu escolho", "País dos nomes e da linha", "Vazio: o jogo escolhe", "Repor", "Guardar"],
  nl: ["Instellingen", "Namen van reizigers", "Spel kiest", "Ik kies", "Land voor namen en route", "Leeg: het spel kiest", "Herstellen", "Opslaan"],
  pl: ["Ustawienia", "Imiona pasażerów", "Gra wybiera", "Wybieram sam", "Kraj imion i trasy", "Puste: gra wybierze", "Resetuj", "Zapisz"],
  ru: ["Настройки", "Имена пассажиров", "Выбирает игра", "Выберу сам", "Страна имён и маршрута", "Пусто — выберет игра", "Сбросить", "Сохранить"],
  zh: ["设置", "乘客名字", "由游戏决定", "我来取名", "名字和线路的国家", "留空则由游戏决定", "重置", "保存"],
  ja: ["設定", "乗客の名前", "ゲームにおまかせ", "自分で決める", "名前と路線の国", "空欄ならゲームが決めます", "リセット", "保存"],
  ko: ["설정", "승객 이름", "게임이 정하기", "직접 정하기", "이름과 노선의 나라", "비워 두면 게임이 정해요", "초기화", "저장"],
  ar: ["الإعدادات", "أسماء الركاب", "تختار اللعبة", "أختار بنفسي", "بلد الأسماء والخط", "اتركه فارغًا لتختار اللعبة", "إعادة ضبط", "حفظ"],
  hi: ["सेटिंग्स", "यात्रियों के नाम", "खेल चुने", "मैं चुनूँगा", "नामों और रूट का देश", "खाली छोड़ें तो खेल चुनेगा", "रीसेट", "सहेजें"],
  id: ["Pengaturan", "Nama penumpang", "Biar game memilih", "Saya pilih", "Negara nama dan rute", "Kosongkan agar game memilih", "Atur ulang", "Simpan"],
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
    <div class="ay-dugmeler"><button id="ay-sifirla" class="ikincil"></button><button id="ay-kaydet" class="birincil"></button></div>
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
  // her yolcu: yüz + ad kutusu (boşsa ülkenin adı silik görünür)
  function listeCiz(oz) {
    const ozel = p.querySelector('input[name="ay-mod"]:checked')?.value === "ozel";
    const l = $a("ay-liste"); l.innerHTML = "";
    Object.keys(KARAKTERLER).forEach(id => {
      const s = document.createElement("label"); s.className = "ay-yolcu";
      const g = document.createElement("input"); g.type = "text"; g.maxLength = 14; g.dataset.id = id;
      g.value = (oz.ad && oz.ad[id]) || ""; g.placeholder = isimAlUlke(id, "kisa", $a("ay-ulke").value);
      g.disabled = !ozel;
      s.innerHTML = `<span class="yuz">${portreHtml(id, "normal")}</span>`; s.appendChild(g); l.appendChild(s);
    });
  }
  p.addEventListener("change", e => {
    if (e.target.name === "ay-mod" || e.target.id === "ay-ulke") {
      const oz = ozelIsimOku(); oz.ad = topla(); listeCiz(oz);
    }
  });
  function topla() { const ad = {}; p.querySelectorAll("#ay-liste input").forEach(g => { const v = g.value.trim(); if (v) ad[g.dataset.id] = v; }); return ad; }
  $a("ay-sifirla").onclick = () => { p.querySelectorAll("#ay-liste input").forEach(g => g.value = ""); $a("ay-ulke").value = DIL in DIL_ADLARI ? DIL : "en"; const r = p.querySelector('input[value="oto"]'); r.checked = true; listeCiz({ mod: "oto", ad: {} }); };
  $a("ay-kaydet").onclick = () => {
    const mod = p.querySelector('input[name="ay-mod"]:checked')?.value || "oto";
    ozelIsimYaz({ mod, ad: topla() });
    isimAyarla($a("ay-ulke").value);
    p.classList.add("gizli");
    if (typeof dilYenile === "function") dilYenile();
  };
  window.ayarlarAc = () => { doldur(); p.classList.remove("gizli"); };
})();

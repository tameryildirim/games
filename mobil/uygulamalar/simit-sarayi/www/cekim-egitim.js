"use strict";
// Simit Sarayı · Çekicilik (aşama 3): bilgi kartları (14), beceri puanı, kart ödülü, mola kartı — ortak çekirdeğe (cekicilik.js) bağlantı.
// · Kart okumaları, doğru cevaplar ve beceri puanları çekirdeğin anahtarındadır ("simit-sarayi-cekim-v1"; TASARIM § 3.7).
// · Ana kayda (simit-sarayi-v1) yalnız kart ödülü yazılır: ☕ +1 (çay doluysa ❤ +2), oyunun kendi kaydet()'iyle (cekim.js odul).
// · Örnek oynanışta (demo) kart açılmaz, ödül verilmez.
// · Metinler dil/cekim3.js'te (16 dil). Yükleme sırası: … cekim-sus.js → cekim-egitim.js → cekim.js (kurulumda window.ckEgitim'i okur).

(function () {
  // [id = mekanik, simge, beceri, doğru şıkkın sırası] · liste sırası önceliktir (bir kazanmada en çok bir kart; TASARIM § 3.1.2)
  const KART = [["komsu", "🧭", "uzamsal", 1], ["sira", "📋", "planlama", 0], ["ikiyeKatla", "🔁", "oruntu", 2], ["enAz", "⭐", "mantik", 1],
    ["fiyat", "💰", "mantik", 2], ["bahsis", "🪙", "sabir", 0], ["takim", "🧺", "planlama", 1], ["ikiMusteri", "👫", "planlama", 0],
    ["takim3", "🧩", "uzamsal", 0], ["saray", "👑", "oruntu", 1], ["cay", "☕", "sabir", 1], ["simit", "🥯", "planlama", 0],
    ["bogaz", "🌉", "uzamsal", 1], ["kis", "❄️", "oruntu", 1]];
  const KART_ID = KART.map(k => k[0]);
  // Metinler anahtar olarak verilir; çekirdek oyunun t()'siyle çevirir (bk.<id>.b başlık · .m metin · .h hayatta · .s soru · .s0–.s2 şıklar)
  const kartlar = KART.map(([id, simge, beceri, dogru]) => ({ id, mekanik: id, simge, beceri,
    baslik: "bk." + id + ".b", metin: "bk." + id + ".m", hayat: "bk." + id + ".h",
    soru: { metin: "bk." + id + ".s", secenekler: [0, 1, 2].map(i => "bk." + id + ".s" + i), dogru } }));

  const durum = () => { try { return Cekicilik.durum(); } catch (e) { return null; } };
  const dogruSayisi = () => { const d = durum(); return d && d.kart ? KART_ID.filter(id => d.kart[id] && d.kart[id].d).length : 0; };

  // ================================================================ BECERİ PUANI (TASARIM § 3.2; her beceri olay başına en çok 5)
  // Tahta boyu, hedef ve geri alma olayın verisinde gelmez: açık bulmacadan (usta.P, usta.geriAldi) okunur; olay kazanınca hemen gönderilir.
  function beceriPuani(ad, v) {
    v = v || {};
    const p = {}, ekle = (b, n) => { if (n > 0) p[b] = Math.min(5, (p[b] || 0) + n); };
    if (ad === "bolumBitti") {
      if (v.misafir) return {};   // aynı bağlantı tekrar tekrar açılabilir, beceri şişmesin
      ekle("mantik", v.yildiz === 3 ? 2 : 1);
      const U = typeof usta !== "undefined" ? usta : null, P = U && U.P;
      if (P && P.hedef) {
        const ver = P.hedef.tur === "ver", siparis = ver && Array.isArray(P.hedef.musteri) ? P.hedef.musteri : [];
        if (ver) ekle("planlama", 1);
        if (siparis.some(l => Array.isArray(l) && l.length > 1)) ekle("planlama", 1);
        const kenar = Math.min(P.sut || 0, P.sat || 0);
        ekle("uzamsal", kenar >= 5 ? 2 : kenar >= 4 ? 1 : 0);
        const enB = ver ? Math.max(0, ...siparis.map(l => Math.max(0, ...(Array.isArray(l) ? l : [l])))) : P.hedef.lv || 0;
        if (enB >= 5) ekle("oruntu", 1);
        if (U.geriAldi && v.yildiz === 3) ekle("sabir", 1);
      }
      if (v.ipucu === 0) ekle("sabir", 2);
      return p;
    }
    if (ad === "mesai") {
      ekle("planlama", 1);
      if (v.hedefMusteri > 0 && v.musteri >= v.hedefMusteri) ekle("planlama", 1);
      if (v.takim > 0) ekle("planlama", 1);
      if (v.hedefPara > 0 && v.kazanc >= v.hedefPara) ekle("mantik", 1);
      if (v.musteri > 0 && v.kacan === 0) ekle("sabir", 1);   // hiç müşteri görmeyen mesai sabır ve uzamsal puanı almaz
      if (v.musteri > 0 && v.hata === 0) ekle("uzamsal", 1);
      if (v.enUst >= 5) ekle("oruntu", 1);
      return p;
    }
    if (ad === "tekrar" || ad === "haritaTekrar") return { sabir: 1 };
    if (ad === "kartDogru") return v.beceri ? { [v.beceri]: 3 } : {};   // çekirdeğin varsayılanıyla aynı: kartın becerisine +3
    return {};   // ipucu, zorBulmaca, takimServis, kusursuz … beceri vermez
  }

  // ================================================================ KART TETİĞİ (TASARIM § 0.5 "Bilgi kartı zamanlaması", § 3.1.2)
  // Yalnız usta kazanma kartı ya da mesai özeti açıldıktan sonra çağrılır (game.js mesaiBitir, usta.js ustaKazandiSon).
  // Bekleyen tetik kaydedilmez. Tek seferlik tetikler ("usta 21 kazanılınca") "usta 21'e ulaşıldıysa" diye okunur: aynı kazanmada iki
  // kart hak edilirse ikincisi sonraki kazanmada açılır; eski kayıtla gelen oyuncu da kartları birer birer görür.
  // b: { tur: "usta" | "mesai", yildiz, enBuyuk (bu bulmaca/mesaide yapılan en üst ürün), bahsis, cay, takim }
  function kartDene(b) {
    if (typeof demo !== "undefined" && demo) return null;
    if (typeof ckHazir === "undefined" || !ckHazir || !b) return null;
    const d = durum(); if (!d || !d.kart) return null;
    const enB = ustaEnBuyuk(), us = b.tur === "usta", ms = b.tur === "mesai", ur = b.enBuyuk || 0;
    let kis = false; try { kis = Cekicilik.mevsim().ad === "kis"; } catch (e) {}
    const kosul = {
      komsu: us && enB >= 1,
      sira: (us && enB >= 2) || (ms && kayit.mesai >= 1),
      ikiyeKatla: ur >= 3,
      enAz: us && (b.yildiz === 3 || Object.values(kayit.usta).some(y => y === 3)),
      fiyat: ms,   // sıra kartı önce gelir: ilk mesaide sıra görülmediyse fiyat ikinci mesaide açılır
      bahsis: ms && b.bahsis >= 3,
      takim: (us && enB >= 21) || (ms && b.takim > 0),
      ikiMusteri: us && enB >= 41,
      takim3: us && enB >= 61,
      saray: enB >= 81 || ur >= 7,
      cay: ms && !!b.cay,
      simit: enB >= 40 || kayit.mesai >= 10,
      bogaz: mahalleAcik("kadikoy") || enB >= 60,
      kis: kis || enB >= 100,
    };
    const id = KART_ID.find(k => kosul[k] && !d.kart[k]);
    if (id) ckOlay("mekanik", { id });
    return id || null;
  }
  window.ckKartDene = kartDene;

  // ================================================================ KURULUMDAN SONRA (cekim.js ckEgitim.bagla)
  function bagla(o) {
    const odul = o && typeof o.odul === "function" ? o.odul : null;

    // Doğru cevabın küçük ödülü: kartın sorusu ilk kez doğru bilinince ☕ +1 (çay doluysa ❤ +2). Yanlış cevapta ceza yok.
    // Çekirdek doğruyu kendi kaydına yazar; oyun tıklamadan önce ve sonra durumu karşılaştırır (d: false → true).
    let once = null;
    document.addEventListener("click", e => {
      const b = e.target && e.target.closest ? e.target.closest(".ck-kart .ck-secenek") : null;
      if (!b) return;
      const d = durum(); once = d ? d.kart : null;
      setTimeout(() => odulDenetle(b), 0);
    }, true);
    function odulDenetle(b) {
      const o2 = once; once = null;
      if (!o2 || !odul || (typeof demo !== "undefined" && demo)) return;
      const d = durum(); if (!d || !d.kart) return;
      const yeni = KART_ID.filter(id => d.kart[id] && d.kart[id].d && !(o2[id] && o2[id].d));
      if (!yeni.length) return;
      const cay = kayit.cay < CAY_UST, simge = cay ? "☕ +1" : "❤ +2";
      odul(cay ? "cay" : "kalp", cay ? 1 : 2);
      if (kayit.ses) setTimeout(() => sesBardak(), 380);
      const soru = b.closest(".ck-soru");
      if (soru && !soru.querySelector(".sk-kart-odul")) {
        const p = document.createElement("p"); p.className = "sk-kart-odul"; p.setAttribute("role", "status");
        p.textContent = "🎁 " + t("sk.kartOdul", { o: simge });
        soru.appendChild(p);
      }
    }

    // Mola kartı: Kaptan'ın sözü (TASARIM § 3.4). Çekirdeğin mola metni sabit olduğu için pencere açılınca paragraf değiştirilir (cekirdekOnerileri).
    function molaYaz() {
      document.querySelectorAll(".ck-pencere.ck-mola").forEach(p => {
        const m = p.querySelector("p"); if (!m || m.dataset.sk === DIL) return;
        m.textContent = t("sk.molaMetin"); m.dataset.sk = DIL; m.classList.add("sk-mola-soz");
      });
    }
    if (typeof MutationObserver !== "undefined") new MutationObserver(() => { if (document.querySelector(".ck-pencere.ck-mola")) molaYaz(); }).observe(document.body, { childList: true, subtree: true });
  }

  window.ckEgitim = { kartlar, beceriPuani, kartDene, bagla, KART_ID, dogruSayisi, hepsiDogru: () => dogruSayisi() === KART_ID.length };
})();

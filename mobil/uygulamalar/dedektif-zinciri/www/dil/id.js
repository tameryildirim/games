"use strict";
// Dedektif Zinciri · Bahasa Indonesia (alle UI- und Fall-Schablonen-Texte)
DIL.id = {
  ad: "Rantai Detektif", baslik: "RANTAI DETEKTIF", altyazi: "Satu kasus sehari. Jaga rantainya.", ana: "Beranda", dur: "Jeda", kapat: "Tutup", geri: "Kembali", devam: "Lanjut", menu: "Menu",
  gunVaka: "Kasus hari ini", yanDosya: "Berkas sampingan", arsiv: "Arsip", golge: "Berkas Orang Kepercayaan", rozetler: "Lencana", nasil: "Cara bermain", ayarlar: "Pengaturan",
  seri: "Beruntun {n} hari", seriYok: "Belum ada rangkaian", enUzun: "Terbaik: {n}", rutbe: "Pangkat", xp: "{n} poin",
  vakaNo: "Kasus {n}", yanNo: "Berkas sampingan {n}", kurban: "Korban", dosyayiAc: "Buka berkas", basla: "Mulai penyelidikan",
  bugunBitti: "Kamu sudah menyelesaikan kasus hari ini.", yarin: "Kasus baru dibuka besok. Sementara itu, lanjutkan dengan berkas sampingan atau arsip.", kilitYok: "Kasus hari ini sudah siap.",
  sezonBasla: "Musim baru", sezonBitti: "Musim selesai", zincirBitti: "Rantai sudah lengkap!",
  sekmeIfade: "Pernyataan", sekmeDelil: "Bukti", sekmeDefter: "Catatan", ifadeler: "Tersangka", delil: "Bukti", defter: "Buku catatan",
  kural: "Aturan", suclaBtn: "TUDUH", ipucuBtn: "Petunjuk", ipucuHak: "{n} gratis", ipucuUcret: "−1 ★", elenmis: "Bebas", yalanci: "Pembohong?", durust: "Jujur?", isaretYok: "—",
  onay: "Tangkap {ad}?", evet: "Ya, tangkap", vazgec: "Batal", suclu: "Bersalah", yanlis: "{ad} tidak bersalah!", yanlisAlt: "Tuduhan salah. {ad} sekarang bebas.",
  dogru: "Kasus selesai!", tutuklandi: "Ditangkap: {ad}", itiraf: "Pengakuan", yildiz: "Bintang", sure: "Waktu", ipucuSay: "Petunjuk", yanlisSay: "Salah",
  yeniBelge: "Dokumen baru", mozaikParca: "Satu keping baru mosaik Orang Kepercayaan terbuka.", xpKazandi: "+{n} poin", rozetKazandi: "Lencana baru", seriArtti: "Beruntun: {n} hari",
  sonraki: "Kasus berikutnya", yeniden: "Ulangi", tekrar: "Main lagi", arsivBos: "Belum ada kasus yang selesai.", bonusAcik: "Berkas sampingan baru",
  ayarSes: "Suara", ayarMuzik: "Musik & hujan", ayarAz: "Gerakan dikurangi", ayarDil: "Bahasa", ayarSinirsiz: "Hapus batas harian", ayarSinirsizAlt: "Mainkan ceritanya sesukamu; rangkaian tetap dihitung per hari.",
  acik: "Nyala", kapali: "Mati", otomatik: "Otomatis", duraklatildi: "Dijeda", sayfa: "Halaman {a}/{b}",
  mozaik: "Mosaik Orang Kepercayaan", mozaikAlt: "{n}/60 keping terbuka", belgeler: "Dokumen", bilgiler: "Yang kita ketahui", belgeYok: "Belum ada dokumen.",
  suresiz: "Tidak ada pengatur waktu. Santai saja.",
  ipucuIfade: "Pernyataan ini tampak penting: {ad}", ipucuDelil: "Bukti ini tampak penting: kartu {no}", ipucuMasum: "{ad} tidak bersalah.", ipucuYok: "Tidak ada petunjuk lagi.",
  rutbeler: ["Magang", "Calon detektif", "Detektif", "Detektif senior", "Inspektur", "Inspektur kepala", "Legenda"],
  rutbeAcik: ["Meja magang", "Lampu meja", "Tanaman", "Papan kasus", "Kucing", "Gramofon", "Piala dan medali"],
  rozet: {
    ilk: ["Berkas pertama", "Selesaikan kasus pertamamu."], seri3: ["Tiga hari", "Selesaikan kasus 3 hari berturut-turut."], seri7: ["Satu minggu", "Capai beruntun 7 hari."], seri14: ["Dua minggu", "Capai beruntun 14 hari."], seri30: ["Satu bulan", "Capai beruntun 30 hari."],
    temiz: ["Tanpa cela", "Selesaikan kasus tanpa tuduhan salah dan tanpa petunjuk."], ipucusuz5: ["Mandiri", "Selesaikan total 5 kasus tanpa petunjuk."], hizli: ["Mata tajam", "Selesaikan kasus dalam waktu kurang dari 90 detik."],
    s1: ["Pelabuhan Berkabut", "Selesaikan Musim 1."], s2: ["Segel Biru", "Selesaikan Musim 2."], s3: ["Orang Kepercayaan", "Selesaikan Musim 3."],
    yan10: ["Pemburu berkas", "Selesaikan 10 berkas sampingan."], arsiv5: ["Arsiparis", "Mainkan ulang 5 kasus dari arsip."], yarim: ["Setengah jalan", "Buka 30 keping mosaik."], uc: ["Tiga jenis", "Selesaikan minimal satu kasus Pembohong, Alibi, dan Garis Waktu."]
  },
  tur: { A: "Pembohong", B: "Alibi", C: "Garis waktu" },
  turAlt: { A: "Siapa yang berbohong?", B: "Siapa, di ruangan mana?", C: "Siapa, sebelum siapa?" },
  A: {
    kural: {
      R1: "Pelaku berbohong; orang yang tidak bersalah selalu berkata jujur.",
      R2: "Tepat {k} orang berbohong, dan pelaku adalah salah satu pembohong.",
      R3: "Tepat {k} orang berbohong. Pelaku bukan pembohong: penipu ulung berkata jujur.",
      R4: "Pelaku berbohong. Beberapa orang tak bersalah mungkin juga berbohong, tetapi minimal satu orang berkata jujur."
    },
    st: {
      N0: ["Malam itu aku tidak ada di sana. Aku bukan pelakunya.", "Kamu salah paham. Bukan aku yang melakukannya.", "Sumpah, aku tidak terlibat sama sekali."],
      A: ["Itu {a}. Aku melihatnya di tempat kejadian.", "Menurutku {a} pelakunya.", "Kalau mataku tidak menipu, itu {a}."],
      N: ["{a} bukan pelakunya, aku tahu itu.", "{a} tidak mungkin melakukan ini.", "Kamu mengincar orang yang salah: {a} bukan pelakunya."],
      L: ["{a} berbohong. Kelihatan dari matanya.", "{a} tidak berkata jujur, pasti.", "{a} mengarang semuanya."],
      H: ["{a} jujur. Semua ucapannya bisa dipercaya.", "{a} berkata benar, percayalah.", "{a} tidak pernah berbohong."],
      E: ["Kalau bukan {a}, ya {b}. Tidak ada pilihan ketiga.", "Antara {a} atau {b} pelakunya.", "Jangan cari di luar {a} dan {b}."],
      S: ["{a} dan {b} di pihak yang sama: keduanya jujur atau keduanya berbohong.", "{a} dan {b} sama-sama berkata jujur atau sama-sama berbohong.", "{a} dan {b} punya cerita yang sama: keduanya jujur atau keduanya pembohong."],
      D: ["Tepat satu dari {a} dan {b} adalah pembohong.", "{a} dan {b} berlawanan: satu jujur, satu berbohong.", "{a} dan {b} tidak mungkin sama-sama berbohong atau sama-sama jujur."]
    },
    ob: {
      T: ["Puntung rokok baru di lantai: pelaku merokok.", "Pecahan kaca lensa: pelaku memakai kacamata.", "Serat topi di tirai: pelaku memakai topi.", "Benang syal di jendela: pelaku memakai syal."],
      F: ["Tidak ada bau asap di ruangan: pelaku tidak merokok.", "Seorang saksi melihat wajah pelaku dengan jelas: tanpa kacamata.", "Saksi: pelaku tidak memakai topi.", "Saksi: tidak ada apa-apa di leher pelaku, tanpa syal."]
    }
  },
  B: {
    kural: "Di setiap jeda waktu, tiap ruangan diisi tepat satu orang dan tidak ada yang masuk ke ruangan yang sama dua kali. Kematian terjadi sekitar {t} {r}: pelaku adalah orang yang ada di sana saat itu. Semua orang kecuali pelaku berkata jujur; pelaku berbohong.",
    koridor: "Urutan koridor", zaman: "Jeda waktu",
    claim: ["Sekitar {t} aku berada {r}.", "Dekat {t} aku berada {r}.", "Ada saksi bahwa aku berada {r} pada {t}."],
    claimD: ["Sekitar {t} aku berada {r}.", "Dekat {t} aku berada {r}.", "Sekitar {t} aku duduk {r}."],
    P: ["{t} · Catatan kamera: {a} terlihat {r}.", "{t} · Buku pintu: {a} berada {r}.", "{t} · Saksi: {a} berada {r}."],
    X: ["{t} · Penjaga pintu: {a} tidak berada {r}.", "{t} · Kamera: {a} tidak terlihat {r}.", "{t} · Saksi: {a} tidak berada {r}."],
    J: ["{t} · Suara dari balik dinding: {a} dan {b} berada di ruangan bersebelahan.", "{t} · Petugas: {a} dan {b} berada di ruangan yang berdampingan.", "{t} · Catatan: {a} dan {b} berada di ruangan yang berdekatan."],
    tabloIpucu: "Ketuk sel untuk memilih ruangan. Pelaku adalah orang yang berada di ruang kejadian saat kematian."
  },
  C: {
    kural: "Korban meninggal saat jam berhenti; sebelumnya, korban terakhir terdengar masih hidup lewat telepon. SATU-SATUNYA orang yang datang di antara telepon dan saat kematian adalah pelaku. Kunjungan tidak pernah tumpang tindih. Semua orang kecuali pelaku berkata jujur; pelaku berbohong.",
    etkP: "panggilan telepon", etkD: "saat kematian", etkSira: "Garis waktu", cizelgeBos: "Ketuk kejadian untuk mengurutkannya.", cizelgeTemizle: "Hapus", erken: "awal", gec: "akhir",
    B: ["{a} datang lebih dulu, {b} belakangan.", "Mula-mula {a}, lalu {b} masuk.", "{a} sudah ada sebelum {b} datang."],
    Bp: ["{a} datang sebelum telepon.", "{a} sudah tiba sebelum telepon berdering.", "Kunjungan {a} terjadi sebelum telepon."],
    pB: ["{a} datang setelah telepon.", "Setelah telepon berdering, {a} masuk.", "Kunjungan {a} terjadi setelah telepon."],
    Bd: ["{a} datang sebelum kematian.", "{a} sudah tiba sebelum jam berhenti.", "Kunjungan {a} terjadi sebelum saat kematian."],
    dB: ["{a} datang setelah kematian.", "Setelah jam berhenti, {a} datang: {a} menemukan jasadnya.", "Kunjungan {a} terjadi setelah saat kematian."],
    Z: ["{a} datang, dan tepat sesudahnya {b}: tidak ada siapa pun di antaranya.", "{a} dan {b} datang berurutan: {a} lebih dulu.", "Tepat setelah {a}, {b} masuk."],
    Zp: ["{a} datang, dan tepat sesudahnya telepon berdering.", "Begitu {a} datang, telepon pun terjadi.", "Setelah {a}, tanpa siapa pun di antaranya, telepon berdering."],
    pZ: ["Tepat setelah telepon, {a} datang.", "Begitu telepon berakhir, {a} masuk.", "Setelah telepon, yang pertama datang adalah {a}."],
    Zd: ["{a} datang, dan tepat sesudahnya jam berhenti.", "Begitu {a} datang, kematian terjadi.", "Setelah {a}, tanpa siapa pun di antaranya, kematian terjadi."],
    dZ: ["Begitu jam berhenti, {a} datang.", "Tepat setelah kematian, {a} masuk.", "Setelah kematian, yang pertama datang adalah {a}."],
    me: {
      B_a: ["Aku datang lebih dulu, {b} belakangan.", "Aku masuk; {b} datang kemudian.", "Aku sudah ada sebelum {b} datang."],
      B_b: ["{a} datang lebih dulu, aku belakangan.", "Mula-mula {a}, lalu aku masuk.", "{a} sudah ada; aku datang sesudahnya."],
      Z_a: ["Aku datang, dan tepat sesudahnya {b}: tidak ada siapa pun di antaranya.", "Aku keluar, {b} langsung masuk.", "{b} dan aku datang berurutan: aku lebih dulu."],
      Z_b: ["{a} datang, dan tepat sesudahnya aku: tidak ada siapa pun di antaranya.", "{a} keluar, aku langsung masuk.", "{a} dan aku datang berurutan: {a} lebih dulu."],
      Bp: ["Aku datang sebelum telepon.", "Aku sudah ada sebelum telepon berdering.", "Kunjunganku terjadi sebelum telepon."],
      pB: ["Aku datang setelah telepon.", "Setelah telepon berdering, aku masuk.", "Kunjunganku terjadi setelah telepon."],
      Bd: ["Aku datang sebelum kematian.", "Aku sudah ada sebelum jam berhenti.", "Kunjunganku terjadi sebelum saat kematian."],
      dB: ["Aku datang setelah kematian.", "Aku datang setelah jam berhenti.", "Kunjunganku terjadi setelah saat kematian."],
      Zp: ["Aku datang, dan tepat sesudahnya telepon berdering.", "Begitu aku datang, telepon pun terjadi.", "Setelah aku, tanpa siapa pun di antaranya, telepon berdering."],
      pZ: ["Tepat setelah telepon, aku datang.", "Begitu telepon berakhir, aku masuk.", "Setelah telepon, yang pertama datang adalah aku."],
      Zd: ["Aku datang, dan tepat sesudahnya jam berhenti.", "Begitu aku datang, kematian terjadi.", "Setelah aku, tanpa siapa pun di antaranya, kematian terjadi."],
      dZ: ["Begitu jam berhenti, aku datang.", "Tepat setelah kematian, aku masuk.", "Setelah kematian, yang pertama datang adalah aku."]
    },
    kaynak: ["Catatan pintu", "Buku penjaga", "Saksi"]
  },
  rozetBilgi: "Lencana: {a}/{b}",
  hedefGoster: "Siapa pelakunya?",
  ogretA: "Tips: ketuk seorang tersangka dan baca pernyataannya. Ingat aturannya: siapa yang berbohong, siapa yang jujur?",
  ogretB: "Tips: tandai ruangan di tabel pada tab Catatan. Siapa pun yang berada di ruang kejadian saat kematian adalah pelakunya.",
  ogretC: "Tips: urutkan kejadian di tab Catatan. Satu-satunya orang yang datang di antara telepon dan kematian adalah pelakunya.",
  ipucuAcik: "Petunjuk gratismu hari ini sudah siap.", ipucuUcretliNot: "Petunjuk gratis hari ini sudah dipakai. Setiap petunjuk baru memakan 1 bintang.",
  dilAd: "Bahasa Indonesia", delilTek: "Bukti", cizelge: "Urutan", odaHarf: "Ruangan", hucre: "Sel", kapaliBelge: "???", nehir: "Siapa ini?", zamanSn: "{n} dtk", ayarTamam: "Pengaturan disimpan.",
  kilitliVaka: "Kasus hari ini sudah selesai", arsivNot: "Memainkan ulang arsip tidak memengaruhi rangkaianmu.", sezonDevam: "Ceritanya berlanjut…", hikayeBitti: "Kamu menyelesaikan semua kasus dalam rantai.", ilkAcilis: "Selamat datang, detektif.",
  yerIn: "di «{r}»", dilSec: "Bahasa", demoBtn: "▶ Tonton demo", nasilBtn: "❓ Cara bermain", hikayeNot: "Cerita kasus belum diterjemahkan ke bahasa ini; ceritanya ditampilkan dalam bahasa Inggris.",
  harita: "Peta", sandik: "Peti", album: "Album", susler: "Aksesori", bilgi: "Kartu fakta", ogretmen: "Guru / orang tua", koleksiyon: "Koleksi",
  yer: {
    liman: ["Dermaga", "Gudang Bea Cukai", "Gubuk Nelayan", "Mercusuar", "Kantor Pelabuhan"], otel: ["Lobi", "Taman Musim Dingin", "Dapur", "Loteng", "Ruang Bawah Tanah"],
    tiyatro: ["Panggung", "Belakang Panggung", "Boks Balkon", "Ruang Kostum", "Basemen"], muze: ["Aula Patung", "Arsip", "Taman", "Lab Restorasi", "Brankas"],
    tren: ["Gerbong Makan", "Gerbong Tidur", "Lokomotif", "Gerbong Bagasi", "Gerbong Pos"], konak: ["Perpustakaan", "Ruang Tamu", "Rumah Kaca", "Gudang Anggur", "Ruang Kerja"],
    hastane: ["Bangsal", "Laboratorium", "Taman", "Apotek", "Ruang Direktur"], kabare: ["Bar", "Panggung", "Ruang Ganti", "Teras", "Ruang Kasir"],
    rasat: ["Kubah", "Perpustakaan", "Laboratorium", "Taman", "Gudang Bawah Tanah"], gemi: ["Dek", "Kabin", "Kamar Mesin", "Anjungan", "Palka"],
    carsi: ["Halaman Dalam", "Kedai Teh", "Toko Barang Antik", "Atap", "Gudang Bawah Tanah"], gazete: ["Ruang Redaksi", "Ruang Cetak", "Arsip", "Atap", "Ruang Editor"]
  },
  nh: {
    baslik: "Cara bermain", onceki: "Kembali", sonraki: "Lanjut", tamam: "Mengerti", izle: "▶ Tonton demo", sayfa: "{a} / {b}",
    s: [
      { b: "Tujuan", m: "Setiap hari ada satu kasus. Seseorang tewas dan <b>hanya satu</b> tersangka yang bersalah. Baca ucapan para tersangka, periksa bukti, dan tunjuk pelakunya.<br>Kasus-kasus membentuk sebuah <b>rantai</b>: menyelesaikan kasus hari ini membuat cerita berlanjut besok dan memperpanjang rangkaianmu. Kalau terlewat sehari, rangkaian putus, tetapi kasus yang sudah kamu selesaikan tetap tersimpan." },
      { b: "Tiga tab", m: "<b>Pernyataan</b> — ketuk seorang tersangka untuk membaca ucapannya. Pakai tombol tanda untuk menandainya <b>Pembohong?</b>, <b>Jujur?</b>, atau <b>Bebas</b>.<br><b>Bukti</b> — benda dan catatan yang selalu benar.<br><b>Catatan</b> — area kerjamu sendiri: daftar, tabel ruangan, atau garis waktu. Tidak ada yang diperiksa sampai kamu menuduh seseorang." },
      { b: "Kasus Pembohong", m: "Setiap kasus menampilkan <b>aturan</b> di bagian atas, misalnya «Pelaku berbohong; orang yang tidak bersalah selalu berkata jujur.» Ucapan pembohong salah, ucapan orang jujur benar.<br><b>Contoh.</b> Ayla: «Berk berbohong.» · Berk: «Bukan aku pelakunya.» · Cem: «Deniz jujur.» · Deniz: «Pelakunya Ayla atau Cem.»<br><b>1.</b> Hanya satu orang yang berbohong: dialah pelakunya.<br><b>2.</b> Kalau Berk berbohong, dialah pelakunya, dan Deniz pasti jujur. Tetapi Deniz bilang «Ayla atau Cem»: bertentangan! Jadi Berk jujur.<br><b>3.</b> Kalau Berk jujur, ucapan Ayla «Berk berbohong» salah: Ayla pembohong, jadi Ayla pelakunya. Ucapan Deniz pun cocok. Kasus selesai." },
      { b: "Kasus Alibi", m: "Pada kasus <b>alibi</b>, setiap tersangka menyebutkan di mana ia berada pada tiga waktu. Semua orang kecuali pelaku berkata jujur; pelaku berbohong tentang saat yang menentukan. Setiap ruangan diisi tepat satu orang pada tiap jeda waktu dan tidak ada yang masuk ke ruangan yang sama dua kali.<br><b>Contoh.</b> Ruangan: A Aula, B Ruang Kerja, C Taman. Kematian terjadi pukul 21:30 di B. Bukti: «21:00 · Ayla di Aula», «21:30 · Berk di Aula», «21:30 · Ayla di Taman».<br><b>1.</b> Pukul 21:30 Berk di Aula dan Ayla di Taman: satu-satunya orang yang bisa berada di B adalah Cem.<br><b>2.</b> Cem bilang «Pukul 21:30 aku di Taman», tetapi di sana ada Ayla (satu orang per ruangan): Cem berbohong. Pelakunya Cem." },
      { b: "Kasus Garis waktu", m: "Pada kasus <b>garis waktu</b>, korban terdengar masih hidup di telepon lalu meninggal. SATU-SATUNYA orang yang datang <b>di antara telepon dan kematian</b> adalah pelaku. Kunjungan tidak pernah tumpang tindih.<br><b>Contoh.</b> Bukti: «Berk datang sebelum telepon», «Tepat setelah telepon, Cem datang», «Ayla datang setelah kematian».<br><b>1.</b> Urutan: Berk · ☎ telepon · Cem · ☠ kematian · Ayla.<br><b>2.</b> Hanya Cem yang berada di antara telepon dan kematian: pelakunya Cem. Di tab Catatan kamu bisa menyusun kejadian dengan urutan ini." },
      { b: "Petunjuk, bintang, hadiah", m: "Setiap kasus memberi hingga <b>3 bintang</b>; setiap tuduhan salah dan setiap petunjuk berbayar memakan 1 bintang (minimal 1 selalu tersisa). Kamu punya satu petunjuk gratis per hari: petunjuk itu menunjuk pernyataan atau bukti penting, atau membebaskan orang yang tak bersalah.<br>Setiap kasus cerita yang kamu selesaikan membuka satu keping baru <b>mosaik Orang Kepercayaan</b>. Poin, pangkat, lencana, peta, peti bintang, album, dan aksesori juga datang dari sana." },
      { b: "Kesalahan umum", m: "• Percaya pada pernyataan tanpa membaca aturan.<br>• Lupa bahwa pada beberapa aturan pelaku bisa berkata jujur («penipu ulung»).<br>• Menuduh sebelum menguji semua pernyataan.<br>• Pada alibi: lupa bahwa satu ruangan hanya berisi satu orang pada satu waktu.<br>• Pada garis waktu: lupa bahwa telepon dan kematian adalah kejadian yang harus ditempatkan dalam urutan.<br>Tuduhan salah tidak mengakhiri kasus: tersangka dibebaskan dan kamu lanjut; hanya memakan satu bintang." }
    ]
  },
  demo: {
    oner: { b: "Mau demo singkat?", m: "Sang detektif menyelesaikan satu kasus sendiri dan menjelaskan alasan tiap langkah. Sekitar satu menit.", izle: "▶ Tonton demo", atla: "Nanti saja" },
    baslik: "Kasus demo: Dermaga kecil", atla: "Lewati ▶▶", tekrar: "↻ Tonton lagi", bitir: "Mulai bermain", izliyor: "Demo berjalan — kamu tidak perlu menyentuh apa pun",
    adlar: ["Ayla", "Berk", "Cem", "Deniz"], roller: ["Nelayan", "Penjaga Mercusuar", "Awak Dek", "Kuli Angkut"], kurban: "Kapten Rey|kepala dermaga", itiraf: "Ayla tahu sang kapten sudah melihat muatan selundupannya, lalu mendorongnya dari dermaga.", kanca: "Kasus demo: tidak ada yang ditulis ke kemajuan aslimu.",
    d: [
      "Selamat datang! Ayo selesaikan kasus kecil bersama. Sang detektif akan mengetuk sendiri; kamu cukup menonton dan belajar.",
      "Pertama, aturannya: pelaku berbohong dan semua orang lain berkata jujur. Jadi tepat satu orang yang berbohong.",
      "Ayla berkata: «Berk berbohong.» Kita ingat itu dulu.",
      "Berk berkata: «Bukan aku pelakunya.»",
      "Deniz berkata: «Pelakunya Ayla atau Cem.»",
      "Mari uji satu gagasan: misalkan Berk pembohong. Maka Berk pelakunya dan Deniz jujur. Tetapi Deniz bilang pelakunya Ayla atau Cem, bukan Berk. Bertentangan!",
      "Jadi Berk bukan pembohong. Kita tandai dia «Jujur».",
      "Kalau Berk jujur, ucapan Ayla «Berk berbohong» salah. Siapa pun yang berkata salah adalah pembohong, dan pembohong adalah pelaku.",
      "Kita tandai Ayla sebagai «Pembohong».",
      "Mari periksa lagi dengan Deniz: «Ayla atau Cem» benar, karena pelakunya Ayla. Semuanya cocok.",
      "Semuanya cocok, jadi kita tuduh Ayla. Menuduhlah hanya saat kamu yakin: tuduhan salah memakan satu bintang.",
      "Ya, tangkap!",
      "Kasus selesai! Begitulah cara kerja kasus Pembohong. Kasus Alibi dan Garis waktu dijelaskan di «Cara bermain»."
    ]
  },
  bal: {
    kural: "Ini aturan kasusnya. Semuanya bergantung padanya.", sup: "Ketuk seorang tersangka untuk mendengar pernyataannya.", sek: "Pindah tab untuk melihat bukti dan catatanmu.",
    isaret: "Tandai pendapatmu: Pembohong?, Jujur?, atau Bebas.", sucla: "Yakin? Ketuk TUDUH. Tuduhan salah memakan satu bintang.", ip: "Buntu? Satu petunjuk per hari gratis.", tamam: "Mengerti", sonraki: "Lanjut"
  },
  ck: {
    maskotAd: "Dedo",
    tema0: "Pelabuhan Berkabut", tema1: "Segel Biru", tema2: "Orang Kepercayaan",
    setA: "Mosaik Orang Kepercayaan", setB: "Lokasi", setC: "Tas bukti",
    mozParca: "Keping mosaik {n}",
    mek: { liman: "Pelabuhan", otel: "Hotel", tiyatro: "Teater", muze: "Museum", tren: "Kereta malam", konak: "Rumah besar", hastane: "Rumah sakit", kabare: "Kabaret", rasat: "Observatorium", gemi: "Kapal", carsi: "Pasar", gazete: "Surat kabar" },
    kan: { sigara: "Puntung rokok", gozluk: "Pecahan lensa kacamata", sapka: "Serat topi", atki: "Benang syal", telefon: "Telepon berdering", saat: "Jam yang berhenti", anahtar: "Kunci tua", defter: "Buku besar tersegel" },
    yuvaSapka: "Topi", yuvaGozluk: "Kacamata", yuvaAtki: "Syal", yuvaEl: "Tangan",
    sus: { fotr: "Topi fedora", kasket: "Topi pet", gozluk: "Kacamata bulat", atki: "Syal merah", buyutec: "Kaca pembesar", defter: "Buku catatan" },
    rozetBilgi: "Kamu mendapat lencana ini dengan menyelesaikan kasus.",
    kart: {
      A: { b: "Logika pembohong", m: "Jika aturan berbunyi «tepat satu orang berbohong», uji setiap pernyataan dengan «bagaimana kalau ini benar?». Jika menimbulkan pertentangan, pernyataan itu bohong.", q: "Menurut aturan, hanya pelaku yang berbohong. Seseorang bilang «pelakunya aku», tetapi ucapannya bertentangan dengan pernyataan benar lainnya. Apa kesimpulannya?", o: ["Ucapannya benar", "Ucapannya bohong; pembohong adalah pelaku", "Aturannya salah"] },
      B: { b: "Tabel alibi", m: "Setiap ruangan diisi tepat satu orang pada tiap jeda waktu. Begitu satu sel diketahui, pilihan lain di baris dan kolom yang sama tercoret.", q: "Pukul 21:30 Berk di Aula dan Ayla di Taman. Siapa yang mungkin berada di Ruang Kerja?", o: ["Berk", "Ayla", "Orang yang tersisa"] },
      C: { b: "Garis waktu", m: "Saat mengurutkan kejadian, «tepat sesudahnya» berarti tidak ada siapa pun di antaranya.", q: "Telepon berdering, tepat sesudahnya Cem datang, lalu kematian terjadi. Siapa yang berada di antara telepon dan kematian?", o: ["Cem", "Yang datang sebelum Cem", "Yang datang setelah kematian"] },
      celiski: { b: "Pertentangan", m: "Jika dua pernyataan tidak bisa benar bersamaan, setidaknya satu bohong. Menemukan pertentangan adalah jalan terpendek menuju pembohong.", q: "Bisakah «Berk jujur» dan «Berk berbohong» sama-sama benar sekaligus?", o: ["Ya", "Tidak", "Kadang-kadang"] },
      eleme: { b: "Eliminasi", m: "Coret orang yang pasti tidak bersalah; makin sedikit pilihan, makin jelas jawabannya.", q: "Kamu sudah pasti membebaskan tiga dari empat tersangka. Apa yang kamu lakukan?", o: ["Mengacak semuanya lagi", "Menuduh orang yang tersisa", "Menyerah pada kasus ini"] },
      defter: { b: "Mencatat", m: "Menuliskan apa yang kamu tahu melegakan pikiran. Kasus sulit hanyalah jumlah dari catatan-catatan kecil.", q: "Untuk apa tab Catatan?", o: ["Merapikan catatanku sendiri", "Menemukan hasil secara otomatis", "Mendapat poin"] },
      delil: { b: "Bukti dan pernyataan", m: "Bukti selalu benar; pernyataan bergantung pada aturan. Mulailah dari bukti, lalu lanjut ke pernyataan.", q: "Mana yang selalu benar?", o: ["Setiap pernyataan", "Bukti", "Ucapan pelaku"] },
      kontrol: { b: "Periksa dua kali", m: "Setelah sampai pada kesimpulan, baca ulang semua pernyataan sesuai kesimpulan itu. Jika satu saja tidak cocok, pikirkan lagi.", q: "Apa yang harus kamu lakukan setelah menemukan pelakumu?", o: ["Langsung menuduh", "Memeriksa bahwa semua pernyataan cocok", "Mengambil satu petunjuk lagi"] },
      sabir: { b: "Sabar", m: "Tuduhan salah tidak mengakhiri permainan, tetapi memakan bintang. Daripada terburu-buru, periksa sekali lagi.", q: "Apa yang terjadi setelah tuduhan salah?", o: ["Kasus berakhir", "Tersangka dibebaskan dan 1 bintang hilang", "Tidak ada apa-apa"] }
    }
  }
};

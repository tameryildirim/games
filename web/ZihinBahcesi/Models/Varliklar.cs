using System.ComponentModel.DataAnnotations;

namespace ZihinBahcesi.Models;

public enum Seviye { Basit = 0, Orta = 1, Gelismis = 2 }

public class Oyun
{
    public int Id { get; set; }
    [Required, StringLength(60), RegularExpression("^[a-z0-9-]+$", ErrorMessage = "Yalnızca küçük harf, rakam ve tire.")]
    public string Slug { get; set; } = "";
    [Required, StringLength(80)] public string Ad { get; set; } = "";
    [Required, StringLength(80)] public string Tur { get; set; } = "";
    [Required, StringLength(600)] public string Ozet { get; set; } = "";
    public Seviye Seviye { get; set; } = Seviye.Basit;
    [StringLength(7), RegularExpression("^#[0-9a-fA-F]{6}$", ErrorMessage = "#rrggbb biçiminde olmalı.")]
    public string Renk { get; set; } = "#1f3a6b";
    [StringLength(200)] public string Resim { get; set; } = "";
    /// <summary>Oyunun giriş adresi (site köküne göre), örn. fener-adasi/index.html veya tam adres.</summary>
    [Required, StringLength(300)] public string Yol { get; set; } = "";
    [StringLength(10)] public string Yas { get; set; } = "11+";
    public string Ozellikler { get; set; } = "";
    [Range(0, 3)] public int Mantik { get; set; }
    [Range(0, 3)] public int Planlama { get; set; }
    [Range(0, 3)] public int Uzamsal { get; set; }
    [Range(0, 3)] public int Oruntu { get; set; }
    [Range(0, 3)] public int Sabir { get; set; }
    public int Sira { get; set; }
    public bool Yayinda { get; set; } = true;

    public IEnumerable<string> OzellikListesi => Ozellikler.Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
    public IEnumerable<(string anahtar, string ad, int puan)> Beceriler => new[]
    {
        ("mantik", "Mantık", Mantik), ("planlama", "Planlama", Planlama), ("uzamsal", "Uzamsal", Uzamsal),
        ("oruntu", "Örüntü", Oruntu), ("sabir", "Sabır", Sabir)
    };
}

public class Ziyaretci
{
    public int Id { get; set; }
    [StringLength(40)] public string Kimlik { get; set; } = "";
    [StringLength(64)] public string? Ip { get; set; }
    [StringLength(400)] public string? UserAgent { get; set; }
    [StringLength(40)] public string? Tarayici { get; set; }
    [StringLength(40)] public string? Isletim { get; set; }
    [StringLength(20)] public string? Cihaz { get; set; }
    [StringLength(20)] public string? Dil { get; set; }
    public int? EkranGenislik { get; set; }
    public int? EkranYukseklik { get; set; }
    [StringLength(60)] public string? ZamanDilimi { get; set; }
    [StringLength(400)] public string? IlkReferrer { get; set; }
    [StringLength(100)] public string? UtmKaynak { get; set; }
    [StringLength(100)] public string? UtmOrtam { get; set; }
    [StringLength(100)] public string? UtmKampanya { get; set; }
    public DateTime IlkZiyaret { get; set; }
    public DateTime SonZiyaret { get; set; }
    public int SayfaSayisi { get; set; }
    public int OturumSayisi { get; set; }
    public bool Bot { get; set; }
    public List<SayfaGoruntuleme> Goruntulemeler { get; set; } = new();
    public List<OyunTiklama> Tiklamalar { get; set; } = new();
}

public class SayfaGoruntuleme
{
    public long Id { get; set; }
    public int? ZiyaretciId { get; set; }
    public Ziyaretci? Ziyaretci { get; set; }
    [StringLength(300)] public string Yol { get; set; } = "/";
    [StringLength(300)] public string? Sorgu { get; set; }
    [StringLength(400)] public string? Referrer { get; set; }
    public DateTime Tarih { get; set; }
    public bool Anonim { get; set; }
    [StringLength(64)] public string? Ip { get; set; }
    [StringLength(20)] public string? Cihaz { get; set; }
    [StringLength(40)] public string? Tarayici { get; set; }
    [StringLength(20)] public string? Dil { get; set; }
    public bool Bot { get; set; }
}

public class OyunTiklama
{
    public long Id { get; set; }
    public int OyunId { get; set; }
    public Oyun? Oyun { get; set; }
    public int? ZiyaretciId { get; set; }
    public Ziyaretci? Ziyaretci { get; set; }
    public DateTime Tarih { get; set; }
    public bool Anonim { get; set; }
    public bool Bot { get; set; }
}

public class Mesaj
{
    public int Id { get; set; }
    [Required(ErrorMessage = "Adınızı yazın."), StringLength(80)] public string Ad { get; set; } = "";
    [Required(ErrorMessage = "E-posta adresinizi yazın."), EmailAddress(ErrorMessage = "Geçerli bir e-posta yazın."), StringLength(160)]
    public string Eposta { get; set; } = "";
    [StringLength(30)] public string? Rol { get; set; }
    [Required(ErrorMessage = "Mesajınızı yazın."), StringLength(3000, MinimumLength = 5, ErrorMessage = "Mesaj 5-3000 karakter olmalı.")]
    public string Metin { get; set; } = "";
    public DateTime Tarih { get; set; }
    public bool Okundu { get; set; }
    [StringLength(64)] public string? Ip { get; set; }
    public int? ZiyaretciId { get; set; }
}

public class Yonetici
{
    public int Id { get; set; }
    [Required, StringLength(40)] public string KullaniciAdi { get; set; } = "";
    public string ParolaHash { get; set; } = "";
    public DateTime? SonGiris { get; set; }
    public bool SifreDegistirmeli { get; set; }
}

public class Ayar
{
    [Key, StringLength(60)] public string Anahtar { get; set; } = "";
    public string Deger { get; set; } = "";
}

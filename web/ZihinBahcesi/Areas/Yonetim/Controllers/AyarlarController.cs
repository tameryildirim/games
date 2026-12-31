using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;
using ZihinBahcesi.Models;
using ZihinBahcesi.Services;

namespace ZihinBahcesi.Areas.Yonetim.Controllers;

[Route("yonetim/ayarlar")]
public class AyarlarController(AppDb db, AyarServisi ayar) : TemelController
{
    [HttpGet("")]
    public async Task<IActionResult> Index(bool parolaDegistir = false)
    {
        ViewBag.ParolaZorunlu = parolaDegistir;
        ViewBag.Kayitlar = new[] { ("Ziyaretçi", await db.Ziyaretciler.CountAsync()), ("Sayfa görüntüleme", await db.Goruntulemeler.CountAsync()), ("Oyun tıklaması", await db.Tiklamalar.CountAsync()) };
        return View(ayar.Hepsi());
    }

    [HttpPost("kaydet")]
    public async Task<IActionResult> Kaydet(string siteBasligi, string siteAciklamasi, int saklamaGunu, string? iletisimEposta, bool ipAnonimlestir, bool takipAcik)
    {
        await ayar.KaydetAsync(db, new Dictionary<string, string>
        {
            ["SiteBasligi"] = string.IsNullOrWhiteSpace(siteBasligi) ? "Zihin Bahçesi" : siteBasligi.Trim(),
            ["SiteAciklamasi"] = (siteAciklamasi ?? "").Trim(),
            ["SaklamaGunu"] = Math.Clamp(saklamaGunu, 0, 3650).ToString(),
            ["IletisimEposta"] = (iletisimEposta ?? "").Trim(),
            ["IpAnonimlestir"] = ipAnonimlestir ? "1" : "0",
            ["TakipAcik"] = takipAcik ? "1" : "0",
        });
        TempData["Bilgi"] = "Ayarlar kaydedildi.";
        return Redirect("/yonetim/ayarlar");
    }

    [HttpPost("parola")]
    public async Task<IActionResult> Parola(string mevcut, string yeni, string tekrar)
    {
        var y = await db.Yoneticiler.FirstOrDefaultAsync(x => x.KullaniciAdi == User.Identity!.Name);
        var h = new PasswordHasher<Yonetici>();
        if (y == null || h.VerifyHashedPassword(y, y.ParolaHash, mevcut ?? "") == PasswordVerificationResult.Failed) TempData["Hata"] = "Mevcut parola hatalı.";
        else if (string.IsNullOrEmpty(yeni) || yeni.Length < 10) TempData["Hata"] = "Yeni parola en az 10 karakter olmalı.";
        else if (yeni != tekrar) TempData["Hata"] = "Yeni parolalar eşleşmiyor.";
        else if (yeni == mevcut) TempData["Hata"] = "Yeni parola eskisiyle aynı olamaz.";
        else
        {
            y.ParolaHash = h.HashPassword(y, yeni);
            y.SifreDegistirmeli = false;
            await db.SaveChangesAsync();
            TempData["Bilgi"] = "Parola değiştirildi.";
        }
        return Redirect("/yonetim/ayarlar");
    }

    [HttpPost("temizle")]
    public async Task<IActionResult> Temizle()
    {
        var n = await TemizlikServisi.Calistir(db, ayar.Sayi("SaklamaGunu", 365));
        TempData["Bilgi"] = $"{n} eski kayıt silindi.";
        return Redirect("/yonetim/ayarlar");
    }
}

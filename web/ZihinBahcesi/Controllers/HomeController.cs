using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;
using ZihinBahcesi.Models;
using ZihinBahcesi.Services;

namespace ZihinBahcesi.Controllers;

public class HomeController(AppDb db, TakipServisi takip) : Controller
{
    [HttpGet("/")]
    public async Task<IActionResult> Index()
    {
        var oyunlar = await db.Oyunlar.AsNoTracking().Where(o => o.Yayinda).OrderBy(o => o.Sira).ThenBy(o => o.Id).ToListAsync();
        ViewBag.Mesaj = TempData["Mesaj"];
        return View(oyunlar);
    }

    [HttpGet("/gizlilik")]
    public IActionResult Gizlilik() => View();

    [HttpPost("/iletisim"), ValidateAntiForgeryToken]
    public async Task<IActionResult> Iletisim([Bind("Ad,Eposta,Rol,Metin")] Mesaj m, [FromForm] string? web)
    {
        // bal küpü: bot alanı doluysa sessizce başarılı göster
        if (!string.IsNullOrEmpty(web)) { TempData["Mesaj"] = "Mesajınız alındı, teşekkürler."; return Redirect("/#iletisim"); }
        if (!ModelState.IsValid)
        {
            TempData["Hata"] = string.Join(" ", ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage));
            return Redirect("/#iletisim");
        }
        var z = await takip.ZiyaretciAlAsync(HttpContext, olustur: false);
        m.Tarih = DateTime.UtcNow;
        m.Ip = takip.Ip(HttpContext, false);
        m.ZiyaretciId = z?.Id;
        m.Rol = TakipServisi.Kes(m.Rol, 30);
        db.Mesajlar.Add(m);
        await db.SaveChangesAsync();
        TempData["Mesaj"] = "Mesajınız alındı, teşekkürler. En kısa sürede dönüş yapacağız.";
        return Redirect("/#iletisim");
    }

    [HttpGet("/hata")]
    public IActionResult Hata(int? kod) => View(kod ?? 500);

    [HttpGet("/saglik")]
    public IActionResult Saglik() => Content("ok");
}

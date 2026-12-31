using System.Collections.Concurrent;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;
using ZihinBahcesi.Models;

namespace ZihinBahcesi.Areas.Yonetim.Controllers;

[Area("Yonetim")]
public class HesapController(AppDb db) : Controller
{
    static readonly ConcurrentDictionary<string, (int sayi, DateTime ilk)> Denemeler = new();
    const int Sinir = 5;
    static readonly TimeSpan Pencere = TimeSpan.FromMinutes(15);

    [HttpGet("/yonetim/giris"), AllowAnonymous]
    public IActionResult Giris(string? donus) => User.Identity?.IsAuthenticated == true ? Redirect("/yonetim") : View(model: donus);

    [HttpPost("/yonetim/giris"), AllowAnonymous]
    public async Task<IActionResult> Giris(string kullanici, string parola, string? donus)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "?";
        if (Denemeler.TryGetValue(ip, out var d) && DateTime.UtcNow - d.ilk < Pencere && d.sayi >= Sinir)
        {
            ViewBag.Hata = "Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.";
            return View(model: donus);
        }
        var y = await db.Yoneticiler.FirstOrDefaultAsync(x => x.KullaniciAdi == (kullanici ?? "").Trim());
        var hasher = new PasswordHasher<Yonetici>();
        var tamam = false;
        if (y != null && !string.IsNullOrEmpty(parola))
        {
            var r = hasher.VerifyHashedPassword(y, y.ParolaHash, parola);
            tamam = r != PasswordVerificationResult.Failed;
            if (r == PasswordVerificationResult.SuccessRehashNeeded) y.ParolaHash = hasher.HashPassword(y, parola);
        }
        else hasher.HashPassword(new Yonetici(), "zamanlama-esitleme"); // kullanıcı yoksa da benzer süre
        if (!tamam)
        {
            Denemeler.AddOrUpdate(ip, (1, DateTime.UtcNow), (_, e) => DateTime.UtcNow - e.ilk > Pencere ? (1, DateTime.UtcNow) : (e.sayi + 1, e.ilk));
            ViewBag.Hata = "Kullanıcı adı ya da parola hatalı.";
            return View(model: donus);
        }
        Denemeler.TryRemove(ip, out _);
        y!.SonGiris = DateTime.UtcNow;
        await db.SaveChangesAsync();
        var kimlik = new ClaimsIdentity(new[] { new Claim(ClaimTypes.Name, y.KullaniciAdi), new Claim(ClaimTypes.NameIdentifier, y.Id.ToString()) }, CookieAuthenticationDefaults.AuthenticationScheme);
        await HttpContext.SignInAsync(new ClaimsPrincipal(kimlik), new AuthenticationProperties { IsPersistent = false });
        if (y.SifreDegistirmeli) return Redirect("/yonetim/ayarlar?parolaDegistir=1");
        return !string.IsNullOrEmpty(donus) && Url.IsLocalUrl(donus) ? Redirect(donus) : Redirect("/yonetim");
    }

    [HttpPost("/yonetim/cikis"), Authorize]
    public async Task<IActionResult> Cikis()
    {
        await HttpContext.SignOutAsync();
        return Redirect("/yonetim/giris");
    }
}

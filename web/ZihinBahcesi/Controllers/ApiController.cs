using Microsoft.AspNetCore.Mvc;
using ZihinBahcesi.Data;
using ZihinBahcesi.Services;

namespace ZihinBahcesi.Controllers;

[Route("api")]
public class ApiController(AppDb db, TakipServisi takip) : Controller
{
    public record OnayIstek(bool Kabul);
    public record EkranIstek(int? G, int? Y, string? Zd);

    /// <summary>Çerez tercihi: kabul/ret. Reddedilirse ziyaretçi çerezi silinir.</summary>
    [HttpPost("onay"), IgnoreAntiforgeryToken]
    public IActionResult Onay([FromBody] OnayIstek i)
    {
        var secenek = new CookieOptions { Expires = DateTimeOffset.UtcNow.AddMonths(6), SameSite = SameSiteMode.Lax, Secure = Request.IsHttps, IsEssential = true };
        Response.Cookies.Append(TakipServisi.OnayCerezi, i.Kabul ? "1" : "0", secenek);
        if (!i.Kabul) Response.Cookies.Delete(TakipServisi.KimlikCerezi);
        return Ok();
    }

    /// <summary>Tarayıcı bilgisi (ekran boyutu, saat dilimi) — yalnız onay verilmişse saklanır.</summary>
    [HttpPost("ekran"), IgnoreAntiforgeryToken]
    public async Task<IActionResult> Ekran([FromBody] EkranIstek i)
    {
        var z = await takip.ZiyaretciAlAsync(HttpContext, olustur: false);
        if (z == null) return NoContent();
        if (i.G is > 0 and < 20000) z.EkranGenislik = i.G;
        if (i.Y is > 0 and < 20000) z.EkranYukseklik = i.Y;
        z.ZamanDilimi = TakipServisi.Kes(i.Zd, 60);
        await db.SaveChangesAsync();
        return NoContent();
    }
}

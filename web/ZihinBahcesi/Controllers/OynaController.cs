using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;
using ZihinBahcesi.Services;

namespace ZihinBahcesi.Controllers;

public class OynaController(AppDb db, TakipServisi takip) : Controller
{
    /// <summary>"Oyna" düğmesi: tıklamayı kaydeder, oyuna yönlendirir.</summary>
    [HttpGet("/oyna/{slug}")]
    public async Task<IActionResult> Git(string slug)
    {
        var o = await db.Oyunlar.FirstOrDefaultAsync(x => x.Slug == slug && x.Yayinda);
        if (o == null) return NotFound();
        await takip.OyunTiklamaAsync(HttpContext, o);
        var yol = o.Yol.StartsWith("http://") || o.Yol.StartsWith("https://") ? o.Yol : "/" + o.Yol.TrimStart('/');
        return Redirect(yol);
    }
}

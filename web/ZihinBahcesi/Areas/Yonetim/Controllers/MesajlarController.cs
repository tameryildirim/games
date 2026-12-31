using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;

namespace ZihinBahcesi.Areas.Yonetim.Controllers;

[Route("yonetim/mesajlar")]
public class MesajlarController(AppDb db) : TemelController
{
    [HttpGet("")]
    public async Task<IActionResult> Index(bool okunmamis = false)
    {
        var s = db.Mesajlar.AsNoTracking().AsQueryable();
        if (okunmamis) s = s.Where(m => !m.Okundu);
        ViewBag.Okunmamis = okunmamis;
        return View(await s.OrderByDescending(m => m.Id).Take(500).ToListAsync());
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Detay(int id)
    {
        var m = await db.Mesajlar.FindAsync(id);
        if (m == null) return NotFound();
        if (!m.Okundu) { m.Okundu = true; await db.SaveChangesAsync(); }
        return View(m);
    }

    [HttpPost("{id:int}/okunmadi")]
    public async Task<IActionResult> Okunmadi(int id)
    {
        var m = await db.Mesajlar.FindAsync(id);
        if (m != null) { m.Okundu = false; await db.SaveChangesAsync(); }
        return Redirect("/yonetim/mesajlar");
    }

    [HttpPost("{id:int}/sil")]
    public async Task<IActionResult> Sil(int id)
    {
        var m = await db.Mesajlar.FindAsync(id);
        if (m != null) { db.Mesajlar.Remove(m); await db.SaveChangesAsync(); TempData["Bilgi"] = "Mesaj silindi."; }
        return Redirect("/yonetim/mesajlar");
    }
}

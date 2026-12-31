using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;
using ZihinBahcesi.Models;

namespace ZihinBahcesi.Areas.Yonetim.Controllers;

[Route("yonetim/oyunlar")]
public class OyunlarController(AppDb db, IWebHostEnvironment env) : TemelController
{
    static readonly string[] ResimUzantilari = [".webp", ".png", ".jpg", ".jpeg"];

    [HttpGet("")]
    public async Task<IActionResult> Index()
    {
        ViewBag.Tiklama = await db.Tiklamalar.GroupBy(t => t.OyunId).Select(g => new { g.Key, N = g.Count() }).ToDictionaryAsync(x => x.Key, x => x.N);
        return View(await db.Oyunlar.AsNoTracking().OrderBy(o => o.Seviye).ThenBy(o => o.Sira).ToListAsync());
    }

    [HttpGet("yeni")]
    public async Task<IActionResult> Yeni() => View("Duzenle", new Oyun { Sira = (await db.Oyunlar.MaxAsync(o => (int?)o.Sira) ?? 0) + 1 });

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Duzenle(int id)
    {
        var o = await db.Oyunlar.FindAsync(id);
        return o == null ? NotFound() : View(o);
    }

    [HttpPost("kaydet")]
    public async Task<IActionResult> Kaydet(Oyun m, IFormFile? resimDosya)
    {
        if (await db.Oyunlar.AnyAsync(o => o.Slug == m.Slug && o.Id != m.Id)) ModelState.AddModelError(nameof(m.Slug), "Bu kısa ad başka bir oyunda kullanılıyor.");
        if (!string.IsNullOrWhiteSpace(m.Yol) && !(m.Yol.StartsWith("http://") || m.Yol.StartsWith("https://")) && m.Yol.Contains(".."))
            ModelState.AddModelError(nameof(m.Yol), "Yol '..' içeremez.");
        if (!string.IsNullOrWhiteSpace(m.Yol) && (m.Yol.StartsWith("javascript:", StringComparison.OrdinalIgnoreCase) || m.Yol.StartsWith("data:", StringComparison.OrdinalIgnoreCase)))
            ModelState.AddModelError(nameof(m.Yol), "Geçersiz adres.");
        if (resimDosya is { Length: > 0 })
        {
            var uz = Path.GetExtension(resimDosya.FileName).ToLowerInvariant();
            if (!ResimUzantilari.Contains(uz)) ModelState.AddModelError("", "Resim .webp, .png veya .jpg olmalı.");
            else if (resimDosya.Length > 3_000_000) ModelState.AddModelError("", "Resim 3 MB'tan büyük olamaz.");
            else
            {
                var ad = $"{m.Slug}{uz}";
                await using var f = System.IO.File.Create(Path.Combine(env.WebRootPath, "img", ad));
                await resimDosya.CopyToAsync(f);
                m.Resim = "/img/" + ad;
            }
        }
        if (!ModelState.IsValid) return View("Duzenle", m);
        m.Ozellikler = (m.Ozellikler ?? "").Replace("\r", "");
        if (m.Id == 0) db.Oyunlar.Add(m);
        else
        {
            var o = await db.Oyunlar.FindAsync(m.Id);
            if (o == null) return NotFound();
            db.Entry(o).CurrentValues.SetValues(m);
        }
        await db.SaveChangesAsync();
        TempData["Bilgi"] = $"“{m.Ad}” kaydedildi.";
        return Redirect("/yonetim/oyunlar");
    }

    [HttpPost("{id:int}/yayin")]
    public async Task<IActionResult> Yayin(int id)
    {
        var o = await db.Oyunlar.FindAsync(id);
        if (o != null) { o.Yayinda = !o.Yayinda; await db.SaveChangesAsync(); TempData["Bilgi"] = $"“{o.Ad}” {(o.Yayinda ? "yayına alındı" : "yayından kaldırıldı")}."; }
        return Redirect("/yonetim/oyunlar");
    }

    [HttpPost("{id:int}/sil")]
    public async Task<IActionResult> Sil(int id)
    {
        var o = await db.Oyunlar.FindAsync(id);
        if (o != null) { db.Oyunlar.Remove(o); await db.SaveChangesAsync(); TempData["Bilgi"] = $"“{o.Ad}” silindi (oyun dosyaları diskte durur)."; }
        return Redirect("/yonetim/oyunlar");
    }
}

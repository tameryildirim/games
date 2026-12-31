using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;
using ZihinBahcesi.Models;
using ZihinBahcesi.Services;

namespace ZihinBahcesi.Areas.Yonetim.Controllers;

public class ZiyaretciListe
{
    public List<Ziyaretci> Satirlar { get; set; } = new();
    public int Sayfa { get; set; } = 1;
    public int SayfaSayisi { get; set; } = 1;
    public int Toplam { get; set; }
    public string? Q { get; set; }
    public string? Cihaz { get; set; }
    public bool Bot { get; set; }
}

[Route("yonetim/ziyaretciler")]
public class ZiyaretcilerController(AppDb db) : TemelController
{
    const int Boyut = 25;

    IQueryable<Ziyaretci> Sorgu(string? q, string? cihaz, bool bot)
    {
        var s = db.Ziyaretciler.AsNoTracking().AsQueryable();
        if (!bot) s = s.Where(z => !z.Bot);
        if (!string.IsNullOrWhiteSpace(cihaz)) s = s.Where(z => z.Cihaz == cihaz);
        if (!string.IsNullOrWhiteSpace(q))
        {
            q = q.Trim();
            s = s.Where(z => (z.Ip != null && z.Ip.Contains(q)) || (z.UserAgent != null && z.UserAgent.Contains(q)) || (z.IlkReferrer != null && z.IlkReferrer.Contains(q)) ||
                             (z.Dil != null && z.Dil.Contains(q)) || (z.Tarayici != null && z.Tarayici.Contains(q)) || (z.Isletim != null && z.Isletim.Contains(q)) || (z.UtmKaynak != null && z.UtmKaynak.Contains(q)));
        }
        return s;
    }

    [HttpGet("")]
    public async Task<IActionResult> Index(string? q, string? cihaz, bool bot = false, int sayfa = 1)
    {
        var s = Sorgu(q, cihaz, bot);
        var toplam = await s.CountAsync();
        var sayfaSayisi = Math.Max(1, (int)Math.Ceiling(toplam / (double)Boyut));
        sayfa = Math.Clamp(sayfa, 1, sayfaSayisi);
        var satirlar = await s.OrderByDescending(z => z.SonZiyaret).Skip((sayfa - 1) * Boyut).Take(Boyut).ToListAsync();
        return View(new ZiyaretciListe { Satirlar = satirlar, Sayfa = sayfa, SayfaSayisi = sayfaSayisi, Toplam = toplam, Q = q, Cihaz = cihaz, Bot = bot });
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> Detay(int id)
    {
        var z = await db.Ziyaretciler.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        if (z == null) return NotFound();
        ViewBag.Goruntulemeler = await db.Goruntulemeler.AsNoTracking().Where(g => g.ZiyaretciId == id).OrderByDescending(g => g.Id).Take(200).ToListAsync();
        ViewBag.Tiklamalar = await db.Tiklamalar.AsNoTracking().Include(t => t.Oyun).Where(t => t.ZiyaretciId == id).OrderByDescending(t => t.Id).Take(100).ToListAsync();
        ViewBag.Mesajlar = await db.Mesajlar.AsNoTracking().Where(t => t.ZiyaretciId == id).OrderByDescending(t => t.Id).ToListAsync();
        return View(z);
    }

    [HttpPost("{id:int}/sil")]
    public async Task<IActionResult> Sil(int id)
    {
        var z = await db.Ziyaretciler.FindAsync(id);
        if (z != null) { db.Ziyaretciler.Remove(z); await db.SaveChangesAsync(); TempData["Bilgi"] = "Ziyaretçi ve tüm kayıtları silindi."; }
        return Redirect("/yonetim/ziyaretciler");
    }

    [HttpGet("csv")]
    public async Task<IActionResult> Csv(string? q, string? cihaz, bool bot = false)
    {
        var liste = await Sorgu(q, cihaz, bot).OrderByDescending(z => z.SonZiyaret).Take(50000).ToListAsync();
        var satirlar = new List<string[]> { new[] { "Id", "İlk ziyaret", "Son ziyaret", "IP", "Cihaz", "İşletim sistemi", "Tarayıcı", "Dil", "Ekran", "Saat dilimi", "İlk referans", "UTM kaynak", "UTM ortam", "UTM kampanya", "Sayfa sayısı", "Oturum", "Bot" } };
        satirlar.AddRange(liste.Select(z => new[] { z.Id.ToString(), z.IlkZiyaret.Tarihle(), z.SonZiyaret.Tarihle(), z.Ip ?? "", z.Cihaz ?? "", z.Isletim ?? "", z.Tarayici ?? "", z.Dil ?? "", z.EkranGenislik != null ? $"{z.EkranGenislik}x{z.EkranYukseklik}" : "", z.ZamanDilimi ?? "", z.IlkReferrer ?? "", z.UtmKaynak ?? "", z.UtmOrtam ?? "", z.UtmKampanya ?? "", z.SayfaSayisi.ToString(), z.OturumSayisi.ToString(), z.Bot ? "evet" : "hayır" }));
        return File(Yardimci.CsvBayt(satirlar), "text/csv; charset=utf-8", $"ziyaretciler-{DateTime.UtcNow:yyyyMMdd-HHmm}.csv");
    }
}

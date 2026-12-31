using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;
using ZihinBahcesi.Services;

namespace ZihinBahcesi.Areas.Yonetim.Controllers;

public record GunNokta(string Etiket, int Goruntuleme, int Tekil);
public record Sayac(string Ad, int Sayi);
public class PanoModel
{
    public int Gun { get; set; }
    public int Goruntuleme, TekilZiyaretci, AnonimGoruntuleme, YeniZiyaretci, OyunTiklama, OkunmamisMesaj, ToplamZiyaretci, BotGoruntuleme;
    public List<GunNokta> Seri { get; set; } = new();
    public List<Sayac> Sayfalar { get; set; } = new();
    public List<Sayac> Kaynaklar { get; set; } = new();
    public List<Sayac> Cihazlar { get; set; } = new();
    public List<Sayac> Tarayicilar { get; set; } = new();
    public List<Sayac> Diller { get; set; } = new();
    public List<Sayac> Oyunlar { get; set; } = new();
    public List<Sayac> Kampanyalar { get; set; } = new();
    public List<Models.SayfaGoruntuleme> Son { get; set; } = new();
}

[Route("yonetim")]
public class PanoController(AppDb db) : TemelController
{
    [HttpGet("")]
    public async Task<IActionResult> Index(int gun = 30)
    {
        gun = gun is 7 or 30 or 90 ? gun : 30;
        var bas = DateTime.UtcNow.Date.AddHours(-3).AddDays(-(gun - 1)); // yerel gün başlangıcı (UTC+3)
        var gor = await db.Goruntulemeler.AsNoTracking().Where(g => g.Tarih >= bas).Select(g => new { g.Tarih, g.ZiyaretciId, g.Yol, g.Referrer, g.Cihaz, g.Tarayici, g.Dil, g.Bot, g.Anonim }).ToListAsync();
        var insan = gor.Where(g => !g.Bot).ToList();
        var m = new PanoModel { Gun = gun };
        m.Goruntuleme = insan.Count;
        m.BotGoruntuleme = gor.Count - insan.Count;
        m.TekilZiyaretci = insan.Where(g => g.ZiyaretciId != null).Select(g => g.ZiyaretciId).Distinct().Count();
        m.AnonimGoruntuleme = insan.Count(g => g.Anonim);
        m.YeniZiyaretci = await db.Ziyaretciler.CountAsync(z => z.IlkZiyaret >= bas && !z.Bot);
        m.ToplamZiyaretci = await db.Ziyaretciler.CountAsync(z => !z.Bot);
        m.OyunTiklama = await db.Tiklamalar.CountAsync(t => t.Tarih >= bas && !t.Bot);
        m.OkunmamisMesaj = await db.Mesajlar.CountAsync(x => !x.Okundu);

        for (var i = 0; i < gun; i++)
        {
            var g0 = bas.AddDays(i); var g1 = g0.AddDays(1);
            var o = insan.Where(x => x.Tarih >= g0 && x.Tarih < g1).ToList();
            m.Seri.Add(new GunNokta(g0.Yerel().ToString("dd.MM"), o.Count, o.Where(x => x.ZiyaretciId != null).Select(x => x.ZiyaretciId).Distinct().Count()));
        }
        m.Sayfalar = insan.GroupBy(x => x.Yol).Select(x => new Sayac(x.Key, x.Count())).OrderByDescending(x => x.Sayi).Take(8).ToList();
        m.Kaynaklar = insan.GroupBy(x => Yardimci.Host(x.Referrer)).Select(x => new Sayac(x.Key, x.Count())).OrderByDescending(x => x.Sayi).Take(8).ToList();
        m.Cihazlar = insan.GroupBy(x => x.Cihaz ?? "Bilinmiyor").Select(x => new Sayac(x.Key, x.Count())).OrderByDescending(x => x.Sayi).ToList();
        m.Tarayicilar = insan.GroupBy(x => x.Tarayici ?? "Bilinmiyor").Select(x => new Sayac(x.Key, x.Count())).OrderByDescending(x => x.Sayi).Take(6).ToList();
        m.Diller = insan.GroupBy(x => (x.Dil ?? "?").Split('-')[0].ToLowerInvariant()).Select(x => new Sayac(x.Key, x.Count())).OrderByDescending(x => x.Sayi).Take(6).ToList();
        var tk = await db.Tiklamalar.AsNoTracking().Where(t => t.Tarih >= bas && !t.Bot).GroupBy(t => t.OyunId).Select(x => new { x.Key, N = x.Count() }).ToListAsync();
        var adlar = await db.Oyunlar.AsNoTracking().ToDictionaryAsync(o => o.Id, o => o.Ad);
        m.Oyunlar = tk.Select(x => new Sayac(adlar.GetValueOrDefault(x.Key, "?"), x.N)).OrderByDescending(x => x.Sayi).ToList();
        m.Kampanyalar = (await db.Ziyaretciler.AsNoTracking().Where(z => z.IlkZiyaret >= bas && !z.Bot && z.UtmKaynak != null).Select(z => new { z.UtmKaynak, z.UtmKampanya }).ToListAsync())
            .GroupBy(z => z.UtmKaynak + (z.UtmKampanya != null ? " / " + z.UtmKampanya : "")).Select(x => new Sayac(x.Key!, x.Count())).OrderByDescending(x => x.Sayi).Take(6).ToList();
        m.Son = await db.Goruntulemeler.AsNoTracking().Include(g => g.Ziyaretci).Where(g => !g.Bot).OrderByDescending(g => g.Id).Take(12).ToListAsync();
        return View(m);
    }
}

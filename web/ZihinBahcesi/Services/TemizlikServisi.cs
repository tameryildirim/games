using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;

namespace ZihinBahcesi.Services;

/// <summary>Saklama süresini aşan ziyaret kayıtlarını günde bir silen arka plan hizmeti.</summary>
public class TemizlikServisi(IServiceScopeFactory kapsam, AyarServisi ayar, ILogger<TemizlikServisi> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        await Task.Delay(TimeSpan.FromMinutes(1), ct);
        while (!ct.IsCancellationRequested)
        {
            try { using var s = kapsam.CreateScope(); await Calistir(s.ServiceProvider.GetRequiredService<AppDb>(), ayar.Sayi("SaklamaGunu", 365)); }
            catch (Exception e) { log.LogWarning(e, "Temizlik başarısız"); }
            await Task.Delay(TimeSpan.FromHours(24), ct);
        }
    }

    public static async Task<int> Calistir(AppDb db, int gun)
    {
        if (gun <= 0) return 0;
        var sinir = DateTime.UtcNow.AddDays(-gun);
        var n = await db.Goruntulemeler.Where(x => x.Tarih < sinir).ExecuteDeleteAsync();
        n += await db.Tiklamalar.Where(x => x.Tarih < sinir).ExecuteDeleteAsync();
        n += await db.Ziyaretciler.Where(z => z.SonZiyaret < sinir).ExecuteDeleteAsync();
        return n;
    }
}

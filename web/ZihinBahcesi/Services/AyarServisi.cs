using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using ZihinBahcesi.Data;
using ZihinBahcesi.Models;

namespace ZihinBahcesi.Services;

public class AyarServisi(IServiceScopeFactory kapsam, IMemoryCache onbellek)
{
    const string Anahtar = "ayarlar";

    public Dictionary<string, string> Hepsi()
    {
        return onbellek.GetOrCreate(Anahtar, e =>
        {
            e.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5);
            using var s = kapsam.CreateScope();
            return s.ServiceProvider.GetRequiredService<AppDb>().Ayarlar.AsNoTracking().ToDictionary(a => a.Anahtar, a => a.Deger);
        })!;
    }

    public string Al(string k, string varsayilan = "") => Hepsi().TryGetValue(k, out var v) ? v : varsayilan;
    public bool AcikMi(string k, bool varsayilan = false) => Al(k, varsayilan ? "1" : "0") == "1";
    public int Sayi(string k, int varsayilan) => int.TryParse(Al(k), out var n) ? n : varsayilan;

    public async Task KaydetAsync(AppDb db, IDictionary<string, string> degerler)
    {
        foreach (var (k, v) in degerler)
        {
            var a = await db.Ayarlar.FindAsync(k);
            if (a == null) db.Ayarlar.Add(new Ayar { Anahtar = k, Deger = v }); else a.Deger = v;
        }
        await db.SaveChangesAsync();
        onbellek.Remove(Anahtar);
    }
}

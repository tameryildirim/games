using System.Net;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;
using ZihinBahcesi.Models;

namespace ZihinBahcesi.Services;

/// <summary>
/// Ziyaretçi kaydı. Çerez onayı varsa tam kayıt (ziyaretçi kimliği çerezi, IP, ekran...),
/// yoksa anonim sayfa görüntüleme (IP'nin son bölümü maskelenir, çerez bırakılmaz).
/// </summary>
public class TakipServisi(AppDb db, AyarServisi ayar)
{
    public const string KimlikCerezi = "zb_ziyaretci";
    public const string OnayCerezi = "zb_onay";

    public static bool OnayVar(HttpContext c) => c.Request.Cookies[OnayCerezi] == "1";

    public string? Ip(HttpContext c, bool maskele)
    {
        var ip = c.Connection.RemoteIpAddress;
        if (ip == null) return null;
        if (ip.IsIPv4MappedToIPv6) ip = ip.MapToIPv4();
        if (!maskele && !ayar.AcikMi("IpAnonimlestir")) return ip.ToString();
        var b = ip.GetAddressBytes();
        if (b.Length == 4) { b[3] = 0; return new IPAddress(b) + "/24"; }
        for (var i = 8; i < b.Length; i++) b[i] = 0;
        return new IPAddress(b) + "/64";
    }

    public async Task<Ziyaretci?> ZiyaretciAlAsync(HttpContext c, bool olustur = true)
    {
        if (!OnayVar(c)) return null;
        var kimlik = c.Request.Cookies[KimlikCerezi];
        Ziyaretci? z = null;
        if (!string.IsNullOrEmpty(kimlik) && kimlik.Length <= 40) z = await db.Ziyaretciler.FirstOrDefaultAsync(x => x.Kimlik == kimlik);
        var ua = c.Request.Headers.UserAgent.ToString();
        var u = UaCozucu.Coz(ua);
        var simdi = DateTime.UtcNow;
        if (z == null)
        {
            if (!olustur) return null;
            var q = c.Request.Query;
            z = new Ziyaretci
            {
                Kimlik = Guid.NewGuid().ToString("N"),
                IlkZiyaret = simdi,
                IlkReferrer = Kes(c.Request.Headers.Referer.ToString(), 400),
                UtmKaynak = Kes(q["utm_source"], 100), UtmOrtam = Kes(q["utm_medium"], 100), UtmKampanya = Kes(q["utm_campaign"], 100),
                OturumSayisi = 1
            };
            db.Ziyaretciler.Add(z);
            c.Response.Cookies.Append(KimlikCerezi, z.Kimlik, new CookieOptions
            {
                Expires = DateTimeOffset.UtcNow.AddYears(1), HttpOnly = true, SameSite = SameSiteMode.Lax, Secure = c.Request.IsHttps, IsEssential = false
            });
        }
        else if ((simdi - z.SonZiyaret).TotalMinutes > 30) z.OturumSayisi++;
        z.SonZiyaret = simdi;
        z.Ip = Ip(c, false);
        z.UserAgent = Kes(ua, 400);
        z.Tarayici = u.Tarayici; z.Isletim = u.Isletim; z.Cihaz = u.Cihaz; z.Bot = u.Bot;
        z.Dil = Dil(c);
        return z;
    }

    public static string? Dil(HttpContext c)
    {
        var al = c.Request.Headers.AcceptLanguage.ToString();
        if (string.IsNullOrWhiteSpace(al)) return null;
        var ilk = al.Split(',')[0].Split(';')[0].Trim();
        return Kes(ilk, 20);
    }

    public async Task SayfaKaydetAsync(HttpContext c)
    {
        if (!ayar.AcikMi("TakipAcik", true)) return;
        var ua = c.Request.Headers.UserAgent.ToString();
        var u = UaCozucu.Coz(ua);
        var z = await ZiyaretciAlAsync(c);
        if (z != null) z.SayfaSayisi++;
        db.Goruntulemeler.Add(new SayfaGoruntuleme
        {
            Ziyaretci = z,
            Yol = Kes(c.Request.Path.Value, 300) ?? "/",
            Sorgu = Kes(c.Request.QueryString.Value, 300),
            Referrer = Kes(c.Request.Headers.Referer.ToString(), 400),
            Tarih = DateTime.UtcNow,
            Anonim = z == null,
            Ip = z == null ? Ip(c, true) : z.Ip,
            Cihaz = u.Cihaz, Tarayici = u.Tarayici, Dil = Dil(c), Bot = u.Bot
        });
        await db.SaveChangesAsync();
    }

    public async Task OyunTiklamaAsync(HttpContext c, Oyun oyun)
    {
        if (!ayar.AcikMi("TakipAcik", true)) return;
        var u = UaCozucu.Coz(c.Request.Headers.UserAgent.ToString());
        var z = await ZiyaretciAlAsync(c);
        db.Tiklamalar.Add(new OyunTiklama { OyunId = oyun.Id, Ziyaretci = z, Tarih = DateTime.UtcNow, Anonim = z == null, Bot = u.Bot });
        await db.SaveChangesAsync();
    }

    public static string? Kes(string? s, int n) => string.IsNullOrEmpty(s) ? null : (s.Length <= n ? s : s[..n]);
}

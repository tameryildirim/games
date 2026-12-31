using ZihinBahcesi.Services;

namespace ZihinBahcesi.Middleware;

/// <summary>
/// Genel sitenin sayfa istekleri (GET, uzantısız yol; /yonetim, /api, /oyna ve statik dosyalar hariç) kaydedilir.
/// Çerez yanıtın başında yazılabilsin diye kayıt, sayfa üretilmeden ÖNCE yapılır.
/// </summary>
public class SayfaTakipMiddleware(RequestDelegate sonraki, ILogger<SayfaTakipMiddleware> log)
{
    static readonly string[] Haric = ["/yonetim", "/api", "/oyna", "/hata", "/saglik"];

    public async Task InvokeAsync(HttpContext c, TakipServisi takip)
    {
        var yol = c.Request.Path.Value ?? "/";
        if (HttpMethods.IsGet(c.Request.Method) && !Path.HasExtension(yol) &&
            !Haric.Any(h => yol.StartsWith(h, StringComparison.OrdinalIgnoreCase)))
        {
            try { await takip.SayfaKaydetAsync(c); }
            catch (Exception e) { log.LogWarning(e, "Sayfa takibi kaydedilemedi"); }
        }
        await sonraki(c);
    }
}

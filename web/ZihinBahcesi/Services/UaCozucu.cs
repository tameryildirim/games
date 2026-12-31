using System.Text.RegularExpressions;

namespace ZihinBahcesi.Services;

public record UaBilgi(string Tarayici, string Isletim, string Cihaz, bool Bot);

public static class UaCozucu
{
    static readonly Regex BotRe = new(@"bot|crawl|spider|slurp|facebookexternalhit|preview|monitor|uptime|curl|wget|python-requests|httpclient|headless|lighthouse|pingdom|scrapy", RegexOptions.IgnoreCase | RegexOptions.Compiled);

    public static UaBilgi Coz(string? ua)
    {
        if (string.IsNullOrWhiteSpace(ua)) return new("Bilinmiyor", "Bilinmiyor", "Bilinmiyor", true);
        var bot = BotRe.IsMatch(ua);
        string tarayici =
            ua.Contains("Edg/") || ua.Contains("EdgA/") || ua.Contains("EdgiOS/") ? "Edge" :
            ua.Contains("OPR/") || ua.Contains("Opera") ? "Opera" :
            ua.Contains("SamsungBrowser") ? "Samsung Internet" :
            ua.Contains("Firefox/") || ua.Contains("FxiOS/") ? "Firefox" :
            ua.Contains("CriOS/") || ua.Contains("Chrome/") ? "Chrome" :
            ua.Contains("Safari/") ? "Safari" : "Diğer";
        string isletim =
            ua.Contains("Windows") ? "Windows" :
            ua.Contains("Android") ? "Android" :
            ua.Contains("iPhone") || ua.Contains("iPad") || ua.Contains("iPod") ? "iOS" :
            ua.Contains("Mac OS X") || ua.Contains("Macintosh") ? "macOS" :
            ua.Contains("CrOS") ? "ChromeOS" :
            ua.Contains("Linux") ? "Linux" : "Diğer";
        string cihaz =
            bot ? "Bot" :
            ua.Contains("iPad") || (ua.Contains("Android") && !ua.Contains("Mobile")) || ua.Contains("Tablet") ? "Tablet" :
            ua.Contains("Mobile") || ua.Contains("iPhone") || ua.Contains("Android") ? "Telefon" : "Bilgisayar";
        return new(tarayici, isletim, cihaz, bot);
    }
}

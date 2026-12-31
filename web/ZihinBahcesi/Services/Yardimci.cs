using System.Text;

namespace ZihinBahcesi.Services;

public static class Yardimci
{
    /// <summary>Türkiye yıl boyu UTC+3.</summary>
    public static DateTime Yerel(this DateTime utc) => DateTime.SpecifyKind(utc, DateTimeKind.Utc).AddHours(3);
    public static string Tarihle(this DateTime utc) => utc.Yerel().ToString("dd.MM.yyyy HH:mm");
    public static string Gunle(this DateTime utc) => utc.Yerel().ToString("dd.MM.yyyy");

    public static string Goreli(this DateTime utc)
    {
        var f = DateTime.UtcNow - utc;
        if (f.TotalMinutes < 1) return "az önce";
        if (f.TotalMinutes < 60) return $"{(int)f.TotalMinutes} dk önce";
        if (f.TotalHours < 24) return $"{(int)f.TotalHours} sa önce";
        if (f.TotalDays < 30) return $"{(int)f.TotalDays} gün önce";
        return utc.Gunle();
    }

    public static string Host(string? url)
    {
        if (string.IsNullOrWhiteSpace(url)) return "(doğrudan)";
        return Uri.TryCreate(url, UriKind.Absolute, out var u) ? u.Host.Replace("www.", "") : url;
    }

    /// <summary>CSV hücresi: tırnaklar kaçırılır; =,+,-,@ ile başlayan değerler formül enjeksiyonuna karşı önüne ' konur.</summary>
    public static string Csv(object? v)
    {
        var s = v?.ToString() ?? "";
        if (s.Length > 0 && "=+-@\t\r".Contains(s[0])) s = "'" + s;
        return "\"" + s.Replace("\"", "\"\"") + "\"";
    }

    public static byte[] CsvBayt(IEnumerable<string[]> satirlar)
    {
        var sb = new StringBuilder();
        foreach (var s in satirlar) sb.AppendLine(string.Join(';', s.Select(x => Csv(x))));
        return new UTF8Encoding(true).GetPreamble().Concat(Encoding.UTF8.GetBytes(sb.ToString())).ToArray();
    }
}

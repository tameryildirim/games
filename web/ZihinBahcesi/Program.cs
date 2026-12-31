using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Data;
using ZihinBahcesi.Middleware;
using ZihinBahcesi.Services;

var builder = WebApplication.CreateBuilder(args);

var veriKlasoru = Path.Combine(builder.Environment.ContentRootPath, "App_Data");
Directory.CreateDirectory(veriKlasoru);
var baglanti = builder.Configuration.GetConnectionString("Varsayilan");
if (string.IsNullOrWhiteSpace(baglanti)) baglanti = $"Data Source={Path.Combine(veriKlasoru, "zihin.db")}";

builder.Services.AddDbContext<AppDb>(o => o.UseSqlite(baglanti));
builder.Services.AddMemoryCache();
builder.Services.AddSingleton<AyarServisi>();
builder.Services.AddScoped<TakipServisi>();
builder.Services.AddHostedService<TemizlikServisi>();
builder.Services.AddControllersWithViews(o => o.Filters.Add(new Microsoft.AspNetCore.Mvc.AutoValidateAntiforgeryTokenAttribute()));
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(o =>
    {
        o.LoginPath = "/yonetim/giris";
        o.ReturnUrlParameter = "donus";
        o.AccessDeniedPath = "/yonetim/giris";
        o.Cookie.Name = "zb_yonetim";
        o.Cookie.HttpOnly = true;
        o.Cookie.SameSite = SameSiteMode.Strict;
        o.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
        o.ExpireTimeSpan = TimeSpan.FromHours(8);
        o.SlidingExpiration = true;
    });
builder.Services.AddAuthorization();
builder.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    // Ters vekil (nginx vb.) arkasında çalışıyorsa vekilin adresini KnownProxies'e ekleyin.
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
    foreach (var p in builder.Configuration.GetSection("GuvenilirVekiller").Get<string[]>() ?? ["127.0.0.1", "::1"])
        o.KnownProxies.Add(System.Net.IPAddress.Parse(p));
});

var app = builder.Build();

using (var kapsam = app.Services.CreateScope())
    Tohum.Calistir(kapsam.ServiceProvider.GetRequiredService<AppDb>(), app.Configuration, app.Environment.ContentRootPath,
        kapsam.ServiceProvider.GetRequiredService<ILogger<Program>>());

app.UseForwardedHeaders();
if (!app.Environment.IsDevelopment()) { app.UseExceptionHandler("/hata"); app.UseStatusCodePagesWithReExecute("/hata", "?kod={0}"); }

app.Use(async (c, next) =>
{
    var h = c.Response.Headers;
    h["X-Content-Type-Options"] = "nosniff";
    h["Referrer-Policy"] = "strict-origin-when-cross-origin";
    h["X-Frame-Options"] = "SAMEORIGIN";
    h["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    await next();
});

var tipler = new FileExtensionContentTypeProvider();
tipler.Mappings[".webmanifest"] = "application/manifest+json";
tipler.Mappings[".webp"] = "image/webp";
if (app.Configuration.GetValue<bool>("ZorunluHttps")) { app.UseHsts(); app.UseHttpsRedirection(); }
app.UseDefaultFiles();
app.UseStaticFiles(new StaticFileOptions
{
    ContentTypeProvider = tipler,
    OnPrepareResponse = ctx =>
    {
        var ad = ctx.File.Name.ToLowerInvariant();
        ctx.Context.Response.Headers.CacheControl =
            ad == "sw.js" || ad.EndsWith(".html") || ad.EndsWith(".webmanifest") ? "no-cache" : "public,max-age=3600";
    }
});

app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();
app.UseMiddleware<SayfaTakipMiddleware>();

app.MapControllerRoute(name: "yonetim", pattern: "yonetim/{controller=Pano}/{action=Index}/{id?}", defaults: new { area = "Yonetim" });
app.MapControllers();

app.Run();

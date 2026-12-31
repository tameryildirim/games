using Microsoft.EntityFrameworkCore;
using ZihinBahcesi.Models;

namespace ZihinBahcesi.Data;

public class AppDb(DbContextOptions<AppDb> secenekler) : DbContext(secenekler)
{
    public DbSet<Oyun> Oyunlar => Set<Oyun>();
    public DbSet<Ziyaretci> Ziyaretciler => Set<Ziyaretci>();
    public DbSet<SayfaGoruntuleme> Goruntulemeler => Set<SayfaGoruntuleme>();
    public DbSet<OyunTiklama> Tiklamalar => Set<OyunTiklama>();
    public DbSet<Mesaj> Mesajlar => Set<Mesaj>();
    public DbSet<Yonetici> Yoneticiler => Set<Yonetici>();
    public DbSet<Ayar> Ayarlar => Set<Ayar>();

    protected override void OnModelCreating(ModelBuilder m)
    {
        m.Entity<Oyun>().HasIndex(x => x.Slug).IsUnique();
        m.Entity<Ziyaretci>().HasIndex(x => x.Kimlik).IsUnique();
        m.Entity<Ziyaretci>().HasIndex(x => x.SonZiyaret);
        m.Entity<SayfaGoruntuleme>().HasIndex(x => x.Tarih);
        m.Entity<OyunTiklama>().HasIndex(x => x.Tarih);
        m.Entity<Yonetici>().HasIndex(x => x.KullaniciAdi).IsUnique();
        m.Entity<Ziyaretci>().HasMany(z => z.Goruntulemeler).WithOne(g => g.Ziyaretci).HasForeignKey(g => g.ZiyaretciId).OnDelete(DeleteBehavior.Cascade);
        m.Entity<Ziyaretci>().HasMany(z => z.Tiklamalar).WithOne(t => t.Ziyaretci).HasForeignKey(t => t.ZiyaretciId).OnDelete(DeleteBehavior.Cascade);
        m.Entity<OyunTiklama>().HasOne(t => t.Oyun).WithMany().HasForeignKey(t => t.OyunId).OnDelete(DeleteBehavior.Cascade);
    }
}

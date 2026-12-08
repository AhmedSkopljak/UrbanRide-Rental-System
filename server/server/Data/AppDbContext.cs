using Microsoft.EntityFrameworkCore;
using server.Models;

namespace server.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Car> Cars => Set<Car>();
    public DbSet<Reservation> Reservations => Set<Reservation>();
    public DbSet<NewsletterSubscriber> NewsletterSubscribers { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // 1. Konfiguracija veze Car -> Admin (User)
        modelBuilder.Entity<Car>()
            .HasOne(c => c.Admin)
            .WithMany(u => u.Cars)
            .HasForeignKey(c => c.AdminId)
            .OnDelete(DeleteBehavior.Restrict);

        // 2. Konfiguracija veze Reservation -> User (Kupac)
        modelBuilder.Entity<Reservation>()
            .HasOne(r => r.User)
            .WithMany(u => u.Reservations)
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // 3. NEDOSTAJALO: Konfiguracija veze Reservation -> Admin (Vlasnik auta)
        modelBuilder.Entity<Reservation>()
            .HasOne(r => r.Admin)
            .WithMany() // Ako u User.cs nemaš posebnu listu AdminReservations, ostavi prazno
            .HasForeignKey(r => r.AdminId)
            .OnDelete(DeleteBehavior.Restrict);

        // Precision za cijene (Decimal u bazi)
        modelBuilder.Entity<Car>()
            .Property(c => c.PricePerDay)
            .HasPrecision(18, 2);

        modelBuilder.Entity<Reservation>()
            .Property(r => r.Price)
            .HasPrecision(18, 2);
    }
}
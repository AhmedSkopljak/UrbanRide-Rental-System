using Microsoft.EntityFrameworkCore;
using server.Models;

namespace server.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Car> Cars => Set<Car>();
    public DbSet<Reservation> Reservations => Set<Reservation>();
    public DbSet<NewsletterSubscriber> NewsletterSubscribers => Set<NewsletterSubscriber>();
    public DbSet<CarReview> CarReviews => Set<CarReview>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // 1. Konfiguracija veze Car -> Admin (User) + globalni filter za soft-deleted vozila
        modelBuilder.Entity<Car>(entity =>
        {
            entity.HasOne(c => c.Admin)
                .WithMany(u => u.Cars)
                .HasForeignKey(c => c.AdminId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.Property(c => c.PricePerDay)
                .HasPrecision(18, 2);

            entity.HasQueryFilter(c => !c.IsDeleted);
        });

        // 2. Konfiguracija veza Reservation -> Car, User i Admin
        modelBuilder.Entity<Reservation>(entity =>
        {
            entity.HasOne(r => r.Car)
                .WithMany(c => c.Reservations)
                .HasForeignKey(r => r.CarId)
                .OnDelete(DeleteBehavior.SetNull);

            entity.HasOne(r => r.User)
                .WithMany(u => u.Reservations)
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(r => r.Admin)
                .WithMany()
                .HasForeignKey(r => r.AdminId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.Property(r => r.Price)
                .HasPrecision(18, 2);
        });

        // 3. Konfiguracija Newsletter pretplatnika
        modelBuilder.Entity<NewsletterSubscriber>(entity =>
        {
            entity.HasIndex(n => n.Email)
                .IsUnique();
        });

        // 4. Konfiguracija verifikovanih recenzija vozila
        modelBuilder.Entity<CarReview>(entity =>
        {
            entity.HasIndex(r => new { r.CarId, r.UserId })
                .IsUnique();

            entity.HasOne(r => r.Car)
                .WithMany(c => c.Reviews)
                .HasForeignKey(r => r.CarId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
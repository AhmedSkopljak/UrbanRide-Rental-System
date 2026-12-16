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

        // 0. Configure User unique email constraint
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email)
                .IsUnique();
        });

        // 1. Configure Car -> Admin (User) relationship + global filter for soft-deleted vehicles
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

        // 2. Configure Reservation -> Car, User, and Admin relationships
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

        // 3. Configure Newsletter subscribers
        modelBuilder.Entity<NewsletterSubscriber>(entity =>
        {
            entity.HasIndex(n => n.Email)
                .IsUnique();
        });

        // 4. Configure verified vehicle reviews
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
using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public class ApplicationDbContext : DbContext
{
    // Konstruktor koji omogućava .NET-u da "ubrizga" postavke baze
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
        
    }
    
    public DbSet<User> Users { get; set; }
    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<Category> Categories { get; set; }
    public DbSet<VehicleImage> VehicleImages { get; set; }
    public DbSet<PriceTier> PriceTiers { get; set; }
    public DbSet<Reservation> Reservations { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<Payment> Payments { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Podešavanje 1:1 veze između Reservation i Review
        modelBuilder.Entity<Review>().HasOne(r=>r.Reservation)
            .WithOne(res=>res.Review)
            .HasForeignKey<Review>(r=>r.ReservationId);
        
        // Podešavanje 1:1 veze između Reservation i Payment
        modelBuilder.Entity<Payment>()
            .HasOne(p => p.Reservation)
            .WithOne(res => res.Payment)
            .HasForeignKey<Payment>(p => p.ReservationId);
        
        //Precisznost decimalnih za novac
        foreach (var property in modelBuilder.Model.GetEntityTypes()
                     .SelectMany(t => t.GetProperties())
                     .Where(p => p.ClrType == typeof(decimal)))
        {
            property.SetColumnType("decimal(18,2)");
        }
        
        // --- SEED DATA ---

        // 1. Categories
        modelBuilder.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Ekonomična" },
            new Category { Id = 2, Name = "Luksuzna" },
            new Category { Id = 3, Name = "Terenci (SUV)" }
        );
        
        // 2. Vehicles
        modelBuilder.Entity<Vehicle>().HasData(
            new Vehicle { 
                Id = 1, 
                Brand = "Volkswagen", 
                Model = "Golf 8", 
                PlateNumber = "E12-K-345", 
                BasePricePerHour = 10.00m, 
                IsAvailable = true, 
                CategoryId = 1 
            },
            new Vehicle { 
                Id = 2, 
                Brand = "Mercedes", 
                Model = "S-Class", 
                PlateNumber = "A33-T-000", 
                BasePricePerHour = 50.00m, 
                IsAvailable = true, 
                CategoryId = 2 
            },
            new Vehicle { 
                Id = 3, 
                Brand = "Audi", 
                Model = "Q7", 
                PlateNumber = "M99-J-111", 
                BasePricePerHour = 25.00m, 
                IsAvailable = true, 
                CategoryId = 3 
            }
        );
    }
}
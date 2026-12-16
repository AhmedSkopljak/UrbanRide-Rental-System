using server.Data;
using server.Models;
using server.Models.Enums;

namespace server.Tests.Helpers;

public static class TestDataSeeder
{
    public static async Task<(User admin, User verifiedDriver, Car car)> SeedBasicDataAsync(AppDbContext db)
    {
        var admin = new User
        {
            Name = "Admin User",
            Email = "admin@urbanride.com",
            Password = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
            Role = UserRole.Admin
        };

        var driver = new User
        {
            Name = "Verified Driver",
            Email = "driver@urbanride.com",
            Password = BCrypt.Net.BCrypt.HashPassword("Driver123!"),
            Role = UserRole.User,
            PhoneNumber = "+38761111222",
            DateOfBirth = DateTime.UtcNow.AddYears(-28),
            DriverLicenseNumber = "DL-987654",
            LicenseExpiryDate = DateTime.UtcNow.AddYears(3),
            DriverLicenseImageUrl = "https://example.com/license.jpg",
            VerificationStatus = DriverVerificationStatus.Verified
        };

        db.Users.AddRange(admin, driver);
        await db.SaveChangesAsync();

        var car = new Car
        {
            AdminId = admin.Id,
            Brand = "BMW",
            Model = "M4",
            Image = "https://example.com/m4.jpg",
            Year = 2024,
            Category = "Luxury",
            SeatingCapacity = 4,
            FuelType = "Petrol",
            Transmission = "Automatic",
            PricePerDay = 100m,
            DiscountPercentage = 10, // efectively 90$/day
            Location = "Sarajevo",
            Description = "Sport coupe",
            IsAvailable = true
        };

        db.Cars.Add(car);
        await db.SaveChangesAsync();

        return (admin, driver, car);
    }
}
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Moq;
using server.DTOs;
using server.Interfaces;
using server.Models;
using server.Models.Enums;
using server.Services;
using server.Tests.Helpers;
using Xunit;

namespace server.Tests.Services;

public class AdminServiceTests
{
    [Fact]
    public async Task DeleteCar_ShouldFail_WhenCarHasActiveOrConfirmedReservations()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);
        var imageMock = new Mock<IImageService>();

        db.Reservations.Add(new Reservation
        {
            CarId = car.Id,
            CarNameSnapshot = "BMW M4 (2024)",
            CarImageSnapshot = car.Image,
            UserId = driver.Id,
            AdminId = admin.Id,
            PickupDate = DateTime.UtcNow.AddDays(2),
            ReturnDate = DateTime.UtcNow.AddDays(5),
            Price = 270m,
            Status = ReservationStatus.Confirmed
        });
        await db.SaveChangesAsync();

        var adminService = new AdminService(db, imageMock.Object);

        // Act
        var result = await adminService.DeleteCarAsync(car.Id);

        // Assert
        Assert.False(result.Success);
        Assert.NotNull(await db.Cars.FirstOrDefaultAsync(c => c.Id == car.Id));
    }

    [Fact]
    public async Task DeleteCar_ShouldSoftDelete_AndPreserveCompletedReservations()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);
        var imageMock = new Mock<IImageService>();

        var completedReservation = new Reservation
        {
            CarId = car.Id,
            CarNameSnapshot = "BMW M4 (2024)",
            CarImageSnapshot = car.Image,
            UserId = driver.Id,
            AdminId = admin.Id,
            PickupDate = DateTime.UtcNow.AddDays(-10),
            ReturnDate = DateTime.UtcNow.AddDays(-7),
            Price = 270m,
            Status = ReservationStatus.Completed
        };
        db.Reservations.Add(completedReservation);
        await db.SaveChangesAsync();

        var adminService = new AdminService(db, imageMock.Object);

        // Act
        var result = await adminService.DeleteCarAsync(car.Id);

        // Assert
        Assert.True(result.Success);
        Assert.Null(await db.Cars.FirstOrDefaultAsync(c => c.Id == car.Id));

        var archivedCar = await db.Cars.IgnoreQueryFilters().FirstOrDefaultAsync(c => c.Id == car.Id);
        Assert.NotNull(archivedCar);
        Assert.True(archivedCar!.IsDeleted);
        Assert.False(archivedCar.IsAvailable);

        var savedReservation = await db.Reservations.FirstOrDefaultAsync(r => r.Id == completedReservation.Id);
        Assert.NotNull(savedReservation);
        Assert.Equal("BMW M4 (2024)", savedReservation!.CarNameSnapshot);
    }

    [Fact]
    public async Task VerifyDriver_ShouldRequireNote_WhenRejectingVerification()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, _) = await TestDataSeeder.SeedBasicDataAsync(db);
        driver.VerificationStatus = DriverVerificationStatus.Pending;
        await db.SaveChangesAsync();

        var imageMock = new Mock<IImageService>();
        var adminService = new AdminService(db, imageMock.Object);

        // Act
        var result = await adminService.VerifyDriverAsync(driver.Id, new VerifyDriverDto
        {
            Status = DriverVerificationStatus.Rejected,
            Note = "   "
        });

        // Assert
        Assert.False(result.Success);
    }

    [Fact]
    public async Task GetDashboardData_ShouldAutoSyncExpiredReservations_AndCalculateMonthlyRevenueAccurately()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);
        var imageMock = new Mock<IImageService>();

        var today = DateTime.UtcNow.Date;

        // 1. Expired Confirmed reservation -> should become Completed and count toward revenue
        var expiredConfirmed = new Reservation
        {
            CarId = car.Id,
            CarNameSnapshot = "BMW M4 (2024)",
            CarImageSnapshot = car.Image,
            UserId = driver.Id,
            AdminId = admin.Id,
            PickupDate = today.AddDays(-4),
            ReturnDate = today.AddDays(-1),
            Price = 300m,
            Status = ReservationStatus.Confirmed,
            CreatedAt = DateTime.UtcNow
        };

        // 2. Expired Pending reservation -> should become Cancelled and NOT count toward revenue
        var expiredPending = new Reservation
        {
            CarId = car.Id,
            CarNameSnapshot = "BMW M4 (2024)",
            CarImageSnapshot = car.Image,
            UserId = driver.Id,
            AdminId = admin.Id,
            PickupDate = today.AddDays(-2),
            ReturnDate = today.AddDays(1),
            Price = 500m,
            Status = ReservationStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        // 3. Active Confirmed reservation -> remains Confirmed and counts toward revenue
        var activeConfirmed = new Reservation
        {
            CarId = car.Id,
            CarNameSnapshot = "BMW M4 (2024)",
            CarImageSnapshot = car.Image,
            UserId = driver.Id,
            AdminId = admin.Id,
            PickupDate = today.AddDays(2),
            ReturnDate = today.AddDays(5),
            Price = 200m,
            Status = ReservationStatus.Confirmed,
            CreatedAt = DateTime.UtcNow
        };

        db.Reservations.AddRange(expiredConfirmed, expiredPending, activeConfirmed);
        await db.SaveChangesAsync();

        var adminService = new AdminService(db, imageMock.Object);

        // Act
        var dashboard = await adminService.GetDashboardDataAsync();

        // Assert
        Assert.Equal(500m, dashboard.MonthlyRevenue);
        Assert.Equal(0, dashboard.PendingReservations);
        Assert.Equal(1, dashboard.CompletedReservations);

        var updatedExpiredConfirmed = await db.Reservations
            .AsNoTracking()
            .FirstAsync(r => r.Id == expiredConfirmed.Id);

        var updatedExpiredPending = await db.Reservations
            .AsNoTracking()
            .FirstAsync(r => r.Id == expiredPending.Id);

        Assert.Equal(ReservationStatus.Completed, updatedExpiredConfirmed.Status);
        Assert.Equal(ReservationStatus.Cancelled, updatedExpiredPending.Status);
    }

    [Fact]
    public async Task AddCar_ShouldFail_WhenYearIsOutOfAllowedRange()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, _, _) = await TestDataSeeder.SeedBasicDataAsync(db);
        var imageMock = new Mock<IImageService>();
        var adminService = new AdminService(db, imageMock.Object);

        var dto = new CreateCarDto
        {
            Brand = "Test",
            Model = "OldTimer",
            Year = 1985,
            Category = "Sedan",
            SeatingCapacity = 5,
            FuelType = "Petrol",
            Transmission = "Manual",
            PricePerDay = 50m,
            Location = "Sarajevo",
            Description = "Too old"
        };

        // Act
        var result = await adminService.AddCarAsync(dto, admin.Id);

        // Assert
        Assert.False(result.Success);
        Assert.Null(result.car);
        imageMock.Verify(
            i => i.UploadImageAsync(It.IsAny<IFormFile>(), It.IsAny<string>(), It.IsAny<bool>()),
            Times.Never);
    }

    [Fact]
    public async Task AddCar_ShouldClampDiscount_AndCleanDuplicateFeatures()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, _, _) = await TestDataSeeder.SeedBasicDataAsync(db);
        var imageMock = new Mock<IImageService>();
        imageMock.Setup(
            i => i.UploadImageAsync(It.IsAny<IFormFile>(), It.IsAny<string>(), It.IsAny<bool>()))
            .ReturnsAsync("https://cdn.example.com/car.jpg");

        var adminService = new AdminService(db, imageMock.Object);

        var dto = new CreateCarDto
        {
            Brand = "Audi",
            Model = "A6",
            Year = DateTime.UtcNow.Year,
            Category = "Sedan",
            SeatingCapacity = 5,
            FuelType = "Diesel",
            Transmission = "Automatic",
            PricePerDay = 120m,
            DiscountPercentage = 150, // treba biti clampano na 90
            Location = "Sarajevo",
            Description = "Clean features test",
            Features = new List<string> { "  GPS  ", "Bluetooth", "GPS", "   ", "" }
        };

        // Act
        var result = await adminService.AddCarAsync(dto, admin.Id);

        // Assert
        Assert.True(result.Success);
        Assert.NotNull(result.car);
        Assert.Equal(90, result.car!.DiscountPercentage);
        Assert.Equal("GPS,Bluetooth", result.car.FeaturesRaw);
    }

    [Fact]
    public async Task DeleteCar_ShouldHardDelete_WhenCarHasNoReservations()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, _, car) = await TestDataSeeder.SeedBasicDataAsync(db);
        var imageMock = new Mock<IImageService>();
        var adminService = new AdminService(db, imageMock.Object);

        // Act
        var result = await adminService.DeleteCarAsync(car.Id);

        // Assert
        Assert.True(result.Success);
        var deletedCar = await db.Cars.IgnoreQueryFilters().FirstOrDefaultAsync(c => c.Id == car.Id);
        Assert.Null(deletedCar);
    }

    [Fact]
    public async Task ToggleCarAvailability_ShouldFlipStatus_WhenCarExists()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, _, car) = await TestDataSeeder.SeedBasicDataAsync(db);
        var imageMock = new Mock<IImageService>();
        var adminService = new AdminService(db, imageMock.Object);

        bool initialStatus = car.IsAvailable;

        // Act
        var result = await adminService.ToggleCarAvaliabilityAsync(car.Id);

        // Assert
        Assert.True(result.Success);
        Assert.Equal(!initialStatus, result.newStatus);

        var updatedCar = await db.Cars.FindAsync(car.Id);
        Assert.Equal(!initialStatus, updatedCar!.IsAvailable);
    }

    [Fact]
    public async Task VerifyDriver_ShouldClearVerificationNote_WhenApproved()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, _) = await TestDataSeeder.SeedBasicDataAsync(db);
        driver.VerificationStatus = DriverVerificationStatus.Rejected;
        driver.VerificationNote = "Blurry photo";
        await db.SaveChangesAsync();

        var imageMock = new Mock<IImageService>();
        var adminService = new AdminService(db, imageMock.Object);

        // Act
        var result = await adminService.VerifyDriverAsync(driver.Id, new VerifyDriverDto
        {
            Status = DriverVerificationStatus.Verified,
            Note = "Ignored note on approval"
        });

        // Assert
        Assert.True(result.Success);
        var updatedDriver = await db.Users.FindAsync(driver.Id);
        Assert.Equal(DriverVerificationStatus.Verified, updatedDriver!.VerificationStatus);
        Assert.Null(updatedDriver.VerificationNote);
    }
}
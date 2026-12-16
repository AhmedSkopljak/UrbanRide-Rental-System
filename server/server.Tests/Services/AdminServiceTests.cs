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
        Assert.Equal(2, dashboard.CompletedReservations);

        var updatedExpiredConfirmed = await db.Reservations
            .AsNoTracking()
            .FirstAsync(r => r.Id == expiredConfirmed.Id);

        var updatedExpiredPending = await db.Reservations
            .AsNoTracking()
            .FirstAsync(r => r.Id == expiredPending.Id);

        Assert.Equal(ReservationStatus.Completed, updatedExpiredConfirmed.Status);
        Assert.Equal(ReservationStatus.Cancelled, updatedExpiredPending.Status);
    }
}
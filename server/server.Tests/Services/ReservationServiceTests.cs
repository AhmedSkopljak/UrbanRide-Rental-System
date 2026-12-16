using Microsoft.EntityFrameworkCore;
using server.DTOs;
using server.Models;
using server.Models.Enums;
using server.Services;
using server.Tests.Helpers;
using Xunit;

namespace server.Tests.Services;

public class ReservationServiceTests
{
    [Fact]
    public async Task CreateReservation_ShouldSucceed_AndApplyCarAndDurationDiscounts()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);
        var service = new ReservationService(db);

        // 14 dana: 100$ - 10% (auto) = 90$/dan * 14 = 1260$, minus 10% (14+ dana) = 1134.00$
        var dto = new CreateReservationDto
        {
            CarId = car.Id,
            PickupDate = DateTime.UtcNow.Date.AddDays(5),
            ReturnDate = DateTime.UtcNow.Date.AddDays(19)
        };

        // Act
        var result = await service.CreateReservationAsync(dto, driver.Id);

        // Assert
        Assert.True(result.Success);
        Assert.NotNull(result.Reservation);
        Assert.Equal(1134.00m, result.Reservation!.Price);
        Assert.Equal(ReservationStatus.Pending, result.Reservation.Status);
        Assert.Equal("BMW M4 (2024)", result.Reservation.CarNameSnapshot);
    }

    [Fact]
    public async Task CreateReservation_ShouldFail_WhenDriverIsNotVerified()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);

        driver.VerificationStatus = DriverVerificationStatus.Pending;
        await db.SaveChangesAsync();

        var service = new ReservationService(db);
        var dto = new CreateReservationDto
        {
            CarId = car.Id,
            PickupDate = DateTime.UtcNow.Date.AddDays(3),
            ReturnDate = DateTime.UtcNow.Date.AddDays(6)
        };

        // Act
        var result = await service.CreateReservationAsync(dto, driver.Id);

        // Assert
        Assert.False(result.Success);
        Assert.Null(result.Reservation);
    }

    [Fact]
    public async Task CreateReservation_ShouldFail_WhenDatesOverlapWithExistingBooking()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);
        var service = new ReservationService(db);

        await service.CreateReservationAsync(new CreateReservationDto
        {
            CarId = car.Id,
            PickupDate = DateTime.UtcNow.Date.AddDays(10),
            ReturnDate = DateTime.UtcNow.Date.AddDays(15)
        }, driver.Id);

        // Preklapajući termin (12. do 17. dan)
        var overlappingDto = new CreateReservationDto
        {
            CarId = car.Id,
            PickupDate = DateTime.UtcNow.Date.AddDays(12),
            ReturnDate = DateTime.UtcNow.Date.AddDays(17)
        };

        // Act
        var result = await service.CreateReservationAsync(overlappingDto, driver.Id);

        // Assert
        Assert.False(result.Success);
        Assert.Equal(1, await db.Reservations.CountAsync());
    }

    [Fact]
    public async Task CancelUserReservation_ShouldFail_WhenLessThan24HoursBeforePickup()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);

        var reservation = new Reservation
        {
            CarId = car.Id,
            CarNameSnapshot = "BMW M4 (2024)",
            CarImageSnapshot = car.Image,
            UserId = driver.Id,
            AdminId = admin.Id,
            PickupDate = DateTime.UtcNow.AddHours(10),
            ReturnDate = DateTime.UtcNow.AddDays(3),
            Price = 270m,
            Status = ReservationStatus.Confirmed
        };
        db.Reservations.Add(reservation);
        await db.SaveChangesAsync();

        var service = new ReservationService(db);

        // Act
        var result = await service.CancelUserReservationAsync(reservation.Id, driver.Id);

        // Assert
        Assert.False(result.Success);
    }

    [Fact]
    public async Task ChangeReservationStatus_ShouldBlockInvalidTransition_FromCompletedToConfirmed()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);

        var reservation = new Reservation
        {
            CarId = car.Id,
            CarNameSnapshot = "BMW M4 (2024)",
            CarImageSnapshot = car.Image,
            UserId = driver.Id,
            AdminId = admin.Id,
            PickupDate = DateTime.UtcNow.AddDays(-5),
            ReturnDate = DateTime.UtcNow.AddDays(-2),
            Price = 270m,
            Status = ReservationStatus.Completed
        };
        db.Reservations.Add(reservation);
        await db.SaveChangesAsync();

        var service = new ReservationService(db);

        // Act
        var result = await service.ChangeReservationStatusAsync(new ChangeReservationStatusDto
        {
            ReservationId = reservation.Id,
            Status = ReservationStatus.Confirmed
        });

        // Assert
        Assert.False(result.Success);
    }
    
    [Fact]
    public async Task CreateReservation_ShouldFail_WhenDriverLicenseExpiresBeforeReturnDate()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);

        // License expires in 4 days, while vehicle return is in 7 days
        driver.LicenseExpiryDate = DateTime.UtcNow.Date.AddDays(4);
        await db.SaveChangesAsync();

        var service = new ReservationService(db);
        var dto = new CreateReservationDto
        {
            CarId = car.Id,
            PickupDate = DateTime.UtcNow.Date.AddDays(2),
            ReturnDate = DateTime.UtcNow.Date.AddDays(7)
        };

        // Act
        var result = await service.CreateReservationAsync(dto, driver.Id);

        // Assert
        Assert.False(result.Success);
    }

    [Fact]
    public async Task CreateReservation_ShouldFail_WhenDriverIsUnder21()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);

        driver.DateOfBirth = DateTime.UtcNow.Date.AddYears(-19); // 19 years old
        await db.SaveChangesAsync();

        var service = new ReservationService(db);
        var dto = new CreateReservationDto
        {
            CarId = car.Id,
            PickupDate = DateTime.UtcNow.Date.AddDays(2),
            ReturnDate = DateTime.UtcNow.Date.AddDays(5)
        };

        // Act
        var result = await service.CreateReservationAsync(dto, driver.Id);

        // Assert
        Assert.False(result.Success);
    }

    [Fact]
    public async Task CreateReservation_ShouldApply20PercentDiscount_For30OrMoreDays()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);
        var service = new ReservationService(db);

        // 30 days: $100 - 10% (car discount) = $90/day * 30 = $2700, minus 20% (30+ days) = $2160.00
        var dto = new CreateReservationDto
        {
            CarId = car.Id,
            PickupDate = DateTime.UtcNow.Date.AddDays(5),
            ReturnDate = DateTime.UtcNow.Date.AddDays(35)
        };

        // Act
        var result = await service.CreateReservationAsync(dto, driver.Id);

        // Assert
        Assert.True(result.Success);
        Assert.Equal(2160.00m, result.Reservation!.Price);
    }
}
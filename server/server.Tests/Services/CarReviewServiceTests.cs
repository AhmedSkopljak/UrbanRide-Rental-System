using Microsoft.EntityFrameworkCore;
using server.DTOs;
using server.Models;
using server.Models.Enums;
using server.Services;
using server.Tests.Helpers;
using Xunit;

namespace server.Tests.Services;

public class CarReviewServiceTests
{
    [Fact]
    public async Task AddReview_ShouldFail_WhenUserHasNoCompletedReservationForCar()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);

        // User only has a Confirmed (unfinished) reservation
        db.Reservations.Add(new Reservation
        {
            CarId = car.Id,
            CarNameSnapshot = "BMW M4 (2024)",
            CarImageSnapshot = car.Image,
            UserId = driver.Id,
            AdminId = admin.Id,
            PickupDate = DateTime.UtcNow.AddDays(1),
            ReturnDate = DateTime.UtcNow.AddDays(4),
            Price = 270m,
            Status = ReservationStatus.Confirmed
        });
        await db.SaveChangesAsync();

        var service = new CarReviewService(db);

        // Act
        var result = await service.AddReviewAsync(driver.Id, new CreateCarReviewDto
        {
            CarId = car.Id,
            Rating = 5,
            Comment = "Great car!"
        });

        // Assert
        Assert.False(result.Success);
        Assert.Null(result.Review);
    }

    [Fact]
    public async Task AddReview_ShouldSucceed_AfterCompletedRental_AndBlockDuplicateReview()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, driver, car) = await TestDataSeeder.SeedBasicDataAsync(db);

        db.Reservations.Add(new Reservation
        {
            CarId = car.Id,
            CarNameSnapshot = "BMW M4 (2024)",
            CarImageSnapshot = car.Image,
            UserId = driver.Id,
            AdminId = admin.Id,
            PickupDate = DateTime.UtcNow.AddDays(-6),
            ReturnDate = DateTime.UtcNow.AddDays(-2),
            Price = 360m,
            Status = ReservationStatus.Completed
        });
        await db.SaveChangesAsync();

        var service = new CarReviewService(db);

        // Act 1 - First review succeeds
        var firstResult = await service.AddReviewAsync(driver.Id, new CreateCarReviewDto
        {
            CarId = car.Id,
            Rating = 5,
            Comment = "  Perfect experience, clean and fast car.  "
        });

        // Act 2 - Second review for the same car must be rejected
        var duplicateResult = await service.AddReviewAsync(driver.Id, new CreateCarReviewDto
        {
            CarId = car.Id,
            Rating = 4,
            Comment = "Duplicate review attempt"
        });

        // Assert
        Assert.True(firstResult.Success);
        Assert.NotNull(firstResult.Review);
        Assert.Equal("Perfect experience, clean and fast car.", firstResult.Review!.Comment);

        Assert.False(duplicateResult.Success);
        Assert.Equal(1, await db.CarReviews.CountAsync());
    }

    [Fact]
    public async Task GetReviewsForCar_ShouldCalculateRoundedAverageRating()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver1, car) = await TestDataSeeder.SeedBasicDataAsync(db);

        var driver2 = new User
        {
            Name = "Second Driver",
            Email = "driver2@urbanride.com",
            Password = "hash",
            Role = UserRole.User
        };
        db.Users.Add(driver2);
        await db.SaveChangesAsync();

        db.CarReviews.AddRange(
            new CarReview { CarId = car.Id, UserId = driver1.Id, Rating = 5, Comment = "Top notch!" },
            new CarReview { CarId = car.Id, UserId = driver2.Id, Rating = 4, Comment = "Very good." }
        );
        await db.SaveChangesAsync();

        var service = new CarReviewService(db);

        // Act
        var summary = await service.GetReviewsForCarAsync(car.Id);

        // Assert
        Assert.Equal(2, summary.TotalReviews);
        Assert.Equal(4.5, summary.AverageRating);
    }

    [Fact]
    public async Task DeleteReview_ShouldBlockUnauthorizedUser_AndAllowAdmin()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (admin, author, car) = await TestDataSeeder.SeedBasicDataAsync(db);

        var stranger = new User
        {
            Name = "Stranger",
            Email = "stranger@urbanride.com",
            Password = "hash",
            Role = UserRole.User
        };
        db.Users.Add(stranger);
        await db.SaveChangesAsync();

        var review = new CarReview
        {
            CarId = car.Id,
            UserId = author.Id,
            Rating = 5,
            Comment = "Awesome car"
        };
        db.CarReviews.Add(review);
        await db.SaveChangesAsync();

        var service = new CarReviewService(db);

        // Act 1 - Another regular user cannot delete someone else's review
        var unauthorizedResult = await service.DeleteReviewAsync(review.Id, stranger.Id, isAdmin: false);
        Assert.False(unauthorizedResult.Success);

        // Act 2 - Admin can delete any review
        var adminResult = await service.DeleteReviewAsync(review.Id, admin.Id, isAdmin: true);
        Assert.True(adminResult.Success);
        Assert.Equal(0, await db.CarReviews.CountAsync());
    }
}
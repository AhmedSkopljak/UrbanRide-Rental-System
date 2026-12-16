using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Moq;
using server.DTOs;
using server.Interfaces;
using server.Models.Enums;
using server.Services;
using server.Tests.Helpers;
using Xunit;

namespace server.Tests.Services;

public class UserServiceTests
{
    private static IConfiguration BuildTestConfiguration()
    {
        var inMemorySettings = new Dictionary<string, string?>
        {
            { "JwtSecret", "SuperSecretTestKeyForUrbanRideJwtTokenGeneration2026!" }
        };

        return new ConfigurationBuilder()
            .AddInMemoryCollection(inMemorySettings)
            .Build();
    }

    [Fact]
    public async Task RegisterAndLogin_ShouldReturnValidJwtToken()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        var userService = new UserService(db, config, imageMock.Object);

        // Act - Register
        var registerResult = await userService.RegisterAsync(new RegisterDto
        {
            Name = "Novi Korisnik",
            Email = "novi@urbanride.com",
            Password = "Password123!"
        });

        // Assert - Register
        Assert.True(registerResult.Success);
        Assert.False(string.IsNullOrWhiteSpace(registerResult.Token));

        // Act - Login
        var loginResult = await userService.LoginAsync(new LoginDto
        {
            Email = "novi@urbanride.com",
            Password = "Password123!"
        });

        // Assert - Login
        Assert.True(loginResult.Success);
        Assert.False(string.IsNullOrWhiteSpace(loginResult.Token));
    }

    [Fact]
    public async Task Register_ShouldFail_WhenEmailAlreadyExists()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        await TestDataSeeder.SeedBasicDataAsync(db);

        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        var userService = new UserService(db, config, imageMock.Object);

        // Act
        var result = await userService.RegisterAsync(new RegisterDto
        {
            Name = "Dupli Email",
            Email = "driver@urbanride.com",
            Password = "Password123!"
        });

        // Assert
        Assert.False(result.Success);
    }

    [Fact]
    public async Task UpdateProfile_ShouldResetVerificationToPending_WhenDriverLicenseChanges()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, _) = await TestDataSeeder.SeedBasicDataAsync(db);

        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        var userService = new UserService(db, config, imageMock.Object);

        // Act
        var result = await userService.UpdateProfileAsync(driver.Id, new UpdateProfileDto
        {
            Name = driver.Name,
            PhoneNumber = driver.PhoneNumber,
            DateOfBirth = driver.DateOfBirth,
            DriverLicenseNumber = "NEW-LICENSE-999",
            LicenseExpiryDate = driver.LicenseExpiryDate
        });

        // Assert
        Assert.True(result.Success);
        var updatedUser = await db.Users.FirstAsync(u => u.Id == driver.Id);
        Assert.Equal(DriverVerificationStatus.Pending, updatedUser.VerificationStatus);
    }
    
    [Fact]
    public async Task ChangePassword_ShouldRejectWrongCurrentPassword_AndSucceedWithValidOne()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, _) = await TestDataSeeder.SeedBasicDataAsync(db);
        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        var userService = new UserService(db, config, imageMock.Object);

        // Act 1 - Incorrect current password
        var wrongResult = await userService.ChangePasswordAsync(driver.Id, new ChangePasswordDto
        {
            CurrentPassword = "WrongPassword123!",
            NewPassword = "NewSecurePassword123!"
        });
        Assert.False(wrongResult.Success);

        // Act 2 - Valid current password ("Driver123!" from TestDataSeeder)
        var validResult = await userService.ChangePasswordAsync(driver.Id, new ChangePasswordDto
        {
            CurrentPassword = "Driver123!",
            NewPassword = "NewSecurePassword123!"
        });
        Assert.True(validResult.Success);

        // Verify that logging in with the new password succeeds
        var loginResult = await userService.LoginAsync(new LoginDto
        {
            Email = driver.Email,
            Password = "NewSecurePassword123!"
        });
        Assert.True(loginResult.Success);
    }
}
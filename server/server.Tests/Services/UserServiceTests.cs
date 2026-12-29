using Microsoft.AspNetCore.Http;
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

    private static IFormFile CreateMockFormFile(string fileName = "license.jpg", long length = 1024)
    {
        var fileMock = new Mock<IFormFile>();
        fileMock.Setup(f => f.FileName).Returns(fileName);
        fileMock.Setup(f => f.Length).Returns(length);
        return fileMock.Object;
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
    public async Task Register_ShouldFail_WhenPasswordIsTooShortOrEmailIsInvalid()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        var userService = new UserService(db, config, imageMock.Object);

        // Act 1 - Short password (< 8 chars)
        var shortPassResult = await userService.RegisterAsync(new RegisterDto
        {
            Name = "Test User",
            Email = "valid@urbanride.com",
            Password = "short"
        });

        // Act 2 - Invalid email format
        var invalidEmailResult = await userService.RegisterAsync(new RegisterDto
        {
            Name = "Test User",
            Email = "not-an-email",
            Password = "ValidPassword123!"
        });

        // Assert
        Assert.False(shortPassResult.Success);
        Assert.False(invalidEmailResult.Success);
    }

    [Fact]
    public async Task Login_ShouldFail_WithGenericMessage_WhenPasswordIsWrongOrUserNotFound()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        await TestDataSeeder.SeedBasicDataAsync(db);
        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        var userService = new UserService(db, config, imageMock.Object);

        // Act
        var wrongPass = await userService.LoginAsync(new LoginDto
        {
            Email = "driver@urbanride.com",
            Password = "WrongPassword!"
        });

        var unknownUser = await userService.LoginAsync(new LoginDto
        {
            Email = "nobody@urbanride.com",
            Password = "Password123!"
        });

        // Assert
        Assert.False(wrongPass.Success);
        Assert.False(unknownUser.Success);
        Assert.Equal("Invalid email or password.", wrongPass.Message);
        Assert.Equal("Invalid email or password.", unknownUser.Message);
    }

    [Fact]
    public async Task Login_ShouldBeCaseInsensitive_AndTrimEmail()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        await TestDataSeeder.SeedBasicDataAsync(db);
        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        var userService = new UserService(db, config, imageMock.Object);

        // Act
        var result = await userService.LoginAsync(new LoginDto
        {
            Email = "  DRIVER@UrbanRide.com  ",
            Password = "Driver123!"
        });

        // Assert
        Assert.True(result.Success);
        Assert.False(string.IsNullOrWhiteSpace(result.Token));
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
    public async Task UpdateProfile_ShouldKeepVerifiedStatus_WhenLicenseDetailsDoNotChange()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, _) = await TestDataSeeder.SeedBasicDataAsync(db);
        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        var userService = new UserService(db, config, imageMock.Object);

        // Act - mijenjamo samo ime i grad
        var result = await userService.UpdateProfileAsync(driver.Id, new UpdateProfileDto
        {
            Name = "Novo Ime",
            City = "Sarajevo",
            PhoneNumber = driver.PhoneNumber,
            DateOfBirth = driver.DateOfBirth,
            DriverLicenseNumber = driver.DriverLicenseNumber,
            LicenseExpiryDate = driver.LicenseExpiryDate
        });

        // Assert
        Assert.True(result.Success);
        var updatedUser = await db.Users.FirstAsync(u => u.Id == driver.Id);
        Assert.Equal("Novo Ime", updatedUser.Name);
        Assert.Equal("Sarajevo", updatedUser.City);
        Assert.Equal(DriverVerificationStatus.Verified, updatedUser.VerificationStatus);
    }

    [Fact]
    public async Task UploadDriverLicense_ShouldSetStatusToPending_AndClearVerificationNote()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, _) = await TestDataSeeder.SeedBasicDataAsync(db);
        driver.VerificationStatus = DriverVerificationStatus.Rejected;
        driver.VerificationNote = "Blurry photo";
        await db.SaveChangesAsync();

        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        imageMock.Setup(i => i.UploadImageAsync(It.IsAny<IFormFile>(), "/licenses", true))
                 .ReturnsAsync("https://cdn.example.com/private/license.jpg");

        var userService = new UserService(db, config, imageMock.Object);
        var mockFile = CreateMockFormFile();

        // Act
        var result = await userService.UploadDriverLicenseAsync(driver.Id, mockFile);

        // Assert
        Assert.True(result.Success);
        Assert.Equal("https://cdn.example.com/private/license.jpg", result.LicenseImageUrl);

        var updatedUser = await db.Users.FirstAsync(u => u.Id == driver.Id);
        Assert.Equal(DriverVerificationStatus.Pending, updatedUser.VerificationStatus);
        Assert.Null(updatedUser.VerificationNote);
        Assert.Equal("https://cdn.example.com/private/license.jpg", updatedUser.DriverLicenseImageUrl);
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

    [Fact]
    public async Task ChangePassword_ShouldFail_WhenNewPasswordIsSameAsCurrent()
    {
        // Arrange
        await using var db = TestDbFactory.CreateFreshDbContext();
        var (_, driver, _) = await TestDataSeeder.SeedBasicDataAsync(db);
        var config = BuildTestConfiguration();
        var imageMock = new Mock<IImageService>();
        var userService = new UserService(db, config, imageMock.Object);

        // Act
        var result = await userService.ChangePasswordAsync(driver.Id, new ChangePasswordDto
        {
            CurrentPassword = "Driver123!",
            NewPassword = "Driver123!"
        });

        // Assert
        Assert.False(result.Success);
        Assert.Equal("New password must be different from the current password.", result.Message);
    }
}
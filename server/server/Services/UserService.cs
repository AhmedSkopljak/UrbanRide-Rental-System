using System.IdentityModel.Tokens.Jwt;
using System.Net.Mail;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using server.Data;
using server.DTOs;
using server.Interfaces;
using server.Models;
using server.Models.Enums;

namespace server.Services;

public class UserService : IUserService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly IImageService _imageService;

    public UserService(AppDbContext context, IConfiguration configuration, IImageService imageService)
    {
        _context = context;
        _configuration = configuration;
        _imageService = imageService;
    }

    public async Task<(bool Success, string Message, string? Token)> RegisterAsync(RegisterDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.Email) ||
            string.IsNullOrWhiteSpace(dto.Password) || dto.Password.Length < 8)
        {
            return (false, "Please fill in all fields (password must be at least 8 characters).", null);
        }

        var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
        if (!MailAddress.TryCreate(normalizedEmail, out _))
        {
            return (false, "Please enter a valid email address.", null);
        }

        var userExists = await _context.Users.AnyAsync(u => u.Email == normalizedEmail);
        if (userExists)
        {
            return (false, "User with that email already exists.", null);
        }

        string hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Password);

        var newUser = new User
        {
            Name = dto.Name.Trim(),
            Email = normalizedEmail,
            Password = hashedPassword
        };

        _context.Users.Add(newUser);
        await _context.SaveChangesAsync();

        string token = GenerateToken(newUser);
        return (true, "User registered successfully.", token);
    }

    public async Task<(bool Success, string Message, string? Token)> LoginAsync(LoginDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
        {
            return (false, "Invalid email or password.", null);
        }

        var normalizedEmail = dto.Email.Trim().ToLowerInvariant();
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail);

        // Return a generic message so attackers cannot enumerate existing email addresses
        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.Password))
        {
            return (false, "Invalid email or password.", null);
        }

        string token = GenerateToken(user);
        return (true, "Login successful.", token);
    }

    public async Task<(bool Success, string Message, User? User)> GetUserDataAsync(int userId)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return (false, "User does not exist.", null);
        }

        return (true, "User found.", user);
    }

    public async Task<(bool Success, string Message, string? ImageUrl)> UpdateUserImageAsync(int userId, UpdateUserImageDto dto)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "User does not exist.", null);
            }

            if (dto.Image == null || dto.Image.Length == 0)
            {
                return (false, "Image file is required.", null);
            }

            string uploadedUrl = await _imageService.UploadImageAsync(dto.Image, folder: "/avatars");
            if (string.IsNullOrEmpty(uploadedUrl))
            {
                return (false, "Failed to upload image.", null);
            }

            user.Image = uploadedUrl;
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return (true, "Profile image updated successfully.", uploadedUrl);
        }
        catch (ArgumentException ex)
        {
            return (false, ex.Message, null);
        }
        catch (Exception)
        {
            return (false, "An unexpected error occurred while uploading the profile image.", null);
        }
    }

    public async Task<(bool Success, string Message, User? User)> UpdateProfileAsync(int userId, UpdateProfileDto dto)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "User not found.", null);
            }

            // If driver's license details change after already being verified, reset status to Pending
            bool licenseDetailsChanged =
                !string.Equals(user.DriverLicenseNumber, dto.DriverLicenseNumber?.Trim(), StringComparison.OrdinalIgnoreCase) ||
                user.LicenseExpiryDate?.Date != dto.LicenseExpiryDate?.Date;

            user.Name = dto.Name.Trim();
            user.PhoneNumber = string.IsNullOrWhiteSpace(dto.PhoneNumber) ? null : dto.PhoneNumber.Trim();
            user.DateOfBirth = dto.DateOfBirth;
            user.Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address.Trim();
            user.City = string.IsNullOrWhiteSpace(dto.City) ? null : dto.City.Trim();
            user.Country = string.IsNullOrWhiteSpace(dto.Country) ? null : dto.Country.Trim();
            user.DriverLicenseNumber = string.IsNullOrWhiteSpace(dto.DriverLicenseNumber) ? null : dto.DriverLicenseNumber.Trim();
            user.LicenseExpiryDate = dto.LicenseExpiryDate;
            user.UpdatedAt = DateTime.UtcNow;

            if (licenseDetailsChanged && !string.IsNullOrEmpty(user.DriverLicenseImageUrl))
            {
                user.VerificationStatus = DriverVerificationStatus.Pending;
                user.VerificationNote = null;
            }

            await _context.SaveChangesAsync();

            return (true, "Profile updated successfully.", user);
        }
        catch (Exception)
        {
            return (false, "An unexpected error occurred while updating the profile.", null);
        }
    }

    public async Task<(bool Success, string Message, string? LicenseImageUrl)> UploadDriverLicenseAsync(int userId, IFormFile licenseImage)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "User not found.", null);
            }

            if (licenseImage == null || licenseImage.Length == 0)
            {
                return (false, "Driver's license photo is required.", null);
            }

            string uploadedUrl = await _imageService.UploadImageAsync(licenseImage, folder: "/licenses", isPrivate: true);
            if (string.IsNullOrEmpty(uploadedUrl))
            {
                return (false, "Failed to upload photo.", null);
            }

            user.DriverLicenseImageUrl = uploadedUrl;
            user.VerificationStatus = DriverVerificationStatus.Pending;
            user.VerificationNote = null;
            user.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return (true, "Driver's license submitted for verification.", uploadedUrl);
        }
        catch (ArgumentException ex)
        {
            return (false, ex.Message, null);
        }
        catch (Exception)
        {
            return (false, "An unexpected error occurred while uploading the driver's license.", null);
        }
    }

    public async Task<(bool Success, string Message)> ChangePasswordAsync(int userId, ChangePasswordDto dto)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "User not found.");
            }

            if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.Password))
            {
                return (false, "Current password is incorrect.");
            }

            if (dto.CurrentPassword == dto.NewPassword)
            {
                return (false, "New password must be different from the current password.");
            }

            user.Password = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            user.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return (true, "Password changed successfully.");
        }
        catch (Exception)
        {
            return (false, "An unexpected error occurred while changing the password.");
        }
    }

    private string GenerateToken(User user)
    {
        var secretKey = _configuration["JwtSecret"];
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        string roleName = user.Role == UserRole.Admin ? "Admin" : "User";

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, roleName)
        };

        var token = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
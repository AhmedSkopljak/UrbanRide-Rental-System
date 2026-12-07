using System.IdentityModel.Tokens.Jwt;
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
            return (false, "Fill in all the fields", null);
        }

        var userExists = await _context.Users.AnyAsync(u => u.Email == dto.Email);
        if (userExists)
        {
            return (false, "User with that email already exists", null);
        }

        string hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Password);

        var newUser = new User
        {
            Name = dto.Name,
            Email = dto.Email,
            Password = hashedPassword
        };

        _context.Users.Add(newUser);
        await _context.SaveChangesAsync();

        string token = GenerateToken(newUser);
        return (true, "User registered successfully", token);
    }

    public async Task<(bool Success, string Message, string? Token)> LoginAsync(LoginDto dto)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
        if (user == null)
        {
            return (false, "User with that email doesn't exist", null);
        }

        bool isMatch = BCrypt.Net.BCrypt.Verify(dto.Password, user.Password);
        if (!isMatch)
        {
            return (false, "Invalid credentials", null);
        }

        string token = GenerateToken(user);
        return (true, "Login successful", token);
    }

    public async Task<(bool Success, string Message, User? User)> GetUserDataAsync(int userId)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null)
        {
            return (false, "User does not exist", null);
        }

        return (true, "User found", user);
    }

    public async Task<(bool Success, string Message, string? ImageUrl)> UpdateUserImageAsync(int userId, UpdateUserImageDto dto)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "User does not exist", null);
            }

            if (dto.Image == null || dto.Image.Length == 0)
            {
                return (false, "Image file is required", null);
            }

            string uploadedUrl = await _imageService.UploadImageAsync(dto.Image);
            if (string.IsNullOrEmpty(uploadedUrl))
            {
                return (false, "Failed to upload image", null);
            }

            user.Image = uploadedUrl;
            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return (true, "Profile image updated successfully", uploadedUrl);
        }
        catch (Exception ex)
        {
            return (false, $"Error uploading image: {ex.Message}", null);
        }
    }

    public async Task<(bool Success, string Message, User? User)> UpdateProfileAsync(int userId, UpdateProfileDto dto)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "Korisnik nije pronađen.", null);
            }

            // Ako mijenja broj vozačke dozvole nakon što je već bio verifikovan, vraćamo na Pending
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

            return (true, "Profil je uspješno ažuriran.", user);
        }
        catch (Exception ex)
        {
            return (false, $"Greška pri ažuriranju profila: {ex.Message}", null);
        }
    }

    public async Task<(bool Success, string Message, string? LicenseImageUrl)> UploadDriverLicenseAsync(int userId, IFormFile licenseImage)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "Korisnik nije pronađen.", null);
            }

            if (licenseImage == null || licenseImage.Length == 0)
            {
                return (false, "Fotografija vozačke dozvole je obavezna.", null);
            }

            string uploadedUrl = await _imageService.UploadImageAsync(licenseImage);
            if (string.IsNullOrEmpty(uploadedUrl))
            {
                return (false, "Upload fotografije nije uspio.", null);
            }

            user.DriverLicenseImageUrl = uploadedUrl;
            user.VerificationStatus = DriverVerificationStatus.Pending;
            user.VerificationNote = null;
            user.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return (true, "Vozačka dozvola je poslana na verifikaciju.", uploadedUrl);
        }
        catch (Exception ex)
        {
            return (false, $"Greška pri uploadu vozačke dozvole: {ex.Message}", null);
        }
    }

    public async Task<(bool Success, string Message)> ChangePasswordAsync(int userId, ChangePasswordDto dto)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "Korisnik nije pronađen.");
            }

            if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.Password))
            {
                return (false, "Trenutna lozinka nije ispravna.");
            }

            if (dto.CurrentPassword == dto.NewPassword)
            {
                return (false, "Nova lozinka mora biti drugačija od trenutne.");
            }

            user.Password = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            user.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return (true, "Lozinka je uspješno promijenjena.");
        }
        catch (Exception ex)
        {
            return (false, $"Greška pri promjeni lozinke: {ex.Message}");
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
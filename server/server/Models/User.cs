using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using server.Models.Enums;

namespace server.Models;

public class User
{
    public int Id { get; set; }

    [Required]
    public string Name { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [JsonIgnore]
    public string Password { get; set; } = string.Empty;

    public UserRole Role { get; set; } = UserRole.User; // "admin/owner" or "user"

    public string Image { get; set; } = string.Empty;

    // Personal & Contact Info
    [MaxLength(30)]
    public string? PhoneNumber { get; set; }

    public DateTime? DateOfBirth { get; set; }

    [MaxLength(150)]
    public string? Address { get; set; }

    [MaxLength(80)]
    public string? City { get; set; }

    [MaxLength(80)]
    public string? Country { get; set; }

    // Driver's License & Verification (KYC)
    [MaxLength(50)]
    public string? DriverLicenseNumber { get; set; }

    public DateTime? LicenseExpiryDate { get; set; }

    public string? DriverLicenseImageUrl { get; set; }

    public DriverVerificationStatus VerificationStatus { get; set; } = DriverVerificationStatus.Unverified;

    [MaxLength(500)]
    public string? VerificationNote { get; set; }

    // Timestamps
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // Relationships
    [JsonIgnore]
    public ICollection<Car> Cars { get; set; } = new List<Car>(); // Automobili koje je dodao vlasnik

    [JsonIgnore]
    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>(); // Rezervacije kupca
}
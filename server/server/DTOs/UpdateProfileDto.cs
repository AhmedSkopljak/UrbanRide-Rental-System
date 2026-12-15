using System.ComponentModel.DataAnnotations;

namespace server.DTOs;

public class UpdateProfileDto
{
    [Required(ErrorMessage = "Full name is required.")]
    [MinLength(2, ErrorMessage = "Name must be at least 2 characters long.")]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(30)]
    public string? PhoneNumber { get; set; }

    public DateTime? DateOfBirth { get; set; }

    [MaxLength(150)]
    public string? Address { get; set; }

    [MaxLength(80)]
    public string? City { get; set; }

    [MaxLength(80)]
    public string? Country { get; set; }

    [MaxLength(50)]
    public string? DriverLicenseNumber { get; set; }

    public DateTime? LicenseExpiryDate { get; set; }
}
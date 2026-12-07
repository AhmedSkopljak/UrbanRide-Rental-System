using System.ComponentModel.DataAnnotations;

namespace server.DTOs;

public class UpdateProfileDto
{
    [Required(ErrorMessage = "Ime i prezime su obavezni.")]
    [MinLength(2, ErrorMessage = "Ime mora imati najmanje 2 karaktera.")]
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
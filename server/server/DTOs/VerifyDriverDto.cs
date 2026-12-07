using System.ComponentModel.DataAnnotations;
using server.Models.Enums;

namespace server.DTOs;

public class VerifyDriverDto
{
    [Required]
    public DriverVerificationStatus Status { get; set; }

    [MaxLength(500)]
    public string? Note { get; set; }
}
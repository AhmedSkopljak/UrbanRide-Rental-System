using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class VehicleImage
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(2048)]
    public string ImageUrl { get; set; } = string.Empty;

    [Required]
    public int VehicleId { get; set; }
    [ForeignKey("VehicleId")]
    public Vehicle? Vehicle { get; set; }
}
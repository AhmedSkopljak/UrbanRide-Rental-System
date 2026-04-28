using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class PriceTier
{
    [Key]
    public int Id { get; set; }

    [Required]
    public int MinDays { get; set; }

    [Required]
    [Column(TypeName = "decimal(18,2)")]
    public decimal PricePerDay { get; set; }

    [Required]
    public int VehicleId { get; set; }
    [ForeignKey("VehicleId")]
    public Vehicle? Vehicle { get; set; }
}
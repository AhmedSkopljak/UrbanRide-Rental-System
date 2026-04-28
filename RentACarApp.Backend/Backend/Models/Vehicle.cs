using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class Vehicle
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string Brand { get; set; } = string.Empty;

    [Required]
    [MaxLength(50)]
    public string Model { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string PlateNumber { get; set; } = string.Empty;

    [Column(TypeName = "decimal(18,2)")]
    public decimal BasePricePerHour { get; set; }

    [Required]
    [MaxLength(2048)]
    public string ThumbnailUrl { get; set; } = string.Empty;

    public bool IsAvailable { get; set; } // Tvoj 'blob' iz dijagrama

    // FK veza ka kategoriji
    [Required]
    public int CategoryId { get; set; }
    [ForeignKey("CategoryId")]
    public Category? Category { get; set; }

    // Relacije ka slikama, cijenama i rezervacijama
    public ICollection<VehicleImage> Images { get; set; } = new List<VehicleImage>();
    public ICollection<PriceTier> PriceTiers { get; set; } = new List<PriceTier>();
    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();
}
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class Reservation
{
    [Key]
    public int Id { get; set; }

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalPrice { get; set; }

    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Pending";
    
    [Required]
    [MaxLength(100)]
    public string PickupLocation { get; set; }

    [Required]
    [MaxLength(100)]
    public string ReturnLocation { get; set; }

    [Required]
    public int UserId { get; set; }
    [ForeignKey("UserId")]
    public User? User { get; set; }

    [Required]
    public int VehicleId { get; set; }
    [ForeignKey("VehicleId")]
    public Vehicle? Vehicle { get; set; }

    public Review? Review { get; set; }
    public Payment? Payment { get; set; }
}
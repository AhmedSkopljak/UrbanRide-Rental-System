using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class Payment
{
    [Key]
    public int Id { get; set; }

    [MaxLength(255)]
    public string? StripeSessionId { get; set; } // Nullable

    [Required]
    [MaxLength(20)]
    public string Method { get; set; } = "Stripe";

    public bool IsPaid { get; set; } = false;

    public DateTime? PaidAt { get; set; } // Nullable

    [Required]
    public int ReservationId { get; set; }
    [ForeignKey("ReservationId")]
    public Reservation? Reservation { get; set; }
}
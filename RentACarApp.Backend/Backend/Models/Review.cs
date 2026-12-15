using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Backend.Models;

public class Review
{
    [Key]
    public int Id { get; set; }

    [Range(1, 5)]
    public int Rating { get; set; }

    [MaxLength(1000)]
    public string? Comment { get; set; } // Nullable kao na dijagramu

    public bool IsApproved { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.Now;

    [Required]
    public int ReservationId { get; set; }
    [ForeignKey("ReservationId")]
    public Reservation? Reservation { get; set; }
}
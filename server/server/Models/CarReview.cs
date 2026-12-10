using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace server.Models;

public class CarReview
{
    public int Id { get; set; }

    public int CarId { get; set; }

    [JsonIgnore]
    public Car? Car { get; set; }

    public int UserId { get; set; }

    [JsonIgnore]
    public User? User { get; set; }

    [Range(1, 5)]
    public int Rating { get; set; }

    [Required]
    [MaxLength(1000)]
    public string Comment { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
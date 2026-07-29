using System.Text.Json.Serialization;

namespace server.Models;

public class Reservation
{
    public int Id { get; set; }

    // Relacija s Autom
    [JsonPropertyName("car")]
    public int CarId { get; set; }

    public Car? Car { get; set; }

    // Id Kupca koji rezervira
    [JsonPropertyName("user")]
    public int UserId { get; set; }

    [JsonIgnore]
    public User? User { get; set; }

    // Id Vlasnika auta (Admina)
    [JsonPropertyName("owner")]
    public int OwnerId { get; set; }

    [JsonPropertyName("pickupDate")]
    public DateTime PickupDate { get; set; }

    [JsonPropertyName("returnDate")]
    public DateTime ReturnDate { get; set; }

    [JsonPropertyName("status")]
    public string Status { get; set; } = "pending"; // "confirmed", "pending", "cancelled"

    [JsonPropertyName("price")]
    public decimal Price { get; set; }

    [JsonPropertyName("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
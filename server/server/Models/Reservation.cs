using System.Text.Json.Serialization;
using server.Models.Enums;

namespace server.Models;

public class Reservation
{
    public int Id { get; set; }

    // 1. Relationship to the Vehicle (nullable so reservations survive vehicle deletion)
    public int? CarId { get; set; }

    [JsonPropertyName("car")]
    public Car? Car { get; set; }

    // Snapshot of vehicle data at the time of reservation
    [JsonPropertyName("carNameSnapshot")]
    public string CarNameSnapshot { get; set; } = string.Empty;

    [JsonPropertyName("carImageSnapshot")]
    public string CarImageSnapshot { get; set; } = string.Empty;

    // 2. ID and relationship of the Customer making the reservation
    public int UserId { get; set; }

    [JsonPropertyName("user")]
    public User? User { get; set; }

    // 3. ID and relationship of the Admin (Vehicle owner)
    public int AdminId { get; set; }

    [JsonPropertyName("admin")]
    public User? Admin { get; set; }

    // 4. Reservation dates
    [JsonPropertyName("pickupDate")]
    public DateTime PickupDate { get; set; }

    [JsonPropertyName("returnDate")]
    public DateTime ReturnDate { get; set; }

    // 5. Status using Enum
    [JsonPropertyName("status")]
    public ReservationStatus Status { get; set; } = ReservationStatus.Pending;

    // 6. Total reservation price
    [JsonPropertyName("price")]
    public decimal Price { get; set; }

    // 7. Timestamp
    [JsonPropertyName("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
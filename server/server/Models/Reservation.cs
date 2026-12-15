using System.Text.Json.Serialization;
using server.Models.Enums;

namespace server.Models;

public class Reservation
{
    public int Id { get; set; }

    // 1. Relacija s Automobilom (nullable da rezervacije prežive brisanje vozila)
    public int? CarId { get; set; }

    [JsonPropertyName("car")]
    public Car? Car { get; set; }

    // Snapshot podataka vozila u trenutku rezervacije
    [JsonPropertyName("carNameSnapshot")]
    public string CarNameSnapshot { get; set; } = string.Empty;

    [JsonPropertyName("carImageSnapshot")]
    public string CarImageSnapshot { get; set; } = string.Empty;

    // 2. Id i relacija Kupca koji rezerviše
    public int UserId { get; set; }

    [JsonPropertyName("user")]
    public User? User { get; set; }

    // 3. Id i relacija Admina (Vlasnika auta)
    public int AdminId { get; set; }

    [JsonPropertyName("admin")]
    public User? Admin { get; set; }

    // 4. Datumi rezervacije
    [JsonPropertyName("pickupDate")]
    public DateTime PickupDate { get; set; }

    [JsonPropertyName("returnDate")]
    public DateTime ReturnDate { get; set; }

    // 5. Status pomoću Enuma
    [JsonPropertyName("status")]
    public ReservationStatus Status { get; set; } = ReservationStatus.Pending;

    // 6. Ukupna cijena rezervacije
    [JsonPropertyName("price")]
    public decimal Price { get; set; }

    // 7. Timestamp
    [JsonPropertyName("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
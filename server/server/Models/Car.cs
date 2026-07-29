using System.Text.Json.Serialization;

namespace server.Models;

public class Car
{
    public int Id { get; set; }

    // Foreign key prema Adminu/Vlasniku auta
    [JsonPropertyName("owner")]
    public int OwnerId { get; set; }

    [JsonIgnore]
    public User? Owner { get; set; }

    [JsonPropertyName("brand")]
    public string Brand { get; set; } = string.Empty;

    [JsonPropertyName("model")]
    public string Model { get; set; } = string.Empty;

    [JsonPropertyName("image")]
    public string Image { get; set; } = string.Empty;

    [JsonPropertyName("year")]
    public int Year { get; set; }

    [JsonPropertyName("category")]
    public string Category { get; set; } = string.Empty;

    [JsonPropertyName("seating_capacity")]
    public int SeatingCapacity { get; set; }

    [JsonPropertyName("fuel_type")]
    public string FuelType { get; set; } = string.Empty;

    [JsonPropertyName("transmission")]
    public string Transmission { get; set; } = string.Empty;

    [JsonPropertyName("pricePerDay")]
    public decimal PricePerDay { get; set; }

    [JsonPropertyName("location")]
    public string Location { get; set; } = string.Empty;

    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;

    [JsonPropertyName("isAvaliable")]
    public bool IsAvaliable { get; set; } = true;

    [JsonPropertyName("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Relacija prema rezervacijama
    [JsonIgnore]
    public List<Reservation> Reservations { get; set; } = new();
}
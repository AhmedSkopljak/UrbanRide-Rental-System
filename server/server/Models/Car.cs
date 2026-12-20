using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace server.Models;

public class Car
{
    public int Id { get; set; }

    // Foreign key referencing the Admin who added the car
    [JsonPropertyName("admin")]
    public int AdminId { get; set; }

    [JsonIgnore]
    public User? Admin { get; set; }

    [Required]
    public string Brand { get; set; } = string.Empty;

    [Required]
    public string Model { get; set; } = string.Empty;

    [Required]
    public string Image { get; set; } = string.Empty;

    [Required]
    public int Year { get; set; }

    [Required]
    public string Category { get; set; } = string.Empty;

    [Required]
    [JsonPropertyName("seating_capacity")]
    public int SeatingCapacity { get; set; }

    [Required]
    [JsonPropertyName("fuel_type")]
    public string FuelType { get; set; } = string.Empty;

    [Required]
    public string Transmission { get; set; } = string.Empty;

    [Required]
    [Column(TypeName = "decimal(18,2)")]
    [JsonPropertyName("pricePerDay")]
    public decimal PricePerDay { get; set; }

    [Range(0, 90)]
    [JsonPropertyName("discountPercentage")]
    public int DiscountPercentage { get; set; } = 0;

    [NotMapped]
    [JsonPropertyName("discountedPricePerDay")]
    public decimal DiscountedPricePerDay => DiscountPercentage > 0
        ? Math.Round(PricePerDay * (100 - DiscountPercentage) / 100m, 2, MidpointRounding.AwayFromZero)
        : PricePerDay;

    [Required]
    public string Location { get; set; } = string.Empty;

    [Required]
    public string Description { get; set; } = string.Empty;

    // Stored as comma-separated values in DB, ignored in JSON output
    [JsonIgnore]
    public string? FeaturesRaw { get; set; }

    // Exposed as a clean string list to the frontend
    [NotMapped]
    [JsonPropertyName("features")]
    public List<string> Features => string.IsNullOrWhiteSpace(FeaturesRaw)
        ? new List<string>()
        : FeaturesRaw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();

    [JsonPropertyName("isAvailable")]
    public bool IsAvailable { get; set; } = true;

    [JsonPropertyName("isDeleted")]
    public bool IsDeleted { get; set; } = false;

    [JsonPropertyName("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Stored as semicolon/comma-separated URLs in DB, ignored in JSON output
    [JsonIgnore]
    public string? GalleryImagesRaw { get; set; }
    
    // Exposed as a clean string list to the frontend
    [NotMapped]
    [JsonPropertyName("galleryImages")]
    public List<string> GalleryImages => string.IsNullOrWhiteSpace(GalleryImagesRaw)
        ? new List<string>()
        : GalleryImagesRaw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).ToList();

    // Relationship to reservations
    [JsonIgnore]
    public List<Reservation> Reservations { get; set; } = new();

    // Relationship to reviews
    [JsonIgnore]
    public List<CarReview> Reviews { get; set; } = new();

    [NotMapped]
    [JsonPropertyName("averageRating")]
    public double AverageRating => Reviews != null && Reviews.Count > 0
        ? Math.Round(Reviews.Average(r => r.Rating), 1)
        : 0;

    [NotMapped]
    [JsonPropertyName("totalReviews")]
    public int TotalReviews => Reviews?.Count ?? 0;
}
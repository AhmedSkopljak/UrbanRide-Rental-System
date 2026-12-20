using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace server.DTOs;

public class CreateCarDto : IValidatableObject
{
    [Required(ErrorMessage = "Brand is required.")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "Brand must be between 2 and 50 characters.")]
    public string Brand { get; set; } = string.Empty;

    [Required(ErrorMessage = "Model is required.")]
    [StringLength(50, MinimumLength = 1, ErrorMessage = "Model must be between 1 and 50 characters.")]
    public string Model { get; set; } = string.Empty;

    [Required(ErrorMessage = "Year is required.")]
    public int Year { get; set; }

    [Required(ErrorMessage = "Category is required.")]
    [RegularExpression(
        "^(Hatchback|Sedan|Station Wagon|SUV|Van|Luxury / Sport)$",
        ErrorMessage = "Category must be Hatchback, Sedan, Station Wagon, SUV, Van, or Luxury / Sport."
    )]
    public string Category { get; set; } = string.Empty;

    [Required(ErrorMessage = "Seating capacity is required.")]
    [Range(1, 15, ErrorMessage = "Seating capacity must be between 1 and 15.")]
    public int SeatingCapacity { get; set; }

    [Required(ErrorMessage = "Fuel type is required.")]
    [RegularExpression("^(Gas|Diesel|Petrol|Electric|Hybrid)$", ErrorMessage = "Invalid fuel type.")]
    public string FuelType { get; set; } = string.Empty;

    [Required(ErrorMessage = "Transmission is required.")]
    [RegularExpression("^(Automatic|Manual|Semi-automatic)$", ErrorMessage = "Invalid transmission type.")]
    public string Transmission { get; set; } = string.Empty;

    [Required(ErrorMessage = "Daily price is required.")]
    [Range(1, 10000, ErrorMessage = "Daily price must be between 1 and 10,000.")]
    public decimal PricePerDay { get; set; }

    [Range(0, 90, ErrorMessage = "Discount percentage must be between 0 and 90.")]
    public int DiscountPercentage { get; set; } = 0;

    [Required(ErrorMessage = "Location is required.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Location must be between 2 and 100 characters.")]
    public string Location { get; set; } = string.Empty;

    [Required(ErrorMessage = "Description is required.")]
    [StringLength(1000, MinimumLength = 10, ErrorMessage = "Description must be between 10 and 1000 characters.")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Vehicle image is required.")]
    public IFormFile Image { get; set; } = null!;

    public List<IFormFile>? GalleryImages { get; set; }

    public List<string>? Features { get; set; }

    // Dynamic year validation and image file validation (size and format)
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        int maxAllowedYear = DateTime.UtcNow.Year + 1;
        if (Year < 1990 || Year > maxAllowedYear)
        {
            yield return new ValidationResult(
                $"Year must be between 1990 and {maxAllowedYear}.",
                new[] { nameof(Year) });
        }

        const long maxFileSize = 5 * 1024 * 1024; // 5 MB
        var allowedContentTypes = new[] { "image/jpeg", "image/jpg", "image/png", "image/webp" };

        if (Image != null)
        {
            if (Image.Length == 0)
            {
                yield return new ValidationResult("Uploaded image cannot be empty.", new[] { nameof(Image) });
            }
            else if (Image.Length > maxFileSize)
            {
                yield return new ValidationResult("Image size cannot exceed 5MB.", new[] { nameof(Image) });
            }

            if (!allowedContentTypes.Contains(Image.ContentType.ToLowerInvariant()))
            {
                yield return new ValidationResult("Only JPG, PNG, and WEBP image formats are allowed.", new[] { nameof(Image) });
            }
        }

        if (GalleryImages != null && GalleryImages.Count > 0)
        {
            if (GalleryImages.Count > 4)
            {
                yield return new ValidationResult(
                    "You can upload up to 4 additional gallery images.",
                    new[] { nameof(GalleryImages) });
            }

            foreach (var file in GalleryImages)
            {
                if (file == null || file.Length == 0) continue;

                if (file.Length > maxFileSize)
                {
                    yield return new ValidationResult(
                        $"Gallery image '{file.FileName}' exceeds the 5MB limit.",
                        new[] { nameof(GalleryImages) });
                }

                if (!allowedContentTypes.Contains(file.ContentType.ToLowerInvariant()))
                {
                    yield return new ValidationResult(
                        $"Gallery image '{file.FileName}' must be JPG, PNG, or WEBP.",
                        new[] { nameof(GalleryImages) });
                }
            }
        }
    }
}
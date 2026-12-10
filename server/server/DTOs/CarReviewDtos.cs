using System.ComponentModel.DataAnnotations;

namespace server.DTOs;

public class CreateCarReviewDto
{
    [Required]
    public int CarId { get; set; }

    [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5.")]
    public int Rating { get; set; }

    [Required]
    [MinLength(5, ErrorMessage = "Comment must be at least 5 characters long.")]
    [MaxLength(1000, ErrorMessage = "Comment cannot exceed 1000 characters.")]
    public string Comment { get; set; } = string.Empty;
}

public class CarReviewResponseDto
{
    public int Id { get; set; }
    public int CarId { get; set; }
    public int UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string? UserImage { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class CarReviewsSummaryDto
{
    public double AverageRating { get; set; }
    public int TotalReviews { get; set; }
    public List<CarReviewResponseDto> Reviews { get; set; } = new();
}

public class ReviewEligibilityDto
{
    public bool CanReview { get; set; }
    public bool AlreadyReviewed { get; set; }
    public bool HasCompletedRental { get; set; }
}
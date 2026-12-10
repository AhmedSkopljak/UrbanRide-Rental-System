using Microsoft.EntityFrameworkCore;
using server.Data;
using server.DTOs;
using server.Interfaces;
using server.Models;
using server.Models.Enums;

namespace server.Services;

public class CarReviewService : ICarReviewService
{
    private readonly AppDbContext _context;

    public CarReviewService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<CarReviewsSummaryDto> GetReviewsForCarAsync(int carId)
    {
        var reviews = await _context.CarReviews
            .Include(r => r.User)
            .Where(r => r.CarId == carId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new CarReviewResponseDto
            {
                Id = r.Id,
                CarId = r.CarId,
                UserId = r.UserId,
                UserName = r.User != null ? r.User.Name : "Verified Driver",
                UserImage = r.User != null ? r.User.Image : null,
                Rating = r.Rating,
                Comment = r.Comment,
                CreatedAt = r.CreatedAt
            })
            .ToListAsync();

        double average = reviews.Count > 0
            ? Math.Round(reviews.Average(r => r.Rating), 1)
            : 0;

        return new CarReviewsSummaryDto
        {
            AverageRating = average,
            TotalReviews = reviews.Count,
            Reviews = reviews
        };
    }

    public async Task<ReviewEligibilityDto> CheckEligibilityAsync(int carId, int userId)
    {
        bool hasCompletedRental = await _context.Reservations
            .AnyAsync(r => r.CarId == carId && r.UserId == userId && r.Status == ReservationStatus.Completed);

        bool alreadyReviewed = await _context.CarReviews
            .AnyAsync(r => r.CarId == carId && r.UserId == userId);

        return new ReviewEligibilityDto
        {
            HasCompletedRental = hasCompletedRental,
            AlreadyReviewed = alreadyReviewed,
            CanReview = hasCompletedRental && !alreadyReviewed
        };
    }

    public async Task<(bool Success, string Message, CarReviewResponseDto? Review)> AddReviewAsync(int userId, CreateCarReviewDto dto)
    {
        var carExists = await _context.Cars.AnyAsync(c => c.Id == dto.CarId);
        if (!carExists)
            return (false, "Vehicle not found.", null);

        var eligibility = await CheckEligibilityAsync(dto.CarId, userId);

        if (!eligibility.HasCompletedRental)
            return (false, "Only drivers with a completed reservation for this vehicle can leave a review.", null);

        if (eligibility.AlreadyReviewed)
            return (false, "You have already submitted a review for this vehicle.", null);

        var review = new CarReview
        {
            CarId = dto.CarId,
            UserId = userId,
            Rating = dto.Rating,
            Comment = dto.Comment.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _context.CarReviews.Add(review);
        await _context.SaveChangesAsync();

        var user = await _context.Users.FindAsync(userId);

        var response = new CarReviewResponseDto
        {
            Id = review.Id,
            CarId = review.CarId,
            UserId = review.UserId,
            UserName = user?.Name ?? "Verified Driver",
            UserImage = user?.Image,
            Rating = review.Rating,
            Comment = review.Comment,
            CreatedAt = review.CreatedAt
        };

        return (true, "Thank you! Your verified review has been published.", response);
    }

    public async Task<(bool Success, string Message)> DeleteReviewAsync(int reviewId, int requesterId, bool isAdmin)
    {
        var review = await _context.CarReviews.FindAsync(reviewId);
        if (review == null)
            return (false, "Review not found.");

        if (!isAdmin && review.UserId != requesterId)
            return (false, "You are not authorized to delete this review.");

        _context.CarReviews.Remove(review);
        await _context.SaveChangesAsync();

        return (true, "Review deleted successfully.");
    }
}
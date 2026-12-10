using server.DTOs;

namespace server.Interfaces;

public interface ICarReviewService
{
    Task<CarReviewsSummaryDto> GetReviewsForCarAsync(int carId);
    Task<ReviewEligibilityDto> CheckEligibilityAsync(int carId, int userId);
    Task<(bool Success, string Message, CarReviewResponseDto? Review)> AddReviewAsync(int userId, CreateCarReviewDto dto);
    Task<(bool Success, string Message)> DeleteReviewAsync(int reviewId, int requesterId, bool isAdmin);
}
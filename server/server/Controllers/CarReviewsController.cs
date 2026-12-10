using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.DTOs;
using server.Interfaces;

namespace server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CarReviewsController : ControllerBase
{
    private readonly ICarReviewService _reviewService;

    public CarReviewsController(ICarReviewService reviewService)
    {
        _reviewService = reviewService;
    }

    private int? GetCurrentUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                    ?? User.FindFirst("id")?.Value
                    ?? User.FindFirst("userId")?.Value;

        return int.TryParse(claim, out var userId) ? userId : null;
    }

    [HttpGet("car/{carId:int}")]
    public async Task<IActionResult> GetCarReviews(int carId)
    {
        var summary = await _reviewService.GetReviewsForCarAsync(carId);
        return Ok(new
        {
            success = true,
            averageRating = summary.AverageRating,
            totalReviews = summary.TotalReviews,
            reviews = summary.Reviews
        });
    }

    [Authorize]
    [HttpGet("car/{carId:int}/eligibility")]
    public async Task<IActionResult> CheckEligibility(int carId)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
            return Unauthorized(new { success = false, message = "Invalid user token." });

        var result = await _reviewService.CheckEligibilityAsync(carId, userId.Value);
        return Ok(new
        {
            success = true,
            canReview = result.CanReview,
            alreadyReviewed = result.AlreadyReviewed,
            hasCompletedRental = result.HasCompletedRental
        });
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> CreateReview([FromBody] CreateCarReviewDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(new { success = false, message = "Invalid review data." });

        var userId = GetCurrentUserId();
        if (userId == null)
            return Unauthorized(new { success = false, message = "Invalid user token." });

        var result = await _reviewService.AddReviewAsync(userId.Value, dto);
        if (!result.Success)
            return BadRequest(new { success = false, message = result.Message });

        return Ok(new
        {
            success = true,
            message = result.Message,
            review = result.Review
        });
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteReview(int id)
    {
        var userId = GetCurrentUserId();
        if (userId == null)
            return Unauthorized(new { success = false, message = "Invalid user token." });

        bool isAdmin = User.IsInRole("Admin");
        var result = await _reviewService.DeleteReviewAsync(id, userId.Value, isAdmin);
        if (!result.Success)
            return BadRequest(new { success = false, message = result.Message });

        return Ok(new { success = true, message = result.Message });
    }
}
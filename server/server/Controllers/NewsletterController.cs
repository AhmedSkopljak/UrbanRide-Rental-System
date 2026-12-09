using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.Interfaces;

namespace server.Controllers;

[Route("api/[controller]")]
[ApiController]
public class NewsletterController : ControllerBase
{
    private readonly INewsletterService _newsletterService;

    public NewsletterController(INewsletterService newsletterService)
    {
        _newsletterService = newsletterService;
    }

    public class SubscribeRequest
    {
        public string Email { get; set; } = string.Empty;
    }

    [HttpPost("subscribe")]
    public async Task<IActionResult> Subscribe([FromBody] SubscribeRequest request)
    {
        if (request == null || string.IsNullOrWhiteSpace(request.Email))
            return BadRequest(new { success = false, message = "Email address is required." });

        var result = await _newsletterService.SubscribeAsync(request.Email);

        if (!result.Success)
            return BadRequest(new { success = false, message = result.Message });

        return Ok(new { success = true, message = result.Message });
    }

    // Provjera statusa za trenutno ulogovanog korisnika
    [Authorize]
    [HttpGet("status")]
    public async Task<IActionResult> GetMyStatus()
    {
        var email = User.FindFirstValue(ClaimTypes.Email);
        if (string.IsNullOrEmpty(email))
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var isSubscribed = await _newsletterService.IsSubscribedAsync(email);
        return Ok(new { success = true, isSubscribed });
    }

    // Sigurno uključivanje / isključivanje pretplate isključivo za svoj nalog
    [Authorize]
    [HttpPost("toggle")]
    public async Task<IActionResult> ToggleMySubscription()
    {
        var email = User.FindFirstValue(ClaimTypes.Email);
        if (string.IsNullOrEmpty(email))
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var result = await _newsletterService.ToggleSubscriptionAsync(email);
        return Ok(new { success = result.Success, isSubscribed = result.IsSubscribed, message = result.Message });
    }

    // One-click odjava putem tajnog tokena (za linkove u emailovima)
    [HttpGet("unsubscribe/{token:guid}")]
    public async Task<IActionResult> UnsubscribeByToken(Guid token)
    {
        var result = await _newsletterService.UnsubscribeByTokenAsync(token);
        if (!result.Success)
            return BadRequest(new { success = false, message = result.Message });

        return Ok(new { success = true, message = result.Message });
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("subscribers")]
    public async Task<IActionResult> GetAllSubscribers()
    {
        var subscribers = await _newsletterService.GetAllSubscribersAsync();
        return Ok(new { success = true, subscribers });
    }
    
    [Authorize(Roles = "Admin")]
    [HttpPatch("{id:int}/toggle-status")]
    public async Task<IActionResult> ToggleSubscriberStatus(int id)
    {
        var result = await _newsletterService.ToggleSubscriberStatusByIdAsync(id);
        if (!result.Success)
            return NotFound(new { success = false, message = result.Message });

        return Ok(new { success = true, isActive = result.IsActive, message = result.Message });
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteSubscriber(int id)
    {
        var result = await _newsletterService.DeleteSubscriberAsync(id);
        if (!result.Success)
            return BadRequest(new { success = false, message = result.Message });

        return Ok(new { success = true, message = result.Message });
    }
}
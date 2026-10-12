using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.DTOs;
using server.Interfaces;

namespace server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReservationController : ControllerBase
{
    private readonly IReservationService _reservationService;

    public ReservationController(IReservationService reservationService)
    {
        _reservationService = reservationService;
    }
    
    // POST: api/Reservation/check-availability
    [HttpPost("check-availability")]
    public async Task<IActionResult> CheckAvailability([FromBody] CheckAvailabilityDto dto)
    {
        try
        {
            if (dto.PickupDate > dto.ReturnDate)
            {
                return BadRequest(new { Message = "Datum povratka mora biti nakon datuma preuzimanja." });
            }

            var availableCars = await _reservationService.CheckAvailabilityAsync(dto);
            return Ok(new
            {
                Success = true,
                Count = availableCars.Count,
                Cars = availableCars
            });
        }
        catch (Exception e)
        {
            return StatusCode(500, new 
            { 
                Success = false, 
                Message = "Greška pri provjeri dostupnosti automobila.", 
                Detail = e.Message 
            });
        }
    }
    
    // POST: api/Reservation/create
    [HttpPost("create")]
    [Authorize(Roles = "User")]
    public async Task<IActionResult> CreateReservation([FromBody] CreateReservationDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }
        
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
        {
            return Unauthorized(new { Message = "Nevažeći identifikator korisnika u tokenu." });
        }

        var result = await _reservationService.CreateReservationAsync(dto, userId);

        if (!result.Success)
        {
            return BadRequest(new { Success = false, Message = result.Message });
        }
        
        return Ok(new
        {
            Success = true,
            Message = result.Message,
            Reservation = result.Reservation
        });
    }
    
    // GET: api/Reservation/my-reservations
    [HttpGet("my-reservations")]
    [Authorize(Roles = "User")]
    public async Task<IActionResult> GetUserReservations()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
        {
            return Unauthorized(new { Message = "Nevažeći identifikator korisnika u tokenu." });
        }

        var reservations = await _reservationService.GetUserReservationsAsync(userId);

        return Ok(new
        {
            Success = true,
            Count = reservations.Count,
            Reservations = reservations
        });
    }
    
    // GET: api/Reservation/admin-reservations
    [HttpGet("admin-reservations")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAdminReservations()
    {
        var adminIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(adminIdClaim) || !int.TryParse(adminIdClaim, out int adminId))
        {
            return Unauthorized(new { Message = "Nevažeći identifikator korisnika u tokenu." });
        }

        var reservations = await _reservationService.GetAdminReservationsAsync(adminId);

        return Ok(new
        {
            Success = true,
            Count = reservations.Count,
            Bookings = reservations
        });
    }
    
    // PATCH: api/Reservation/change-status
    [HttpPatch("change-status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ChangeStatus([FromBody] ChangeReservationStatusDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var adminIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(adminIdClaim) || !int.TryParse(adminIdClaim, out int adminId))
        {
            return Unauthorized(new { Message = "Nevažeći identifikator korisnika u tokenu." });
        }

        var result = await _reservationService.ChangeReservationStatusAsync(dto, adminId);

        if (!result.Success)
        {
            return BadRequest(new { Success = false, Message = result.Message });
        }

        return Ok(new
        {
            Success = true,
            Message = result.Message
        });
    }
}
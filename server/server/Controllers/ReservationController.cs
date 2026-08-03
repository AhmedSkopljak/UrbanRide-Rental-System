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
}
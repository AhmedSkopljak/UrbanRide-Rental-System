using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.Data;
using server.DTOs;
using server.Interfaces;
using server.Models;

namespace server.Controllers;

[ApiController]
[Route("api/[controller]")]
//[Authorize(Roles = "Admin")] // <-- Samo ulogovani Admini imaju pristup!
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;

    public AdminController(IAdminService adminService)
    {
        _adminService = adminService;   
    }
    
    [HttpPost("add-car")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> AddCar([FromForm] CreateCarDto carDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Izvlačimo AdminId iz JWT tokena
        var adminIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        
        if (string.IsNullOrEmpty(adminIdClaim) || !int.TryParse(adminIdClaim, out int adminId))
        {
            return Unauthorized(new { Message = "Nevažeći identifikator korisnika u tokenu." });
        }

        // Sva teška logika se dešava u AdminServisu
        var result = await _adminService.AddCarAsync(carDto, adminId);

        if (!result.Success)
        {
            return BadRequest(new { Message = result.Message });
        }

        return Ok(new
        {
            Message = result.Message,
            Car = result.car
        });
    }

    [AllowAnonymous]
    [HttpGet("cars")]
    public async Task<IActionResult> GetAllCars()
    {
        var cars = await _adminService.GetAllCarsAsync();
        return Ok(new {Success = true, Count = cars.Count, Cars = cars});
    }
    
    [HttpPatch("toggle-availability/{id}")]
    public async Task<IActionResult> ToggleCarAvailability(int id)
    {
        var result = await _adminService.ToggleCarAvaliabilityAsync(id);

        if (!result.Success)
        {
            return NotFound(new { Message = result.Message });
        }

        return Ok(new
        {
            Success = true,
            Message = result.Message,
            IsAvailable = result.newStatus
        });
    }

    [HttpDelete("delete-car/{id}")]
    public async Task<IActionResult> DeleteCar(int id)
    {
        var result = await _adminService.DeleteCarAsync(id);

        if (!result.Success)
        {
            return NotFound(new { Message = result.Message });
        }
        
        return Ok(new
        {
            Success = true,
            Message = result.Message
        });
    }
    
    // GET: api/Admin/dashboard
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboardData()
    {
        var adminIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(adminIdClaim) || !int.TryParse(adminIdClaim, out int adminId))
        {
            return Unauthorized(new { Message = "Neispravan korisnički identifikator u tokenu." });
        }

        var dashboardData = await _adminService.GetDashboardDataAsync(adminId);

        return Ok(new
        {
            Success = true,
            Data = dashboardData
        });
    }
    
}
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.DTOs;
using server.Interfaces;

namespace server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")] // Samo ulogovani Admini imaju pristup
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

        var adminIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        if (string.IsNullOrEmpty(adminIdClaim) || !int.TryParse(adminIdClaim, out int adminId))
        {
            return Unauthorized(new { Success = false, Message = "Nevažeći identifikator korisnika u tokenu." });
        }

        var result = await _adminService.AddCarAsync(carDto, adminId);

        if (!result.Success)
        {
            return BadRequest(new { Success = false, Message = result.Message });
        }

        return Ok(new
        {
            Success = true,
            Message = result.Message,
            Car = result.car
        });
    }

    // Javni endpoint za obične korisnike — vraća isključivo dostupna (IsAvailable == true) vozila
    [AllowAnonymous]
    [HttpGet("available-cars")]
    public async Task<IActionResult> GetAvailableCars()
    {
        var cars = await _adminService.GetAvailableCarsAsync();
        return Ok(new { Success = true, Count = cars.Count, Cars = cars });
    }

    // Admin endpoint — vraća sva vozila (uključujući Unavailable) za ManageCars stranicu
    [HttpGet("cars")]
    public async Task<IActionResult> GetAllCars()
    {
        var cars = await _adminService.GetAllCarsAsync();
        return Ok(new { Success = true, Count = cars.Count, Cars = cars });
    }

    [HttpPatch("toggle-availability/{id}")]
    public async Task<IActionResult> ToggleCarAvailability(int id)
    {
        var result = await _adminService.ToggleCarAvaliabilityAsync(id);

        if (!result.Success)
        {
            return NotFound(new { Success = false, Message = result.Message });
        }

        return Ok(new
        {
            Success = true,
            Message = result.Message,
            IsAvailable = result.newStatus
        });
    }

    [HttpPut("update-car/{id}")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UpdateCar(int id, [FromForm] UpdateCarDto carDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var result = await _adminService.UpdateCarAsync(id, carDto);

        if (!result.Success)
        {
            return BadRequest(new { Success = false, Message = result.Message });
        }

        return Ok(new
        {
            Success = true,
            Message = result.Message,
            Car = result.car
        });
    }

    [HttpDelete("delete-car/{id}")]
    public async Task<IActionResult> DeleteCar(int id)
    {
        var result = await _adminService.DeleteCarAsync(id);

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

    // GET: api/Admin/dashboard — globalna statistika za sve admine
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboardData()
    {
        var dashboardData = await _adminService.GetDashboardDataAsync();

        return Ok(new
        {
            Success = true,
            Data = dashboardData
        });
    }
    
    // GET: api/Admin/drivers
    [HttpGet("drivers")]
    public async Task<IActionResult> GetDrivers()
    {
        var drivers = await _adminService.GetDriversAsync();
        return Ok(new
        {
            Success = true,
            Count = drivers.Count,
            Drivers = drivers
        });
    }

    // PATCH: api/Admin/verify-driver/{userId}
    [HttpPatch("verify-driver/{userId:int}")]
    public async Task<IActionResult> VerifyDriver(int userId, [FromBody] VerifyDriverDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var result = await _adminService.VerifyDriverAsync(userId, dto);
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
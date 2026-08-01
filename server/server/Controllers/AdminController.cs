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
[Authorize(Roles = "Admin")] // <-- Samo ulogovani Admini imaju pristup!
public class AdminController : ControllerBase
{
    private readonly IImageService _imageService;
    private readonly AppDbContext _dbContext;

    public AdminController(IImageService imageService, AppDbContext dbContext)
    {
        _imageService = imageService;
        _dbContext = dbContext;
    }
    
    [HttpPost("add-car")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> AddCar([FromForm] CreateCarDto carDto)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            // 1. Izvlačimo AdminId direktno iz JWT Tokena (ClaimTypes.NameIdentifier)
            var adminIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            
            if (string.IsNullOrEmpty(adminIdClaim) || !int.TryParse(adminIdClaim, out int adminId))
            {
                return Unauthorized(new { Message = "Nevažeći identifikator korisnika u tokenu." });
            }

            // 2. Upload slike na ImageKit
            string imageUrl = await _imageService.UploadImageAsync(carDto.Image);

            // 3. Kreiranje Car objekta sa pravim AdminId-em iz tokena
            var car = new Car()
            {
                AdminId = adminId, // <-- Dinamički ID iz tokena!
                Brand = carDto.Brand,
                Model = carDto.Model,
                Year = carDto.Year,
                Category = carDto.Category,
                SeatingCapacity = carDto.SeatingCapacity,
                FuelType = carDto.FuelType,
                Transmission = carDto.Transmission,
                PricePerDay = carDto.PricePerDay,
                Location = carDto.Location,
                Description = carDto.Description,
                Image = imageUrl
            };
            
            _dbContext.Cars.Add(car);
            await _dbContext.SaveChangesAsync();
            
            return Ok(new
            {
                Message = "Automobil je uspješno dodan!",
                Car = car
            });
        }
        catch (ArgumentException e)
        {
            return BadRequest(new { Message = e.Message });
        }
        catch (Exception e)
        {
            return StatusCode(500, new { Message = "Greška na serveru prilikom dodavanja automobila.", Detail = e.Message });
        }
    }
}
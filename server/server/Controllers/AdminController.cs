using Microsoft.AspNetCore.Mvc;
using server.Data;
using server.DTOs;
using server.Interfaces;
using server.Models;

namespace server.Controllers;

[ApiController]
[Route("api/[controller]")]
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

            string imageUrl = await _imageService.UploadImageAsync(carDto.Image);

            var car = new Car()
            {
                AdminId = 1,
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
                Image = imageUrl // Spremamo URL iz ImageKit-a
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
using Microsoft.AspNetCore.Mvc;

namespace server.DTOs;

public class CreateCarDto
{
    public string Brand { get; set; } = string.Empty;

    public string Model { get; set; } = string.Empty;

    public int Year { get; set; }
    
    public string Category { get; set; } = string.Empty;
    
    public int SeatingCapacity { get; set; }
    
    public string FuelType { get; set; } = string.Empty;
    
    public string Transmission { get; set; } = string.Empty;
    
    public decimal PricePerDay { get; set; }
    
    public string Location { get; set; } = string.Empty;
    
    public string Description { get; set; } = string.Empty;
    
    public IFormFile Image { get; set; } = null!;
}
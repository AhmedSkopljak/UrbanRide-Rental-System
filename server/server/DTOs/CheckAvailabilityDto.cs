namespace server.DTOs;

public class CheckAvailabilityDto
{
    public string Location { get; set; } = string.Empty;
    public DateTime PickupDate { get; set; }
    public DateTime ReturnDate { get; set; }
}
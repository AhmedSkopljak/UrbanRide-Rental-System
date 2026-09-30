namespace server.DTOs;

public class CreateReservationDto
{
    public int CarId { get; set; }
    public DateTime PickupDate { get; set; }
    public DateTime ReturnDate { get; set; }
}
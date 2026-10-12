using server.Models.Enums;

namespace server.DTOs;

public class ChangeReservationStatusDto
{
    public int ReservationId { get; set; }
    public ReservationStatus Status { get; set; }
}
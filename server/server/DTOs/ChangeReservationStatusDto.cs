using System.ComponentModel.DataAnnotations;
using server.Models.Enums;

namespace server.DTOs;

public class ChangeReservationStatusDto
{
    [Required]  
    public int ReservationId { get; set; }
    
    [Required]
    [EnumDataType(typeof(ReservationStatus), ErrorMessage = "Invalid reservation status.")]
    public ReservationStatus Status { get; set; }
}
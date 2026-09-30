using server.DTOs;
using server.Models;

namespace server.Interfaces;

public interface IReservationService
{
    Task<List<Car>> CheckAvailabilityAsync(CheckAvailabilityDto dto);
    Task<(bool Success, string Message, Reservation? Reservation)> CreateReservationAsync(CreateReservationDto dto, int userId);
}
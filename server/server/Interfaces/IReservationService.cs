using server.DTOs;
using server.Models;

namespace server.Interfaces;

public interface IReservationService
{
    Task<List<Car>> CheckAvailabilityAsync(CheckAvailabilityDto dto);
}
using server.DTOs;
using server.Models;

namespace server.Interfaces;

public interface IAdminService
{
    Task<(bool Success, string Message, Car? car)> AddCarAsync(CreateCarDto dto, int adminId);
    Task<List<Car>>  GetAllCarsAsync();
}
using server.DTOs;
using server.Models;

namespace server.Interfaces;

public interface IAdminService
{
    Task<(bool Success, string Message, Car? car)> AddCarAsync(CreateCarDto dto, int adminId);
    Task<List<Car>> GetAvailableCarsAsync();
    Task<List<Car>> GetAllCarsAsync();
    Task<(bool Success, string Message, bool? newStatus)> ToggleCarAvaliabilityAsync(int carId);
    Task<(bool Success, string Message)> DeleteCarAsync(int carId);
    Task<AdminDashboardDto> GetDashboardDataAsync();
    Task<(bool Success, string Message, Car? car)> UpdateCarAsync(int id, UpdateCarDto carDto);

    // KYC verification of driver
    Task<List<object>> GetDriversAsync();
    Task<(bool Success, string Message)> VerifyDriverAsync(int userId, VerifyDriverDto dto);
}
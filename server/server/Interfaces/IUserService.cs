using server.DTOs;
using server.Models;

namespace server.Interfaces;

public interface IUserService
{
    Task<(bool Success, string Message, string? Token)> RegisterAsync(RegisterDto dto);
    Task<(bool Success, string Message, string? Token)> LoginAsync(LoginDto dto);
    Task<(bool Success, string Message, User? User)> GetUserDataAsync(int userId);
    Task<(bool Success, string Message, string? ImageUrl)> UpdateUserImageAsync(int userId, UpdateUserImageDto dto);
}
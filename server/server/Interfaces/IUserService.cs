using server.DTOs;

namespace server.Interfaces;

public interface IUserService
{
    Task<(bool Success, string Message, string? Token)> RegisterAsync(RegisterDto dto);
    Task<(bool Success, string Message, string? Token)> LoginAsync(LoginDto dto);
}
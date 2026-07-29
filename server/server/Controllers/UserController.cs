using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using server.Data;
using server.DTOs;
using server.Models;
using server.Models.Enums;

namespace server.Controllers;

[Route("api/[controller]")]
[ApiController]
public class UserController : ControllerBase
{
    private string GenerateToken(string userId)
    {
        var secretKey = _configuration["JwtSecret"];
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, userId)
        };
        
        var token = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7), // Token lasts 7 days
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
    
    private readonly IConfiguration _configuration;
    private readonly AppDbContext _context;
    public UserController(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }
    
    //POST: api/users/register
    //User Registration
    [HttpPost("register")]
    public async Task<IActionResult> RegisterUser([FromBody] RegisterDto dto)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.Password) || dto.Password.Length < 8)
            {
                return BadRequest(new { success = false, message = "Fill all the fields" });
            }

            var userExists = await _context.Users.AnyAsync(u => u.Email == dto.Email);
            if (userExists)
            {
                return BadRequest(new { success = false, message = "User with that email already exists" });
            }

            string hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Password);

            var newUser = new User
            {
                Name = dto.Name,
                Email = dto.Email,
                Password = hashedPassword,
                Role = UserRole.User
            };
            
            _context.Users.Add(newUser);
            await _context.SaveChangesAsync();

            string token = GenerateToken(newUser.Id.ToString());
            
            return Ok(new { success = true, token });
        }
        catch (Exception e)
        {
            return StatusCode(500, new { success = false, message = e.Message });
        }
    }

    //LOGIN user
    [HttpPost("login")]
    public async Task<IActionResult> LoginUser([FromBody] LoginDto dto)
    {
        try
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
            if (user == null)
            {
                return BadRequest(new {success = false, message = "User with that email doesn't exist" });
            }
            
            bool isMatch = BCrypt.Net.BCrypt.Verify(dto.Password, user.Password);
            if (!isMatch)
            {
                return BadRequest(new {success = false, message = "Invalid credentials" });
            }
            string token = GenerateToken(user.Id.ToString());
            return Ok(new { success = true, token });
        }
        catch (Exception e)
        {
            return StatusCode(500, new { success = false, message = e.Message });
        }
    }
}
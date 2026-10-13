using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using server.Data;
using server.DTOs;
using server.Interfaces;
using server.Models;
using server.Models.Enums;

namespace server.Controllers;

[Route("api/[controller]")]
[ApiController]
public class UserController : ControllerBase
{
    private readonly IUserService _userService;

    public UserController(IUserService userService)
    {
        _userService = userService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> RegisterUser([FromBody] RegisterDto dto)
    {
        var result = await _userService.RegisterAsync(dto);
        if (!result.Success)
        {
            return BadRequest(new { success = false, message = result.Message });
        }
        
        return Ok(new { success = true,  message = result.Message,  token = result.Token });
    }
    
    [HttpPost("login")]
    public async Task<IActionResult> LoginUser([FromBody] LoginDto dto)
    {
        var result = await _userService.LoginAsync(dto);
        if (!result.Success)
        {
            return BadRequest(new { success = false, message = result.Message });
        }

        return Ok(new { success = true, token = result.Token });
    }
    
    //GET : api/user/data protected
    [Authorize]
    [HttpGet("data")]
    public async Task<IActionResult> GetUserData()
    {
        try
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new { success = false, message = "Not authorized" });
            }

            var result = await _userService.GetUserDataAsync(userId);
            if (!result.Success)
            {
                return NotFound(new { success = false, message = result.Message });
            }
            
            return Ok(new { success = true, user = result.User });
        }
        catch (Exception e)
        {
            return StatusCode(500, new { success = false, message = e.Message });
        }
    }
    
    // PATCH: api/User/update-image
    [Authorize]
    [HttpPatch("update-image")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UpdateUserImage([FromForm] UpdateUserImageDto dto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Izvlačimo ID ulogovanog korisnika iz JWT tokena
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
        {
            return Unauthorized(new { Message = "Nevažeći identifikator korisnika u tokenu." });
        }

        var result = await _userService.UpdateUserImageAsync(userId, dto);

        if (!result.Success)
        {
            return BadRequest(new { Success = false, Message = result.Message });
        }

        return Ok(new
        {
            Success = true,
            Message = result.Message,
            ImageUrl = result.ImageUrl
        });
    }
}
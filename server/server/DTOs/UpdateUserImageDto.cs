using System.ComponentModel.DataAnnotations;

namespace server.DTOs;

public class UpdateUserImageDto
{
    [Required]
    public IFormFile Image { get; set; } = null!;
}
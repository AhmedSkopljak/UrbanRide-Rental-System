using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using server.Models.Enums;

namespace server.Models;

public class User
{
    public int Id { get; set; }

    [Required]
    public string Name { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
    
    [Required]
    public string Password { get; set; } = string.Empty;
    
    public UserRole Role { get; set; } = UserRole.User; // "admin/owner" or "user"
    
    public string Image { get; set; } = string.Empty;

    // Timestamps
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    //Relatinships
    [JsonIgnore]
    public ICollection<Car> Cars { get; set; } = new List<Car>(); // Automobili koje je dodao vlasnik

    [JsonIgnore]
    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>(); // Rezervacije kupca
}
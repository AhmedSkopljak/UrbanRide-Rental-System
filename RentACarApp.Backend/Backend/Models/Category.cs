using System.ComponentModel.DataAnnotations;

namespace Backend.Models;

public class Category
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    // Relacija 1:N - Jedna kategorija ima mnogo vozila
    public ICollection<Vehicle> Vehicles { get; set; } = new List<Vehicle>();
}
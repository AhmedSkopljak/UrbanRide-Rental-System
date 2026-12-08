using System.ComponentModel.DataAnnotations;

namespace server.Models;

public class NewsletterSubscriber
{
    [Key]
    public int Id { get; set; }

    [Required]
    [EmailAddress]
    [MaxLength(150)]
    public string Email { get; set; } = string.Empty;

    public DateTime SubscribedAt { get; set; } = DateTime.UtcNow;

    public bool IsActive { get; set; } = true;

    public Guid UnsubscribeToken { get; set; } = Guid.NewGuid();
}
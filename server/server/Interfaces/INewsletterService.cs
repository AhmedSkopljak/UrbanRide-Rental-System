using server.Models;

namespace server.Interfaces;

public interface INewsletterService
{
    Task<(bool Success, string Message)> SubscribeAsync(string email);
    Task<bool> IsSubscribedAsync(string email);
    Task<(bool Success, bool IsSubscribed, string Message)> ToggleSubscriptionAsync(string email);
    Task<(bool Success, string Message)> UnsubscribeByTokenAsync(Guid token);
    Task<List<NewsletterSubscriber>> GetAllSubscribersAsync();
}
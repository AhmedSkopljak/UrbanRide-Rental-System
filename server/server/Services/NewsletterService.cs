using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using server.Data;
using server.Interfaces;
using server.Models;

namespace server.Services;

public class NewsletterService : INewsletterService
{
    private readonly AppDbContext _context;

    public NewsletterService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<(bool Success, string Message)> SubscribeAsync(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            return (false, "Email address is required.");

        var normalizedEmail = email.Trim().ToLowerInvariant();

        if (!new EmailAddressAttribute().IsValid(normalizedEmail))
            return (false, "Please enter a valid email address.");

        var existingSubscriber = await _context.NewsletterSubscribers
            .FirstOrDefaultAsync(s => s.Email == normalizedEmail);

        if (existingSubscriber != null)
        {
            if (!existingSubscriber.IsActive)
            {
                existingSubscriber.IsActive = true;
                existingSubscriber.SubscribedAt = DateTime.UtcNow;
                existingSubscriber.UnsubscribeToken = Guid.NewGuid();
                await _context.SaveChangesAsync();
                return (true, "Welcome back! Your newsletter subscription has been reactivated.");
            }

            return (false, "This email is already subscribed to our newsletter.");
        }

        var subscriber = new NewsletterSubscriber
        {
            Email = normalizedEmail,
            SubscribedAt = DateTime.UtcNow,
            IsActive = true,
            UnsubscribeToken = Guid.NewGuid()
        };

        _context.NewsletterSubscribers.Add(subscriber);
        await _context.SaveChangesAsync();

        return (true, "Thank you for subscribing! You will receive our latest offers.");
    }

    public async Task<bool> IsSubscribedAsync(string email)
    {
        if (string.IsNullOrWhiteSpace(email)) return false;
        var normalizedEmail = email.Trim().ToLowerInvariant();

        return await _context.NewsletterSubscribers
            .AnyAsync(s => s.Email == normalizedEmail && s.IsActive);
    }

    public async Task<(bool Success, bool IsSubscribed, string Message)> ToggleSubscriptionAsync(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            return (false, false, "User email not found.");

        var normalizedEmail = email.Trim().ToLowerInvariant();

        var subscriber = await _context.NewsletterSubscribers
            .FirstOrDefaultAsync(s => s.Email == normalizedEmail);

        if (subscriber == null)
        {
            subscriber = new NewsletterSubscriber
            {
                Email = normalizedEmail,
                SubscribedAt = DateTime.UtcNow,
                IsActive = true,
                UnsubscribeToken = Guid.NewGuid()
            };
            _context.NewsletterSubscribers.Add(subscriber);
            await _context.SaveChangesAsync();
            return (true, true, "Subscribed to newsletter.");
        }

        subscriber.IsActive = !subscriber.IsActive;
        if (subscriber.IsActive)
        {
            subscriber.SubscribedAt = DateTime.UtcNow;
            subscriber.UnsubscribeToken = Guid.NewGuid();
        }

        await _context.SaveChangesAsync();

        return (
            true,
            subscriber.IsActive,
            subscriber.IsActive
                ? "Subscribed to newsletter."
                : "Unsubscribed from newsletter."
        );
    }

    public async Task<(bool Success, string Message)> UnsubscribeByTokenAsync(Guid token)
    {
        if (token == Guid.Empty)
            return (false, "Invalid unsubscribe token.");

        var subscriber = await _context.NewsletterSubscribers
            .FirstOrDefaultAsync(s => s.UnsubscribeToken == token);

        if (subscriber == null)
            return (false, "Invalid or expired unsubscribe link.");

        if (!subscriber.IsActive)
            return (false, "You are already unsubscribed.");

        subscriber.IsActive = false;
        await _context.SaveChangesAsync();

        return (true, "You have been successfully unsubscribed.");
    }

    public async Task<List<NewsletterSubscriber>> GetAllSubscribersAsync()
    {
        return await _context.NewsletterSubscribers
            .OrderByDescending(s => s.SubscribedAt)
            .ToListAsync();
    }
    
    public async Task<(bool Success, bool IsActive, string Message)> ToggleSubscriberStatusByIdAsync(int id)
    {
        var subscriber = await _context.NewsletterSubscribers.FindAsync(id);
        if (subscriber == null)
            return (false, false, "Subscriber not found.");

        subscriber.IsActive = !subscriber.IsActive;
        if (subscriber.IsActive)
        {
            subscriber.SubscribedAt = DateTime.UtcNow;
            subscriber.UnsubscribeToken = Guid.NewGuid();
        }

        await _context.SaveChangesAsync();

        return (
            true,
            subscriber.IsActive,
            subscriber.IsActive
                ? "Subscriber has been activated."
                : "Subscriber has been deactivated."
        );
    }

    public async Task<(bool Success, string Message)> DeleteSubscriberAsync(int id)
    {
        var subscriber = await _context.NewsletterSubscribers.FindAsync(id);
        if (subscriber == null)
            return (false, "Subscriber not found.");

        if (subscriber.IsActive)
            return (false, "Deactivate the subscriber before permanently deleting the record.");

        _context.NewsletterSubscribers.Remove(subscriber);
        await _context.SaveChangesAsync();

        return (true, "Inactive subscriber record permanently deleted.");
    }
}
using Microsoft.EntityFrameworkCore;
using server.Data;
using server.DTOs;
using server.Interfaces;
using server.Models;
using server.Models.Enums;

namespace server.Services;

public class ReservationService : IReservationService
{
    private readonly AppDbContext _dbContext;

    public ReservationService(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<List<Car>> CheckAvailabilityAsync(CheckAvailabilityDto dto)
    {
        var busyCarIds = await _dbContext.Reservations.Where(r => r.Status != ReservationStatus.Cancelled
                                                            && r.PickupDate <= dto.ReturnDate &&
                                                            r.ReturnDate >= dto.PickupDate)
            .Select(r => r.CarId)
            .Distinct()
            .ToListAsync();
        
        var availableCars = await _dbContext.Cars
            .AsNoTracking()
            .Where(c => c.IsAvailable && 
                        c.Location.ToLower() == dto.Location.ToLower() && 
                        !busyCarIds.Contains(c.Id))
            .ToListAsync();
        return availableCars;
    }
}
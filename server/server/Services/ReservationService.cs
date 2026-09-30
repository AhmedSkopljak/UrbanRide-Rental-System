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

    public async Task<(bool Success, string Message, Reservation? Reservation)> CreateReservationAsync(CreateReservationDto dto, int userId)
    {
        try
        {
            if (dto.PickupDate > dto.ReturnDate)
            {
                return (false, "Datum povratka mora biti nakon datuma preuzimanja.", null);
            }
            
            var car = await _dbContext.Cars.FindAsync(dto.CarId);
            if (car == null || !car.IsAvailable)
            {
                return (false, "Automobil nije dostupan ili pronadjen", null);
            }

            bool isAlreadyBooked = await _dbContext.Reservations.AnyAsync(r =>
                r.CarId == dto.CarId &&
                r.Status != ReservationStatus.Cancelled &&
                r.PickupDate <= dto.ReturnDate &&
                r.ReturnDate >= dto.PickupDate
            );
            
            if (isAlreadyBooked)
            {
                return (false, "Automobil je već rezervisan u izabranom vremenskom periodu.", null);
            }
            
            int totalDays = (int)(dto.ReturnDate.Date - dto.PickupDate.Date).TotalDays;
            if (totalDays <= 0) totalDays = 1;

            decimal totalPrice = totalDays * car.PricePerDay;

            var reservation = new Reservation()
            {
                CarId = dto.CarId,
                UserId = userId,
                AdminId = car.AdminId, // AdminId preuzimamo iz samog auta
                PickupDate = dto.PickupDate,
                ReturnDate = dto.ReturnDate,
                Price = totalPrice,
                Status = ReservationStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };
            
            _dbContext.Reservations.Add(reservation);
            await _dbContext.SaveChangesAsync();

            return (true, "Uspješno ste kreirali rezervaciju!", reservation);
        }
        catch (Exception e)
        {
            return (false, $"Greška pri kreiranju rezervacije: {e.Message}", null);
        }
    }
}
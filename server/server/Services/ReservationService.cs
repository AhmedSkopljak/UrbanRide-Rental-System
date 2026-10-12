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
        // 1. Validacija: Datum vraćanja mora biti strogo nakon datuma preuzimanja
        if (dto.PickupDate >= dto.ReturnDate)
        {
            return (false, "Datum povratka mora biti nakon datuma preuzimanja.", null);
        }
        
        var car = await _dbContext.Cars.FindAsync(dto.CarId);
        if (car == null || !car.IsAvailable)
        {
            return (false, "Automobil nije dostupan ili nije pronađen.", null);
        }

        // 2. Provjera zauzetosti automobila u tom periodu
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
        
        // 3. Obračun dana i ukupne cijene
        int totalDays = (dto.ReturnDate.Date - dto.PickupDate.Date).Days;
        if (totalDays <= 0) totalDays = 1;

        decimal totalPrice = totalDays * car.PricePerDay;

        // 4. Kreiranje rezervacije
        var reservation = new Reservation()
        {
            CarId = dto.CarId,
            UserId = userId,
            AdminId = car.AdminId,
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
    
    public async Task<List<Reservation>> GetUserReservationsAsync(int userId)
    {
        return await _dbContext.Reservations
            .AsNoTracking()
            .Include(r => r.Car) // Uključujemo podatke o autu radi prikaza na frontendu
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.CreatedAt) // Najnovije rezervacije idu prve
            .ToListAsync();
    }
    
    public async Task<List<Reservation>> GetAdminReservationsAsync(int adminId)
    {
        return await _dbContext.Reservations
            .AsNoTracking()
            .Include(r => r.Car)  // Informacije o automobilu
            .Include(r => r.User) // Informacije o kupcu koji je napravio rezervaciju
            .Where(r => r.AdminId == adminId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }
    
    public async Task<(bool Success, string Message)> ChangeReservationStatusAsync(ChangeReservationStatusDto dto, int adminId)
    {
        try
        {
            // 1. Pronalaženje rezervacije u bazi
            var reservation = await _dbContext.Reservations.FindAsync(dto.ReservationId);
        
            if (reservation == null)
            {
                return (false, "Rezervacija sa datim ID-om nije pronađena.");
            }

            // 2. Sigurnosna provjera: Da li ova rezervacija zaista pripada ovom Adminu?
            if (reservation.AdminId != adminId)
            {
                return (false, "Nemate ovlaštenje da mijenjate status ove rezervacije.");
            }

            // 3. Ažuriranje statusa
            reservation.Status = dto.Status;
        
            await _dbContext.SaveChangesAsync();

            return (true, $"Status rezervacije je uspješno promijenjen u: {dto.Status}");
        }
        catch (Exception e)
        {
            return (false, $"Greška pri promjeni statusa: {e.Message}");
        }
    }
}
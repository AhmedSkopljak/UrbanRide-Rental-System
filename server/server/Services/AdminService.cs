using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using server.Data;
using server.DTOs;
using server.Interfaces;
using server.Models;
using server.Models.Enums;

namespace server.Services;

public class AdminService : IAdminService
{
    private readonly IImageService _imageService;
    private readonly AppDbContext _dbContext;

    public AdminService(AppDbContext dbContext, IImageService imageService)
    {
        _dbContext = dbContext;
        _imageService = imageService;
    }
    
    public async Task<(bool Success, string Message, Car? car)> AddCarAsync(CreateCarDto dto, int adminId)
    {
        try
        {
            string imageUrl = await _imageService.UploadImageAsync(dto.Image);

            var car = new Car()
            {
                AdminId = adminId,
                Brand = dto.Brand,
                Model = dto.Model,
                Year = dto.Year,
                Category = dto.Category,
                SeatingCapacity = dto.SeatingCapacity,
                FuelType = dto.FuelType,
                Transmission = dto.Transmission,
                PricePerDay = dto.PricePerDay,
                Location = dto.Location,
                Description = dto.Description,
                Image = imageUrl
            };
            
            _dbContext.Cars.Add(car);
            await _dbContext.SaveChangesAsync();

            return (true, "Automobil je uspješno dodan!", car);
        }
        catch (ArgumentException e)
        {
            return (false, e.Message, null);
        }
        catch (Exception e)
        {
            return (false, $"Greška na serveru prilikom dodavanja automobila: {e.Message}", null);
        }
    }

    public async Task<List<Car>> GetAllCarsAsync()
    {
        return await _dbContext.Cars
            .AsNoTracking()
            .OrderByDescending(c => c.Id)
            .ToListAsync();
    }

    public async Task<(bool Success, string Message, bool? newStatus)> ToggleCarAvaliabilityAsync(int carId)
    {
        try
        {
            var car = await _dbContext.Cars.FindAsync(carId);
            if (car == null)
            {
                return (false, "Automobil nije pronadjen.", null);
            }
            
            car.IsAvailable = !car.IsAvailable;
            _dbContext.Cars.Update(car);
            await _dbContext.SaveChangesAsync();
            
            string statusText = car.IsAvailable ? "dostupan" : "nedostupan";
            return (true, $"Automobil je sada {statusText}.", car.IsAvailable);
        }
        catch (Exception e)
        {
            return (false, $"Greška pri promjeni dostupnosti: {e.Message}", null);
        }
    }

    public async Task<(bool Success, string Message)> DeleteCarAsync(int carId)
    {
        try
        {
            var car = await _dbContext.Cars.FindAsync(carId);

            if (car == null)
            {
                return (false, "Automobil nije pronadjen.");
            }
            _dbContext.Cars.Remove(car);
            await _dbContext.SaveChangesAsync();

            return (true, "Automobil je uspjesno obrisan.");
        }
        catch (Exception e)
        {
            return (false, $"Greska pri brisanju automobila : {e.Message}");
        }
    }
    
    public async Task<AdminDashboardDto> GetDashboardDataAsync(int adminId)
    {
        var now = DateTime.UtcNow;
        var startOfMonth = new DateTime(now.Year, now.Month, 1);

        // 1. Ukupan broj auta koje posjeduje ovaj admin
        var totalCars = await _dbContext.Cars
            .CountAsync(c => c.AdminId == adminId);

        // 2. Query za sve rezervacije vozila ovog admina
        var adminReservationsQuery = _dbContext.Reservations
            .Where(r => r.AdminId == adminId);

        var totalReservations = await adminReservationsQuery.CountAsync();

        var pendingReservations = await adminReservationsQuery
            .CountAsync(r => r.Status == ReservationStatus.Pending);

        var completedReservations = await adminReservationsQuery
            .CountAsync(r => r.Status == ReservationStatus.Confirmed);

        // 3. Zadnje 3 najnovije rezervacije (.slice(0, 3))
        var recentReservations = await adminReservationsQuery
            .AsNoTracking()
            .Include(r => r.Car)
            .Include(r => r.User)
            .OrderByDescending(r => r.CreatedAt)
            .Take(3)
            .ToListAsync();

        // 4. Mjesečna zarada (prihodi od potvrdjenih rezervacija u tekućem mjesecu)
        var monthlyRevenue = await adminReservationsQuery
            .Where(r => r.Status == ReservationStatus.Confirmed && r.CreatedAt >= startOfMonth)
            .SumAsync(r => (decimal?)r.Price) ?? 0m;

        return new AdminDashboardDto
        {
            TotalCars = totalCars,
            TotalReservations = totalReservations,
            PendingReservations = pendingReservations,
            CompletedReservations = completedReservations,
            RecentReservations = recentReservations,
            MonthlyRevenue = monthlyRevenue
        };
    }
}
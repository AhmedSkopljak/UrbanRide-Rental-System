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
                DiscountPercentage = Math.Clamp(dto.DiscountPercentage, 0, 90),
                Location = dto.Location,
                Description = dto.Description,
                Image = imageUrl,
                IsAvailable = true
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

    // Za obične korisnike — vraća isključivo dostupna vozila sa ocjenama
    public async Task<List<Car>> GetAvailableCarsAsync()
    {
        return await _dbContext.Cars
            .AsNoTracking()
            .Include(c => c.Reviews)
            .Where(c => c.IsAvailable)
            .OrderByDescending(c => c.Id)
            .ToListAsync();
    }

    // Za Admin panel — vraća sva vozila sa ocjenama
    public async Task<List<Car>> GetAllCarsAsync()
    {
        return await _dbContext.Cars
            .AsNoTracking()
            .Include(c => c.Reviews)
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
                return (false, "Automobil nije pronađen.", null);
            }

            car.IsAvailable = !car.IsAvailable;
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
                return (false, "Automobil nije pronađen.");
            }

            // 1. Zabrani brisanje ako postoje aktivne ili potvrđene rezervacije
            var hasActiveReservations = await _dbContext.Reservations
                .AnyAsync(r => r.CarId == carId &&
                               (r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.Confirmed));

            if (hasActiveReservations)
            {
                var hint = car.IsAvailable
                    ? "Označite ga kao nedostupno kako ga novi korisnici ne bi mogli rezervisati."
                    : "Vozilo je već označeno kao nedostupno pa ga novi korisnici ne mogu rezervisati.";

                return (false, $"Nije moguće obrisati vozilo koje ima aktivne ili potvrđene rezervacije. {hint}");
            }

            // 2. Provjeri da li postoje prošle/otkazane rezervacije za ovaj automobil
            var hasHistoricalReservations = await _dbContext.Reservations
                .AnyAsync(r => r.CarId == carId);

            if (hasHistoricalReservations)
            {
                // Soft Delete: uklanja auto iz aktivne flote, ali čuva kompletnu istoriju rezervacija i prihoda
                car.IsDeleted = true;
                car.IsAvailable = false;
                await _dbContext.SaveChangesAsync();

                return (true, "Automobil je uklonjen iz aktivne flote, dok je istorija njegovih rezervacija sačuvana.");
            }

            // 3. Ako auto nema nijednu rezervaciju ikada, obriši ga trajno iz baze
            _dbContext.Cars.Remove(car);
            await _dbContext.SaveChangesAsync();

            return (true, "Automobil je uspješno obrisan.");
        }
        catch (Exception e)
        {
            return (false, $"Greška pri brisanju automobila: {e.Message}");
        }
    }

    public async Task<AdminDashboardDto> GetDashboardDataAsync()
    {
        var today = DateTime.UtcNow.Date;
        var startOfMonth = new DateTime(today.Year, today.Month, 1);

        // Sinhronizacija isteklih rezervacija na nivou kalendarskih dana
        await _dbContext.Reservations
            .Where(r => r.Status == ReservationStatus.Confirmed && r.ReturnDate.Date < today)
            .ExecuteUpdateAsync(s => s.SetProperty(r => r.Status, ReservationStatus.Completed));

        await _dbContext.Reservations
            .Where(r => r.Status == ReservationStatus.Pending && r.PickupDate.Date < today)
            .ExecuteUpdateAsync(s => s.SetProperty(r => r.Status, ReservationStatus.Cancelled));

        var totalCars = await _dbContext.Cars.CountAsync();

        var totalReservations = await _dbContext.Reservations.CountAsync();

        var pendingReservations = await _dbContext.Reservations
            .CountAsync(r => r.Status == ReservationStatus.Pending);

        var completedReservations = await _dbContext.Reservations
            .CountAsync(r => r.Status == ReservationStatus.Confirmed || r.Status == ReservationStatus.Completed);

        var recentReservations = await _dbContext.Reservations
            .AsNoTracking()
            .Include(r => r.Car)
            .Include(r => r.User)
            .OrderByDescending(r => r.CreatedAt)
            .Take(3)
            .ToListAsync();

        var monthlyRevenue = await _dbContext.Reservations
            .Where(r => (r.Status == ReservationStatus.Confirmed || r.Status == ReservationStatus.Completed)
                        && r.CreatedAt >= startOfMonth)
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

    public async Task<(bool Success, string Message, Car? car)> UpdateCarAsync(int id, UpdateCarDto carDto)
    {
        try
        {
            var car = await _dbContext.Cars.FindAsync(id);
            if (car == null)
            {
                return (false, "Vozilo nije pronađeno.", null);
            }

            if (carDto.Image != null && carDto.Image.Length > 0)
            {
                car.Image = await _imageService.UploadImageAsync(carDto.Image);
            }

            car.Brand = carDto.Brand;
            car.Model = carDto.Model;
            car.Year = carDto.Year;
            car.Category = carDto.Category;
            car.SeatingCapacity = carDto.SeatingCapacity;
            car.FuelType = carDto.FuelType;
            car.Transmission = carDto.Transmission;
            car.PricePerDay = carDto.PricePerDay;
            car.DiscountPercentage = Math.Clamp(carDto.DiscountPercentage, 0, 90);
            car.Location = carDto.Location;
            car.Description = carDto.Description;

            await _dbContext.SaveChangesAsync();

            return (true, "Vozilo uspješno ažurirano.", car);
        }
        catch (ArgumentException e)
        {
            return (false, e.Message, null);
        }
        catch (Exception e)
        {
            return (false, $"Greška pri ažuriranju vozila: {e.Message}", null);
        }
    }

    public async Task<List<object>> GetDriversAsync()
    {
        var drivers = await _dbContext.Users
            .AsNoTracking()
            .Where(u => u.Role == UserRole.User)
            .OrderByDescending(u => u.VerificationStatus == DriverVerificationStatus.Pending)
            .ThenByDescending(u => u.CreatedAt)
            .Select(u => new
            {
                u.Id,
                u.Name,
                u.Email,
                u.Image,
                u.PhoneNumber,
                u.DateOfBirth,
                u.Address,
                u.City,
                u.Country,
                u.DriverLicenseNumber,
                u.LicenseExpiryDate,
                u.DriverLicenseImageUrl,
                u.VerificationStatus,
                u.VerificationNote,
                u.CreatedAt,
                ReservationsCount = u.Reservations.Count
            })
            .ToListAsync();

        return drivers.Cast<object>().ToList();
    }

    public async Task<(bool Success, string Message)> VerifyDriverAsync(int userId, VerifyDriverDto dto)
    {
        try
        {
            var user = await _dbContext.Users.FirstOrDefaultAsync(u => u.Id == userId && u.Role == UserRole.User);
            if (user == null)
            {
                return (false, "Vozač nije pronađen.");
            }

            if (dto.Status == DriverVerificationStatus.Rejected && string.IsNullOrWhiteSpace(dto.Note))
            {
                return (false, "Unesite razlog odbijanja verifikacije.");
            }

            user.VerificationStatus = dto.Status;
            user.VerificationNote = dto.Status == DriverVerificationStatus.Rejected
                ? dto.Note?.Trim()
                : null;
            user.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            string statusLabel = dto.Status == DriverVerificationStatus.Verified
                ? "odobrena"
                : dto.Status == DriverVerificationStatus.Rejected
                    ? "odbijena"
                    : dto.Status.ToString();

            return (true, $"Verifikacija vozača ({user.Name}) je uspješno {statusLabel}.");
        }
        catch (Exception e)
        {
            return (false, $"Greška pri verifikaciji vozača: {e.Message}");
        }
    }
}
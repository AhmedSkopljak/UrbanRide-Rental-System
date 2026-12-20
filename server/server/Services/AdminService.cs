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
            int maxAllowedYear = DateTime.UtcNow.Year + 1;
            if (dto.Year < 1990 || dto.Year > maxAllowedYear)
            {
                return (false, $"Vehicle year must be between 1990 and {maxAllowedYear}.", null);
            }

            string imageUrl = await _imageService.UploadImageAsync(dto.Image);

            var galleryUrls = new List<string>();
            if (dto.GalleryImages is { Count: > 0 })
            {
                foreach (var file in dto.GalleryImages.Where(f => f != null && f.Length > 0).Take(4))
                {
                    string uploadedUrl = await _imageService.UploadImageAsync(file);
                    galleryUrls.Add(uploadedUrl);
                }
            }

            var cleanFeatures = dto.Features?
                .Where(f => !string.IsNullOrWhiteSpace(f))
                .Select(f => f.Trim())
                .Distinct()
                .ToList();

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
                FeaturesRaw = cleanFeatures is { Count: > 0 } ? string.Join(",", cleanFeatures) : null,
                Image = imageUrl,
                GalleryImagesRaw = galleryUrls.Count > 0 ? string.Join(",", galleryUrls) : null,
                IsAvailable = true
            };

            _dbContext.Cars.Add(car);
            await _dbContext.SaveChangesAsync();

            return (true, "Vehicle added successfully!", car);
        }
        catch (ArgumentException e)
        {
            return (false, e.Message, null);
        }
        catch (Exception)
        {
            return (false, "An unexpected server error occurred while adding the vehicle.", null);
        }
    }

    // For regular users — returns only available vehicles with reviews
    public async Task<List<Car>> GetAvailableCarsAsync()
    {
        return await _dbContext.Cars
            .AsNoTracking()
            .Include(c => c.Reviews)
            .Where(c => c.IsAvailable)
            .OrderByDescending(c => c.Id)
            .ToListAsync();
    }

    // For Admin panel — returns all vehicles with reviews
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
                return (false, "Vehicle not found.", null);
            }

            car.IsAvailable = !car.IsAvailable;
            await _dbContext.SaveChangesAsync();

            string statusText = car.IsAvailable ? "available" : "unavailable";
            return (true, $"Vehicle is now {statusText}.", car.IsAvailable);
        }
        catch (Exception)
        {
            return (false, "An unexpected error occurred while changing vehicle availability.", null);
        }
    }

    public async Task<(bool Success, string Message)> DeleteCarAsync(int carId)
    {
        try
        {
            var car = await _dbContext.Cars.FindAsync(carId);
            if (car == null)
            {
                return (false, "Vehicle not found.");
            }

            // 1. Prevent deletion if there are pending or confirmed reservations
            var hasActiveReservations = await _dbContext.Reservations
                .AnyAsync(r => r.CarId == carId &&
                               (r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.Confirmed));

            if (hasActiveReservations)
            {
                var hint = car.IsAvailable
                    ? "Mark it as unavailable so new users cannot book it."
                    : "The vehicle is already marked as unavailable so new users cannot book it.";

                return (false, $"Cannot delete a vehicle with pending or confirmed reservations. {hint}");
            }

            // 2. Check if there are past/cancelled reservations for this vehicle
            var hasHistoricalReservations = await _dbContext.Reservations
                .AnyAsync(r => r.CarId == carId);

            if (hasHistoricalReservations)
            {
                // Soft Delete: removes the vehicle from the active fleet while preserving its complete reservation and revenue history
                car.IsDeleted = true;
                car.IsAvailable = false;
                await _dbContext.SaveChangesAsync();

                return (true, "Vehicle has been removed from the active fleet while its reservation history has been preserved.");
            }

            // 3. If the vehicle has never had any reservations, permanently delete it from the database
            _dbContext.Cars.Remove(car);
            await _dbContext.SaveChangesAsync();

            return (true, "Vehicle deleted successfully.");
        }
        catch (Exception)
        {
            return (false, "An unexpected error occurred while deleting the vehicle.");
        }
    }

    public async Task<AdminDashboardDto> GetDashboardDataAsync()
    {
        var today = DateTime.UtcNow.Date;
        var startOfMonth = new DateTime(today.Year, today.Month, 1);

        // Synchronize expired reservations at the calendar-day level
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
            .CountAsync(r => r.Status == ReservationStatus.Completed);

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
            int maxAllowedYear = DateTime.UtcNow.Year + 1;
            if (carDto.Year < 1990 || carDto.Year > maxAllowedYear)
            {
                return (false, $"Vehicle year must be between 1990 and {maxAllowedYear}.", null);
            }

            var car = await _dbContext.Cars.FindAsync(id);
            if (car == null)
            {
                return (false, "Vehicle not found.", null);
            }

            if (carDto.Image != null && carDto.Image.Length > 0)
            {
                car.Image = await _imageService.UploadImageAsync(carDto.Image);
            }

            var updatedGallery = (carDto.ExistingGalleryImages ?? new List<string>())
                .Where(url => !string.IsNullOrWhiteSpace(url))
                .Select(url => url.Trim())
                .Distinct()
                .ToList();

            if (carDto.GalleryImages is { Count: > 0 })
            {
                int remainingSlots = Math.Max(0, 4 - updatedGallery.Count);
                foreach (var file in carDto.GalleryImages.Where(f => f != null && f.Length > 0).Take(remainingSlots))
                {
                    string uploadedUrl = await _imageService.UploadImageAsync(file);
                    updatedGallery.Add(uploadedUrl);
                }
            }

            car.GalleryImagesRaw = updatedGallery.Count > 0 ? string.Join(",", updatedGallery) : null;

            var cleanFeatures = carDto.Features?
                .Where(f => !string.IsNullOrWhiteSpace(f))
                .Select(f => f.Trim())
                .Distinct()
                .ToList();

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
            car.FeaturesRaw = cleanFeatures is { Count: > 0 } ? string.Join(",", cleanFeatures) : null;

            await _dbContext.SaveChangesAsync();

            return (true, "Vehicle updated successfully.", car);
        }
        catch (ArgumentException e)
        {
            return (false, e.Message, null);
        }
        catch (Exception)
        {
            return (false, "An unexpected error occurred while updating the vehicle.", null);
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
                return (false, "Driver not found.");
            }

            if (dto.Status == DriverVerificationStatus.Rejected && string.IsNullOrWhiteSpace(dto.Note))
            {
                return (false, "Please provide a reason for rejecting verification.");
            }

            user.VerificationStatus = dto.Status;
            user.VerificationNote = dto.Status == DriverVerificationStatus.Rejected
                ? dto.Note?.Trim()
                : null;
            user.UpdatedAt = DateTime.UtcNow;

            await _dbContext.SaveChangesAsync();

            string statusLabel = dto.Status == DriverVerificationStatus.Verified
                ? "approved"
                : dto.Status == DriverVerificationStatus.Rejected
                    ? "rejected"
                    : dto.Status.ToString();

            return (true, $"Driver verification for {user.Name} has been {statusLabel}.");
        }
        catch (Exception)
        {
            return (false, "An unexpected error occurred while verifying the driver.");
        }
    }
}
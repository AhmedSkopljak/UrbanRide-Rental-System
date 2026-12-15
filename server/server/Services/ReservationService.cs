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

    // Automatically updates expired reservations before displaying (compares calendar days)
    private async Task SyncExpiredReservationsAsync()
    {
        var today = DateTime.UtcNow.Date;

        // 1. Confirmed reservations whose return date has passed -> Completed
        await _dbContext.Reservations
            .Where(r => r.Status == ReservationStatus.Confirmed && r.ReturnDate.Date < today)
            .ExecuteUpdateAsync(s => s.SetProperty(r => r.Status, ReservationStatus.Completed));

        // 2. Unapproved (Pending) reservations whose entire pickup day has passed -> Cancelled
        await _dbContext.Reservations
            .Where(r => r.Status == ReservationStatus.Pending && r.PickupDate.Date < today)
            .ExecuteUpdateAsync(s => s.SetProperty(r => r.Status, ReservationStatus.Cancelled));
    }

    public async Task<List<Car>> CheckAvailabilityAsync(CheckAvailabilityDto dto)
    {
        await SyncExpiredReservationsAsync();

        var busyCarIds = await _dbContext.Reservations
            .Where(r => r.CarId != null
                     && r.Status != ReservationStatus.Cancelled
                     && r.Status != ReservationStatus.NoShow
                     && r.PickupDate <= dto.ReturnDate
                     && r.ReturnDate >= dto.PickupDate)
            .Select(r => r.CarId!.Value)
            .Distinct()
            .ToListAsync();

        return await _dbContext.Cars
            .AsNoTracking()
            .Where(c => c.IsAvailable &&
                        c.Location.ToLower() == dto.Location.ToLower() &&
                        !busyCarIds.Contains(c.Id))
            .ToListAsync();
    }

    // Returns booked date ranges for the calendar on the vehicle details page
    public async Task<List<object>> GetBookedDatesAsync(int carId)
    {
        await SyncExpiredReservationsAsync();

        var today = DateTime.UtcNow.Date;

        var bookedRanges = await _dbContext.Reservations
            .AsNoTracking()
            .Where(r => r.CarId == carId
                     && r.Status != ReservationStatus.Cancelled
                     && r.Status != ReservationStatus.NoShow
                     && r.ReturnDate.Date >= today)
            .OrderBy(r => r.PickupDate)
            .Select(r => new
            {
                pickupDate = r.PickupDate.ToString("yyyy-MM-dd"),
                returnDate = r.ReturnDate.ToString("yyyy-MM-dd")
            })
            .ToListAsync();

        return bookedRanges.Cast<object>().ToList();
    }

    public async Task<(bool Success, string Message, Reservation? Reservation)> CreateReservationAsync(CreateReservationDto dto, int userId)
    {
        try
        {
            if (dto.PickupDate.Date < DateTime.UtcNow.Date)
            {
                return (false, "Pickup date cannot be in the past.", null);
            }

            if (dto.PickupDate.Date >= dto.ReturnDate.Date)
            {
                return (false, "Return date must be after pickup date.", null);
            }

            // 1. Check driver profile and KYC status
            var user = await _dbContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "User not found.", null);
            }

            if (string.IsNullOrWhiteSpace(user.PhoneNumber) ||
                user.DateOfBirth == null ||
                string.IsNullOrWhiteSpace(user.DriverLicenseNumber) ||
                user.LicenseExpiryDate == null ||
                string.IsNullOrWhiteSpace(user.DriverLicenseImageUrl))
            {
                return (false, "Please complete your driver profile (phone number, date of birth, driver's license number and photo) before creating a reservation.", null);
            }

            if (user.VerificationStatus != DriverVerificationStatus.Verified)
            {
                var statusReason = user.VerificationStatus switch
                {
                    DriverVerificationStatus.Pending => "Your driver profile is awaiting administrator approval. Reservations are only possible after verification.",
                    DriverVerificationStatus.Rejected => "Your driver's license verification was rejected. Please check the note on your profile and upload a new photo.",
                    _ => "Your driver profile is not verified. Please upload a photo of your driver's license on your profile."
                };

                return (false, statusReason, null);
            }

            // Check minimum age requirement (21 years old on pickup date)
            var minBirthDate = dto.PickupDate.Date.AddYears(-21);
            if (user.DateOfBirth.Value.Date > minBirthDate)
            {
                return (false, "Driver must be at least 21 years old on the vehicle pickup date.", null);
            }

            // Check that driver's license remains valid until the end of the rental period
            if (user.LicenseExpiryDate.Value.Date < dto.ReturnDate.Date)
            {
                return (false, "Your driver's license expires before the vehicle return date. Please update your license on your profile.", null);
            }

            // 2. SQL Server Row-Level Lock on the vehicle prevents concurrent duplicate reservations (Race Condition)
            await using var transaction = await _dbContext.Database.BeginTransactionAsync();

            var car = await _dbContext.Cars
                .FromSqlInterpolated($"SELECT * FROM Cars WITH (UPDLOCK, ROWLOCK) WHERE Id = {dto.CarId}")
                .FirstOrDefaultAsync();

            if (car == null || car.IsDeleted || !car.IsAvailable)
            {
                await transaction.RollbackAsync();
                return (false, "Vehicle is unavailable or not found.", null);
            }

            bool isAlreadyBooked = await _dbContext.Reservations.AnyAsync(r =>
                r.CarId == dto.CarId &&
                r.Status != ReservationStatus.Cancelled &&
                r.Status != ReservationStatus.NoShow &&
                r.PickupDate <= dto.ReturnDate &&
                r.ReturnDate >= dto.PickupDate
            );

            if (isAlreadyBooked)
            {
                await transaction.RollbackAsync();
                return (false, "Vehicle was just booked for the selected date range.", null);
            }

            int totalDays = (dto.ReturnDate.Date - dto.PickupDate.Date).Days;
            if (totalDays <= 0) totalDays = 1;

            // Daily rate after promotional vehicle discount (if any)
            decimal effectiveDailyRate = car.DiscountPercentage > 0
                ? Math.Round(car.PricePerDay * (100 - car.DiscountPercentage) / 100m, 2, MidpointRounding.AwayFromZero)
                : car.PricePerDay;

            decimal subtotal = totalDays * effectiveDailyRate;

            // Automatic volume discount based on rental duration (14+ days = 10%, 30+ days = 20%)
            int durationDiscountPercent = totalDays >= 30 ? 20 : (totalDays >= 14 ? 10 : 0);
            decimal totalPrice = durationDiscountPercent > 0
                ? Math.Round(subtotal * (100 - durationDiscountPercent) / 100m, 2, MidpointRounding.AwayFromZero)
                : Math.Round(subtotal, 2, MidpointRounding.AwayFromZero);

            var reservation = new Reservation()
            {
                CarId = dto.CarId,
                CarNameSnapshot = $"{car.Brand} {car.Model} ({car.Year})",
                CarImageSnapshot = car.Image,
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
            await transaction.CommitAsync();

            return (true, "Reservation created successfully!", reservation);
        }
        catch (Exception e)
        {
            return (false, $"Error creating reservation: {e.Message}", null);
        }
    }

    public async Task<List<Reservation>> GetUserReservationsAsync(int userId)
    {
        await SyncExpiredReservationsAsync();

        return await _dbContext.Reservations
            .IgnoreQueryFilters()
            .AsNoTracking()
            .Include(r => r.Car)
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }

    // Global list of all reservations for all admins
    public async Task<List<Reservation>> GetAllReservationsAsync()
    {
        await SyncExpiredReservationsAsync();

        return await _dbContext.Reservations
            .IgnoreQueryFilters()
            .AsNoTracking()
            .Include(r => r.Car)
            .Include(r => r.User)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
    }

    public async Task<(bool Success, string Message)> ChangeReservationStatusAsync(ChangeReservationStatusDto dto)
    {
        try
        {
            var reservation = await _dbContext.Reservations.FindAsync(dto.ReservationId);
            if (reservation == null)
            {
                return (false, "Reservation with the specified ID was not found.");
            }

            if (reservation.Status == dto.Status)
            {
                return (false, "Reservation already has the selected status.");
            }

            // Validate allowed status transitions (State Machine)
            bool isValidTransition = reservation.Status switch
            {
                ReservationStatus.Pending => dto.Status is ReservationStatus.Confirmed or ReservationStatus.Cancelled,
                ReservationStatus.Confirmed => dto.Status is ReservationStatus.Completed or ReservationStatus.NoShow or ReservationStatus.Cancelled,
                _ => false
            };

            if (!isValidTransition)
            {
                return (false, $"Status transition from '{reservation.Status}' to '{dto.Status}' is not allowed.");
            }

            reservation.Status = dto.Status;
            await _dbContext.SaveChangesAsync();

            return (true, $"Reservation status successfully changed to: {dto.Status}");
        }
        catch (Exception e)
        {
            return (false, $"Error changing status: {e.Message}");
        }
    }

    // User reservation cancellation (allowed at least 24 hours before pickup)
    public async Task<(bool Success, string Message)> CancelUserReservationAsync(int reservationId, int userId)
    {
        try
        {
            var reservation = await _dbContext.Reservations
                .FirstOrDefaultAsync(r => r.Id == reservationId && r.UserId == userId);

            if (reservation == null)
            {
                return (false, "Reservation not found.");
            }

            if (reservation.Status is not (ReservationStatus.Pending or ReservationStatus.Confirmed))
            {
                return (false, $"A reservation with status '{reservation.Status}' cannot be cancelled.");
            }

            // 24-hour cancellation policy
            if (reservation.PickupDate <= DateTime.UtcNow.AddHours(24))
            {
                return (false, "Reservations cannot be cancelled less than 24 hours before the scheduled vehicle pickup.");
            }

            reservation.Status = ReservationStatus.Cancelled;
            await _dbContext.SaveChangesAsync();

            return (true, "Reservation cancelled successfully.");
        }
        catch (Exception e)
        {
            return (false, $"Error cancelling reservation: {e.Message}");
        }
    }
}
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

    // Automatski ažurira istekle rezervacije prije prikaza (poredi kalendarske dane)
    private async Task SyncExpiredReservationsAsync()
    {
        var today = DateTime.UtcNow.Date;

        // 1. Potvrđene rezervacije kojima je prošao dan povratka -> Completed
        await _dbContext.Reservations
            .Where(r => r.Status == ReservationStatus.Confirmed && r.ReturnDate.Date < today)
            .ExecuteUpdateAsync(s => s.SetProperty(r => r.Status, ReservationStatus.Completed));

        // 2. Neodobrene (Pending) rezervacije kojima je prošao cijeli dan preuzimanja -> Cancelled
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

    // Vraća zauzete termine za kalendar na stranici detalja vozila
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
                return (false, "Datum preuzimanja ne može biti u prošlosti.", null);
            }

            if (dto.PickupDate.Date >= dto.ReturnDate.Date)
            {
                return (false, "Datum povratka mora biti nakon datuma preuzimanja.", null);
            }

            // 1. Provjera profila vozača i KYC statusa
            var user = await _dbContext.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return (false, "Korisnik nije pronađen.", null);
            }

            if (string.IsNullOrWhiteSpace(user.PhoneNumber) ||
                user.DateOfBirth == null ||
                string.IsNullOrWhiteSpace(user.DriverLicenseNumber) ||
                user.LicenseExpiryDate == null ||
                string.IsNullOrWhiteSpace(user.DriverLicenseImageUrl))
            {
                return (false, "Molimo popunite profil vozača (telefon, datum rođenja, broj i fotografiju vozačke dozvole) prije kreiranja rezervacije.", null);
            }

            if (user.VerificationStatus != DriverVerificationStatus.Verified)
            {
                var statusReason = user.VerificationStatus switch
                {
                    DriverVerificationStatus.Pending => "Vaš profil vozača čeka odobrenje administratora. Rezervacije su moguće tek nakon verifikacije.",
                    DriverVerificationStatus.Rejected => "Verifikacija vaše vozačke dozvole je odbijena. Provjerite napomenu na svom profilu i pošaljite novu fotografiju.",
                    _ => "Vaš profil vozača nije verifikovan. Pošaljite fotografiju vozačke dozvole na svom profilu."
                };

                return (false, statusReason, null);
            }

            // Provjera minimalne starosti (21 godina na dan preuzimanja)
            var minBirthDate = dto.PickupDate.Date.AddYears(-21);
            if (user.DateOfBirth.Value.Date > minBirthDate)
            {
                return (false, "Vozač mora imati najmanje 21 godinu na dan preuzimanja vozila.", null);
            }

            // Provjera važenja vozačke dozvole do kraja najma
            if (user.LicenseExpiryDate.Value.Date < dto.ReturnDate.Date)
            {
                return (false, "Vaša vozačka dozvola ističe prije datuma povratka vozila. Ažurirajte dozvolu na svom profilu.", null);
            }

            // 2. SQL Server Row-Level Lock na vozilu sprječava istovremene duple rezervacije (Race Condition)
            await using var transaction = await _dbContext.Database.BeginTransactionAsync();

            var car = await _dbContext.Cars
                .FromSqlInterpolated($"SELECT * FROM Cars WITH (UPDLOCK, ROWLOCK) WHERE Id = {dto.CarId}")
                .FirstOrDefaultAsync();

            if (car == null || car.IsDeleted || !car.IsAvailable)
            {
                await transaction.RollbackAsync();
                return (false, "Automobil nije dostupan ili nije pronađen.", null);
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
                return (false, "Automobil je upravo rezervisan u izabranom vremenskom periodu.", null);
            }

            int totalDays = (dto.ReturnDate.Date - dto.PickupDate.Date).Days;
            if (totalDays <= 0) totalDays = 1;

            // Dnevna cijena nakon promotivnog popusta na vozilo (ako postoji)
            decimal effectiveDailyRate = car.DiscountPercentage > 0
                ? Math.Round(car.PricePerDay * (100 - car.DiscountPercentage) / 100m, 2, MidpointRounding.AwayFromZero)
                : car.PricePerDay;

            decimal subtotal = totalDays * effectiveDailyRate;

            // Automatski količinski popust na dužinu najma (14+ dana = 10%, 30+ dana = 20%)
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

            return (true, "Uspješno ste kreirali rezervaciju!", reservation);
        }
        catch (Exception e)
        {
            return (false, $"Greška pri kreiranju rezervacije: {e.Message}", null);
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

    // Globalna lista svih rezervacija za sve admine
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
                return (false, "Rezervacija sa datim ID-om nije pronađena.");
            }

            if (reservation.Status == dto.Status)
            {
                return (false, "Rezervacija već ima odabrani status.");
            }

            // Provjera dozvoljenih prelaza statusa (State Machine)
            bool isValidTransition = reservation.Status switch
            {
                ReservationStatus.Pending => dto.Status is ReservationStatus.Confirmed or ReservationStatus.Cancelled,
                ReservationStatus.Confirmed => dto.Status is ReservationStatus.Completed or ReservationStatus.NoShow or ReservationStatus.Cancelled,
                _ => false
            };

            if (!isValidTransition)
            {
                return (false, $"Nije dozvoljena promjena statusa iz '{reservation.Status}' u '{dto.Status}'.");
            }

            reservation.Status = dto.Status;
            await _dbContext.SaveChangesAsync();

            return (true, $"Status rezervacije je uspješno promijenjen u: {dto.Status}");
        }
        catch (Exception e)
        {
            return (false, $"Greška pri promjeni statusa: {e.Message}");
        }
    }

    // Otkazivanje rezervacije od strane korisnika (dozvoljeno najkasnije 24h prije preuzimanja)
    public async Task<(bool Success, string Message)> CancelUserReservationAsync(int reservationId, int userId)
    {
        try
        {
            var reservation = await _dbContext.Reservations
                .FirstOrDefaultAsync(r => r.Id == reservationId && r.UserId == userId);

            if (reservation == null)
            {
                return (false, "Rezervacija nije pronađena.");
            }

            if (reservation.Status is not (ReservationStatus.Pending or ReservationStatus.Confirmed))
            {
                return (false, $"Rezervaciju sa statusom '{reservation.Status}' nije moguće otkazati.");
            }

            // 24-hour cancellation policy
            if (reservation.PickupDate <= DateTime.UtcNow.AddHours(24))
            {
                return (false, "Rezervaciju nije moguće otkazati manje od 24 sata prije zakazanog preuzimanja vozila.");
            }

            reservation.Status = ReservationStatus.Cancelled;
            await _dbContext.SaveChangesAsync();

            return (true, "Rezervacija je uspješno otkazana.");
        }
        catch (Exception e)
        {
            return (false, $"Greška pri otkazivanju rezervacije: {e.Message}");
        }
    }
}
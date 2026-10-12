using server.Models;

namespace server.DTOs;

public class AdminDashboardDto
{
    public int TotalCars { get; set; }
    public int TotalReservations { get; set; }
    public int PendingReservations { get; set; }
    public decimal TotalEarnings { get; set; }
    public List<Reservation> RecentReservations { get; set; } = new();
}
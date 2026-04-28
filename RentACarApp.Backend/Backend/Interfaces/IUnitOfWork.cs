using Backend.Models;

namespace Backend.Interfaces;

public interface IUnitOfWork : IDisposable
{
    // Ovdje listamo sve repozitorije koje ćemo koristiti
    IGenericRepository<Vehicle> Vehicles { get; }
    IGenericRepository<Category> Categories { get; }
    IGenericRepository<User> Users { get; }
    
    // Metoda koja kaže bazi: "Sada sve što sam izmijenio snimi odjednom"
    Task<int> CompleteAsync();
}
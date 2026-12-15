using Backend.Data;
using Backend.Interfaces;
using Backend.Models;

namespace Backend.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _context;
    public IGenericRepository<Vehicle> Vehicles { get; }
    public IGenericRepository<Category> Categories { get; }
    public IGenericRepository<User> Users { get; }

    public UnitOfWork(ApplicationDbContext context)
    {
        _context = context;
        
        // Inicijalizujemo repozitorije i prosljeđujemo im isti DbContext
        Vehicles = new GenericRepository<Vehicle>(_context);
        Categories = new GenericRepository<Category>(_context);
        Users = new GenericRepository<User>(_context);
    }
    
    public async Task<int> CompleteAsync()
    {
        return await _context.SaveChangesAsync();
    }

    // Čistimo konekciju kad završimo
    public void Dispose()
    {
        _context.Dispose();
    }
}
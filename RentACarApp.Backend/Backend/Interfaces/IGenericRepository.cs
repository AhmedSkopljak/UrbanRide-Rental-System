namespace Backend.Interfaces;

public interface IGenericRepository<T> where T : class
{
    // Pronađi jedan entitet po ID-u
    Task<T?> GetByIdAsync(int id);
    
    // Povuci sve iz te tabele
    Task<IEnumerable<T>> GetAllAsync();
    
    // Dodaj novi red u tabelu
    Task AddAsync(T entity);
    
    // Označi da je nešto izmijenjeno
    void Update(T entity);
    
    // Obriši red
    void Delete(T entity);
}
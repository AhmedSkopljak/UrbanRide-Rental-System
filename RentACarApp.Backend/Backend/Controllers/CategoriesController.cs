using Backend.Interfaces;
using Backend.Models;
using Microsoft.AspNetCore.Mvc;

namespace Backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;

    public CategoriesController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }
    
    // 1. Izlistaj sve kategorije (npr. SUV, Sedan, Luxury)
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Category>>> GetCategories()
    {
        var categories = await _unitOfWork.Categories.GetAllAsync();
        return Ok(categories);
    }
    
    // 2. Dodaj novu kategoriju
    [HttpPost]
    public async Task<ActionResult<Category>> CreateCategory(Category category)
    {
        await _unitOfWork.Categories.AddAsync(category);
        await _unitOfWork.CompleteAsync();
        return Ok(category);
    }
    
    // 3. Obrisi kategoriju
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCategory(int id)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(id);
        if (category == null) return NotFound();

        _unitOfWork.Categories.Delete(category);
        await _unitOfWork.CompleteAsync();

        return NoContent(); // Status 204 - uspješno obrisano, nema sadržaja za vratiti
    }
}
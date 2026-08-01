namespace server.Interfaces;

public interface IImageService
{
    Task<string> UploadImageAsync(IFormFile file);
}
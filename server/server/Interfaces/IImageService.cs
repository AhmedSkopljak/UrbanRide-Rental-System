namespace server.Interfaces;

public interface IImageService
{
    Task<string> UploadImageAsync(IFormFile file, string folder = "/cars", bool isPrivate = false);
}
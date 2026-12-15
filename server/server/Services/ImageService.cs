using Imagekit;
using Imagekit.Models.Files;
using server.Interfaces;

namespace server.Services;

public class ImageService : IImageService
{
    private readonly ImageKitClient _imagekit;

    public ImageService(IConfiguration configuration)
    {
        var privateKey = configuration["ImageKit:PrivateKey"];

        if (string.IsNullOrEmpty(privateKey))
            throw new InvalidOperationException("ImageKit:PrivateKey is missing from configuration.");

        _imagekit = new ImageKitClient
        {
            PrivateKey = privateKey
        };
    }

    public async Task<string> UploadImageAsync(IFormFile file)
    {
        if (file == null || file.Length == 0)
            throw new ArgumentException("No image file was provided!");

        await using var stream = file.OpenReadStream();

        var parameters = new FileUploadParams
        {
            File = stream,
            FileName = file.FileName,
            Folder = "/cars"
        };

        var response = await _imagekit.Files.Upload(parameters);

        return response.Url;
    }
}
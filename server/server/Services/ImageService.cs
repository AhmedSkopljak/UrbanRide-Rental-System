using Imagekit;
using Imagekit.Models.Files;
using server.Interfaces;

namespace server.Services;

public class ImageService : IImageService
{
    private readonly ImageKitClient _imagekit;

    private static readonly string[] AllowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
    private static readonly string[] AllowedContentTypes = ["image/jpeg", "image/png", "image/webp"];
    private const long MaxFileSizeBytes = 5 * 1024 * 1024; // 5 MB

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

    public async Task<string> UploadImageAsync(IFormFile file, string folder = "/cars", bool isPrivate = false)
    {
        if (file == null || file.Length == 0)
            throw new ArgumentException("No image file was provided.");

        if (file.Length > MaxFileSizeBytes)
            throw new ArgumentException("Image size must not exceed 5 MB.");

        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (string.IsNullOrEmpty(extension) || !AllowedExtensions.Contains(extension))
            throw new ArgumentException("Only JPG, JPEG, PNG, and WEBP image formats are allowed.");

        if (!AllowedContentTypes.Contains(file.ContentType.ToLowerInvariant()))
            throw new ArgumentException("Invalid image MIME type.");

        await using var stream = file.OpenReadStream();

        // Generate a random non-guessable filename, with an explicit prefix for sensitive documents
        var safeFileName = isPrivate
            ? $"doc_{Guid.NewGuid():N}{extension}"
            : $"{Guid.NewGuid():N}{extension}";

        var parameters = new FileUploadParams
        {
            File = stream,
            FileName = safeFileName,
            Folder = folder,
            UseUniqueFileName = true
        };

        var response = await _imagekit.Files.Upload(parameters);

        if (string.IsNullOrWhiteSpace(response?.Url))
            throw new InvalidOperationException("Image upload failed to return a valid URL.");

        return response.Url;
    }
}
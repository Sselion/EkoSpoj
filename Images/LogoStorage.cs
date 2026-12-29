using System.Text.RegularExpressions;
using SkiaSharp;

namespace Ekospoj.Images
{
    /// <summary>
    /// Stores uploaded project logos. An uploaded file is never saved as it is: it is decoded and
    /// a new WebP image with a random name is written, so nothing hidden in the original survives.
    /// </summary>
    public class LogoStorage
    {
        public const string UrlPath = "/images/uploads";
        public const long MaxFileSize = 5 * 1024 * 1024;

        private const string PathPrefix = "uploads/";
        private const int MaxSourceSide = 4000;
        private const int MaxStoredSide = 800;

        private static readonly Regex UploadedPath = new(@"\Auploads/[0-9a-f]{32}\.webp\z");

        private readonly ILogger<LogoStorage> logger;

        /// <summary>Outside wwwroot, so that deploying the frontend does not delete the logos.</summary>
        public string Folder { get; }

        public LogoStorage(IConfiguration configuration, IWebHostEnvironment environment, ILogger<LogoStorage> logger)
        {
            this.logger = logger;
            Folder = Path.GetFullPath(configuration["Uploads:LogoFolder"] ?? "uploads/logos", environment.ContentRootPath);
        }

        /// <summary>Returns the value for Project.logoPath, or null if the file is not an accepted image.</summary>
        public string? Save(Stream upload)
        {
            using MemoryStream source = new();
            upload.CopyTo(source);

            using SKBitmap? decoded = Decode(source.ToArray());
            if (decoded == null) return null;

            using SKBitmap image = Shrink(decoded);
            using SKData webp = image.Encode(SKEncodedImageFormat.Webp, 90)
                ?? throw new InvalidOperationException("The logo could not be encoded.");

            string fileName = Guid.NewGuid().ToString("N") + ".webp";
            Directory.CreateDirectory(Folder);
            File.WriteAllBytes(Path.Combine(Folder, fileName), webp.ToArray());
            return PathPrefix + fileName;
        }

        public bool Exists(string logoPath) =>
            UploadedPath.IsMatch(logoPath) && File.Exists(ToFile(logoPath));

        /// <summary>Deletes an uploaded logo. Logos copied to the server by hand are left alone.</summary>
        public void Delete(string logoPath)
        {
            if (!UploadedPath.IsMatch(logoPath)) return;
            try
            {
                File.Delete(ToFile(logoPath));
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                logger.LogWarning(ex, "Logo {Logo} could not be deleted.", logoPath);
            }
        }

        private string ToFile(string logoPath) => Path.Combine(Folder, logoPath[PathPrefix.Length..]);

        private SKBitmap? Decode(byte[] source)
        {
            using SKData data = SKData.CreateCopy(source);
            using SKCodec? codec = SKCodec.Create(data);
            if (codec == null) return Rejected("not an image");

            // The format comes from the content, not from the file name.
            if (codec.EncodedFormat is not (SKEncodedImageFormat.Png or SKEncodedImageFormat.Jpeg or SKEncodedImageFormat.Webp))
                return Rejected($"format {codec.EncodedFormat}");

            // Check the dimensions before decoding: a tiny file can unpack into gigabytes of pixels.
            if (codec.Info.Width > MaxSourceSide || codec.Info.Height > MaxSourceSide)
                return Rejected($"{codec.Info.Width} x {codec.Info.Height} pixels");

            using SKColorSpace srgb = SKColorSpace.CreateSrgb();
            SKBitmap bitmap = new(new SKImageInfo(codec.Info.Width, codec.Info.Height,
                SKColorType.Rgba8888, SKAlphaType.Premul, srgb));

            SKCodecResult result = codec.GetPixels(bitmap.Info, bitmap.GetPixels());
            if (result != SKCodecResult.Success)
            {
                bitmap.Dispose();
                return Rejected(result.ToString());
            }
            return Straighten(bitmap, codec.EncodedOrigin);
        }

        private SKBitmap? Rejected(string reason)
        {
            logger.LogInformation("Uploaded logo was rejected: {Reason}", reason);
            return null;
        }

        /// <summary>Applies the rotation that photos keep in metadata, because metadata is not stored.</summary>
        private static SKBitmap Straighten(SKBitmap bitmap, SKEncodedOrigin origin)
        {
            int degrees = origin switch
            {
                SKEncodedOrigin.RightTop => 90,
                SKEncodedOrigin.BottomRight => 180,
                SKEncodedOrigin.LeftBottom => 270,
                _ => 0
            };
            if (degrees == 0) return bitmap;

            using (bitmap)
            {
                bool swapSides = degrees != 180;
                SKBitmap rotated = new(bitmap.Info.WithSize(
                    swapSides ? bitmap.Height : bitmap.Width,
                    swapSides ? bitmap.Width : bitmap.Height));
                using SKCanvas canvas = new(rotated);
                canvas.Clear(SKColors.Transparent);
                canvas.Translate(rotated.Width / 2f, rotated.Height / 2f);
                canvas.RotateDegrees(degrees);
                canvas.Translate(-bitmap.Width / 2f, -bitmap.Height / 2f);
                canvas.DrawBitmap(bitmap, 0, 0, SKSamplingOptions.Default);
                return rotated;
            }
        }

        private static SKBitmap Shrink(SKBitmap bitmap)
        {
            float scale = Math.Min(1f, (float)MaxStoredSide / Math.Max(bitmap.Width, bitmap.Height));
            SKImageInfo size = bitmap.Info.WithSize(
                Math.Max(1, (int)(bitmap.Width * scale)), Math.Max(1, (int)(bitmap.Height * scale)));
            return bitmap.Resize(size, new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear))
                ?? throw new InvalidOperationException("The logo could not be resized.");
        }
    }
}

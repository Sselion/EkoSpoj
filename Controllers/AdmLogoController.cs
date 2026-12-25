using Ekospoj.Images;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ekospoj.Controllers
{
    [Route("adm/[controller]")]
    [Authorize]
    [ApiController]
    public class AdmLogoController : ControllerBase
    {
        private readonly LogoStorage logos;

        public AdmLogoController(LogoStorage logos)
        {
            this.logos = logos;
        }

        /// <summary>Stores a logo and returns its path, which is then sent with the project.</summary>
        [HttpPost]
        [RequestSizeLimit(LogoStorage.MaxFileSize + 64 * 1024)] // the file and the multipart envelope
        public IActionResult UploadLogo(IFormFile file)
        {
            if (file.Length > LogoStorage.MaxFileSize)
                return Problem("Logo může mít nejvýše 5 MB.", statusCode: StatusCodes.Status400BadRequest);

            using Stream stream = file.OpenReadStream();
            string? logoPath = logos.Save(stream);
            if (logoPath == null)
                return Problem("Logo musí být platný obrázek PNG, JPG nebo WebP do 4000 × 4000 bodů.",
                    statusCode: StatusCodes.Status400BadRequest);

            return Ok(new { logoPath });
        }
    }
}

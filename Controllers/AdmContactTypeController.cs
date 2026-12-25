using Ekospoj.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ekospoj.Controllers
{
    [Route("adm/[controller]")]
    [Authorize]
    [ApiController]
    public class AdmContactTypeController : ControllerBase
    {
        private readonly ProjectDbContext dbContext;

        public AdmContactTypeController(ProjectDbContext dbContext)
        {
            this.dbContext = dbContext;
        }

        [HttpGet]
        public IActionResult GetAllContactTypes() =>
            Ok(dbContext.ContactTypes.OrderBy(x => x.Name).Select(x => new { x.Id, x.Name }).ToList());
    }
}

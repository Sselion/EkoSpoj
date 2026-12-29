using Ekospoj.Data;
using Ekospoj.Statistics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Ekospoj.Controllers
{
    /// <summary>Counts views. Uses no cookies and stores nothing about the visitor.</summary>
    [Route("api/[controller]")]
    [ApiController]
    public class VisitsController : ControllerBase
    {
        private readonly ProjectDbContext dbContext;

        public VisitsController(ProjectDbContext dbContext)
        {
            this.dbContext = dbContext;
        }

        [HttpPost]
        public Task<IActionResult> CountSite() => Count(VisitType.Site, 0);

        [HttpPost("category/{shortName}")]
        public async Task<IActionResult> CountCategory([FromRoute] string shortName)
        {
            long? id = await dbContext.Categories
                .Where(x => x.ShortName == shortName)
                .Select(x => (long?)x.Id)
                .FirstOrDefaultAsync();
            if (id == null) return NotFound();

            return await Count(VisitType.Category, id.Value);
        }

        private async Task<IActionResult> Count(string type, long itemId)
        {
            // The administrator's own visits would distort the numbers.
            if (User.Identity?.IsAuthenticated == true) return NoContent();

            // One statement, so simultaneous visits are all counted.
            await dbContext.Database.ExecuteSqlAsync($"""
                INSERT INTO `VisitCounts` (`Date`, `Type`, `ItemId`, `Views`)
                VALUES ({CzechTime.Today}, {type}, {itemId}, 1)
                ON DUPLICATE KEY UPDATE `Views` = `Views` + 1
                """);
            return NoContent();
        }
    }
}

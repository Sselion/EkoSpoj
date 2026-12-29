using Ekospoj.Data;
using Ekospoj.Model.DTO;
using Ekospoj.Statistics;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Ekospoj.Controllers
{
    [Route("adm/[controller]")]
    [Authorize]
    [ApiController]
    public class AdmVisitsController : ControllerBase
    {
        private readonly ProjectDbContext dbContext;

        public AdmVisitsController(ProjectDbContext dbContext)
        {
            this.dbContext = dbContext;
        }

        [HttpGet]
        public async Task<IActionResult> GetStats()
        {
            DateOnly today = CzechTime.Today;
            DateOnly from = today.AddDays(-29);

            var sums = await dbContext.VisitCounts
                .GroupBy(x => new { x.Type, x.ItemId })
                .Select(g => new
                {
                    g.Key.Type,
                    g.Key.ItemId,
                    Today = g.Sum(x => x.Date == today ? x.Views : 0),
                    Last30Days = g.Sum(x => x.Date >= from ? x.Views : 0),
                    Total = g.Sum(x => x.Views)
                })
                .ToListAsync();
            var categories = await dbContext.Categories.Select(x => new { x.Id, x.Name }).ToListAsync();

            VisitSummaryDTO Summary(string name, string type, long itemId)
            {
                var sum = sums.FirstOrDefault(x => x.Type == type && x.ItemId == itemId);
                return new VisitSummaryDTO
                {
                    Name = name,
                    Today = sum?.Today ?? 0,
                    Last30Days = sum?.Last30Days ?? 0,
                    Total = sum?.Total ?? 0
                };
            }

            return Ok(new VisitStatsDTO
            {
                Site = Summary("Celý web", VisitType.Site, 0),
                Categories = categories
                    .Select(x => Summary(x.Name, VisitType.Category, x.Id))
                    .OrderByDescending(x => x.Last30Days).ThenByDescending(x => x.Total).ThenBy(x => x.Name)
                    .ToList()
            });
        }
    }
}

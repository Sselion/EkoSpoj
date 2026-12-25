using Ekospoj.Data;
using Ekospoj.Model.DTO;
using Ekospoj.Model.DTO.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ekospoj.Controllers
{
    [Route("adm/[controller]")]
    [Authorize]
    [ApiController]
    public class AdmCategoryController : ControllerBase
    {
        private readonly ProjectDbContext dbContext;

        public AdmCategoryController(ProjectDbContext dbContext)
        {
            this.dbContext = dbContext;
        }

        [HttpGet]
        public IActionResult GetAllCategories()
        {
            List<Category> categories = dbContext.Categories.OrderBy(x => x.Name).ToList();
            return Ok(categories.Select(x => new CategoryAdmResponseDTO(x)));
        }

        [HttpGet("{id:long}")]
        public IActionResult GetCategoryById([FromRoute] long id)
        {
            Category? category = dbContext.Categories.Find(id);
            if (category == null) return NotFound();
            return Ok(new CategoryAdmResponseDTO(category));
        }

        [HttpPost]
        public IActionResult AddCategory([FromBody] AddCategoryRequestDTO request)
        {
            if (IsDuplicate(request, null)) return DuplicateProblem();

            Category category = new Category { Name = request.Name.Trim(), ShortName = request.ShortName.Trim() };
            dbContext.Categories.Add(category);
            dbContext.SaveChanges();

            return CreatedAtAction(nameof(GetCategoryById), new { id = category.Id }, new CategoryAdmResponseDTO(category));
        }

        [HttpPut]
        public IActionResult EditCategory([FromBody] EditCategoryDTO request)
        {
            Category? category = dbContext.Categories.Find(request.Id);
            if (category == null) return NotFound();
            if (IsDuplicate(request, request.Id)) return DuplicateProblem();

            category.Name = request.Name.Trim();
            category.ShortName = request.ShortName.Trim();
            dbContext.SaveChanges();

            return Ok(new CategoryAdmResponseDTO(category));
        }

        [HttpDelete("{id:long}")]
        public IActionResult DeleteCategory([FromRoute] long id)
        {
            Category? category = dbContext.Categories.Find(id);
            if (category == null) return NotFound();

            // A project without a category would disappear from the public site.
            if (category.Projects.Count > 0)
                return Problem($"Kategorii nejde smazat, počet projektů v ní: {category.Projects.Count}.",
                    statusCode: StatusCodes.Status409Conflict);

            dbContext.Categories.Remove(category);
            dbContext.SaveChanges();
            return NoContent();
        }

        // Projects refer to categories by ShortName, so it has to be unique.
        private bool IsDuplicate(AddCategoryRequestDTO request, long? ownId)
        {
            string name = request.Name.Trim();
            string shortName = request.ShortName.Trim();
            return dbContext.Categories.Any(x => x.Id != ownId && (x.Name == name || x.ShortName == shortName));
        }

        private IActionResult DuplicateProblem() =>
            Problem("Kategorie s tímto názvem nebo zkratkou už existuje.", statusCode: StatusCodes.Status409Conflict);
    }
}

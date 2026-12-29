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
    public class AdmTagController : ControllerBase
    {
        private readonly ProjectDbContext dbContext;

        public AdmTagController(ProjectDbContext dbContext)
        {
            this.dbContext = dbContext;
        }

        [HttpGet]
        public IActionResult GetAllTags()
        {
            List<Tag> tags = dbContext.Tags.OrderBy(x => x.Name).ToList();
            return Ok(tags.Select(x => new TagAdmResponseDTO(x)));
        }

        [HttpGet("{id:long}")]
        public IActionResult GetTagById([FromRoute] long id)
        {
            Tag? tag = dbContext.Tags.Find(id);
            if (tag == null) return NotFound();
            return Ok(new TagAdmResponseDTO(tag));
        }

        [HttpPost]
        public IActionResult AddTag([FromBody] AddTagRequestDTO request)
        {
            if (IsDuplicate(request, null)) return DuplicateProblem();

            Tag tag = new Tag { Name = request.Name.Trim() };
            dbContext.Tags.Add(tag);
            dbContext.SaveChanges();

            return CreatedAtAction(nameof(GetTagById), new { id = tag.Id }, new TagAdmResponseDTO(tag));
        }

        [HttpPut]
        public IActionResult EditTag([FromBody] EditTagDTO request)
        {
            Tag? tag = dbContext.Tags.Find(request.Id);
            if (tag == null) return NotFound();
            if (IsDuplicate(request, request.Id)) return DuplicateProblem();

            tag.Name = request.Name.Trim();
            dbContext.SaveChanges();

            return Ok(new TagAdmResponseDTO(tag));
        }

        /// <summary>Deletes the tag and removes it from all projects; the projects stay.</summary>
        [HttpDelete("{id:long}")]
        public IActionResult DeleteTag([FromRoute] long id)
        {
            Tag? tag = dbContext.Tags.Find(id);
            if (tag == null) return NotFound();

            dbContext.Tags.Remove(tag);
            dbContext.SaveChanges();
            return NoContent();
        }

        // Projects refer to tags by name, so it has to be unique.
        private bool IsDuplicate(AddTagRequestDTO request, long? ownId)
        {
            string name = request.Name.Trim();
            return dbContext.Tags.Any(x => x.Id != ownId && x.Name == name);
        }

        private IActionResult DuplicateProblem() =>
            Problem("Tag s tímto názvem už existuje.", statusCode: StatusCodes.Status409Conflict);
    }
}

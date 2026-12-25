using Ekospoj.Data;
using Ekospoj.Images;
using Ekospoj.Model.DTO;
using Ekospoj.Model.DTO.Requests;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Ekospoj.Controllers
{
    [Route("adm/[controller]")]
    [Authorize]
    [ApiController]
    public class AdmProjectController : ControllerBase
    {
        private readonly ProjectDbContext dbContext;
        private readonly LogoStorage logos;

        public AdmProjectController(ProjectDbContext dbContext, LogoStorage logos)
        {
            this.dbContext = dbContext;
            this.logos = logos;
        }

        [HttpGet]
        public IActionResult GetAllProjects()
        {
            List<Project> projects = dbContext.Projects.OrderBy(x => x.Name).ToList();
            return Ok(projects.Select(x => new ProjectAdmResponseDTO(x)));
        }

        [HttpGet("{id:long}")]
        public IActionResult GetProjectById([FromRoute] long id)
        {
            Project? project = dbContext.Projects.Find(id);
            if (project == null) return NotFound();
            return Ok(new ProjectAdmResponseDTO(project));
        }

        [HttpPost]
        public IActionResult AddProject([FromBody] ProjectAdmRequestDTO request)
        {
            Project project = new Project
            {
                logoPath = "",
                Tags = new List<Tag>(),
                Categories = new List<Category>(),
                Contacts = new List<Contact>()
            };
            string? error = Apply(request, project, null);
            if (error != null) return Problem(error, statusCode: StatusCodes.Status400BadRequest);

            dbContext.Projects.Add(project);
            dbContext.SaveChanges();

            return CreatedAtAction(nameof(GetProjectById), new { id = project.Id }, new ProjectAdmResponseDTO(project));
        }

        [HttpPut]
        public IActionResult EditProject([FromBody] EditProjectDTO request)
        {
            Project? project = dbContext.Projects.Find(request.Id);
            if (project == null) return NotFound();

            string oldLogo = project.logoPath;
            string? error = Apply(request, project, request.Id);
            if (error != null) return Problem(error, statusCode: StatusCodes.Status400BadRequest);

            dbContext.SaveChanges();
            DeleteUnusedLogo(oldLogo);
            return Ok(new ProjectAdmResponseDTO(project));
        }

        /// <summary>Deletes the project with its contacts; tags and categories stay.</summary>
        [HttpDelete("{id:long}")]
        public IActionResult DeleteProject([FromRoute] long id)
        {
            Project? project = dbContext.Projects.Find(id);
            if (project == null) return NotFound();

            dbContext.Projects.Remove(project);
            dbContext.SaveChanges();
            DeleteUnusedLogo(project.logoPath);
            return NoContent();
        }

        private void DeleteUnusedLogo(string logoPath)
        {
            if (!dbContext.Projects.Any(x => x.logoPath == logoPath)) logos.Delete(logoPath);
        }

        /// <summary>
        /// Checks the request and copies it to the project. Returns an error message, or null on success.
        /// The project is not touched when the request is invalid.
        /// </summary>
        private string? Apply(ProjectAdmRequestDTO request, Project project, long? ownId)
        {
            string name = request.Name.Trim();
            if (dbContext.Projects.Any(x => x.Id != ownId && x.Name == name))
                return "Projekt s tímto názvem už existuje.";

            // Either no logo, the current one, or one uploaded through AdmLogo.
            string logoPath = request.LogoPath;
            if (logoPath != "" && logoPath != project.logoPath && !logos.Exists(logoPath))
                return "Logo se nenašlo, nahrajte ho znovu.";

            List<string> tagNames = request.Tags.Distinct().ToList();
            List<Tag> tags = dbContext.Tags.Where(x => tagNames.Contains(x.Name)).ToList();
            if (tags.Count != tagNames.Count) return "Některý z vybraných tagů neexistuje.";

            List<string> categoryNames = request.Categories.Distinct().ToList();
            List<Category> categories = dbContext.Categories.Where(x => categoryNames.Contains(x.ShortName)).ToList();
            if (categories.Count != categoryNames.Count) return "Některá z vybraných kategorií neexistuje.";

            List<ContactType> contactTypes = dbContext.ContactTypes.ToList();
            List<Contact> contacts = new List<Contact>();
            foreach (AddContactRequestDTO contact in request.Contacts)
            {
                ContactType? type = contactTypes.Find(x => x.Name == contact.TypeName);
                if (type == null) return $"Typ kontaktu „{contact.TypeName}“ neexistuje.";

                // The value is used as a link on the public site.
                string value = contact.Value.Trim();
                if (!Uri.TryCreate(value, UriKind.Absolute, out Uri? uri)
                    || (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps && uri.Scheme != Uri.UriSchemeMailto))
                    return $"Kontakt „{contact.TypeName}“ musí být celý odkaz, například https://www.example.cz.";

                contacts.Add(new Contact { ContactType = type, Value = value });
            }

            project.Name = name;
            project.ShortDescription = request.ShortDescription.Trim();
            project.Description = request.Description.Trim();
            project.logoPath = logoPath;

            project.Tags.Clear();
            project.Tags.AddRange(tags);
            project.Categories.Clear();
            project.Categories.AddRange(categories);
            project.Contacts.Clear();
            project.Contacts.AddRange(contacts);
            return null;
        }
    }
}

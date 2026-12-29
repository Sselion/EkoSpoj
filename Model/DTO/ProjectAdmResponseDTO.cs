using Ekospoj.Data;

namespace Ekospoj.Model.DTO
{
    public class ProjectAdmResponseDTO
    {
        public long Id { get; }
        public string Name { get; }
        public string ShortDescription { get; }
        public string Description { get; }
        /// <summary>Path inside /images, e.g. "logo.png" or "uploads/....webp".</summary>
        public string LogoPath { get; }
        public List<string> Tags { get; }
        /// <summary>ShortNames of the categories.</summary>
        public List<string> Categories { get; }
        public List<ContactDTO> Contacts { get; }

        public ProjectAdmResponseDTO(Project project)
        {
            Id = project.Id;
            Name = project.Name;
            ShortDescription = project.ShortDescription;
            Description = project.Description;
            LogoPath = project.logoPath;
            Tags = project.Tags.Select(x => x.Name).ToList();
            Categories = project.Categories.Select(x => x.ShortName).ToList();
            Contacts = project.Contacts.Select(x => new ContactDTO(x)).ToList();
        }
    }
}

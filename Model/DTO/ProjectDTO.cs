using Ekospoj.Data;
using Ekospoj.Model.DTO.Requests;

namespace Ekospoj.Model
{
    public class ProjectDTO
    {
        public string Name { get; set; }
        public string ShortDescription { get; set; }
        public string Description { get; set; }
        public string ProjectLogoPath { get; set; }
        public List<string> TagsName { get; } = new List<string>();
        public List<string> CategoriesName { get;  } = new List<string>();
        public List<ContactDTO> Contacts { get;  } = new List<ContactDTO>();

        public ProjectDTO(Project project)
        {
            Name = project.Name;
            Description = project.Description;
            ShortDescription = project.ShortDescription;
            ProjectLogoPath = project.logoPath == "" ? "" : "/images/" + project.logoPath;
            SetTagsName(project.Tags);
            SetCategorisName(project.Categories);
            SetContacts(project.Contacts);
        }

        void SetTagsName(List<Tag> tags)
        {
            foreach (Tag tag in tags)
            {
                TagsName.Add(tag.Name);
            }
        }

        void SetCategorisName(List<Category> categories)
        {
            foreach(Category category in categories)
            {
                CategoriesName.Add(category.ShortName);
            }
        }

        void SetContacts(List<Contact> contacts)
        {
            foreach (Contact contact in contacts)
            {
                Contacts.Add(new ContactDTO(contact));
            }
        }
    }
}

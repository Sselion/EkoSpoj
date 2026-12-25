using Ekospoj.Data;

namespace Ekospoj.Model.DTO
{
    public class TagAdmResponseDTO
    {
        public long Id { get; set; }
        public string Name { get; set; }

        public TagAdmResponseDTO(Tag tag)
        {
            Id = tag.Id;
            Name = tag.Name;
        }
    }
}

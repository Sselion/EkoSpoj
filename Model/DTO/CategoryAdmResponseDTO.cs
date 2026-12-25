using Ekospoj.Data;
using Ekospoj.Model.DTO.Requests;

namespace Ekospoj.Model.DTO
{
    public class CategoryAdmResponseDTO
    {
        public long Id { get; set; }
        public string Name { get; set; }
        public string ShortName { get; set; }
        public CategoryAdmResponseDTO(Category category)
        {
            Id = category.Id;
            Name = category.Name;
            ShortName = category.ShortName;
        }
    }
}

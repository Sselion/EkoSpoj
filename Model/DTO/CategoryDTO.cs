using Ekospoj.Data;
using Ekospoj.Model.DTO.Requests;

namespace Ekospoj.Model
{
    public class CategoryDTO
    {
        public string Name { get; set; }
        public string ShortName { get; set; }
        public CategoryDTO(Category category)
        {
            Name = category.Name;
            ShortName = category.ShortName;
        }
    }
}

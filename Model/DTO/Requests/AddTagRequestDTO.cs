using System.ComponentModel.DataAnnotations;

namespace Ekospoj.Model.DTO.Requests
{
    public class AddTagRequestDTO
    {
        [Required(ErrorMessage = "Vyplňte název tagu.")]
        public string Name { get; set; } = "";
    }
}

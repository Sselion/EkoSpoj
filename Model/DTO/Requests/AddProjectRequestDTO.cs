using System.ComponentModel.DataAnnotations;

namespace Ekospoj.Model.DTO.Requests
{
    public class ProjectAdmRequestDTO
    {
        [Required(ErrorMessage = "Vyplňte název projektu.")]
        public string Name { get; set; } = "";
        public string ShortDescription { get; set; } = "";
        public string Description { get; set; } = "";
        public string LogoPath { get; set; } = "";

        public List<string> Tags { get; set; } = new();
        /// <summary>ShortNames of the categories.</summary>
        [MinLength(1, ErrorMessage = "Vyberte alespoň jednu kategorii.")]
        public List<string> Categories { get; set; } = new();
        public List<AddContactRequestDTO> Contacts { get; set; } = new();
    }
}

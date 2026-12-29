using System.ComponentModel.DataAnnotations;

namespace Ekospoj.Model.DTO.Requests
{
    public class AddCategoryRequestDTO
    {
        [Required(ErrorMessage = "Vyplňte název kategorie.")]
        public string Name { get; set; } = "";

        /// <summary>Used in the public URL /category/{shortName}.</summary>
        [Required(ErrorMessage = "Vyplňte zkratku kategorie.")]
        [RegularExpression("^[A-Za-z0-9-]+$", ErrorMessage = "Zkratka smí obsahovat jen písmena bez diakritiky, číslice a pomlčky.")]
        public string ShortName { get; set; } = "";
    }
}

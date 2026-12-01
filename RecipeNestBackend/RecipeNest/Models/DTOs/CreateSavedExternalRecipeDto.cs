using System.ComponentModel.DataAnnotations;

namespace RecipeNest.Models.DTOs
{
    public class CreateSavedExternalRecipeDto
    {
        [Required]
        [StringLength(64)]
        public string ExternalRecipeId { get; set; } = string.Empty;

        [Required]
        [StringLength(250)]
        public string Title { get; set; } = string.Empty;

        [StringLength(2048)]
        public string? ImageUrl { get; set; }
    }
}

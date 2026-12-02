using System.ComponentModel.DataAnnotations;


namespace RecipeNest.Models.DTOs
{
    public class GoogleLoginDto
    {
        [Required]
        public string IdToken { get; set; } = string.Empty;
    }
}

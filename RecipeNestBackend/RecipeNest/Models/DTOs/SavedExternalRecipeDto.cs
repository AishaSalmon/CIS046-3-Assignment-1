namespace RecipeNest.Models.DTOs
{
    public class SavedExternalRecipeDto
    {
        public string ExternalRecipeId { get; set; } = string.Empty;
        public string Provider { get; set; } = string.Empty;
        public string RecipeTitle { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public DateTime SavedAt { get; set; }
    }
}

namespace RecipeNest.Models
{
    public class SavedExternalRecipe
    {
        public int SavedExternalRecipeId { get; set; }
        public string ExternalRecipeId { get; set; } = null!;
        public string Provider { get; set; } = "TheMealDB";
        public string RecipeTitle { get; set; } = null!;
        public string? ImageUrl { get; set; }
        public DateTime SavedAt { get; set; } = DateTime.UtcNow;
        public string UserId { get; set; } = null!;
        public User User { get; set; } = null!;
    }
}

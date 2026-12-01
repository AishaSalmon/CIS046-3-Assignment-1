using System.Text.Json.Serialization;

namespace RecipeNest.Models.ExternalRecipes
{
    public class MealSummaryDto
    {
        [JsonPropertyName("idMeal")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("strMeal")]
        public string Title { get; set; } = string.Empty;

        [JsonPropertyName("strMealThumb")]
        public string? ImageUrl { get; set; }
    }
}

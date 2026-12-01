using System.Text.Json.Serialization;

namespace RecipeNest.Models.ExternalRecipes
{
    public class CategoryDto
    {
        [JsonPropertyName("idCategory")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("strCategory")]
        public string Name { get; set; } = string.Empty;

        [JsonPropertyName("strCategoryThumb")]
        public string? ImageUrl { get; set; }

        [JsonPropertyName("strCategoryDescription")]
        public string? Description { get; set; }
    }
}

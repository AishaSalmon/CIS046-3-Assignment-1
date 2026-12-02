using System.Text.Json.Serialization;

namespace RecipeNest.Models.ExternalRecipes
{
    public class CategoryResponseDto
    {
        [JsonPropertyName("categories")]
        public List<CategoryDto>? Categories { get; set; }
    }
}

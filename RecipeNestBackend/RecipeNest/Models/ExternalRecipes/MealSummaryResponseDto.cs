using System.Text.Json.Serialization;

namespace RecipeNest.Models.ExternalRecipes
{
    public class MealSummaryResponseDto
    {
        [JsonPropertyName("meals")]
        public List<MealSummaryDto>? Meals { get; set; }
    }
}

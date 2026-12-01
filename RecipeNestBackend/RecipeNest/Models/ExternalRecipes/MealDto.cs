using System.Text.Json.Serialization;
using System.Text.Json;

namespace RecipeNest.Models.ExternalRecipes
{
    public class MealDto
    {
        [JsonPropertyName("idMeal")]
        public string Id { get; set; } = string.Empty;

        [JsonPropertyName("strMeal")]
        public string Title { get; set; } = string.Empty;

        [JsonPropertyName("strCategory")]
        public string? Category { get; set; }

        [JsonPropertyName("strArea")]
        public string? Cuisine { get; set; }

        [JsonPropertyName("strInstructions")]
        public string? Instructions { get; set; }

        [JsonPropertyName("strMealThumb")]
        public string? ImageUrl { get; set; }

        [JsonPropertyName("strYoutube")]
        public string? YoutubeUrl { get; set; }

        [JsonPropertyName("strSource")]
        public string? SourceUrl { get; set; }
        [JsonExtensionData]
        public Dictionary<string, JsonElement>? AdditionalData { get; set; }

        public List<IngredientsDto> Ingredients { get; set; } = new();

        public void MapIngredients()
        {
            Ingredients.Clear();

            if (AdditionalData == null)
                return;

            var ingredientKeys = AdditionalData.Keys
                .Where(key => key.StartsWith("strIngredient"))
                .Select(key => key.Replace("strIngredient", ""))
                .Where(key => int.TryParse(key, out _))
                .Select(int.Parse)
                .OrderBy(index => index);


            foreach (int i in ingredientKeys)
            {
                AdditionalData.TryGetValue(
                    $"strIngredient{i}", out var ingredient);

                AdditionalData.TryGetValue(
                    $"strMeasure{i}", out var measurement);

                string? ingredientName =
                    ingredient.ValueKind == JsonValueKind.String
                        ? ingredient.GetString()
                        : null;

                string? ingredientMeasurement =
                    measurement.ValueKind == JsonValueKind.String
                        ? measurement.GetString()
                        : null;

                if (!string.IsNullOrWhiteSpace(ingredientName))
                {
                    Ingredients.Add(new IngredientsDto
                    {
                        Name = ingredientName.Trim(),
                        Measurement = ingredientMeasurement?.Trim() ?? ""
                    });
                }
            }

            AdditionalData = null;
        }
    }
}


using RecipeNest.Models.ExternalRecipes;
using System.Net.Http;
using System.Text.Json.Serialization;
using System.Threading.Tasks;

namespace RecipeNest.Services.ExternalRecipes
{
   public class MealResponseDto
    {
        [JsonPropertyName("meals")]
        public List<MealDto>? Meals { get; set; }
    }
}

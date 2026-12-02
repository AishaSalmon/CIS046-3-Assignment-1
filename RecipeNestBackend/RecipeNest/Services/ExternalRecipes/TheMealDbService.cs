using System.Net.Http.Json;
using RecipeNest.Models.ExternalRecipes;
using RecipeNest.Interfaces;

namespace RecipeNest.Services.ExternalRecipes
{
    public class TheMealDbService : ITheMealDbService
    {
        private readonly HttpClient _httpClient;
        private readonly string _apiKey;

        public TheMealDbService(
            HttpClient httpClient,
            IConfiguration configuration)
        {
            _httpClient = httpClient;

            _apiKey = configuration["TheMealDb:ApiKey"]
                ?? throw new InvalidOperationException(
                    "TheMealDB API key is missing.");
        }
        private async Task<T?> GetAsync<T>(string endpoint)
        {
            return await _httpClient.GetFromJsonAsync<T>(
                $"{_apiKey}/{endpoint}");
        }

        private async Task<List<MealDto>> GetMealsAsync(string endpoint)
        {
            var response = await GetAsync<MealResponseDto>(
                endpoint);

            var meals = response?.Meals ?? new List<MealDto>();

            foreach (var meal in meals)
            {
                meal.MapIngredients();
            }

            return meals;
        }

        private async Task<List<MealSummaryDto>> GetMealSummariesAsync(string endpoint)
        {
            var response = await GetAsync<MealSummaryResponseDto>(
                endpoint);

            return response?.Meals ?? new List<MealSummaryDto>();
        }

        public async Task<List<MealDto>> SearchMealsAsync(
    string name)
        {
            return await GetMealsAsync(
                $"search.php?s={Uri.EscapeDataString(name)}");
        }

        public async Task<MealDto?> GetMealByIdAsync(string id)
        {
            var meals = await GetMealsAsync(
                $"lookup.php?i={Uri.EscapeDataString(id)}");

            return meals.FirstOrDefault();
        }

        public async Task<MealDto?> GetRandomMealAsync()
        {
            var meals = await GetMealsAsync("random.php");

            return meals.FirstOrDefault();
        }

        public async Task<List<CategoryDto>> GetCategoriesAsync()
        {
            var response = await GetAsync<CategoryResponseDto>(
                "categories.php");

            return response?.Categories ?? new List<CategoryDto>();
        }

        public async Task<List<MealSummaryDto>> FilterByIngredientAsync(
    string ingredient)
        {
            return await GetMealSummariesAsync(
                $"filter.php?i={Uri.EscapeDataString(ingredient)}");
        }

        public async Task<List<MealSummaryDto>> FilterByCuisineAsync(
    string cuisine)
        {
            return await GetMealSummariesAsync(
                $"filter.php?a={Uri.EscapeDataString(cuisine)}");
        }

        public async Task<List<MealSummaryDto>> FilterByCategoryAsync(
    string category)
        {
            return await GetMealSummariesAsync(
                $"filter.php?c={Uri.EscapeDataString(category)}");
        }
    }
}
using RecipeNest.Models.ExternalRecipes;

namespace RecipeNest.Interfaces
{
    public interface ITheMealDbService
    {
        Task<List<MealDto>> SearchMealsAsync(string name);

        Task<MealDto?> GetMealByIdAsync(string id);

        Task<MealDto?> GetRandomMealAsync();

        Task<List<CategoryDto>> GetCategoriesAsync();

        Task<List<MealSummaryDto>> FilterByIngredientAsync(
            string ingredient);

        Task<List<MealSummaryDto>> FilterByCuisineAsync(
            string cuisine);

        Task<List<MealSummaryDto>> FilterByCategoryAsync(
            string category);
    }
}

using Microsoft.AspNetCore.Mvc;
using RecipeNest.Services.ExternalRecipes;
using RecipeNest.Interfaces;
using Microsoft.AspNetCore.Authorization;

namespace RecipeNest.Controllers
{
    //[Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class ExternalRecipeController : ControllerBase
    {
        private readonly ITheMealDbService _mealDbService;

        public ExternalRecipeController(ITheMealDbService mealDbService)
        {
            _mealDbService = mealDbService;
        }

        [HttpGet("search")]
        public async Task<IActionResult> SearchRecipes([FromQuery] string query)
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                return BadRequest("Please provide a recipe search term.");
            }

            try
            {
                var recipes = await _mealDbService.SearchMealsAsync(query);

                return Ok(recipes);
            }

            catch (HttpRequestException)
            {
                return StatusCode(502, "The external recipe service is currently unavailable.");
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetMealById(string id)
        {
            if (!int.TryParse(id, out int mealId) || mealId <= 0)
            {
                return BadRequest(new
                {
                    message = "Invalid recipe ID."
                });
            }

            var meal = await _mealDbService.GetMealByIdAsync(id);

            if (meal == null)
            {
                return NotFound(new
                {
                    message = "Recipe not found."
                });
            }

            return Ok(meal);
        }

        [HttpGet("random")]
        public async Task<IActionResult> GetRandomMeal()
        {
            var meal = await _mealDbService.GetRandomMealAsync();

            if (meal == null)
                return NotFound("No recipe found.");

            return Ok(meal);
        }

        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _mealDbService.GetCategoriesAsync();

            return Ok(categories);
        }

        [HttpGet("filter/ingredient")]
        public async Task<IActionResult> FilterByIngredient([FromQuery] string ingredient)
        {
            if (string.IsNullOrWhiteSpace(ingredient))
                return BadRequest("Ingredient is required.");

            var meals = await _mealDbService
                .FilterByIngredientAsync(ingredient);

            return Ok(meals);
        }

        [HttpGet("filter/cuisine")]
        public async Task<IActionResult> FilterByCuisine([FromQuery] string cuisine)
        {
            if (string.IsNullOrWhiteSpace(cuisine))
                return BadRequest("Cuisine is required.");

            var meals = await _mealDbService
                .FilterByCuisineAsync(cuisine);

            return Ok(meals);
        }

        [HttpGet("filter/category")]
        public async Task<IActionResult> FilterByCategory([FromQuery] string category)
        {
            if (string.IsNullOrWhiteSpace(category))
                return BadRequest("Category is required.");

            var meals = await _mealDbService
                .FilterByCategoryAsync(category);

            return Ok(meals);
        }

    }
}

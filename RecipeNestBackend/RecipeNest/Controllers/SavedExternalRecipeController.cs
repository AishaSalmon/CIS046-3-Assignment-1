using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using RecipeNest.Data;
using RecipeNest.Models;
using RecipeNest.Models.DTOs;

namespace RecipeNest.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SavedExternalRecipeController : ControllerBase
    {
        private const string ProviderName = "TheMealDB";
        private readonly RecipeNestDbContext _context;

        public SavedExternalRecipeController(RecipeNestDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<List<SavedExternalRecipeDto>>> GetSavedRecipes()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
                return Unauthorized();

            var savedRecipes = await _context.SavedExternalRecipes
                .AsNoTracking()
                .Where(recipe => recipe.UserId == userId)
                .OrderByDescending(recipe => recipe.SavedAt)
                .Select(recipe => new SavedExternalRecipeDto
                {
                    ExternalRecipeId = recipe.ExternalRecipeId,
                    Provider = recipe.Provider,
                    RecipeTitle = recipe.RecipeTitle,
                    ImageUrl = recipe.ImageUrl,
                    SavedAt = recipe.SavedAt
                })
                .ToListAsync();

            return Ok(savedRecipes);
        }

        [HttpPost]
        public async Task<ActionResult<SavedExternalRecipeDto>> SaveRecipe(
            CreateSavedExternalRecipeDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
                return Unauthorized();

            if (!int.TryParse(dto.ExternalRecipeId, out var mealId) || mealId <= 0)
                return BadRequest("A valid TheMealDB recipe ID is required.");

            if (!string.IsNullOrWhiteSpace(dto.ImageUrl) &&
                (!Uri.TryCreate(dto.ImageUrl, UriKind.Absolute, out var imageUri) ||
                 imageUri.Scheme != Uri.UriSchemeHttps))
            {
                return BadRequest("The recipe image must use HTTPS.");
            }

            var existing = await _context.SavedExternalRecipes
                .AsNoTracking()
                .FirstOrDefaultAsync(recipe =>
                    recipe.UserId == userId &&
                    recipe.Provider == ProviderName &&
                    recipe.ExternalRecipeId == dto.ExternalRecipeId);

            if (existing != null)
                return Ok(ToDto(existing));

            var savedRecipe = new SavedExternalRecipe
            {
                UserId = userId,
                Provider = ProviderName,
                ExternalRecipeId = dto.ExternalRecipeId,
                RecipeTitle = dto.Title.Trim(),
                ImageUrl = dto.ImageUrl,
                SavedAt = DateTime.UtcNow
            };

            _context.SavedExternalRecipes.Add(savedRecipe);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException exception)
                when (exception.InnerException is SqlException sqlException &&
                      sqlException.Number is 2601 or 2627)
            {
                return Conflict("This external recipe is already saved.");
            }

            return Ok(ToDto(savedRecipe));
        }

        [HttpDelete("{externalRecipeId}")]
        public async Task<IActionResult> UnsaveRecipe(string externalRecipeId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
                return Unauthorized();

            var savedRecipe = await _context.SavedExternalRecipes
                .FirstOrDefaultAsync(recipe =>
                    recipe.UserId == userId &&
                    recipe.Provider == ProviderName &&
                    recipe.ExternalRecipeId == externalRecipeId);

            if (savedRecipe == null)
                return NotFound();

            _context.SavedExternalRecipes.Remove(savedRecipe);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private static SavedExternalRecipeDto ToDto(SavedExternalRecipe recipe)
        {
            return new SavedExternalRecipeDto
            {
                ExternalRecipeId = recipe.ExternalRecipeId,
                Provider = recipe.Provider,
                RecipeTitle = recipe.RecipeTitle,
                ImageUrl = recipe.ImageUrl,
                SavedAt = recipe.SavedAt
            };
        }
    }
}
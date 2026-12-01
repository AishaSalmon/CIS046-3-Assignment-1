import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Compass, Shuffle } from "lucide-react";
import HomeLayout from "../components/HomeLayout";
import ExternalRecipeCard from "../components/ExternalRecipeCard";
import RN_logo from "../assets/RecipeNest.png";
import useSavedExternalRecipes from "../hooks/useSavedExternalRecipes";
import { externalRecipeService } from "../services/externalRecipeService";
import { shareExternalRecipe } from "../utils/recipeShare";
import type {
  ExternalCategory,
  ExternalRecipe,
  ExternalRecipeSummary,
} from "../types/externalRecipe";
import "./ExternalRecipes.css";

type DiscoveryRequest =
  | { kind: "search"; value: string }
  | { kind: "ingredient"; value: string }
  | { kind: "cuisine"; value: string }
  | { kind: "category"; value: string };

export default function DiscoverRecipes() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [ingredient, setIngredient] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<ExternalCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [recipes, setRecipes] = useState<ExternalRecipeSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [lastRequest, setLastRequest] = useState<DiscoveryRequest | null>(null);
  const [shareFeedback, setShareFeedback] = useState("");
  const savedExternalRecipes = useSavedExternalRecipes();

  async function loadCategories() {
    setCategoriesLoading(true);
    setCategoriesError("");
    try {
      setCategories(await externalRecipeService.getCategories());
    } catch (requestError) {
      setCategoriesError(
        requestError instanceof Error
          ? requestError.message
          : "Categories could not be loaded.",
      );
    } finally {
      setCategoriesLoading(false);
    }
  }

  useEffect(() => {
    void loadCategories();
  }, []);

  async function executeRequest(request: DiscoveryRequest) {
    setLastRequest(request);
    setLoading(true);
    setError("");
    setHasSearched(true);

    try {
      let results: ExternalRecipe[] | ExternalRecipeSummary[];
      switch (request.kind) {
        case "search":
          results = await externalRecipeService.searchRecipes(request.value);
          break;
        case "ingredient":
          results = await externalRecipeService.filterByIngredient(request.value);
          break;
        case "cuisine":
          results = await externalRecipeService.filterByCuisine(request.value);
          break;
        case "category":
          results = await externalRecipeService.filterByCategory(request.value);
          break;
      }

      setRecipes(
        results.map(({ idMeal, strMeal, strMealThumb }) => ({
          idMeal,
          strMeal,
          strMealThumb,
        })),
      );
    } catch (requestError) {
      setRecipes([]);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Recipes could not be loaded. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function submitRequest(
    event: FormEvent<HTMLFormElement>,
    request: DiscoveryRequest,
  ) {
    event.preventDefault();
    void executeRequest(request);
  }

  async function surpriseMe() {
    setLoading(true);
    setError("");
    setHasSearched(false);
    try {
      const recipe = await externalRecipeService.getRandomRecipe();
      navigate(`/discover-recipes/${encodeURIComponent(recipe.idMeal)}`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "A surprise recipe could not be loaded. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function clearFilters() {
    setQuery("");
    setIngredient("");
    setCuisine("");
    setCategory("");
    setRecipes([]);
    setError("");
    setHasSearched(false);
    setLastRequest(null);
  }

  async function shareRecipe(recipe: ExternalRecipeSummary) {
    setShareFeedback("");
    try {
      const result = await shareExternalRecipe(recipe.idMeal, recipe.strMeal);
      if (result === "shared") {
        setShareFeedback("Recipe shared.");
      } else if (result === "copied") {
        setShareFeedback("RecipeNest recipe link copied.");
      }
    } catch (shareError) {
      setShareFeedback(
        shareError instanceof Error
          ? shareError.message
          : "The recipe link could not be shared.",
      );
    }
  }

  return (
    <HomeLayout
      topLayer={
        <div className="top_heading2">
          <img src={RN_logo} alt="" width={32} height={32} />
          <h1>Discover Recipes</h1>
        </div>
      }
      pageContent={
        <main className="external-page">
          <section className="external-intro" aria-labelledby="external-intro-title">
            <div className="external-intro__icon" aria-hidden="true">
              <Compass size={28} />
            </div>
            <div>
              <h2 id="external-intro-title">Find your next favourite</h2>
              <p>
                Explore recipes from TheMealDB. Choose one search or filter at a time; results will appear below.
              </p>
            </div>
            <button
              className="external-button external-button--accent"
              type="button"
              onClick={() => void surpriseMe()}
              disabled={loading}
            >
              <Shuffle size={18} aria-hidden="true" />
              Surprise Me
            </button>
          </section>

          <section className="external-search-panel" aria-label="Search recipes">
            <form
              className="external-search-form"
              onSubmit={(event) =>
                submitRequest(event, { kind: "search", value: query.trim() })
              }
            >
              <label htmlFor="external-recipe-search">Search by recipe name</label>
              <div className="external-search-form__row">
                <input
                  id="external-recipe-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try chicken, pasta, curry..."
                  required
                />
                <button className="external-button" type="submit" disabled={loading}>
                  Search
                </button>
              </div>
            </form>

            <div className="external-filter-grid">
              <form
                className="external-filter-form"
                onSubmit={(event) =>
                  submitRequest(event, {
                    kind: "ingredient",
                    value: ingredient.trim(),
                  })
                }
              >
                <label htmlFor="external-ingredient">Filter by ingredient</label>
                <input
                  id="external-ingredient"
                  value={ingredient}
                  onChange={(event) => setIngredient(event.target.value)}
                  placeholder="e.g. chicken_breast"
                  required
                />
                <button className="external-button external-button--secondary" type="submit" disabled={loading}>
                  Find ingredient recipes
                </button>
              </form>

              <form
                className="external-filter-form"
                onSubmit={(event) =>
                  submitRequest(event, { kind: "cuisine", value: cuisine.trim() })
                }
              >
                <label htmlFor="external-cuisine">Filter by cuisine</label>
                <input
                  id="external-cuisine"
                  value={cuisine}
                  onChange={(event) => setCuisine(event.target.value)}
                  placeholder="e.g. Canadian"
                  required
                />
                <button className="external-button external-button--secondary" type="submit" disabled={loading}>
                  Find cuisine recipes
                </button>
              </form>

              <form
                className="external-filter-form"
                onSubmit={(event) =>
                  submitRequest(event, { kind: "category", value: category })
                }
              >
                <label htmlFor="external-category">Filter by category</label>
                <select
                  id="external-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  required
                  disabled={categoriesLoading || categories.length === 0}
                >
                  <option value="">
                    {categoriesLoading ? "Loading categories..." : "Choose a category"}
                  </option>
                  {categories.map((item) => (
                    <option key={item.idCategory} value={item.strCategory}>
                      {item.strCategory}
                    </option>
                  ))}
                </select>
                <button
                  className="external-button external-button--secondary"
                  type="submit"
                  disabled={loading || categoriesLoading || categories.length === 0}
                >
                  Find category recipes
                </button>
              </form>
            </div>

            {categoriesError && (
              <div className="external-inline-error" role="alert">
                <span>Categories unavailable: {categoriesError}</span>
                <button
                  className="external-text-button"
                  type="button"
                  onClick={() => void loadCategories()}
                  disabled={categoriesLoading}
                >
                  Retry
                </button>
              </div>
            )}
          </section>

          <section className="external-results" aria-live="polite">
            {savedExternalRecipes.error && (
              <div className="external-inline-error" role="alert">
                <span>Saved status: {savedExternalRecipes.error}</span>
                <button
                  className="external-text-button"
                  type="button"
                  onClick={() => void savedExternalRecipes.reload()}
                  disabled={savedExternalRecipes.loading}
                >
                  Retry
                </button>
              </div>
            )}
            {savedExternalRecipes.message && (
              <p className="external-action-feedback" role="status">
                {savedExternalRecipes.message}
              </p>
            )}
            {shareFeedback && (
              <p
                className="external-action-feedback"
                role={shareFeedback.includes("could not") || shareFeedback.includes("unavailable") ? "alert" : "status"}
              >
                {shareFeedback}
              </p>
            )}
            <div className="external-results__heading">
              <h2>{hasSearched ? "Recipes" : "Ready to explore?"}</h2>
              <button
                className="external-text-button"
                type="button"
                onClick={clearFilters}
                disabled={!hasSearched && !query && !ingredient && !cuisine && !category}
              >
                Clear filters
              </button>
            </div>

            {loading && (
              <div className="external-recipe-grid" aria-label="Loading recipes">
                {Array.from({ length: 6 }, (_, index) => (
                  <div className="external-recipe-skeleton" key={index} aria-hidden="true">
                    <div />
                    <span />
                  </div>
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="external-error-state" role="alert">
                <p>{error}</p>
                {lastRequest && (
                  <button
                    className="external-button"
                    type="button"
                    onClick={() => void executeRequest(lastRequest)}
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            {!loading && !error && hasSearched && recipes.length === 0 && (
              <div className="external-empty-state">
                <h3>No matching recipes found</h3>
                <p>Try a different search term or filter.</p>
              </div>
            )}

            {!loading && !error && !hasSearched && (
              <div className="external-empty-state">
                <h3>Search, filter, or let us surprise you</h3>
                <p>Results will appear here without changing your RecipeNest recipes.</p>
              </div>
            )}

            {!loading && !error && recipes.length > 0 && (
              <div className="external-recipe-grid">
                {recipes.map((recipe) => (
                  <ExternalRecipeCard
                    key={recipe.idMeal}
                    recipe={recipe}
                    isSaved={savedExternalRecipes.isSaved(recipe.idMeal)}
                    saving={savedExternalRecipes.saving}
                    savedStatusLoading={savedExternalRecipes.loading}
                    onToggleSave={(selectedRecipe) =>
                      void savedExternalRecipes.toggleSaved(selectedRecipe)
                    }
                    onShare={(selectedRecipe) => void shareRecipe(selectedRecipe)}
                  />
                ))}
              </div>
            )}
          </section>
          <p className="external-attribution">Recipe data provided by TheMealDB.</p>
        </main>
      }
    />
  );
}

import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Bookmark, BookmarkCheck, ExternalLink, Share2 } from "lucide-react";
import HomeLayout from "../components/HomeLayout";
import RN_logo from "../assets/RecipeNest.png";
import defaultRecipeImage from "../assets/default-recipe-image.png";
import useSavedExternalRecipes from "../hooks/useSavedExternalRecipes";
import { externalRecipeService } from "../services/externalRecipeService";
import type { ExternalRecipe, ExternalRecipeSummary } from "../types/externalRecipe";
import { shareExternalRecipe } from "../utils/recipeShare";
import "./ExternalRecipes.css";

function safeExternalUrl(value: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export default function ExternalRecipeDetails() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState<ExternalRecipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shareFeedback, setShareFeedback] = useState("");
  const savedExternalRecipes = useSavedExternalRecipes();

  const loadRecipe = useCallback(async () => {
    if (!id) {
      setError("A recipe ID was not provided.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      setRecipe(await externalRecipeService.getRecipe(id));
    } catch (requestError) {
      setRecipe(null);
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Recipe details could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadRecipe();
  }, [loadRecipe]);

  const youtubeUrl = safeExternalUrl(recipe?.strYoutube ?? null);
  const sourceUrl = safeExternalUrl(recipe?.strSource ?? null);
  const instructions = recipe?.strInstructions
    ?.split(/\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const recipeSummary: ExternalRecipeSummary | null = recipe
    ? {
        idMeal: recipe.idMeal,
        strMeal: recipe.strMeal,
        strMealThumb: recipe.strMealThumb,
      }
    : null;
  const savedReference = savedExternalRecipes.savedRecipes.find(
    (saved) =>
      saved.provider === "TheMealDB" && saved.externalRecipeId === id,
  );

  async function shareRecipe() {
    if (!recipe) return;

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
          <h1>Recipe Details</h1>
        </div>
      }
      pageContent={
        <main className="external-page external-details">
          <Link className="external-back-link" to="/discover-recipes">
            <ArrowLeft size={18} aria-hidden="true" />
            Back to Discover Recipes
          </Link>

          {loading && (
            <div className="external-details-skeleton" aria-label="Loading recipe details">
              <div />
              <div>
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          {!loading && error && (
            <div className="external-error-state" role="alert">
              <p>{error}</p>
              {savedReference && (
                <>
                  <p>
                    Full details could not be loaded. Your saved reference is
                    still available to remove.
                  </p>
                  <button
                    className="external-button external-button--secondary"
                    type="button"
                    onClick={() =>
                      void savedExternalRecipes.toggleSaved({
                        idMeal: savedReference.externalRecipeId,
                        strMeal: savedReference.recipeTitle,
                        strMealThumb: savedReference.imageUrl,
                      })
                    }
                    disabled={savedExternalRecipes.saving}
                  >
                    Remove saved reference
                  </button>
                </>
              )}
              <button
                className="external-button"
                type="button"
                onClick={() => void loadRecipe()}
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && recipe && (
            <article className="external-detail-card">
              <header className="external-detail-header">
                <img
                  className="external-detail-image"
                  src={recipe.strMealThumb || defaultRecipeImage}
                  alt={recipe.strMeal}
                  onError={(event) => {
                    event.currentTarget.src = defaultRecipeImage;
                  }}
                />
                <div className="external-detail-title">
                  <p className="external-eyebrow">From TheMealDB</p>
                  <h2>{recipe.strMeal || "Untitled recipe"}</h2>
                  {(recipe.strCategory || recipe.strArea) && (
                    <div className="external-recipe-meta">
                      {recipe.strCategory && <span>{recipe.strCategory}</span>}
                      {recipe.strArea && <span>{recipe.strArea}</span>}
                    </div>
                  )}
                  <div className="external-resource-links">
                    {youtubeUrl && (
                      <a href={youtubeUrl} target="_blank" rel="noreferrer">
                        Watch tutorial <ExternalLink size={15} aria-hidden="true" />
                      </a>
                    )}
                    {sourceUrl && (
                      <a href={sourceUrl} target="_blank" rel="noreferrer">
                        Original recipe <ExternalLink size={15} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  {recipeSummary && (
                    <div className="external-detail-actions">
                      <button
                        className="external-button"
                        type="button"
                        onClick={() =>
                          void savedExternalRecipes.toggleSaved(recipeSummary)
                        }
                        disabled={savedExternalRecipes.saving || savedExternalRecipes.loading}
                        aria-pressed={savedExternalRecipes.isSaved(recipe.idMeal)}
                      >
                        {savedExternalRecipes.isSaved(recipe.idMeal) ? (
                          <BookmarkCheck size={18} aria-hidden="true" />
                        ) : (
                          <Bookmark size={18} aria-hidden="true" />
                        )}
                        {savedExternalRecipes.isSaved(recipe.idMeal)
                          ? "Remove from Saved Recipes"
                          : "Save Recipe"}
                      </button>
                      <button
                        className="external-button external-button--secondary"
                        type="button"
                        onClick={() => void shareRecipe()}
                      >
                        <Share2 size={18} aria-hidden="true" />
                        Share
                      </button>
                    </div>
                  )}
                </div>
              </header>

              {savedExternalRecipes.error && (
                <div className="external-inline-error" role="alert">
                  <span>{savedExternalRecipes.error}</span>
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

              <div className="external-detail-columns">
                <section aria-labelledby="external-ingredients-title">
                  <h3 id="external-ingredients-title">Ingredients</h3>
                  {recipe.ingredients.length > 0 ? (
                    <ul className="external-ingredients">
                      {recipe.ingredients.map((item, index) => (
                        <li key={`${item.name}-${index}`}>
                          <span>{item.name}</span>
                          {item.measurement && <span>{item.measurement}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="external-muted">No ingredients were provided.</p>
                  )}
                </section>

                <section aria-labelledby="external-instructions-title">
                  <h3 id="external-instructions-title">Cooking instructions</h3>
                  {instructions && instructions.length > 0 ? (
                    <div className="external-instructions">
                      {instructions.map((paragraph, index) => (
                        <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
                      ))}
                    </div>
                  ) : (
                    <p className="external-muted">No instructions were provided.</p>
                  )}
                </section>
              </div>

              <footer className="external-detail-attribution">
                Recipe information and image credited to TheMealDB.
              </footer>
            </article>
          )}
        </main>
      }
    />
  );
}

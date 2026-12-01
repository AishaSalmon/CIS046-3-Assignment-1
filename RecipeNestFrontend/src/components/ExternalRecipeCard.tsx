import { Bookmark, BookmarkCheck, Share2 } from "lucide-react";
import { Link } from "react-router-dom";
import defaultRecipeImage from "../assets/default-recipe-image.png";
import type { ExternalRecipeSummary } from "../types/externalRecipe";

type ExternalRecipeCardProps = {
  recipe: ExternalRecipeSummary;
  isSaved: boolean;
  saving: boolean;
  savedStatusLoading: boolean;
  onToggleSave: (recipe: ExternalRecipeSummary) => void;
  onShare: (recipe: ExternalRecipeSummary) => void;
};

export default function ExternalRecipeCard({
  recipe,
  isSaved,
  saving,
  savedStatusLoading,
  onToggleSave,
  onShare,
}: ExternalRecipeCardProps) {
  return (
    <article className="external-recipe-card">
      <Link
        className="external-recipe-card__link"
        to={`/discover-recipes/${encodeURIComponent(recipe.idMeal)}`}
        aria-label={`View ${recipe.strMeal}`}
      >
        <img
          src={recipe.strMealThumb || defaultRecipeImage}
          alt=""
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = defaultRecipeImage;
          }}
        />
        <span>{recipe.strMeal}</span>
      </Link>
      <div className="external-recipe-card__actions">
        <button
          className="external-icon-button"
          type="button"
          onClick={() => onToggleSave(recipe)}
          disabled={saving || savedStatusLoading}
          aria-label={
            isSaved
              ? `Remove ${recipe.strMeal} from Saved Recipes`
              : `Save ${recipe.strMeal}`
          }
          aria-pressed={isSaved}
        >
          {isSaved ? (
            <BookmarkCheck size={18} aria-hidden="true" />
          ) : (
            <Bookmark size={18} aria-hidden="true" />
          )}
          {saving ? "Saving..." : isSaved ? "Saved" : "Save"}
        </button>
        <button
          className="external-icon-button"
          type="button"
          onClick={() => onShare(recipe)}
          aria-label={`Share ${recipe.strMeal}`}
        >
          <Share2 size={18} aria-hidden="true" />
          Share
        </button>
      </div>
    </article>
  );
}

import { BookmarkX, Share2 } from "lucide-react";
import { Link } from "react-router-dom";
import defaultRecipeImage from "../assets/default-recipe-image.png";
import type { SavedExternalRecipe } from "../types/externalRecipe";

type SavedExternalRecipeCardProps = {
  recipe: SavedExternalRecipe;
  busy: boolean;
  onUnsave: (recipe: SavedExternalRecipe) => void;
  onShare: (recipe: SavedExternalRecipe) => void;
};

export default function SavedExternalRecipeCard({
  recipe,
  busy,
  onUnsave,
  onShare,
}: SavedExternalRecipeCardProps) {
  return (
    <article className="external-saved-card">
      <Link
        className="external-saved-card__link"
        to={`/discover-recipes/${encodeURIComponent(recipe.externalRecipeId)}`}
      >
        <img
          src={recipe.imageUrl || defaultRecipeImage}
          alt=""
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = defaultRecipeImage;
          }}
        />
        <span className="external-saved-card__provider">TheMealDB</span>
        <h3>{recipe.recipeTitle}</h3>
        <span className="external-saved-card__open">Open recipe details</span>
      </Link>
      <div className="external-saved-card__actions">
        <button
          className="external-icon-button"
          type="button"
          onClick={() => onUnsave(recipe)}
          disabled={busy}
          aria-label={`Remove ${recipe.recipeTitle} from Saved Recipes`}
        >
          <BookmarkX size={18} aria-hidden="true" />
          {busy ? "Removing..." : "Unsave"}
        </button>
        <button
          className="external-icon-button"
          type="button"
          onClick={() => onShare(recipe)}
          aria-label={`Share ${recipe.recipeTitle}`}
        >
          <Share2 size={18} aria-hidden="true" />
          Share
        </button>
      </div>
    </article>
  );
}

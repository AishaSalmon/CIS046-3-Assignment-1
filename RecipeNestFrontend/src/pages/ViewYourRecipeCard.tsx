import DefaultProfile from "../assets/default-profile.png";
import DefaultRecipeImage from "../assets/default-recipe-image.png";
import type { Recipe } from "../types/recipe";
import { getImageUrl } from "../utils/imageUtils";
import "./Home.css";

//The recipeCard props type define the structure of the props that the RecipeCard component expects to receive.
//On calling the RecipeCard component, it receives the recipe object as well as functions for handling view, edit, delete, and share actions on the recipe.
type RecipeCardProps = {
    recipe: Recipe;
    onView: (recipe: Recipe) => void;
    onEdit: () => void;
    onDelete: (recipeId: number) => void;
    onShare: (recipeId: number) => void;
};

//RecipeCard page is responsible for displaying a recipe card with the user's profile information along with the recipe details. 
//It includes the buttons for viewing, editing, deleting, and sharing the recipe. The component also handles the display of profile and recipe images, using default images if none are provided.
// The onView, onEdit, onDelete, and onShare functions are passed as props to handle the respective actions when the buttons are clicked.
export default function RecipeCard({
  recipe,
  onEdit,
  onView,
  onDelete,
  onShare,
}: RecipeCardProps) {
    const profileImageSrc =
    typeof recipe?.profileImageURL === "string"
        ? getImageUrl(recipe.profileImageURL) || DefaultProfile
        : DefaultProfile;

    const recipeImageSrc =
    typeof recipe?.recipeImageURL === "string"
        ? getImageUrl(recipe.recipeImageURL) || DefaultRecipeImage
        : DefaultRecipeImage;

  return (
    <div className="cardd">

      <div className="recipe-content">

        <div className="recipeHeader">

          <img
            className="profile-avatar"
            src={profileImageSrc}
            alt="chef"
          />

          <div className="profile">
            <h4>{recipe.firstName} {recipe.lastName}</h4>
            <p>{recipe.professionalTitle ?? "Chef"}</p>
          </div>

          <div className="actions">

            <button onClick={() => onView(recipe)}>
              View
            </button>

            <button onClick={() => onDelete(recipe.recipeId)}>
              Delete
            </button>

             <button onClick={() => onEdit()}>
              Edit
            </button>

            <button onClick={() => onShare(recipe.recipeId)}>
              Share
            </button>
          </div>

        </div>

        <h3>{recipe.recipeTitle}</h3>

        <p className="truncate">
          {recipe.recipeDescription}
        </p>

      </div>

      <div className="recipe-image">
        <img
          src={recipeImageSrc}
          alt={recipe.recipeTitle}
        />
      </div>

    </div>
  );
}
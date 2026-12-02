export type ExternalIngredient = {
  name: string;
  measurement: string;
};

export type ExternalRecipeSummary = {
  idMeal: string;
  strMeal: string;
  strMealThumb: string | null;
};

export type ExternalRecipe = ExternalRecipeSummary & {
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strYoutube: string | null;
  strSource: string | null;
  ingredients: ExternalIngredient[];
};

export type ExternalCategory = {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string | null;
  strCategoryDescription: string | null;
};

export type SavedExternalRecipe = {
  externalRecipeId: string;
  provider: string;
  recipeTitle: string;
  imageUrl: string | null;
  savedAt: string;
};

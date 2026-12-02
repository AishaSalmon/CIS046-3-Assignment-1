import type {
  ExternalCategory,
  ExternalRecipe,
  ExternalRecipeSummary,
} from "../types/externalRecipe";

const API_URL = import.meta.env.VITE_API_URL;

async function requestJson<T>(path: string): Promise<T> {
  if (!API_URL) {
    throw new Error("The backend URL is not configured.");
  }

  let response: Response;
  try {
    response = await fetch(
      `${API_URL.replace(/\/+$/, "")}/ExternalRecipe${path}`,
    );
  } catch (requestError) {
    if (requestError instanceof TypeError) {
      throw new Error(
        "The RecipeNest service could not be reached. Check your connection and try again.",
      );
    }
    throw requestError;
  }

  if (!response.ok) {
    const message = (await response.text()).trim();
    throw new Error(
      message || `The recipe request failed (${response.status}).`,
    );
  }

  return response.json() as Promise<T>;
}

function queryString(name: string, value: string): string {
  return new URLSearchParams({ [name]: value }).toString();
}

export const externalRecipeService = {
  searchRecipes(query: string): Promise<ExternalRecipe[]> {
    return requestJson(`/search?${queryString("query", query)}`);
  },

  getRecipe(id: string): Promise<ExternalRecipe> {
    return requestJson(`/${encodeURIComponent(id)}`);
  },

  getRandomRecipe(): Promise<ExternalRecipe> {
    return requestJson("/random");
  },

  getCategories(): Promise<ExternalCategory[]> {
    return requestJson("/categories");
  },

  filterByIngredient(ingredient: string): Promise<ExternalRecipeSummary[]> {
    return requestJson(
      `/filter/ingredient?${queryString("ingredient", ingredient)}`,
    );
  },

  filterByCuisine(cuisine: string): Promise<ExternalRecipeSummary[]> {
    return requestJson(`/filter/cuisine?${queryString("cuisine", cuisine)}`);
  },

  filterByCategory(category: string): Promise<ExternalRecipeSummary[]> {
    return requestJson(`/filter/category?${queryString("category", category)}`);
  },
};

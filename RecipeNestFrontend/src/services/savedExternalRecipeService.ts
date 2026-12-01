import { getAuthHeaders } from "../utils/auth";
import type { SavedExternalRecipe } from "../types/externalRecipe";

const API_URL = import.meta.env.VITE_API_URL;

export class SavedExternalRecipeApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "SavedExternalRecipeApiError";
    this.status = status;
  }
}

async function request(path: string, init: RequestInit = {}): Promise<Response> {
  if (!API_URL) {
    throw new Error("The backend URL is not configured.");
  }

  const headers = new Headers(init.headers);
  new Headers(getAuthHeaders()).forEach((value, key) => {
    headers.set(key, value);
  });
  if (init.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(
    `${API_URL.replace(/\/+$/, "")}/SavedExternalRecipe${path}`,
    { ...init, headers },
  );

  if (!response.ok) {
    const body = (await response.text()).trim();
    let message = body;

    try {
      const parsed: unknown = JSON.parse(body);
      if (typeof parsed === "string") {
        message = parsed;
      } else if (
        parsed &&
        typeof parsed === "object" &&
        "message" in parsed &&
        typeof parsed.message === "string"
      ) {
        message = parsed.message;
      }
    } catch {
      message = body;
    }

    throw new SavedExternalRecipeApiError(
      message || `The saved recipe request failed (${response.status}).`,
      response.status,
    );
  }

  return response;
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await request(path, init);
  return response.json() as Promise<T>;
}

export const savedExternalRecipeService = {
  getSavedRecipes(): Promise<SavedExternalRecipe[]> {
    return requestJson("");
  },

  saveRecipe(
    recipe: Pick<SavedExternalRecipe, "externalRecipeId" | "recipeTitle" | "imageUrl">,
  ): Promise<SavedExternalRecipe> {
    return requestJson("", {
      method: "POST",
      body: JSON.stringify({
        externalRecipeId: recipe.externalRecipeId,
        title: recipe.recipeTitle,
        imageUrl: recipe.imageUrl,
      }),
    });
  },

  async unsaveRecipe(externalRecipeId: string): Promise<void> {
    await request(`/${encodeURIComponent(externalRecipeId)}`, {
      method: "DELETE",
    });
  },
};

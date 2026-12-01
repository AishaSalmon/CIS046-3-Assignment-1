import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuthToken } from "../utils/auth";
import {
  SavedExternalRecipeApiError,
  savedExternalRecipeService,
} from "../services/savedExternalRecipeService";
import type {
  ExternalRecipeSummary,
  SavedExternalRecipe,
} from "../types/externalRecipe";

export default function useSavedExternalRecipes() {
  const navigate = useNavigate();
  const [savedRecipes, setSavedRecipes] = useState<SavedExternalRecipe[]>([]);
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const reload = useCallback(async () => {
    if (!getAuthToken()) {
      setSavedRecipes([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      setSavedRecipes(await savedExternalRecipeService.getSavedRecipes());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Saved external recipes could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getAuthToken()) {
      return;
    }

    let active = true;
    savedExternalRecipeService
      .getSavedRecipes()
      .then((recipes) => {
        if (active) {
          setSavedRecipes(recipes);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Saved external recipes could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const isSaved = useCallback(
    (externalRecipeId: string) =>
      savedRecipes.some(
        (recipe) =>
          recipe.provider === "TheMealDB" &&
          recipe.externalRecipeId === externalRecipeId,
      ),
    [savedRecipes],
  );

  const toggleSaved = useCallback(
    async (recipe: ExternalRecipeSummary) => {
      if (!getAuthToken()) {
        navigate("/login");
        return;
      }

      if (saving) {
        return;
      }

      setSaving(true);
      setError("");
      setMessage("");
      try {
        if (isSaved(recipe.idMeal)) {
          await savedExternalRecipeService.unsaveRecipe(recipe.idMeal);
          setSavedRecipes((current) =>
            current.filter(
              (saved) =>
                saved.provider !== "TheMealDB" ||
                saved.externalRecipeId !== recipe.idMeal,
            ),
          );
          setMessage(`${recipe.strMeal} was removed from Saved Recipes.`);
        } else {
          const savedRecipe = await savedExternalRecipeService.saveRecipe({
            externalRecipeId: recipe.idMeal,
            recipeTitle: recipe.strMeal,
            imageUrl: recipe.strMealThumb,
          });
          setSavedRecipes((current) => [
            savedRecipe,
            ...current.filter(
              (saved) =>
                saved.provider !== savedRecipe.provider ||
                saved.externalRecipeId !== savedRecipe.externalRecipeId,
            ),
          ]);
          setMessage(`${recipe.strMeal} was added to Saved Recipes.`);
        }
      } catch (requestError) {
        if (
          requestError instanceof SavedExternalRecipeApiError &&
          requestError.status === 409
        ) {
          await reload();
          setMessage(`${recipe.strMeal} is already in Saved Recipes.`);
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "The saved recipe could not be updated.",
        );
      } finally {
        setSaving(false);
      }
    },
    [isSaved, navigate, reload, saving],
  );

  return {
    savedRecipes,
    loading,
    saving,
    error,
    message,
    isSaved,
    toggleSaved,
    reload,
  };
}

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Soup,
  BookOpen,
  ChefHat,
  ShoppingBag,
  Info,
  HelpCircle,
  X,
  Plus,
  RefreshCw,
  Sliders,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import IngredientInput from "./components/IngredientInput";
import ImageScanner from "./components/ImageScanner";
import DietPreferences from "./components/DietPreferences";
import RecipeCard from "./components/RecipeCard";
import { IngredientItem, UserPreferences, Recipe, RecipeGenerationResponse } from "./types";

export default function App() {
  // Kitchen Ingredients state
  const [ingredients, setIngredients] = useState<IngredientItem[]>([
    { id: "1", name: "Chicken Breast" },
    { id: "2", name: "Spinach" },
    { id: "3", name: "Garlic" }
  ]);

  // Dietary and custom preference settings state
  const [preferences, setPreferences] = useState<UserPreferences>({
    diet: "None",
    goals: [],
    dislikedIngredients: [],
    cookingTimeLimit: 60
  });

  // State for generated recipes and status
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [customMessage, setCustomMessage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // API Key Status state
  const [isApiKeyConfigured, setIsApiKeyConfigured] = useState<boolean | null>(null);

  // Check key configuration on mount
  useEffect(() => {
    const checkConfig = async () => {
      try {
        const res = await fetch("/api/config-check");
        if (res.ok) {
          const data = await res.json();
          setIsApiKeyConfigured(data.isConfigured);
        }
      } catch (err) {
        console.error("Config check error:", err);
      }
    };
    checkConfig();
  }, []);

  // Merge detected ingredients from photo AI scanner
  const handleIngredientsDetected = (detected: string[]) => {
    setIngredients((prev) => {
      const updated = [...prev];
      detected.forEach((item) => {
        const trimmed = item.trim();
        if (
          trimmed &&
          !updated.some((existing) => existing.name.toLowerCase() === trimmed.toLowerCase())
        ) {
          updated.push({
            id: crypto.randomUUID(),
            name: trimmed
          });
        }
      });
      return updated;
    });
  };

  // Generate perfect custom recipes
  const handleGenerateRecipes = async () => {
    if (ingredients.length === 0) {
      setError("Please add at least one ingredient to your pantry first.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setRecipes([]);
    setCustomMessage(null);

    try {
      const response = await fetch("/api/generate-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: ingredients.map((i) => i.name),
          preferences
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to formulate custom recipes");
      }

      const data: RecipeGenerationResponse = await response.json();
      setRecipes(data.recipes || []);
      setCustomMessage(data.customMessage || null);
    } catch (err: any) {
      console.error("Recipe generation failed:", err);
      setError(
        err.message ||
          "Gemini could not process your ingredients. Make sure you entered real items or try again."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Update a refined recipe inside list
  const handleRecipeRefined = (updatedRecipe: Recipe) => {
    setRecipes((prev) =>
      prev.map((r) => (r.id === updatedRecipe.id ? updatedRecipe : r))
    );
  };

  // Clear kitchen basket ingredients
  const handleClearIngredients = () => {
    setIngredients([]);
  };

  // Reset whole interface
  const handleReset = () => {
    setIngredients([]);
    setRecipes([]);
    setCustomMessage(null);
    setError(null);
    setPreferences({
      diet: "None",
      goals: [],
      dislikedIngredients: [],
      cookingTimeLimit: 60
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] pb-16 font-sans antialiased text-[#3D3D3D]">
      {/* Global API Key Banner Notification */}
      {isApiKeyConfigured === false && (
        <div className="bg-[#5A5A40] text-[#F5F5F0] border-b border-[#E5E2D9] px-4 py-3 text-center text-xs font-semibold tracking-wide flex items-center justify-center gap-2">
          <AlertTriangle className="w-4.5 h-4.5 text-amber-200" />
          <span>
            API Key required: Please add your <strong>GEMINI_API_KEY</strong> in the Secrets/Settings panel to activate photo scanning and recipe generation.
          </span>
        </div>
      )}

      {/* Elegant Aesthetic Header Block */}
      <header className="border-b border-[#E5E2D9] bg-white py-8 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div className="bg-[#F5F5F0] p-3 rounded-2xl border border-[#E5E2D9]">
              <Soup className="w-8 h-8 text-[#5A5A40]" />
            </div>
            <div>
              <h1 className="text-3xl font-serif font-black tracking-tight text-[#5A5A40] flex items-center justify-center sm:justify-start gap-2">
                Hearth & Sage
              </h1>
              <p className="text-sm text-[#8A8A70] font-medium tracking-wide mt-0.5">
                Botanical AI Pantry Companion & Diet-Aware Recipe Planner
              </p>
            </div>
          </div>

          {/* Quick status indicators */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest bg-[#F5F5F0] text-[#5A5A40] px-3.5 py-1.5 rounded-full border border-[#E5E2D9] flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isApiKeyConfigured ? "bg-emerald-600 animate-pulse" : "bg-red-500"}`}></span>
              {isApiKeyConfigured ? "Pantry AI Online" : "Configuration Needed"}
            </span>
          </div>
        </div>
      </header>

      {/* Main Container Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left panel: Inputs, Scanner, Preferences (Column span: 5) */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Step 1: Ingredient Input Card */}
            <IngredientInput
              ingredients={ingredients}
              setIngredients={setIngredients}
              onClear={handleClearIngredients}
            />

            {/* Alternative Scanner Widget */}
            <ImageScanner onIngredientsDetected={handleIngredientsDetected} />

            {/* Step 2: Dietary Preferences Control Panel */}
            <DietPreferences
              preferences={preferences}
              setPreferences={setPreferences}
            />

            {/* Big Action Submit Button */}
            <div className="pt-2">
              <button
                onClick={handleGenerateRecipes}
                disabled={isGenerating || ingredients.length === 0}
                className={`w-full py-5 px-6 rounded-full font-serif font-bold text-lg text-white shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer hover:shadow-lg active:scale-98 ${
                  ingredients.length === 0
                    ? "bg-[#C4C4B8] cursor-not-allowed text-[#F5F5F0]"
                    : "bg-[#5A5A40] hover:bg-[#4A4A30]"
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5.5 h-5.5 animate-spin" />
                    <span>Concocting Your Recipes...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5.5 h-5.5 text-amber-200" />
                    <span>Generate Diet-Fit Recipes</span>
                  </>
                )}
              </button>
              {ingredients.length === 0 && (
                <p className="text-center text-xs text-[#8A8A70] italic mt-2.5">
                  Add some kitchen ingredients above to unlock AI generation.
                </p>
              )}
            </div>
          </div>

          {/* Right panel: Recipes Results Display (Column span: 7) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* If error is present, render beautifully */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-[24px] p-6 text-[#852521] flex gap-3.5 leading-relaxed">
                <AlertTriangle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-serif font-bold text-base text-red-900 mb-1">
                    Could Not Formulate Recipes
                  </h4>
                  <p className="text-sm">
                    {error}
                  </p>
                  <button
                    onClick={() => setError(null)}
                    className="mt-3 text-xs font-bold underline cursor-pointer text-red-800 hover:text-red-950"
                  >
                    Dismiss Notice
                  </button>
                </div>
              </div>
            )}

            {/* If currently loading / generating recipes */}
            {isGenerating && (
              <div className="bg-white rounded-[32px] border border-[#E5E2D9] p-10 text-center space-y-6 shadow-sm min-h-[400px] flex flex-col justify-center items-center">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full border-4 border-[#E5E2D9] border-t-[#5A5A40] animate-spin"></div>
                  <ChefHat className="w-8 h-8 text-[#5A5A40] absolute inset-0 m-auto animate-pulse" />
                </div>
                <div className="max-w-md">
                  <h3 className="font-serif text-2xl font-bold text-[#5A5A40] mb-2">
                    Consulting the Hearth Chef...
                  </h3>
                  <p className="text-sm text-[#8A8A70] leading-relaxed">
                    Gemini AI is examining your pantry, verifying calorie-fits, honoring your dietary restriction of <strong>{preferences.diet}</strong>, and formulating 3 custom organic recipes.
                  </p>
                </div>
                <div className="flex gap-2 justify-center">
                  <span className="w-2.5 h-2.5 bg-[#5A5A40] rounded-full animate-bounce delay-100"></span>
                  <span className="w-2.5 h-2.5 bg-[#5A5A40] rounded-full animate-bounce delay-200"></span>
                  <span className="w-2.5 h-2.5 bg-[#5A5A40] rounded-full animate-bounce delay-300"></span>
                </div>
              </div>
            )}

            {/* If recipes are ready to show */}
            {!isGenerating && recipes.length > 0 && (
              <div className="space-y-6">
                
                {/* Custom welcome card from Gemini */}
                <div className="bg-[#F9F9F6] border border-[#E5E2D9] rounded-[32px] p-6.5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <ChefHat className="w-6 h-6 text-[#5A5A40] shrink-0 mt-1" />
                    <div>
                      <h4 className="font-serif font-bold text-[#5A5A40] text-lg mb-1">
                        Hearth Chef's Selection
                      </h4>
                      <p className="text-sm text-[#8A8A70] italic leading-relaxed">
                        {customMessage || "I have constructed 3 gourmet blueprints fitting your unique lifestyle filters. Click details inside to cross-off steps or customize details!"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recipe cards list */}
                <div className="space-y-6">
                  {recipes.map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      onRecipeRefined={handleRecipeRefined}
                    />
                  ))}
                </div>

                {/* Reset or retry block */}
                <div className="flex justify-center gap-3 pt-4">
                  <button
                    onClick={handleGenerateRecipes}
                    className="bg-[#5A5A40] hover:bg-[#4A4A30] text-white font-bold text-xs uppercase tracking-widest px-6 py-3 rounded-full flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <RefreshCw className="w-4 h-4" /> Regenerate Options
                  </button>
                  <button
                    onClick={handleReset}
                    className="bg-white hover:bg-[#F2F2EB] text-[#8A8A70] border border-[#E5E2D9] font-bold text-xs uppercase tracking-widest px-6 py-3 rounded-full transition-all cursor-pointer shadow-sm"
                  >
                    Reset Pantry
                  </button>
                </div>
              </div>
            )}

            {/* If no recipes generated yet (Empty state) */}
            {!isGenerating && recipes.length === 0 && (
              <div className="bg-white rounded-[32px] border border-[#E5E2D9] p-8 md:p-12 text-center shadow-sm space-y-6">
                
                <div className="mx-auto w-16 h-16 bg-[#F5F5F0] border border-[#E5E2D9] rounded-2xl flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-[#5A5A40]" />
                </div>

                <div className="max-w-md mx-auto space-y-3">
                  <h3 className="font-serif text-2xl font-bold text-[#5A5A40] tracking-tight">
                    Your Recipe Book is Waiting
                  </h3>
                  <p className="text-sm text-[#8A8A70] leading-relaxed">
                    List what ingredients you have in the virtual basket, or use our alternate image scanner to snapshot a fridge drawer. We will match the optimal recipes satisfying your macro and dietary preferences.
                  </p>
                </div>

                {/* Easy preset recipe quick starter */}
                <div className="bg-[#F9F9F6] border border-[#E5E2D9] rounded-2xl p-5 text-left max-w-lg mx-auto">
                  <span className="text-[10px] font-bold text-[#8A8A70] uppercase tracking-widest block mb-2">
                    How it works
                  </span>
                  <ul className="space-y-2 text-xs text-[#8A8A70]">
                    <li className="flex items-start gap-2">
                      <span className="w-4.5 h-4.5 bg-[#5A5A40] text-white font-bold rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</span>
                      <span>Type or photograph raw items like vegetables, eggs, or proteins.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-4.5 h-4.5 bg-[#5A5A40] text-white font-bold rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</span>
                      <span>Specify dietary targets (e.g., Vegetarian, High Protein, or Gluten-Free).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-4.5 h-4.5 bg-[#5A5A40] text-white font-bold rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</span>
                      <span>Let Gemini AI build 3 customizable recipe blueprints instantly.</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}
            
          </div>
        </div>
      </main>
    </div>
  );
}

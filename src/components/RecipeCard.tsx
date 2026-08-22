import React, { useState } from "react";
import {
  Clock,
  Flame,
  CheckCircle2,
  PlusCircle,
  TrendingUp,
  MessageSquare,
  Sparkles,
  ChevronDown,
  ChevronUp,
  RotateCw,
  Award
} from "lucide-react";
import { Recipe } from "../types";

interface RecipeCardProps {
  key?: string;
  recipe: Recipe;
  onRecipeRefined: (refinedRecipe: Recipe) => void;
}

export default function RecipeCard({ recipe, onRecipeRefined }: RecipeCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [refinePrompt, setRefinePrompt] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = refinePrompt.trim();
    if (!prompt) return;

    setIsRefining(true);
    setRefineError(null);

    try {
      const response = await fetch("/api/refine-recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipe,
          refinementPrompt: prompt,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to refine recipe");
      }

      const updatedRecipe: Recipe = await response.json();
      onRecipeRefined(updatedRecipe);
      setRefinePrompt("");
      setCheckedSteps([]); // Reset checked steps
    } catch (err: any) {
      console.error("Refinement error:", err);
      setRefineError(err.message || "An error occurred during recipe adjustment. Let's try again.");
    } finally {
      setIsRefining(false);
    }
  };

  const toggleStep = (index: number) => {
    setCheckedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  // Divide ingredients into matched (available) and missing
  const matchedIngredients = recipe.ingredients.filter((i) => i.isAvailable);
  const missingIngredients = recipe.ingredients.filter((i) => !i.isAvailable);

  return (
    <div className="bg-white rounded-[32px] border border-[#E5E2D9] shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden">
      {/* Top Header Card */}
      <div className="p-8">
        <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
          <div className="flex flex-wrap gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest bg-[#F5F5F0] text-[#5A5A40] px-3.5 py-1.5 rounded-full border border-[#E5E2D9]">
              {recipe.difficulty} Difficulty
            </span>
            {recipe.dietLabels.map((lbl, idx) => (
              <span
                key={idx}
                className="text-[10px] font-bold uppercase tracking-widest bg-emerald-50 text-emerald-900 px-3.5 py-1.5 rounded-full border border-emerald-200"
              >
                {lbl}
              </span>
            ))}
          </div>

          {/* Match rating badge */}
          <div className="bg-[#5A5A40] text-white font-bold text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1 shadow-sm uppercase tracking-wider">
            <Award className="w-4 h-4" />
            <span>{recipe.matchScore}% Match</span>
          </div>
        </div>

        <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#5A5A40] leading-tight mb-2">
          {recipe.title}
        </h3>
        
        <p className="text-sm text-[#8A8A70] italic leading-relaxed mb-5">
          {recipe.description}
        </p>

        {/* Nutritional Facts Dashboard widget */}
        <div className="grid grid-cols-4 gap-2.5 bg-[#F9F9F6] border border-[#E5E2D9] rounded-2xl p-4.5 mb-5 text-center">
          <div className="flex flex-col">
            <span className="text-[10px] text-[#8A8A70] font-bold uppercase tracking-widest">Calories</span>
            <span className="text-base font-extrabold text-[#5A5A40] flex items-center justify-center gap-0.5 mt-0.5">
              <Flame className="w-4 h-4 text-[#5A5A40]" />
              {recipe.nutrients.calories}
            </span>
          </div>
          <div className="flex flex-col border-l border-[#E5E2D9]">
            <span className="text-[10px] text-[#8A8A70] font-bold uppercase tracking-widest">Protein</span>
            <span className="text-base font-extrabold text-emerald-800 mt-0.5">
              {recipe.nutrients.protein}
            </span>
          </div>
          <div className="flex flex-col border-l border-[#E5E2D9]">
            <span className="text-[10px] text-[#8A8A70] font-bold uppercase tracking-widest">Carbs</span>
            <span className="text-base font-extrabold text-amber-900 mt-0.5">
              {recipe.nutrients.carbs}
            </span>
          </div>
          <div className="flex flex-col border-l border-[#E5E2D9]">
            <span className="text-[10px] text-[#8A8A70] font-bold uppercase tracking-widest">Fat</span>
            <span className="text-base font-extrabold text-[#5A5A40] mt-0.5">
              {recipe.nutrients.fat}
            </span>
          </div>
        </div>

        {/* Cooking Info Chips */}
        <div className="flex items-center gap-4 text-xs font-semibold text-[#8A8A70] mb-2.5">
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#5A5A40]" /> Prep: {recipe.prepTime}m
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#5A5A40]" /> Cook: {recipe.cookTime}m
          </span>
          <span className="bg-[#F5F5F0] text-[#5A5A40] px-3 py-1 rounded-full border border-[#E5E2D9] font-bold text-[11px] uppercase tracking-wider">
            Servings: {recipe.servings}
          </span>
        </div>

        {/* Chef's personalized explanation note */}
        {recipe.originalCreatorNote && (
          <div className="mt-5 bg-[#F9F9F6] border border-[#E5E2D9] rounded-2xl p-4.5 text-xs text-[#8A8A70] flex gap-2.5 leading-relaxed">
            <Sparkles className="w-4.5 h-4.5 text-[#5A5A40] shrink-0 mt-0.5 animate-pulse" />
            <div>
              <span className="font-serif font-bold text-[#5A5A40] block mb-0.5 text-sm">Hearth Chef's Note:</span>
              "{recipe.originalCreatorNote}"
            </div>
          </div>
        )}

        {/* Expand/Collapse Toggle Trigger Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full mt-5 bg-[#5A5A40] hover:bg-[#4A4A30] text-white font-bold uppercase tracking-widest text-xs py-4 px-5 rounded-full flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
        >
          {isExpanded ? (
            <>
              Collapse Cooking View <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              Reveal Ingredients & Steps <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Expanded Cooking & Adjusting Panel */}
      {isExpanded && (
        <div className="border-t border-[#E5E2D9] bg-[#F9F9F6]/40 p-8 animate-fade-in space-y-6">
          {/* Ingredients list */}
          <div>
            <h4 className="font-serif font-bold text-[#5A5A40] text-base tracking-wide uppercase mb-4 flex items-center gap-1.5">
              <TrendingUp className="w-4.5 h-4.5 text-[#5A5A40]" />
              Ingredients Blueprint
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Matched / Already Have */}
              <div className="bg-white rounded-2xl p-5 border border-[#E5E2D9] shadow-sm">
                <span className="text-[10px] font-bold text-[#5A5A40] uppercase tracking-widest block mb-3">
                  ✓ Matched (From Kitchen - {matchedIngredients.length})
                </span>
                {matchedIngredients.length === 0 ? (
                  <p className="text-xs text-[#8A8A70] italic">None matched</p>
                ) : (
                  <ul className="space-y-2">
                    {matchedIngredients.map((ing, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-medium text-[#3D3D3D]">
                        <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                        <span className="font-bold text-[#5A5A40] bg-[#F5F5F0] px-2 py-0.5 rounded border border-[#E5E2D9] mr-1">{ing.amount}</span> {ing.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Missing / Need Staples */}
              <div className="bg-white rounded-2xl p-5 border border-[#E5E2D9] shadow-sm">
                <span className="text-[10px] font-bold text-[#8A8A70] uppercase tracking-widest block mb-3">
                  + Required Pantry Additions ({missingIngredients.length})
                </span>
                {missingIngredients.length === 0 ? (
                  <p className="text-xs text-[#8A8A70] italic">No extra items required!</p>
                ) : (
                  <ul className="space-y-2">
                    {missingIngredients.map((ing, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs font-medium text-[#8A8A70]">
                        <PlusCircle className="w-4.5 h-4.5 text-[#5A5A40] shrink-0" />
                        <span className="font-bold text-[#5A5A40] bg-[#F9F9F6] px-2 py-0.5 rounded border border-[#E5E2D9] mr-1">{ing.amount}</span> {ing.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Cooking Instructions with interactive cross-out checklist */}
          <div>
            <h4 className="font-serif font-bold text-[#5A5A40] text-base tracking-wide uppercase mb-4">
              Preparation Steps (Tap to complete)
            </h4>
            <div className="space-y-3">
              {recipe.instructions.map((step, idx) => {
                const isChecked = checkedSteps.includes(idx);
                return (
                  <div
                    key={idx}
                    onClick={() => toggleStep(idx)}
                    className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer ${
                      isChecked
                        ? "bg-[#F5F5F0]/70 border-[#E5E2D9] opacity-65 line-through"
                        : "bg-white border-[#E5E2D9] hover:border-[#5A5A40]"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 transition-all ${
                        isChecked
                          ? "bg-[#5A5A40] text-white"
                          : "bg-[#F5F5F0] text-[#5A5A40] border border-[#E5E2D9]"
                      }`}
                    >
                      {isChecked ? "✓" : idx + 1}
                    </div>
                    <p className={`text-xs sm:text-sm leading-relaxed ${isChecked ? "text-[#8A8A70]" : "text-[#3D3D3D]"}`}>
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recipe Refinement chatbot widget */}
          <div className="bg-[#F9F9F6] border border-[#E5E2D9] rounded-[24px] p-6">
            <h4 className="font-serif font-bold text-[#5A5A40] text-sm tracking-wide uppercase mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-4.5 h-4.5 text-[#5A5A40]" />
              Refining Culinary Adjustments
            </h4>
            <p className="text-xs text-[#8A8A70] mb-4 leading-relaxed">
              Want to adjust the seasoning, replace a protein, make it microwave friendly, or change cooking style? Describe your preference below.
            </p>

            <form onSubmit={handleRefine} className="flex gap-2.5">
              <input
                type="text"
                disabled={isRefining}
                value={refinePrompt}
                onChange={(e) => setRefinePrompt(e.target.value)}
                placeholder="E.g., swap tofu with eggplants / bake instead of stir-fry / make it spicier"
                className="flex-1 bg-white text-[#3D3D3D] px-4 py-3 rounded-xl border border-[#E5E2D9] focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40] outline-none text-xs"
              />
              <button
                type="submit"
                disabled={isRefining || !refinePrompt.trim()}
                className="bg-[#5A5A40] hover:bg-[#4A4A30] disabled:bg-[#C4C4B8] text-white font-bold text-xs px-5 rounded-full flex items-center gap-1.5 transition-all uppercase tracking-widest cursor-pointer"
              >
                {isRefining ? (
                  <RotateCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Tweak
                  </>
                )}
              </button>
            </form>

            {refineError && (
              <p className="text-xs text-red-700 mt-2 font-medium flex items-center gap-1">
                ⚠️ {refineError}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

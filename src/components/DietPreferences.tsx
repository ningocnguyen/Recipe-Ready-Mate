import React, { useState } from "react";
import { UserCheck, ShieldAlert, Clock, Plus, X, Tag } from "lucide-react";
import { DietType, NutritionGoal, UserPreferences } from "../types";

interface DietPreferencesProps {
  preferences: UserPreferences;
  setPreferences: React.Dispatch<React.SetStateAction<UserPreferences>>;
}

const DIET_TYPES: DietType[] = [
  "None",
  "Vegan",
  "Vegetarian",
  "Keto",
  "Paleo",
  "Gluten-Free",
  "Dairy-Free",
  "Low-Carb",
  "Mediterranean",
];

const NUTRITION_GOALS: NutritionGoal[] = [
  "High Protein",
  "Low Calorie",
  "Low Carb",
  "Heart Healthy",
  "Low Sodium",
];

export default function DietPreferences({
  preferences,
  setPreferences,
}: DietPreferencesProps) {
  const [avoidInput, setAvoidInput] = useState("");

  const handleDietChange = (diet: DietType) => {
    setPreferences((prev) => ({ ...prev, diet }));
  };

  const toggleGoal = (goal: NutritionGoal) => {
    setPreferences((prev) => {
      const isSelected = prev.goals.includes(goal);
      const newGoals = isSelected
        ? prev.goals.filter((g) => g !== goal)
        : [...prev.goals, goal];
      return { ...prev, goals: newGoals };
    });
  };

  const addDislikedIngredient = () => {
    const trimmed = avoidInput.trim();
    if (!trimmed) return;

    if (!preferences.dislikedIngredients.some(
      (item) => item.toLowerCase() === trimmed.toLowerCase()
    )) {
      setPreferences((prev) => ({
        ...prev,
        dislikedIngredients: [...prev.dislikedIngredients, trimmed],
      }));
    }
    setAvoidInput("");
  };

  const removeDislikedIngredient = (name: string) => {
    setPreferences((prev) => ({
      ...prev,
      dislikedIngredients: prev.dislikedIngredients.filter((item) => item !== name),
    }));
  };

  const handleAvoidKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addDislikedIngredient();
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E5E2D9] shadow-sm transition-all duration-300">
      <h3 className="font-serif text-2xl font-bold text-[#5A5A40] flex items-center gap-2 mb-4">
        <UserCheck className="w-5.5 h-5.5 text-[#5A5A40]" />
        Diet & Nutrition
      </h3>

      {/* Diet Plan Selection */}
      <div className="mb-6">
        <label className="text-[10px] uppercase tracking-widest text-[#8A8A70] font-bold mb-3 block">
          Dietary Profile
        </label>
        <div className="grid grid-cols-3 gap-2">
          {DIET_TYPES.map((diet) => {
            const isSelected = preferences.diet === diet;
            return (
              <button
                key={diet}
                onClick={() => handleDietChange(diet)}
                className={`text-xs font-medium py-2.5 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#5A5A40] text-white border-[#5A5A40] shadow-sm font-semibold"
                    : "bg-[#F9F9F6] hover:bg-[#F2F2EB] text-[#8A8A70] border-[#E5E2D9] hover:text-[#5A5A40]"
                }`}
              >
                {diet}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nutrition Goals Selectors */}
      <div className="mb-6">
        <label className="text-[10px] uppercase tracking-widest text-[#8A8A70] font-bold mb-3 block">
          Your Nutritional Goals (Select multiple)
        </label>
        <div className="flex flex-wrap gap-2">
          {NUTRITION_GOALS.map((goal) => {
            const isSelected = preferences.goals.includes(goal);
            return (
              <button
                key={goal}
                onClick={() => toggleGoal(goal)}
                className={`text-xs font-medium px-4 py-2 rounded-full border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#5A5A40] text-white border-[#5A5A40] font-semibold"
                    : "bg-[#F5F5F0] hover:bg-[#E5E2D9] text-[#8A8A70] border-[#E5E2D9] hover:text-[#5A5A40]"
                }`}
              >
                {goal}
              </button>
            );
          })}
        </div>
      </div>

      {/* Allergens / Disliked Ingredients */}
      <div className="mb-6">
        <label className="text-[10px] uppercase tracking-widest text-[#8A8A70] font-bold mb-3 block flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-[#5A5A40]" />
          Avoided Ingredients / Allergens
        </label>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={avoidInput}
            onChange={(e) => setAvoidInput(e.target.value)}
            onKeyDown={handleAvoidKeyDown}
            placeholder="E.g., peanuts, dairy, cilantro..."
            className="flex-1 bg-[#F9F9F6] text-[#3D3D3D] px-3.5 py-2.5 rounded-xl border border-[#E5E2D9] focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40] outline-none text-xs placeholder:text-[#8A8A70]/60 font-sans"
          />
          <button
            onClick={addDislikedIngredient}
            className="bg-[#F5F5F0] hover:bg-[#E5E2D9] text-[#5A5A40] border border-[#E5E2D9] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1 uppercase tracking-wider cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add
          </button>
        </div>

        {/* Disliked list */}
        {preferences.dislikedIngredients.length > 0 && (
          <div className="flex flex-wrap gap-1.5 bg-[#F9F9F6] p-3 rounded-2xl border border-dashed border-[#D1CFC4]">
            {preferences.dislikedIngredients.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1 bg-[#F5F5F0] text-red-900 border border-red-100 px-3 py-1.5 rounded-full text-xs font-medium"
              >
                <span>{item}</span>
                <button
                  onClick={() => removeDislikedIngredient(item)}
                  className="hover:bg-red-200 text-red-700 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Maximum Prep+Cook Time Slider */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-[10px] uppercase tracking-widest text-[#8A8A70] font-bold block flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#5A5A40]" />
            Max Cooking Time
          </label>
          <span className="text-xs font-bold text-[#5A5A40] bg-[#F5F5F0] px-3 py-1 rounded-full border border-[#E5E2D9]">
            {preferences.cookingTimeLimit} mins
          </span>
        </div>
        <input
          type="range"
          min="15"
          max="120"
          step="5"
          value={preferences.cookingTimeLimit}
          onChange={(e) =>
            setPreferences((prev) => ({
              ...prev,
              cookingTimeLimit: parseInt(e.target.value),
            }))
          }
          className="w-full h-1.5 bg-[#E5E2D9] rounded-lg appearance-none cursor-pointer accent-[#5A5A40] focus:outline-none"
        />
        <div className="flex justify-between text-[10px] text-[#8A8A70] font-bold uppercase tracking-wider mt-2">
          <span>15 mins</span>
          <span>60 mins</span>
          <span>120 mins</span>
        </div>
      </div>
    </div>
  );
}

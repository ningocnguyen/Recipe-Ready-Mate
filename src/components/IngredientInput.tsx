import React, { useState } from "react";
import { Plus, X, Sparkles, ShoppingBag, RotateCcw } from "lucide-react";
import { IngredientItem } from "../types";

interface IngredientInputProps {
  ingredients: IngredientItem[];
  setIngredients: React.Dispatch<React.SetStateAction<IngredientItem[]>>;
  onClear: () => void;
}

const QUICK_SUGGESTIONS = [
  "Chicken Breast", "Eggs", "Spinach", "Tomatoes", "Onions", "Garlic", 
  "Bell Peppers", "Olive Oil", "Broccoli", "Rice", "Pasta", "Cheddar Cheese",
  "Avocado", "Lemon", "Greek Yogurt", "Potatoes", "Salmon", "Tofu"
];

export default function IngredientInput({
  ingredients,
  setIngredients,
  onClear,
}: IngredientInputProps) {
  const [inputValue, setInputValue] = useState("");

  const addIngredient = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    // Check for duplicates
    if (ingredients.some((item) => item.name.toLowerCase() === trimmed.toLowerCase())) {
      setInputValue("");
      return;
    }

    const newItem: IngredientItem = {
      id: crypto.randomUUID(),
      name: trimmed,
    };

    setIngredients((prev) => [...prev, newItem]);
    setInputValue("");
  };

  const removeIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((item) => item.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addIngredient(inputValue);
    }
  };

  return (
    <div className="bg-white rounded-[32px] p-8 border border-[#E5E2D9] shadow-sm transition-all duration-300">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-serif text-2xl font-bold text-[#5A5A40] flex items-center gap-2">
          <ShoppingBag className="w-5.5 h-5.5 text-[#5A5A40]" />
          Your Kitchen
        </h3>
        {ingredients.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-red-600 hover:text-red-800 hover:bg-red-50/70 px-2.5 py-1.5 rounded-full border border-red-100 flex items-center gap-1 transition-all"
            title="Clear all ingredients"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear All
          </button>
        )}
      </div>

      <p className="text-sm text-[#8A8A70] mb-5 leading-relaxed">
        Type ingredients you have (press <kbd className="bg-[#F5F5F0] px-1 py-0.5 rounded text-xs font-mono text-[#5A5A40]">Enter</kbd> or comma), or pick from organic staples.
      </p>

      {/* Input box */}
      <div className="flex gap-2.5 mb-5">
        <div className="relative flex-1">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="E.g., chicken breast, baby spinach..."
            className="w-full bg-[#F9F9F6] hover:bg-[#F2F2EB] focus:bg-white text-[#3D3D3D] px-4 py-3.5 rounded-xl border border-[#E5E2D9] focus:border-[#5A5A40] focus:ring-1 focus:ring-[#5A5A40] outline-none text-sm transition-all placeholder:text-[#8A8A70]/80 font-sans"
          />
        </div>
        <button
          onClick={() => addIngredient(inputValue)}
          className="bg-[#5A5A40] hover:bg-[#4A4A30] active:scale-95 text-white px-5 py-3.5 rounded-full flex items-center gap-1.5 transition-all duration-200 shadow-sm font-bold uppercase tracking-wider text-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </div>

      {/* Ingredient chips display */}
      <div className="min-h-[60px] border-2 border-dashed border-[#E5E2D9] rounded-2xl p-4 mb-5 flex flex-wrap gap-2 bg-[#F9F9F6]/50">
        {ingredients.length === 0 ? (
          <span className="text-sm text-[#8A8A70] italic m-auto font-sans">
            Your pantry basket is currently empty.
          </span>
        ) : (
          ingredients.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-1.5 bg-[#F5F5F0] text-[#5A5A40] border border-[#E5E2D9] pl-3 pr-1.5 py-1.5 rounded-full text-xs font-semibold animate-fade-in shadow-sm hover:border-[#5A5A40] transition-colors"
            >
              <span>{item.name}</span>
              <button
                onClick={() => removeIngredient(item.id)}
                className="hover:bg-[#E5E2D9] text-[#5A5A40] rounded-full p-0.5 transition-colors focus:outline-none"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Suggested ingredients */}
      <div>
        <span className="text-[10px] font-bold text-[#8A8A70] uppercase tracking-widest block mb-3 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#5A5A40]" />
          Common Staples
        </span>
        <div className="flex flex-wrap gap-1.5 max-h-[150px] overflow-y-auto pr-1">
          {QUICK_SUGGESTIONS.map((suggestion) => {
            const isAdded = ingredients.some(
              (item) => item.name.toLowerCase() === suggestion.toLowerCase()
            );
            return (
              <button
                key={suggestion}
                disabled={isAdded}
                onClick={() => addIngredient(suggestion)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all duration-200 font-medium ${
                  isAdded
                    ? "bg-[#F9F9F6] border-[#E5E2D9] text-[#D1CFC4] cursor-not-allowed"
                    : "bg-white hover:bg-[#F2F2EB] border-[#E5E2D9] text-[#8A8A70] hover:text-[#5A5A40] hover:border-[#5A5A40] cursor-pointer shadow-sm active:scale-95"
                }`}
              >
                + {suggestion}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

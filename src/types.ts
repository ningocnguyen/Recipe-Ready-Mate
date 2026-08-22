export interface IngredientItem {
  id: string;
  name: string;
  quantity?: string;
}

export type DietType =
  | "None"
  | "Vegan"
  | "Vegetarian"
  | "Keto"
  | "Paleo"
  | "Gluten-Free"
  | "Dairy-Free"
  | "Low-Carb"
  | "Mediterranean";

export type NutritionGoal =
  | "High Protein"
  | "Low Calorie"
  | "Low Carb"
  | "Quick & Easy"
  | "Heart Healthy"
  | "Low Sodium";

export interface UserPreferences {
  diet: DietType;
  goals: NutritionGoal[];
  dislikedIngredients: string[];
  cookingTimeLimit: number; // in minutes
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  isAvailable: boolean; // matched from user's kitchen
}

export interface RecipeNutrients {
  calories: number;
  protein: string; // e.g. "25g"
  carbs: string;   // e.g. "45g"
  fat: string;     // e.g. "12g"
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  servings: number;
  difficulty: "Easy" | "Medium" | "Hard";
  dietLabels: DietType[];
  nutritionLabels: string[];
  ingredients: RecipeIngredient[];
  instructions: string[];
  nutrients: RecipeNutrients;
  matchScore: number; // percentage of ingredients user already has, e.g., 85
  originalCreatorNote?: string;
}

export interface AnalysisResponse {
  detectedIngredients: string[];
  confidence: "high" | "medium" | "low";
  notes?: string;
}

export interface RecipeGenerationResponse {
  recipes: Recipe[];
  customMessage?: string;
}

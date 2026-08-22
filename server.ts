import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load default .env then override with .env.local when present
dotenv.config();
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

const app = express();
const PORT = 3000;

// Set payload size limits for image uploads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
      throw new Error(
        "GEMINI_API_KEY is not configured. Please add your Gemini API Key in the Secrets/Settings panel."
      );
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Check API key configuration endpoint
app.get("/api/config-check", (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const isConfigured = !!apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "";
  res.json({ isConfigured });
});

// Endpoint: Analyze Image of ingredients
app.post("/api/analyze-image", async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "No image data provided" });
    }

    // Extract raw base64 data if it contains a data URI prefix
    let cleanBase64 = imageBase64;
    let cleanMimeType = mimeType || "image/jpeg";
    if (imageBase64.includes(";base64,")) {
      const parts = imageBase64.split(";base64,");
      cleanMimeType = parts[0].split(":")[1] || "image/jpeg";
      cleanBase64 = parts[1];
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: cleanMimeType,
              data: cleanBase64,
            },
          },
          {
            text: "Analyze this picture of kitchen ingredients, food items, pantry, or refrigerator. Detect and list all food items and ingredients you can identify. Respond only with structured JSON matching the requested schema.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedIngredients: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Singular, lowercase, clean English names for each detected kitchen ingredient (e.g., 'tomato', 'chicken breast', 'cheddar cheese').",
            },
            confidence: {
              type: Type.STRING,
              description: "Confidence level of detection: 'high', 'medium', or 'low'.",
            },
            notes: {
              type: Type.STRING,
              description: "A short, encouraging sentence summarizing what we can see here and general freshness notes.",
            },
          },
          required: ["detectedIngredients", "confidence"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text received from Gemini.");
    }

    const parsedData = JSON.parse(text.trim());
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error analyzing image:", error);
    res.status(500).json({ error: error.message || "Failed to analyze image" });
  }
});

// Endpoint: Generate tailored recipes
app.post("/api/generate-recipes", async (req, res) => {
  try {
    const { ingredients, preferences } = req.body;

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ error: "Please provide a list of kitchen ingredients." });
    }

    const { diet, goals, dislikedIngredients, cookingTimeLimit } = preferences || {
      diet: "None",
      goals: [],
      dislikedIngredients: [],
      cookingTimeLimit: 60,
    };

    const ai = getGeminiClient();

    const userPrompt = `
Generate 3 tailored, creative, delicious recipes that make best use of the ingredients the user has:
User's available ingredients: ${ingredients.join(", ")}

Strict user dietary and preference rules:
- Diet Type: ${diet} (Ensure ALL recipes fully adhere to this diet. If diet is Vegan, no meat/dairy/honey. If Keto, high fat/low carb, etc. If None, any.)
- Specific Nutritional Goals: ${goals.join(", ") || "Balanced nutrition"}
- Disliked / Avoid ingredients: ${dislikedIngredients.join(", ") || "None"} (STRICTLY do not include these in any recipe or substitutes!)
- Maximum cooking time limit: ${cookingTimeLimit} minutes (total prep + cook time must be under this limit)

Instructions:
1. Prioritize using the ingredients the user has. You are allowed to include a few standard pantry staples (like salt, pepper, olive oil, water, garlic, onion) or small extra ingredients, but mark 'isAvailable' as false for any ingredient NOT present in the user's available list.
2. Calculate an accurate 'matchScore' (0-100) based on how many of the recipe's ingredients the user already has.
3. Keep instructions clear, easy to follow, and inspiring.
4. Calculate realistic macronutrients (protein, carbs, fat, calories) that align with their nutrition goals (e.g., if High Protein is requested, ensure recipes are protein-dense).
5. Add a friendly, personalized creator note from the 'Hearth Chef AI' explaining how this fits their diet, goals, and kitchen.
`;

    const recipeSchema = {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING, description: "A simple unique short ID, e.g. 'recipe_1'" },
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        prepTime: { type: Type.INTEGER, description: "Prep time in minutes" },
        cookTime: { type: Type.INTEGER, description: "Cook time in minutes" },
        servings: { type: Type.INTEGER },
        difficulty: { type: Type.STRING, description: "Easy, Medium, or Hard" },
        dietLabels: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "List diets this conforms to, e.g. ['Vegan', 'Gluten-Free']",
        },
        nutritionLabels: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Highlights like 'High Protein', 'Low Calorie'",
        },
        ingredients: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "e.g., olive oil, broccoli" },
              amount: { type: Type.STRING, description: "e.g., 2 tbsp, 1 head" },
              isAvailable: {
                type: Type.BOOLEAN,
                description: "True if the user has this in their kitchen list, False if they need to purchase/substitute",
              },
            },
            required: ["name", "amount", "isAvailable"],
          },
        },
        instructions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        nutrients: {
          type: Type.OBJECT,
          properties: {
            calories: { type: Type.INTEGER },
            protein: { type: Type.STRING, description: "e.g. '25g'" },
            carbs: { type: Type.STRING, description: "e.g. '15g'" },
            fat: { type: Type.STRING, description: "e.g. '10g'" },
          },
          required: ["calories", "protein", "carbs", "fat"],
        },
        matchScore: { type: Type.INTEGER, description: "Percentage from 0 to 100" },
        originalCreatorNote: { type: Type.STRING, description: "A chef explanation note." },
      },
      required: [
        "id",
        "title",
        "description",
        "prepTime",
        "cookTime",
        "servings",
        "difficulty",
        "dietLabels",
        "nutritionLabels",
        "ingredients",
        "instructions",
        "nutrients",
        "matchScore",
        "originalCreatorNote",
      ],
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recipes: {
              type: Type.ARRAY,
              items: recipeSchema,
            },
            customMessage: {
              type: Type.STRING,
              description: "A friendly personalized chef greeting summarizing the selection.",
            },
          },
          required: ["recipes"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No recipes returned from Gemini.");
    }

    const parsedData = JSON.parse(text.trim());
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error generating recipes:", error);
    res.status(500).json({ error: error.message || "Failed to generate recipes" });
  }
});

// Endpoint: Customize/Refine a recipe based on chat instruction
app.post("/api/refine-recipe", async (req, res) => {
  try {
    const { recipe, refinementPrompt } = req.body;

    if (!recipe || !refinementPrompt) {
      return res.status(400).json({ error: "Missing recipe data or refinement prompt." });
    }

    const ai = getGeminiClient();

    const refinementQuery = `
You are a master culinary refinement assistant. Take this existing recipe and modify it based on the user's special request.
User Request: "${refinementPrompt}"

Original Recipe Details:
Title: ${recipe.title}
Ingredients: ${JSON.stringify(recipe.ingredients)}
Instructions: ${JSON.stringify(recipe.instructions)}
Nutrients: ${JSON.stringify(recipe.nutrients)}

Perform the requested adjustments carefully. Return a complete adjusted recipe JSON structure conforming perfectly to the exact same schema. Update ingredients list, instructions, preparation/cook times, nutritional values, and customize the 'originalCreatorNote' to explain what changes were made (e.g. 'Adjusted to be microwave-friendly by replacing oven steps...').
`;

    const recipeSchema = {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        prepTime: { type: Type.INTEGER },
        cookTime: { type: Type.INTEGER },
        servings: { type: Type.INTEGER },
        difficulty: { type: Type.STRING },
        dietLabels: { type: Type.ARRAY, items: { type: Type.STRING } },
        nutritionLabels: { type: Type.ARRAY, items: { type: Type.STRING } },
        ingredients: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              amount: { type: Type.STRING },
              isAvailable: { type: Type.BOOLEAN },
            },
            required: ["name", "amount", "isAvailable"],
          },
        },
        instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
        nutrients: {
          type: Type.OBJECT,
          properties: {
            calories: { type: Type.INTEGER },
            protein: { type: Type.STRING },
            carbs: { type: Type.STRING },
            fat: { type: Type.STRING },
          },
          required: ["calories", "protein", "carbs", "fat"],
        },
        matchScore: { type: Type.INTEGER },
        originalCreatorNote: { type: Type.STRING },
      },
      required: [
        "id",
        "title",
        "description",
        "prepTime",
        "cookTime",
        "servings",
        "difficulty",
        "dietLabels",
        "nutritionLabels",
        "ingredients",
        "instructions",
        "nutrients",
        "matchScore",
        "originalCreatorNote",
      ],
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: refinementQuery,
      config: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response received for recipe refinement.");
    }

    const parsedRecipe = JSON.parse(text.trim());
    res.json(parsedRecipe);
  } catch (error: any) {
    console.error("Error refining recipe:", error);
    res.status(500).json({ error: error.message || "Failed to refine recipe" });
  }
});

// Setup Vite dev server or host static production files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Hosting production static assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server started successfully. Running at http://localhost:${PORT}`);
  });
}

startServer();

<div align="center">
  <h1>🍳 Recipe Ready Mate</h1>
  <p>An AI-powered recipe companion that transforms your everyday ingredients into personalized, zero-waste meal ideas.</p>
</div>
<div align="center">

</div>

## 🛠️ Tech Stack

![React](https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gen_AI_SDK-8E75B2?style=for-the-badge&logo=google&logoColor=white)

## Core Features

* 📸 **Ingredient scanning:** Upload or snap photos of groceries and fridge contents for automatic item detection.
* ✍️ **Custom pantry input:** Add, edit, and manage on-hand pantry staples effortlessly.
* 🥗 **Dietary personalization:** Filter recipes by meal type, preferences, and dietary restrictions.
* ⚡ **Fluid UI & animation:** Built with modern React 19, Motion, and Lucide icons for a fast, responsive user experience.

</div>

# Run and deploy your AI app

This contains everything you need to run your app locally.

View your app: https://ai-recipe-planner-3336346152.us-west2.run.app/

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Create a local env file with your Gemini key (optional for UI only):
   - Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`
3. Start the dev server (mounts Vite middleware and serves on port 3000):
   `npm run dev`

Tips:
- Check API key configuration at `GET /api/config-check` which returns `{ isConfigured: true }` when set.
- To build production assets and run the compiled server:
  - `npm run build`
  - `npm start`

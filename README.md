<div align="center">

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

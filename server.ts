import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/resolve", async (req, res) => {
    // This endpoint will be used by the frontend to proxy Gemini calls if needed,
    // but we'll mostly do Gemini on the client as per guidelines.
    // However, the user asked for an "API", so we expose one.
    const { location, serviceType, time } = req.body;
    
    if (!location || !serviceType) {
      return res.status(400).json({ error: "Location and serviceType are required." });
    }

    // In a real app, this might query a database or external logistics API.
    // For this demo, we'll return a structured response that the client can also generate.
    res.json({
      status: "pending",
      message: "Use the frontend to get AI-powered resolution."
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

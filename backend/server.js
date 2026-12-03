
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";

dotenv.config();

const app = express();
const apiKey = process.env.OPENROUTER_API_KEY;
const imageModel = process.env.OPENROUTER_IMAGE_MODEL || "microsoft/mai-image-2.7-flash";

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173"
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error("This frontend origin is not allowed."));
  }
}));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

if (!apiKey) {
  console.warn("OPENROUTER_API_KEY is not configured. Set it in backend/.env to enable image generation.");
}

app.get("/", (req, res) => {
  res.send("RoomGen AI backend is running!");
});

app.post("/api/design", upload.single("image"), async (req, res) => {
  if (!apiKey) {
    return res.status(503).json({
      error: "Image generation is not configured. Set OPENROUTER_API_KEY in backend/.env and restart the backend."
    });
  }

  try {
    if (!req.file) {
      return res.status(400).json({
        error: "Please upload a room photograph."
      });
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(req.file.mimetype)) {
      return res.status(400).json({
        error: "Please upload a JPG, PNG, or WebP room photograph."
      });
    }

    const {
      roomType = "Living room",
      style = "Modern",
      color = "Neutral",
      theme = "Calm and cozy"
    } = req.body;

    const prompt = `
      Redesign the supplied room photograph as a photorealistic interior design.

      Room type: ${roomType}.
      Interior style: ${style}.
      Colour theme: ${color}.
      Mood: ${theme}.

      Preserve the original room layout, walls, windows, doors,
      architecture and camera perspective wherever possible.
      Add appropriate furniture, lighting, curtains, decorations,
      materials and accessories matching the requested style.
      Return only the redesigned image.
    `;

    const upstreamResponse = await fetch("https://openrouter.ai/api/v1/images", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: imageModel,
        prompt,
        response_format: "b64_json",
        input_references: [
          {
            type: "image_url",
            image_url: {
              url: `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
            }
          }
        ]
      })
    });

    const result = await upstreamResponse.json();
    if (!upstreamResponse.ok) {
      const message = result.error?.message || `Image provider returned HTTP ${upstreamResponse.status}.`;
      console.error("OpenRouter image generation failed:", message);
      return res.status(502).json({ error: message });
    }

    const generatedImage = result.data?.[0];
    if (!generatedImage?.b64_json && !generatedImage?.url) {
      return res.status(502).json({
        error: "The AI did not return an image. Please try again."
      });
    }

    res.json({
      success: true,
      message: "Room redesigned successfully!",
      image: generatedImage.b64_json
        ? {
            data: generatedImage.b64_json,
            mimeType: generatedImage.media_type || "image/png"
          }
        : { uri: generatedImage.url }
    });

  } catch (error) {
    console.error("Design error:", error);

    res.status(500).json({
      error: "Image generation failed. Please check the backend logs and try again."
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`RoomGen AI backend running at http://localhost:${PORT}`);
});

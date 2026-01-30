import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const API = new GoogleGenAI({ apiKey: process.env.GEMINI_API });
const model = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});

app.post("/chat", async (req, res) => {
  const { conversation } = req.body;
  try {
    if (!Array.isArray(conversation))
      throw new Error("Conversation must be an array");
    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));
    const response = await API.models.generateContent({
      model: model,
      contents,
      config: {
        temperature: 0.9,
        maxOutputTokens: 1024,
        systemInstruction: "Hanya Menjawab dalam bahasa Indonesia.",
      },
    });
    res.status(200).json({ result: response.text });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

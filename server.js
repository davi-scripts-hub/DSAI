
import express from "express";
import { GoogleGenAI } from "@google/genai";

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

app.post("/api/chat", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        answer: "A chave do Gemini ainda não foi configurada."
      });
    }

    const messages = Array.isArray(req.body.messages)
      ? req.body.messages
      : [];

    const contents = messages
      .map((message) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{
          text: String(message.content ?? message.text ?? "")
        }]
      }))
      .filter((message) => message.parts[0].text.trim());

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents
    });

    res.json({ answer: response.text || "Não consegui gerar uma resposta." });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      answer: "Ocorreu um erro ao conversar com o Gemini."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`DS IA iniciado na porta ${PORT}`);
});

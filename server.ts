import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // AI Greeting Message Generation Endpoint
  app.post("/api/ai/greeting", async (req, res) => {
    try {
      const { relationship, tone, year, zodiacName, extraNote } = req.body ?? {};
      if (!relationship || !tone) {
        return res.status(400).json({
          error: "相手との関係と文章の雰囲気を選んでください。",
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "AI挨拶文作成機能は現在設定されていないため利用できません。下の「例文ライブラリ」からご希望の挨拶文をお選びください。",
          code: "AI_NOT_CONFIGURED",
        });
      }

      const targetYear = Number(year) || 2027;
      const targetZodiac = typeof zodiacName === "string" && zodiacName.trim() ? zodiacName.trim() : "未（ひつじ）";
      const noteText =
        typeof extraNote === "string" && extraNote.trim()
          ? `追加で伝えたいこと：「${extraNote.trim().slice(0, 120)}」`
          : "追加の近況メモはありません。";

      const prompt = [
        `日本の年賀状（${targetYear}年・干支は${targetZodiac}）にそのまま使える、自然で心のこもった挨拶文を3案提案してください。`,
        `相手との関係：${String(relationship)}`,
        `文章の雰囲気：${String(tone)}`,
        noteText,
        "条件：",
        "1. 高齢の方から若い方まで読みやすい、自然で美しい日本語にすること。",
        "2. 1案につき「賀詞（headline：例『謹賀新年』『あけましておめでとうございます』など短め）」と「本文（subMessage：60〜110文字程度で、年賀状にはがきとして収まりやすい改行入りの文章）」をセットにすること。",
        "3. 年賀状のマナーとして忌み言葉（去る・枯れる・失うなど）は使わないこと（「去年」ではなく「旧年」または「昨年」を使う）。",
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "あなたは日本の礼儀作法と年賀状のマナーに精通した優しい編集者です。誰が読んでも分かりやすく、温かみと品格のある年賀状の文章を作成します。",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: {
                      type: Type.STRING,
                      description: "提案の短い見出し（例：丁寧であたたかい挨拶）",
                    },
                    headline: {
                      type: Type.STRING,
                      description: "メインの賀詞（例：あけましておめでとうございます）",
                    },
                    subMessage: {
                      type: Type.STRING,
                      description: "年賀状の本文メッセージ（改行可、80文字前後）",
                    },
                  },
                  required: ["title", "headline", "subMessage"],
                },
              },
            },
            required: ["suggestions"],
          },
        },
      });

      const rawText = (response.text ?? "").trim();
      if (!rawText) {
        return res.status(502).json({
          error: "挨拶文の生成結果が空でした。もう一度お試しいただくか、例文ライブラリをご利用ください。",
        });
      }

      const parsed = JSON.parse(rawText) as {
        suggestions?: Array<{ title: string; headline: string; subMessage: string }>;
      };

      if (!parsed.suggestions || !Array.isArray(parsed.suggestions) || parsed.suggestions.length === 0) {
        return res.status(502).json({
          error: "挨拶文の生成形式が正しくありませんでした。例文ライブラリもぜひご活用ください。",
        });
      }

      return res.json({ suggestions: parsed.suggestions.slice(0, 3) });
    } catch (err) {
      console.error("Error generating AI greeting:", err);
      const message = err instanceof Error ? err.message : "";
      if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED")) {
        return res.status(403).json({
          error:
            "AI機能の設定を確認できませんでした。標準の例文ライブラリからそのまま美しい挨拶文を選べます。",
        });
      }
      if (message.includes("RESOURCE_EXHAUSTED")) {
        return res.status(429).json({
          error:
            "ただいまAIが混み合っています。少し時間をおいてお試しいただくか、例文ライブラリをご利用ください。",
        });
      }
      return res.status(500).json({
        error:
          "AI挨拶文の作成中にエラーが発生しました。標準の例文ライブラリはいつでもご利用いただけます。",
      });
    }
  });

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

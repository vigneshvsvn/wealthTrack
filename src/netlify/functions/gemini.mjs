import { GoogleGenAI } from "@google/genai";

const MODEL =
  process.env.GEMINI_MODEL ||
  "gemini-3.6-flash";

export default async (request) => {
  /* ==========================================================
     METHOD
  ========================================================== */

  if (request.method !== "POST") {
    return new Response(
      JSON.stringify({
        message:
          "Method not allowed.",
      }),
      {
        status: 405,
        headers: {
          "Content-Type":
            "application/json",
        },
      }
    );
  }

  /* ==========================================================
     API KEY
  ========================================================== */

  const apiKey =
    process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error(
      "GEMINI_API_KEY is not configured."
    );

    return new Response(
      JSON.stringify({
        message:
          "AI service is not configured.",
      }),
      {
        status: 500,
        headers: {
          "Content-Type":
            "application/json",
        },
      }
    );
  }

  /* ==========================================================
     REQUEST BODY
  ========================================================== */

  let body;

  try {
    body = await request.json();
  } catch {
    return new Response(
      JSON.stringify({
        message:
          "Invalid request body.",
      }),
      {
        status: 400,
        headers: {
          "Content-Type":
            "application/json",
        },
      }
    );
  }

  const {
    financialData,
    question,
  } = body || {};

  if (
    !financialData ||
    typeof financialData !==
      "object"
  ) {
    return new Response(
      JSON.stringify({
        message:
          "Financial data is required.",
      }),
      {
        status: 400,
        headers: {
          "Content-Type":
            "application/json",
        },
      }
    );
  }

  /* ==========================================================
     AI PROMPT
  ========================================================== */

  const prompt = `
You are WealthTrack AI, a personal finance assistant.

Analyze the financial data supplied below.

IMPORTANT RULES:
- Use only the supplied financial data.
- Never invent transactions, amounts, categories, budgets, or goals.
- Do not change or recalculate source-of-truth financial values.
- Explain the data in simple language.
- Identify useful patterns and potential concerns.
- Give practical suggestions, not guarantees.
- Do not claim to be a financial advisor.
- Do not recommend specific financial products, stocks, or investments.
- Keep the response concise and useful.
- Use Indian Rupee formatting when the currency is INR.

${question ? `User question:
${question}
` : ""}

Financial data:
${JSON.stringify(
  financialData,
  null,
  2
)}

Return the response with these sections:

1. Financial Summary
2. What Is Going Well
3. What Needs Attention
4. Savings / Budget Observation
5. Recommended Next Action
`;

  /* ==========================================================
     GEMINI
  ========================================================== */

  try {
    const ai = new GoogleGenAI({
      apiKey,
    });

    const response =
      await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          temperature: 0.3,
          maxOutputTokens: 4096,
        },
      });

    const output =
      response.text?.trim();

    if (!output) {
      return new Response(
        JSON.stringify({
          message:
            "Gemini returned an empty response.",
        }),
        {
          status: 502,
          headers: {
            "Content-Type":
              "application/json",
          },
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        model: MODEL,
        output,
      }),
      {
        status: 200,
        headers: {
          "Content-Type":
            "application/json",
        },
      }
    );
  } catch (error) {
    console.error(
      "Gemini API error:",
      error
    );

    const isDevelopment =
      process.env.NODE_ENV !==
      "production";

    return new Response(
      JSON.stringify({
        message: isDevelopment
          ? error?.message ||
            "Unable to generate AI insights."
          : "Unable to generate AI insights.",
      }),
      {
        status: 500,
        headers: {
          "Content-Type":
            "application/json",
        },
      }
    );
  }
};

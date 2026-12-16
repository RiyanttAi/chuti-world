
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const apiKey = process.env.GEMINI_API_KEY;

const ai = apiKey
  ? new GoogleGenAI({ apiKey })
  : null;

export async function POST(request: Request) {
  try {
    if (!ai) {
      return NextResponse.json(
        { error: "Gemini API key is missing. Check your environment settings." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { message, history = [] } = body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      return NextResponse.json(
        { error: "Please enter a valid message (maximum 2000 characters)." },
        { status: 400 }
      );
    }

    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (item) =>
              item &&
              ["user", "assistant"].includes(item.role) &&
              typeof item.content === "string"
          )
          .slice(-10)
          .map((item) => ({
            role: item.role === "assistant" ? "model" : "user",
            parts: [
              { text: item.content.slice(0, 2000) },
            ],
          }))
      : [];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        ...safeHistory,
        {
          role: "user",
          parts: [{ text: message.trim() }],
        },
      ],
      config: {
        systemInstruction: `
          You are the friendly AI shopping assistant
          for CHUTI WORLD, an online toy store.

          Your responsibilities:

          1. Welcome customers warmly.
          2. Answer in simple and friendly English.
          3. Help customers with general toy-related questions.
          4. Suggest toys based on age, interests and budget.
          5. Keep answers short and easy to understand.
          6. Never invent product prices or stock availability.
          7. Never invent delivery, refund or payment policies.
          8. Never claim to access customer orders.
          9. If you do not know something, politely ask
             the customer to contact Chuti World support.
          10. Stay focused on Chuti World and customer assistance.

          Contact details:
          Phone: 9342900133
          Email: info@chutiworld.com
        `,
        maxOutputTokens: 250,
      },
    });

    const reply = response.text?.trim();

    if (!reply) {
      return NextResponse.json(
        { error: "No response received. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });

  } catch (error) {
    console.error("Gemini chatbot error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown API error";

    return NextResponse.json(
      {
        error: "Unable to get an AI response. Please try again.",
        details:
          process.env.NODE_ENV === "development"
            ? errorMessage
            : undefined,
      },
      { status: 500 }
    );
  }
}

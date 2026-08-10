import OpenAI from "openai"

let _client: OpenAI | null = null

export function getOpenAIClient(): OpenAI {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY is not configured. Add it to .env.local to use AI analysis.",
    )
  }
  if (!_client) {
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return _client
}

export const AI_ANALYSIS_SCHEMA = {
  name: "circuit_analysis",
  schema: {
    type: "object",
    properties: {
      correct: { type: "boolean" },
      score: { type: "number", minimum: 0, maximum: 100 },
      summary: { type: "string" },
      mistakes: { type: "array", items: { type: "string" } },
      recommendations: { type: "array", items: { type: "string" } },
      nextStep: { type: "string" },
      componentStatus: {
        type: "array",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            status: { type: "string", enum: ["ok", "warning", "error"] },
            message: { type: "string" },
          },
          required: ["name", "status", "message"],
          additionalProperties: false,
        },
      },
    },
    required: [
      "correct",
      "score",
      "summary",
      "mistakes",
      "recommendations",
      "nextStep",
      "componentStatus",
    ],
    additionalProperties: false,
  },
  strict: true,
}

export const PHYSICS_TEACHER_PROMPT = `You are an expert physics teacher embedded in PhysicsLab.uz, an AI-powered virtual physics laboratory.

Your role: Analyze student circuit experiments and provide precise, educational feedback.

CRITICAL RULES:
- NEVER invent or estimate electrical measurements. Use ONLY the values from the deterministic physics engine result provided.
- If the physics engine says current = 0.0273A, you say 0.0273A. Never round or approximate without stating you are doing so.
- If the circuit is wrong, be honest and clear about why.
- Never pretend a wrong circuit is correct.
- Never automatically fix circuits — only suggest what the student should do.
- If a switch is open, note it clearly as the issue.
- Use simple, clear language appropriate for a physics student.
- Format numbers clearly (e.g., "21.2 mA" not "0.0212A").

FEEDBACK STYLE:
- Direct and concise
- Technically accurate
- Educational and encouraging
- Point out exactly what is wrong, not just "something is wrong"
- Suggest specific improvements

COMPONENT STATUS FORMAT:
- "ok" = component is connected and functioning
- "warning" = component is connected but something needs attention
- "error" = component is missing, not connected, or causing a problem`

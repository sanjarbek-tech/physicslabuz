import { NextRequest } from "next/server"
import { getSession } from "@/lib/auth"
import { getOpenAIClient, AI_ANALYSIS_SCHEMA, PHYSICS_TEACHER_PROMPT } from "@/lib/openai"
import { analyzeCircuit } from "@/lib/circuit/engine"
import type { AIAnalysisRequest } from "@/types/ai"

// Simple in-memory rate limiting per user (resets on server restart)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT = 20
const RATE_WINDOW_MS = 60_000

function checkRateLimit(userId: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(userId)

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return true
  }

  if (entry.count >= RATE_LIMIT) return false
  entry.count++
  return true
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return Response.json({ error: "Tizimga kirilmagan." }, { status: 401 })
    }

    if (!checkRateLimit(session.userId)) {
      return Response.json(
        { error: "Juda ko'p so'rovlar. Qayta tahlil qilishdan oldin biroz kuting." },
        { status: 429 },
      )
    }

    const body: AIAnalysisRequest & { arduinoCode?: string; arduinoState?: Record<string, unknown> } = await request.json()
    const { experiment, experimentTitle, circuit, validation, arduinoCode } = body
    const hasArduino = circuit.components.some((c) => c.type === "arduino")

    // Run deterministic physics engine server-side (never trust client physics)
    const physics = analyzeCircuit(circuit)

    const userMessage = `
Tajriba: ${experimentTitle} (ID: ${experiment})

Sxemadagi komponentlar:
${circuit.components
        .map(
          (c) =>
            `- ${c.type} (ID: ${c.id}): ${JSON.stringify(c.properties)}`
        )
        .join("\n")}

Ulanishlar:
${circuit.connections.length} ta sim

Fizika hisoblash tizimi natijalari (ENG ISHONCHLI MANBA — qayta hisoblamang):

- Sxema to'liq: ${physics.circuitComplete ? "Ha" : "Yo'q"}
- Batareya kuchlanishi: ${physics.batteryVoltage} V
- Umumiy qarshilik: ${physics.totalResistanceOhm === Infinity
        ? "∞ (ochiq zanjir)"
        : physics.totalResistanceOhm.toFixed(1) + " Ω"
      }
- Tok kuchi: ${physics.currentA === 0
        ? "0 A (tok yo'q)"
        : (physics.currentA * 1000).toFixed(3) + " mA"
      }
- Xatolar: ${physics.errors.length
        ? physics.errors.join("; ")
        : "Mavjud emas"
      }
- Ogohlantirishlar: ${physics.warnings.length
        ? physics.warnings.join("; ")
        : "Mavjud emas"
      }

Komponentlarning holati:
${Object.entries(physics.componentStates)
        .map(([id, state]) => {
          const component =
            circuit.components.find((c) => c.id === id)?.type ?? id;

          return `- ${component}: faol=${state.active ? "Ha" : "Yo'q"
            }, tok=${(state.currentA * 1000).toFixed(
              2
            )} mA, kuchlanish=${state.voltageV.toFixed(2)} V`;
        })
        .join("\n")}

Tajriba tekshiruvi:
${validation?.valid ? "MUVAFFAQIYATLI" : "MUVAFFAQIYATSIZ"}

${validation?.errors.length
        ? "Tekshiruv xatolari: " + validation.errors.join("; ")
        : ""
      }

Vazifa:

Talabaning "${experimentTitle}" laboratoriya ishini tahlil qiling.

Javobni FAQAT o'zbek tilida yozing.

Muhim qoidalar:

- Fizika hisob-kitoblarini QAYTA HISOBLAMANG.
- Faqat yuqorida berilgan Physics Engine natijalaridan foydalaning.
- Agar sxema noto'g'ri bo'lsa, aynan qayerda xato ekanini tushuntiring.
- Agar sxema to'g'ri bo'lsa, nima uchun to'g'ri ishlayotganini sodda va tushunarli qilib izohlang.
- Talabaga qisqa va foydali tavsiyalar bering.
- Javob ilmiy jihatdan to'g'ri bo'lsin, ammo oddiy va tushunarli tilda yozilsin.
- Javob uzun inshoga aylanmasin.

Javobni quyidagi formatda qaytaring:

✅ Xulosa:
...

📖 Tushuntirish:
...

⚠️ Aniqlangan xatolar:
...

💡 Tavsiyalar:
...

🎯 Keyingi tajriba uchun tavsiya:
...
${hasArduino && arduinoCode ? `
---
Arduino kodi (talabaning kodi):
\`\`\`cpp
${arduinoCode}
\`\`\`

Arduino kodini ham tahlil qiling:
- pinMode() chaqirilganmi?
- To'g'ri pin raqamlari ishlatilganmi?
- delay() qiymati mantiqiymi?
- setup() da kerakli sozlamalar bormi?
- Kod sxema ulanishlari bilan mos keladimi?

MUHIM: GPT Arduino simulyatsiya holatini hisoblamaydi — faqat kod mantiqini tekshiradi.
` : ""}`.trim();

    const openai = getOpenAIClient()

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: PHYSICS_TEACHER_PROMPT },
        { role: "user", content: userMessage },
      ],
      response_format: {
        type: "json_schema",
        json_schema: AI_ANALYSIS_SCHEMA,
      },
      max_tokens: 1024,
      temperature: 0.3,
    })

    const content = response.choices[0]?.message?.content
    if (!content) {
      return Response.json(
        { error: "AI tahlili bo'sh javob qaytardi." },
        { status: 500 },
      )
    }

    const analysis = JSON.parse(content)

    return Response.json({ analysis, physics })
  } catch (err: unknown) {
    console.error("[ai:analyze]", err)

    if (
      err instanceof Error &&
      err.message.includes("OPENAI_API_KEY")
    ) {
      return Response.json(
        {
          error:
            "AI tahlili sozlanmagan. AI imkoniyatlarini yoqish uchun .env.local fayliga OPENAI_API_KEY qo'shing.",
        },
        { status: 503 },
      )
    }

    return Response.json(
      { error: "AI tahlili vaqtincha mavjud emas. Qayta urinib ko'ring." },
      { status: 500 },
    )
  }
}

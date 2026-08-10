export interface ExperimentValidationRule {
  type: "component_present" | "led_on" | "switch_closed" | "current_range" | "component_count"
  componentType?: string
  min?: number
  max?: number
  count?: number
  message: string
}

export interface Experiment {
  id: string
  title: string
  shortTitle: string
  description: string
  difficulty: "beginner" | "intermediate" | "advanced"
  instructions: string[]
  goal: string
  requiredComponents: string[]
  validationRules: ExperimentValidationRule[]
  order: number
}

export const EXPERIMENTS: Experiment[] = [
  {
    id: "led-circuit",
    title: "LED Yoqish",
    shortTitle: "LED Sxemasi",
    description:
      "Birinchi sxemangizni quriliz. Batareya, rezistor, kalit va LED ni ulab, LED ni yondiring.",
    difficulty: "beginner",
    instructions: [
      "Sxemaga 9V batareya qo'ying.",
      "330Ω rezistor qo'ying va uni batareyaning musbat terminaliga ulang.",
      "LED qo'ying va uning anodini rezistorga ulang.",
      "LED ning katodini batareyaning manfiy terminaliga ulang.",
      "Ketma-ket yo'lga kalit qo'ying.",
      "Sxemani yopish uchun kalitni yoping.",
    ],
    goal: "LED ni yondiring.",
    requiredComponents: ["battery", "resistor", "led", "switch"],
    validationRules: [
      {
        type: "component_present",
        componentType: "battery",
        count: 1,
        message: "Sxemani quvvatlantirish uchun batareya zarur.",
      },
      {
        type: "component_present",
        componentType: "led",
        count: 1,
        message: "LED zarur.",
      },
      {
        type: "component_present",
        componentType: "resistor",
        count: 1,
        message: "LED ni himoya qilish uchun tok cheklovchi rezistor zarur.",
      },
      {
        type: "led_on",
        message: "LED yoniq bo'lishi kerak.",
      },
    ],
    order: 1,
  },
  {
    id: "ohms-law",
    title: "Om Qonuni",
    shortTitle: "Om Qonuni",
    description:
      "Kuchlanish, tok va qarshilik o'rtasidagi bog'liqlikni o'rganing. Turli rezistorlar orqali tokni o'lchang.",
    difficulty: "beginner",
    instructions: [
      "9V batareya qo'ying.",
      "Rezistorni batareyaga ulang.",
      "AI tahlil panelida tokni kuzating.",
      "Rezistor qiymatini o'zgartirib, tok qanday o'zgarishini kuzating.",
      "Tasdiqlang: I = V ÷ R",
    ],
    goal: "Om qonunini tasdiqlang: I = V / R",
    requiredComponents: ["battery", "resistor"],
    validationRules: [
      {
        type: "component_present",
        componentType: "battery",
        count: 1,
        message: "Sxemaga batareya qo'ying.",
      },
      {
        type: "component_present",
        componentType: "resistor",
        count: 1,
        message: "Kamida bitta rezistor qo'ying.",
      },
      {
        type: "current_range",
        min: 0.001,
        max: 10,
        message: "Sxemada o'lchash mumkin bo'lgan tok oqishi kerak.",
      },
    ],
    order: 2,
  },
  {
    id: "series-circuit",
    title: "Ketma-ket Sxema",
    shortTitle: "Ketma-ket Sxema",
    description:
      "Bir nechta komponentni ketma-ket ulab, umumiy qarshilik qanday ortishini kuzating.",
    difficulty: "beginner",
    instructions: [
      "9V batareya qo'ying.",
      "Ikki yoki undan ko'p rezistorni ketma-ket qo'ying (birin-ketin).",
      "Oxiriga LED ulang.",
      "Umumiy qarshilik = R1 + R2 ekanini kuzating.",
      "Tokni e'tibor bering — u barcha komponentlar orqali bir xil.",
    ],
    goal: "Kamida 2 ta rezistor bilan ketma-ket sxema qurilizni.",
    requiredComponents: ["battery", "resistor", "resistor", "led"],
    validationRules: [
      {
        type: "component_present",
        componentType: "battery",
        count: 1,
        message: "Batareya qo'shing.",
      },
      {
        type: "component_count",
        componentType: "resistor",
        count: 2,
        message: "Kamida 2 ta ketma-ket rezistor zarur.",
      },
      {
        type: "led_on",
        message: "LED yoniq bo'lishi kerak.",
      },
    ],
    order: 3,
  },
  {
    id: "parallel-circuit",
    title: "Parallel Sxema",
    shortTitle: "Parallel Sxema",
    description:
      "Parallel sxema quriliz va parallel tarmoqlarda kuchlanish bir xil ekanligini aniqlang.",
    difficulty: "intermediate",
    instructions: [
      "9V batareya qo'ying.",
      "Ikki rezistorni parallel ulang (ikkisini ham bir xil ikki tugunga ulang).",
      "Umumiy qarshilik kamayishini kuzating.",
      "Ketma-ket sxema bilan solishtiring.",
    ],
    goal: "Ikki komponentni parallel ulang.",
    requiredComponents: ["battery", "resistor", "resistor"],
    validationRules: [
      {
        type: "component_present",
        componentType: "battery",
        count: 1,
        message: "Batareya qo'shing.",
      },
      {
        type: "component_count",
        componentType: "resistor",
        count: 2,
        message: "Kamida 2 ta rezistor zarur.",
      },
    ],
    order: 4,
  },
  {
    id: "capacitor-charging",
    title: "Kondensator Zaryadlash",
    shortTitle: "Kondensator Zaryadlash",
    description:
      "Kondensator o'zgarmas tok holatida tokni bloklaganini, lekin zaryadlash paytida tok o'tkazishini o'rganing.",
    difficulty: "intermediate",
    instructions: [
      "9V batareya qo'ying.",
      "Tokni cheklash uchun rezistor qo'shing.",
      "Kondensatorni ketma-ket ulang.",
      "O'zgarmas tok holatida kondensator tokni bloklaganini kuzating.",
      "Kondensatordagi kuchlanish batareya kuchlanishiga teng bo'ladi.",
    ],
    goal: "O'zgarmas tok sxemasida kondensator xatti-harakatini kuzating.",
    requiredComponents: ["battery", "resistor", "capacitor"],
    validationRules: [
      {
        type: "component_present",
        componentType: "battery",
        count: 1,
        message: "Batareya qo'shing.",
      },
      {
        type: "component_present",
        componentType: "capacitor",
        count: 1,
        message: "Kondensator qo'shing.",
      },
      {
        type: "component_present",
        componentType: "resistor",
        count: 1,
        message: "Rezistor qo'shing.",
      },
    ],
    order: 5,
  },
  {
    id: "diode-direction",
    title: "Diod Yo'nalishi",
    shortTitle: "Diod Yo'nalishi",
    description:
      "Diod faqat bir yo'nalishda (to'g'ri qutblanishda) tok o'tkazishini aniqlang.",
    difficulty: "intermediate",
    instructions: [
      "9V batareya va rezistor qo'ying.",
      "Diod qo'ying va uni to'g'ri yo'nalishda ulang (anod musbatga).",
      "Tok odatdagidek oqishini kuzating.",
      "Diodni teskari aylantiring (anod manfiyga) va tok oqmasligini kuzating.",
    ],
    goal: "Tokni o'tkazish uchun diodni to'g'ri qutblanishda ulang.",
    requiredComponents: ["battery", "resistor", "diode"],
    validationRules: [
      {
        type: "component_present",
        componentType: "battery",
        count: 1,
        message: "Batareya qo'shing.",
      },
      {
        type: "component_present",
        componentType: "diode",
        count: 1,
        message: "Diod qo'shing.",
      },
    ],
    order: 6,
  },
  {
    id: "motor-circuit",
    title: "Motor Sxemasi",
    shortTitle: "Motor Sxemasi",
    description:
      "Motori batareyaga ulab, quvvat sarfini o'rganing.",
    difficulty: "intermediate",
    instructions: [
      "9V batareya qo'ying.",
      "Motori bevosita yoki nazorat uchun rezistor bilan ulang.",
      "Motorni yoqib-o'chirish uchun kalit qo'shing.",
      "Motorning tok sarfini kuzating.",
    ],
    goal: "Motori quvvatlantiring va kalit bilan boshqaring.",
    requiredComponents: ["battery", "motor", "switch"],
    validationRules: [
      {
        type: "component_present",
        componentType: "battery",
        count: 1,
        message: "Batareya qo'shing.",
      },
      {
        type: "component_present",
        componentType: "motor",
        count: 1,
        message: "Motor qo'shing.",
      },
    ],
    order: 7,
  },
  {
    id: "lamp-circuit",
    title: "Lampa Sxemasi",
    shortTitle: "Lampa Sxemasi",
    description:
      "Lampani quvvatlantiring va lampaning yorqinligi tok bilan qanday bog'liqligini o'rganing.",
    difficulty: "beginner",
    instructions: [
      "9V batareya qo'ying.",
      "Lampani batareyaning terminallariga to'g'ridan-to'g'ri ulang.",
      "Lampani boshqarish uchun kalit qo'shing.",
      "Yorqinlikni kamaytirish uchun ketma-ket rezistor qo'shib ko'ring.",
    ],
    goal: "Batareya va kalit yordamida lampani yondiring.",
    requiredComponents: ["battery", "lamp", "switch"],
    validationRules: [
      {
        type: "component_present",
        componentType: "battery",
        count: 1,
        message: "Batareya qo'shing.",
      },
      {
        type: "component_present",
        componentType: "lamp",
        count: 1,
        message: "Lampa qo'shing.",
      },
    ],
    order: 8,
  },
  // =================== ARDUINO EXPERIMENTS ===================
  {
    id: "arduino-blink",
    title: "Arduino — LED Miltillash",
    shortTitle: "Arduino Blink",
    description:
      "Arduino bilan birinchi dasturingizni yozing. D13 piniga rezistor va LED ulang. digitalWrite() va delay() yordamida LEDni miltillating.",
    difficulty: "beginner",
    instructions: [
      "Arduino UNO qo'shing.",
      "D13 piniga 330Ω rezistor ulang.",
      "Rezistordan LED ulang.",
      "LED katodini Arduino GND piliga ulang.",
      "Kod muharririda: pinMode(13, OUTPUT) ni setup() ga qo'shing.",
      "loop() da digitalWrite(13, HIGH), delay(1000), digitalWrite(13, LOW), delay(1000) yozing.",
      "▶ Run tugmasini bosing va LED miltillashini kuting.",
    ],
    goal: "LED sekundiga bir marta miltillasin.",
    requiredComponents: ["arduino", "resistor", "led"],
    validationRules: [
      {
        type: "component_present",
        componentType: "arduino",
        count: 1,
        message: "Arduino UNO qo'shing.",
      },
      {
        type: "component_present",
        componentType: "led",
        count: 1,
        message: "LED qo'shing.",
      },
      {
        type: "component_present",
        componentType: "resistor",
        count: 1,
        message: "LED ni himoya qilish uchun 330Ω rezistor qo'shing.",
      },
    ],
    order: 9,
  },
  {
    id: "arduino-button",
    title: "Arduino — Kalit bilan LED",
    shortTitle: "Arduino Kalit",
    description:
      "Kalit holatini digitalRead() bilan o'qib, LEDni boshqaring. D2 ga kalit, D13 ga LED ulang.",
    difficulty: "beginner",
    instructions: [
      "Arduino UNO qo'shing.",
      "D2 piniga kalit ulang, kalitning ikkinchi terminalini GND ga ulang.",
      "D13 piniga 330Ω rezistor va LED ketma-ket ulang.",
      "LED katodini GND ga ulang.",
      "Kod: int state = digitalRead(2); digitalWrite(13, !state);",
      "Kalitni yoping va LEDning yonishini kuzating.",
    ],
    goal: "Kalit yopilganda LED yonsin.",
    requiredComponents: ["arduino", "switch", "led", "resistor"],
    validationRules: [
      {
        type: "component_present",
        componentType: "arduino",
        count: 1,
        message: "Arduino UNO qo'shing.",
      },
      {
        type: "component_present",
        componentType: "switch",
        count: 1,
        message: "D2 piniga kalit ulang.",
      },
      {
        type: "component_present",
        componentType: "led",
        count: 1,
        message: "D13 piniga LED ulang.",
      },
    ],
    order: 10,
  },
  {
    id: "arduino-pwm",
    title: "Arduino — PWM LED",
    shortTitle: "Arduino PWM",
    description:
      "analogWrite() yordamida LEDning yorqinligini boshqaring. D9 — PWM qo'llab-quvvatlaydigan pin.",
    difficulty: "intermediate",
    instructions: [
      "Arduino UNO qo'shing.",
      "D9 piniga 220Ω rezistor va LED ketma-ket ulang.",
      "LED katodini GND ga ulang.",
      "Kod: for (int i=0; i<=255; i++) { analogWrite(9, i); delay(10); }",
      "LED asta-sekin porlab yonsin.",
    ],
    goal: "LED yorqinligi 0 dan maksimumgacha o'zgarsin.",
    requiredComponents: ["arduino", "resistor", "led"],
    validationRules: [
      {
        type: "component_present",
        componentType: "arduino",
        count: 1,
        message: "Arduino UNO qo'shing.",
      },
      {
        type: "component_present",
        componentType: "led",
        count: 1,
        message: "D9 piniga LED ulang.",
      },
      {
        type: "component_present",
        componentType: "resistor",
        count: 1,
        message: "Rezistor qo'shing.",
      },
    ],
    order: 11,
  },
  {
    id: "arduino-analog",
    title: "Arduino — Analog Kirish",
    shortTitle: "Arduino Analog",
    description:
      "analogRead() bilan analog qiymatni o'qib, Serial Monitor orqali chiqaring.",
    difficulty: "intermediate",
    instructions: [
      "Arduino UNO qo'shing.",
      "Serial Monitor panelini oching.",
      "Kod: Serial.begin(9600); int val = analogRead(A0); Serial.println(val);",
      "analogRead() 0–1023 oralig'ida qiymat qaytaradi.",
      "Turli A0 qiymatlarini kirib ko'ring va natijalarni kuzating.",
    ],
    goal: "analogRead(A0) natijasini Serial Monitor da ko'ring.",
    requiredComponents: ["arduino"],
    validationRules: [
      {
        type: "component_present",
        componentType: "arduino",
        count: 1,
        message: "Arduino UNO qo'shing.",
      },
    ],
    order: 12,
  },
  {
    id: "arduino-motor",
    title: "Arduino — Motor Boshqaruvi",
    shortTitle: "Arduino Motor",
    description:
      "Arduino D9 PWM pini orqali motorni boshqaring. Tezlikni analogWrite() bilan o'zgartiring.",
    difficulty: "advanced",
    instructions: [
      "Arduino UNO qo'shing.",
      "D9 piniga motor ulang.",
      "Motor ikkinchi terminalini GND ga ulang.",
      "Kod: analogWrite(9, 128); // yarim tezlik",
      "analogWrite(9, 255) — to'liq tezlik, analogWrite(9, 0) — to'xtatish.",
    ],
    goal: "Motor tezligini PWM orqali boshqaring.",
    requiredComponents: ["arduino", "motor"],
    validationRules: [
      {
        type: "component_present",
        componentType: "arduino",
        count: 1,
        message: "Arduino UNO qo'shing.",
      },
      {
        type: "component_present",
        componentType: "motor",
        count: 1,
        message: "D9 piniga motor ulang.",
      },
    ],
    order: 13,
  },
  {
    id: "arduino-serial",
    title: "Arduino — Serial Monitor",
    shortTitle: "Arduino Serial",
    description:
      "Serial.print() va Serial.println() yordamida ma'lumotlarni Serial Monitor ga chiqaring.",
    difficulty: "beginner",
    instructions: [
      "Arduino UNO qo'shing.",
      "Kod muharririga quyidagini yozing:",
      "void setup() { Serial.begin(9600); }",
      "void loop() { Serial.println(\"PhysicsLab\"); delay(1000); }",
      "▶ Run bosing va Serial Monitor da chiqishni kuzating.",
    ],
    goal: "Serial Monitor da xabar chiqsin.",
    requiredComponents: ["arduino"],
    validationRules: [
      {
        type: "component_present",
        componentType: "arduino",
        count: 1,
        message: "Arduino UNO qo'shing.",
      },
    ],
    order: 14,
  },
]

export function getExperiment(id: string): Experiment | undefined {
  return EXPERIMENTS.find((e) => e.id === id)
}

export function validateExperiment(
  experimentId: string,
  physics: {
    circuitComplete: boolean
    currentA: number
    componentStates: Record<string, { active: boolean }>
  },
  components: { type: string }[],
): { valid: boolean; errors: string[] } {
  const experiment = getExperiment(experimentId)
  if (!experiment) return { valid: false, errors: ["Noma'lum tajriba."] }

  const errors: string[] = []

  for (const rule of experiment.validationRules) {
    switch (rule.type) {
      case "component_present":
        if (
          !components.some((c) => c.type === rule.componentType)
        ) {
          errors.push(rule.message)
        }
        break
      case "component_count": {
        const count = components.filter((c) => c.type === rule.componentType).length
        if (count < (rule.count ?? 1)) {
          errors.push(rule.message)
        }
        break
      }
      case "led_on": {
        const anyLedOn = Object.values(physics.componentStates).some(
          (s) => s.active,
        )
        if (!physics.circuitComplete || !anyLedOn) {
          errors.push(rule.message)
        }
        break
      }
      case "switch_closed":
        if (!physics.circuitComplete) {
          errors.push(rule.message)
        }
        break
      case "current_range":
        if (
          physics.currentA < (rule.min ?? 0) ||
          physics.currentA > (rule.max ?? Infinity)
        ) {
          errors.push(rule.message)
        }
        break
    }
  }

  return { valid: errors.length === 0, errors }
}

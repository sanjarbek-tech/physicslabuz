import { z } from "zod"

export const RegisterSchema = z
  .object({
    firstName: z
      .string()
      .min(1, "Ism kiritish shart")
      .max(50, "Ism juda uzun")
      .trim(),
    lastName: z
      .string()
      .min(1, "Familiya kiritish shart")
      .max(50, "Familiya juda uzun")
      .trim(),
    email: z.string().email("To'g'ri elektron pochta manzilini kiriting").trim().toLowerCase(),
    password: z
      .string()
      .min(8, "Parol kamida 8 belgidan iborat bo'lishi kerak")
      .regex(/[A-Z]/, "Parol kamida bitta katta harf o'z ichiga olishi kerak")
      .regex(/[0-9]/, "Parol kamida bitta raqam o'z ichiga olishi kerak"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Parollar mos kelmadi",
    path: ["confirmPassword"],
  })

export const LoginSchema = z.object({
  email: z.string().email("To'g'ri elektron pochta manzilini kiriting").trim().toLowerCase(),
  password: z.string().min(1, "Parol kiritish shart"),
})

export const SaveCircuitSchema = z.object({
  name: z
    .string()
    .min(1, "Sxema nomi kiritish shart")
    .max(100, "Nom juda uzun")
    .trim(),
  description: z.string().max(500, "Tavsif juda uzun").trim().optional(),
  data: z.object({
    version: z.literal(1),
    components: z.array(z.any()),
    connections: z.array(z.any()),
  }),
})

export type RegisterInput = z.infer<typeof RegisterSchema>
export type LoginInput = z.infer<typeof LoginSchema>
export type SaveCircuitInput = z.infer<typeof SaveCircuitSchema>

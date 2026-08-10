export interface User {
  _id: string
  firstName: string
  lastName: string
  email: string
  role: "user" | "admin"
  avatar?: string
  createdAt: Date
  updatedAt: Date
}

export interface AuthSession {
  userId: string
  email: string
  role: "user" | "admin"
}

export interface RegisterInput {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface AuthResponse {
  user: Omit<User, "passwordHash">
  message: string
}

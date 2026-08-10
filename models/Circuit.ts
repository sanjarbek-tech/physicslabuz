import mongoose, { Document, Schema } from "mongoose"
import type { CircuitData } from "@/types/circuit"

export interface ICircuit extends Document {
  userId: mongoose.Types.ObjectId
  name: string
  description?: string
  data: CircuitData
  createdAt: Date
  updatedAt: Date
}

const CircuitSchema = new Schema<ICircuit>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    data: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
)

CircuitSchema.index({ userId: 1 })

export const Circuit =
  mongoose.models.Circuit || mongoose.model<ICircuit>("Circuit", CircuitSchema)

/**
 * Seed script: Seeds experiment definitions to MongoDB.
 * Does NOT create any users.
 *
 * Run: npx ts-node --project tsconfig.json scripts/seed.ts
 */

import mongoose from "mongoose"
import { EXPERIMENTS } from "../lib/circuit/experiments"

const MONGODB_URI = process.env.MONGODB_URI
if (!MONGODB_URI) {
  console.error("MONGODB_URI is not set. Add it to .env.local")
  process.exit(1)
}

const ExperimentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: String,
  shortTitle: String,
  description: String,
  difficulty: String,
  instructions: [String],
  goal: String,
  requiredComponents: [String],
  order: Number,
})

const ExperimentModel =
  mongoose.models.Experiment ||
  mongoose.model("Experiment", ExperimentSchema)

async function seed() {
  console.log("Connecting to MongoDB…")
  await mongoose.connect(MONGODB_URI!)
  console.log("Connected.")

  console.log(`Seeding ${EXPERIMENTS.length} experiments…`)

  for (const exp of EXPERIMENTS) {
    await ExperimentModel.findOneAndUpdate(
      { id: exp.id },
      {
        id: exp.id,
        title: exp.title,
        shortTitle: exp.shortTitle,
        description: exp.description,
        difficulty: exp.difficulty,
        instructions: exp.instructions,
        goal: exp.goal,
        requiredComponents: exp.requiredComponents,
        order: exp.order,
      },
      { upsert: true, new: true },
    )
    console.log(`  ✓ ${exp.title}`)
  }

  console.log("\nSeed complete.")
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error("Seed failed:", err)
  process.exit(1)
})

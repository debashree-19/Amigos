import mongoose, { Schema } from "mongoose";

// Sequential numbers, e.g. _id "invoice-2026-27". Incremented atomically with nextSequence().
const CounterSchema = new Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter =
  mongoose.models.Counter || mongoose.model("Counter", CounterSchema);

export async function nextSequence(key) {
  const doc = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" },
  );
  return doc.seq;
}

export default Counter;

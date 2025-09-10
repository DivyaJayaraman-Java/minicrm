import mongoose from "mongoose";

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  status: { type: String, enum: ["New", "Contacted", "Qualified"], default: "New" },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

const Lead = mongoose.model("Lead", leadSchema);
export default Lead;

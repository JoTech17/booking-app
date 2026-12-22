import mongoose from "mongoose";

const businessSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["salon", "clinic", "tuition", "repair", "other"],
      default: "other",
    },
    address: { type: String, trim: true },
    phone: { type: String, trim: true },
    openTime: { type: String, default: "09:00" },
    closeTime: { type: String, default: "18:00" },
  },
  { timestamps: true }
);

export default mongoose.model("Business", businessSchema);
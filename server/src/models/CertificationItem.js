const mongoose = require("mongoose");

const certificationItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    provider: { type: String, trim: true, default: "", maxlength: 120 },
    status: { type: String, enum: ["planned", "in_progress", "completed"], default: "planned" },
    targetDate: { type: String, trim: true, default: "", maxlength: 30 },
    hours: { type: Number, min: 0, max: 2000, default: 0 },
    notes: { type: String, trim: true, default: "", maxlength: 600 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CertificationItem", certificationItemSchema);

const mongoose = require("mongoose");

const contentFeedbackSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    entityType: { type: String, enum: ["question", "lesson", "explanation"], required: true },
    entityId: { type: String, required: true, trim: true, maxlength: 120 },
    vote: { type: String, enum: ["up", "down"], required: true },
    reason: { type: String, trim: true, default: "", maxlength: 400 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ContentFeedback", contentFeedbackSchema);

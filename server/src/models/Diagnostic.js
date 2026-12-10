const mongoose = require("mongoose");

const diagnosticSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    domain: { type: String, required: true, trim: true, maxlength: 80 },
    totalQuestions: { type: Number, default: 10 },
    correctCount: { type: Number, default: 0 },
    suggestedLevel: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    finishedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Diagnostic", diagnosticSchema);

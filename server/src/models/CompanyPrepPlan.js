const mongoose = require("mongoose");

const companyPrepSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    targetRole: { type: String, required: true, trim: true, maxlength: 120 },
    experienceLevel: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "intermediate",
    },
    interviewType: {
      type: String,
      enum: ["technical", "hr", "coding", "mixed"],
      default: "mixed",
    },
    focusAreas: { type: [String], default: [] },
    sampleQuestions: { type: [String], default: [] },
    aiGenerated: { type: Boolean, default: true },
    sourceNote: {
      type: String,
      default: "AI-generated preparation plan — not leaked or official company questions.",
    },
  },
  { timestamps: true }
);

companyPrepSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("CompanyPrepPlan", companyPrepSchema);

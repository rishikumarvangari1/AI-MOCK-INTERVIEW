const mongoose = require("mongoose");

const recruiterTurnSchema = new mongoose.Schema(
  {
    stage: {
      type: String,
      enum: [
        "intro",
        "education",
        "experience",
        "projects",
        "behavioral",
        "career_goals",
        "salary_expectations",
      ],
      required: true,
    },
    question: { type: String, required: true, trim: true, maxlength: 1000 },
    answer: { type: String, default: "", maxlength: 6000 },
    feedback: { type: String, default: "", maxlength: 2000 },
    communicationScore: { type: Number, min: 0, max: 100, default: 0 },
    clarityScore: { type: Number, min: 0, max: 100, default: 0 },
    answeredAt: { type: Date, default: null },
  },
  { _id: false }
);

const recruiterSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    candidateRole: { type: String, required: true, trim: true, maxlength: 120 },
    experienceTier: {
      type: String,
      enum: ["fresher", "experienced"],
      default: "fresher",
    },
    recruiterPersona: {
      type: String,
      default: "Senior Technical Recruiter",
      trim: true,
      maxlength: 120,
    },
    currentStageIndex: { type: Number, default: 0, min: 0 },
    turns: { type: [recruiterTurnSchema], default: [] },
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active",
    },
    summary: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

recruiterSessionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("RecruiterSession", recruiterSessionSchema);

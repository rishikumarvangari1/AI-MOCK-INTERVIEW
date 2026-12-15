const mongoose = require("mongoose");

const lessonProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    languageId: {
      type: String,
      required: true,
      trim: true,
    },
    lessonId: {
      type: String,
      required: true,
      trim: true,
    },
    level: {
      type: String,
      enum: [
        "absolute-beginner",
        "beginner",
        "elementary",
        "intermediate",
        "upper-intermediate",
        "advanced",
        "expert",
      ],
      default: "beginner",
    },
    completed: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ["not_started", "attempted", "completed", "mastered"],
      default: "completed",
    },
    mastered: {
      type: Boolean,
      default: false,
    },
    attempts: {
      type: Number,
      default: 1,
    },
    bestScore: {
      type: Number,
      default: 0,
    },
    lastScore: {
      type: Number,
      default: 0,
    },
    quizPassed: {
      type: Boolean,
      default: false,
    },
    quizAnswerIndex: {
      type: Number,
      default: null,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

lessonProgressSchema.index({ userId: 1, languageId: 1, lessonId: 1 }, { unique: true });

module.exports = mongoose.model("LessonProgress", lessonProgressSchema);

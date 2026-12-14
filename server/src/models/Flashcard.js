const mongoose = require("mongoose");

const flashcardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    deck: {
      type: String,
      trim: true,
      default: "General",
      maxlength: 80,
    },
    front: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    back: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    easeFactor: {
      type: Number,
      default: 2.5,
      min: 1.3,
    },
    intervalDays: {
      type: Number,
      default: 0,
      min: 0,
    },
    repetitions: {
      type: Number,
      default: 0,
      min: 0,
    },
    nextReviewAt: {
      type: Date,
      default: Date.now,
    },
    lastReviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

flashcardSchema.index({ userId: 1, nextReviewAt: 1 });

module.exports = mongoose.model("Flashcard", flashcardSchema);

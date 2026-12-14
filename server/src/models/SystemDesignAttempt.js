const mongoose = require("mongoose");

const systemDesignAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    promptId: { type: String, required: true, trim: true },
    promptTitle: { type: String, required: true, trim: true, maxlength: 160 },
    requirements: { type: String, default: "", maxlength: 3000 },
    architecture: { type: String, default: "", maxlength: 5000 },
    dataModelAndApi: { type: String, default: "", maxlength: 4000 },
    scalingAndTradeoffs: { type: String, default: "", maxlength: 4000 },
    feedback: { type: String, default: "" },
    score: { type: Number, min: 0, max: 100, default: null },
  },
  { timestamps: true }
);

systemDesignAttemptSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("SystemDesignAttempt", systemDesignAttemptSchema);

const mongoose = require("mongoose");

const studyPlanTaskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    targetRole: { type: String, trim: true, default: "", maxlength: 120 },
    scheduledDate: { type: String, required: true, trim: true, maxlength: 20 },
    durationMinutes: { type: Number, min: 10, max: 480, default: 45 },
    completed: { type: Boolean, default: false },
    reminderOptIn: { type: Boolean, default: false },
  },
  { timestamps: true }
);

studyPlanTaskSchema.index({ userId: 1, scheduledDate: 1 });

module.exports = mongoose.model("StudyPlanTask", studyPlanTaskSchema);

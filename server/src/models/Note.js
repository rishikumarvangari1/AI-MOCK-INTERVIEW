const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    entityType: { type: String, enum: ["general", "lesson", "question", "roadmap", "application", "journal", "daily-log", "experience"], default: "general" },
    entityId: { type: String, trim: true, default: "", maxlength: 120 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    body: { type: String, default: "", maxlength: 20000 },
    tags: { type: [String], default: [] },
    pinned: { type: Boolean, default: false },
  },
  { timestamps: true }
);

noteSchema.index({ userId: 1, pinned: -1, updatedAt: -1 });

module.exports = mongoose.model("Note", noteSchema);

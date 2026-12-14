const mongoose = require("mongoose");

const starStorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    situation: { type: String, default: "", maxlength: 1500 },
    task: { type: String, default: "", maxlength: 1500 },
    action: { type: String, default: "", maxlength: 2000 },
    result: { type: String, default: "", maxlength: 1500 },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StarStory", starStorySchema);

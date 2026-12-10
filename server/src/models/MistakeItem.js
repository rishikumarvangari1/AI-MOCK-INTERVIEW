const mongoose = require("mongoose");

const mistakeItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    topic: { type: String, required: true, trim: true, maxlength: 100 },
    question: { type: String, required: true, trim: true, maxlength: 1000 },
    userAttempt: { type: String, default: "", maxlength: 2000 },
    explanation: { type: String, default: "", maxlength: 2000 },
    goodDaysCount: { type: Number, default: 0 },
    lastGoodDate: { type: String, default: "" },
    graduated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MistakeItem", mistakeItemSchema);

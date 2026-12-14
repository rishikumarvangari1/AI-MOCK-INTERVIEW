const mongoose = require("mongoose");

const bookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    kind: {
      type: String,
      enum: ["question", "lesson"],
      required: true,
    },
    refId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 240,
    },
    domainOrLanguage: {
      type: String,
      trim: true,
      default: "",
      maxlength: 80,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 600,
    },
  },
  { timestamps: true }
);

bookmarkSchema.index({ userId: 1, kind: 1, refId: 1 }, { unique: true });

module.exports = mongoose.model("Bookmark", bookmarkSchema);

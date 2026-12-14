const mongoose = require("mongoose");

const partFSandboxItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
  },
  { timestamps: true }
);

partFSandboxItemSchema.index({ userId: 1, createdAt: -1 });

module.exports =
  mongoose.models.PartFSandboxItem ||
  mongoose.model("PartFSandboxItem", partFSandboxItemSchema);

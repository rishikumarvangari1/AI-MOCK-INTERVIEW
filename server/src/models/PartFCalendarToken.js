const mongoose = require("mongoose");

const partFCalendarTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
  },
  { timestamps: true }
);

partFCalendarTokenSchema.index({ userId: 1, createdAt: -1 });

module.exports =
  mongoose.models.PartFCalendarToken ||
  mongoose.model("PartFCalendarToken", partFCalendarTokenSchema);

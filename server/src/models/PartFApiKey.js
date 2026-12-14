const mongoose = require("mongoose");

const partFApiKeySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    keyId: {
      type: String,
      required: true,
      trim: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    prefix: {
      type: String,
      required: true,
      maxlength: 12,
    },
    tokenHash: {
      type: String,
      required: true,
      select: false,
    },
  },
  { timestamps: true }
);

partFApiKeySchema.index({ userId: 1, keyId: 1 }, { unique: true });
partFApiKeySchema.index({ tokenHash: 1 }, { unique: true });
partFApiKeySchema.index({ userId: 1, createdAt: -1 });

module.exports =
  mongoose.models.PartFApiKey ||
  mongoose.model("PartFApiKey", partFApiKeySchema);

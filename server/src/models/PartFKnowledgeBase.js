const mongoose = require("mongoose");

const knowledgeChunkSchema = new mongoose.Schema(
  {
    sourceId: { type: String, required: true, maxlength: 120 },
    title: { type: String, required: true, maxlength: 160 },
    chunkIndex: { type: Number, required: true, min: 0 },
    text: { type: String, required: true },
  },
  { _id: false }
);

const partFKnowledgeBaseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    chunks: { type: [knowledgeChunkSchema], default: [] },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.PartFKnowledgeBase ||
  mongoose.model("PartFKnowledgeBase", partFKnowledgeBaseSchema);

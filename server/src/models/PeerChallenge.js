const mongoose = require("mongoose");

const challengeQuestionSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true },
    text: { type: String, required: true },
    topic: { type: String, default: "General" },
    expectedConcepts: { type: [String], default: [] },
  },
  { _id: false }
);

const participantSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    status: {
      type: String,
      enum: ["joined", "submitted"],
      default: "joined",
    },
    answers: { type: [String], default: [] },
    score: { type: Number, min: 0, max: 100, default: 0 },
    rank: { type: Number, min: 0, default: 0 },
    timeSpentSeconds: { type: Number, min: 0, default: 0 },
    joinedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date, default: null },
  },
  { _id: false }
);

const peerChallengeSchema = new mongoose.Schema(
  {
    creatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    domainId: { type: String, required: true, trim: true, maxlength: 80 },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "intermediate",
    },
    questionCount: { type: Number, min: 1, max: 10, default: 3 },
    timeLimitSeconds: { type: Number, min: 60, max: 3600, default: 600 },
    visibility: {
      type: String,
      enum: ["open", "invite"],
      default: "open",
    },
    inviteCode: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ["open", "active", "completed"],
      default: "open",
    },
    questions: { type: [challengeQuestionSchema], default: [] },
    participants: { type: [participantSchema], default: [] },
  },
  { timestamps: true }
);

peerChallengeSchema.index({ "participants.userId": 1, createdAt: -1 });

module.exports = mongoose.model("PeerChallenge", peerChallengeSchema);

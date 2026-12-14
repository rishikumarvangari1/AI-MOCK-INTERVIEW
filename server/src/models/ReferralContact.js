const mongoose = require("mongoose");

const referralContactSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, trim: true, default: "", maxlength: 120 },
    role: { type: String, trim: true, default: "", maxlength: 120 },
    relationship: { type: String, trim: true, default: "", maxlength: 120 },
    nextFollowUp: { type: String, trim: true, default: "", maxlength: 30 },
    notes: { type: String, trim: true, default: "", maxlength: 800 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ReferralContact", referralContactSchema);

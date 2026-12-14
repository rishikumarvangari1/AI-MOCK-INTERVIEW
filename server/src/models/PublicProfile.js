const mongoose = require("mongoose");

const publicProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    slug: { type: String, required: true, unique: true, trim: true, maxlength: 40 },
    enabled: { type: Boolean, default: false },
    noindex: { type: Boolean, default: true },
    displayName: { type: String, trim: true, default: "", maxlength: 80 },
    headline: { type: String, trim: true, default: "", maxlength: 140 },
    targetRole: { type: String, trim: true, default: "", maxlength: 120 },
    skills: { type: [String], default: [] },
    githubUrls: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("PublicProfile", publicProfileSchema);

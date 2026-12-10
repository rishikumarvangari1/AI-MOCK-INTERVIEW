function readFlag(name, defaultValue = true) {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return defaultValue;
  return !["false", "0", "off", "no"].includes(String(raw).trim().toLowerCase());
}

function getFeatureFlags() {
  return {
    jobs: readFlag("FLAG_JOBS", true),
    codeRunner: readFlag("FLAG_CODE_RUNNER", true),
    voice: readFlag("FLAG_VOICE", true),
    publicProfile: readFlag("FLAG_PUBLIC_PROFILE", true),
    digestEmail: readFlag("FLAG_DIGEST_EMAIL", false),
    atsSimulator: readFlag("FLAG_ATS_SIMULATOR", true),
    resumeWorkshop: readFlag("FLAG_RESUME_WORKSHOP", true),
    journeyTimeline: readFlag("FLAG_JOURNEY_TIMELINE", true),
    regexLab: readFlag("FLAG_REGEX_LAB", true),
    aiUsageDashboard: readFlag("FLAG_AI_USAGE_DASHBOARD", true),
  };
}

module.exports = {
  getFeatureFlags,
};

const { DOMAINS, resolveDomain } = require("../src/config/domains");
const { getFallbackQuestions } = require("../src/config/questionBank");

const LEVELS = ["beginner", "intermediate", "advanced"];

function verifyAllDomains() {
  const failures = [];

  if (DOMAINS.length < 50) {
    failures.push(`Expected at least 50 domains, found ${DOMAINS.length}`);
  }

  const seenIds = new Set();
  for (const domain of DOMAINS) {
    if (!domain.id || !domain.title || !Array.isArray(domain.topics) || domain.topics.length < 6) {
      failures.push(`Domain ${domain.id || "(missing id)"} has incomplete metadata or < 6 topics`);
      continue;
    }

    if (seenIds.has(domain.id)) {
      failures.push(`Duplicate domain id: ${domain.id}`);
    }
    seenIds.add(domain.id);

    const resolved = resolveDomain(domain.id);
    if (!resolved || resolved.id !== domain.id) {
      failures.push(`resolveDomain("${domain.id}") failed`);
    }

    const questions = getFallbackQuestions(domain, 12);
    if (!Array.isArray(questions) || questions.length < 9) {
      failures.push(`Domain ${domain.id} returned fewer than 9 fallback questions`);
      continue;
    }

    const qTexts = new Set();
    for (const q of questions) {
      if (!q.text || q.text.trim().length < 20) {
        failures.push(`Domain ${domain.id} has invalid/short question text`);
      }
      if (!q.referenceAnswer || q.referenceAnswer.trim().length < 20) {
        failures.push(`Domain ${domain.id} question lacks a valid referenceAnswer`);
      }
      if (qTexts.has(q.text)) {
        failures.push(`Domain ${domain.id} has duplicate question text`);
      }
      qTexts.add(q.text);
    }

    for (const level of LEVELS) {
      const levelCount = questions.filter((q) => q.level === level).length;
      if (levelCount < 2) {
        failures.push(`Domain ${domain.id} has only ${levelCount} questions for level "${level}" (minimum 2)`);
      }
    }
  }

  if (failures.length > 0) {
    console.error("Domain verification FAILED:");
    for (const f of failures) console.error("  -", f);
    process.exit(1);
  }

  console.log(`Domain verification PASSED: ${DOMAINS.length} domains × 3 levels (${LEVELS.join(", ")}) verified.`);
}

verifyAllDomains();

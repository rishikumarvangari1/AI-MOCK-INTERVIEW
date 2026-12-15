const { LANGUAGES_PART_1 } = require("./curriculum/languageLessonsPart1");
const { LANGUAGES_PART_2 } = require("./curriculum/languageLessonsPart2");
const { enrichLanguageLesson } = require("./curriculum/lessonEnricher");

const CURRICULUM_LEVELS = [
  { id: "absolute-beginner", label: "Absolute Beginner", order: 1, focus: "Foundations & Terminology" },
  { id: "beginner", label: "Beginner", order: 2, focus: "Core Syntax & Types" },
  { id: "elementary", label: "Elementary", order: 3, focus: "Structures, Control Flow & State" },
  { id: "intermediate", label: "Intermediate", order: 4, focus: "Practical Patterns & Methods" },
  { id: "upper-intermediate", label: "Upper Intermediate", order: 5, focus: "Troubleshooting & Edge Cases" },
  { id: "advanced", label: "Advanced", order: 6, focus: "Concurrency, Memory & Architecture" },
  { id: "expert", label: "Expert", order: 7, focus: "Production Scaling, Capstone & Interview Prep" },
];

const LEVEL_META_MAP = new Map(CURRICULUM_LEVELS.map((l) => [l.id, l]));

const LANGUAGE_CATALOG = [...LANGUAGES_PART_1, ...LANGUAGES_PART_2].map((lang) => ({
  ...lang,
  lessons: lang.lessons.map((lesson, idx, all) =>
    enrichLanguageLesson(lang, lesson, idx, all, LEVEL_META_MAP)
  ),
}));

module.exports = {
  CURRICULUM_LEVELS,
  LANGUAGE_CATALOG,
};

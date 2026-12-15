# 01 — Database Schema Audit (`AI-MOCK-INTERVIEW`)

- **Total Mongoose Models (`server/src/models/`):** `31`
  `Achievement`, `Activity`, `AdminAuditLog`, `AssistantConversation`, `Bookmark`, `BuiltResume`, `CareerPlan`, `CertificationItem`, `CompanyPrepPlan`, `ContentFeedback`, `Diagnostic`, `Feedback`, `Flashcard`, `Interview`, `JobApplication`, `LessonProgress`, `MistakeItem`, `Note`, `Notification`, `PartFApiKey`, `PartFCalendarToken`, `PartFKnowledgeBase`, `PartFSandboxItem`, `PublicProfile`, `QuestionBankItem`, `ReferralContact`, `resume`, `StarStory`, `StudyPlanTask`, `SystemDesignAttempt`, `User`.

## Key Model Findings
1. **`User` (`User.js`):** `email` (`unique: true`, lowercase, trimmed), `password` (`select: false`), `role` (`enum: ["student", "admin"]`, default `"student"`), reset token/OTP hashes (`select: false`), nested `profile` & `onboarding`.
2. **`Interview` (`Interview.js`):** `userId` (`ref: "User"`, indexed), `domain`, `difficulty`, `mode` (`adaptive`/`structured`), `questions` (`StructuredQuestionSchema`), `messages`, `answers`, `evaluations` (`EvaluationSchema`), `integrityEvents`, `score`, `isComplete`.
3. **`Resume` (`resume.js`):** `userId` (`ref: "User"`, indexed), `version`, `isActive`, `fileHash` (indexed, deduplicates identical uploads), `originalName`, `mimeType`, `resumeText`, `parsed`, `atsReport`, `jdMatches`, `rewrites`.
4. **Database Name Risk:** `server/src/config/db.js` & `env.js` now detect and warn when `MONGO_URI` omits an explicit database name before `?` (which defaults to Atlas's `test` DB).
5. **Orphan / Ownership Controls:** Account deletion (`profile_delete_activity.test.js`) cleans user activity records; all user-owned collections query by `userId: req.user.id`.

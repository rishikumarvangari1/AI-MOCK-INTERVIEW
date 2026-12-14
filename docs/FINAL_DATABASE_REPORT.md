# Final Database Report — AI-MOCK-INTERVIEW

- **ODM & Driver:** Mongoose `^9.13.4` (`server/src/config/db.js`)
- **Connection Pooling & Timeouts:** `maxPoolSize: 10`, `minPoolSize: 1`, `socketTimeoutMS: 45000`, `connectTimeoutMS: 10000` (prod) / `5000` (dev), disconnect/reconnect/error listeners attached.
- **Database Name Validation:** `extractMongoDatabaseName()` in `server/src/config/env.js` warns if `MONGO_URI` omits an explicit DB name before `?` (preventing accidental `test` DB usage), and `db.js` logs `mongodb_default_test_database` if connected to `test`.
- **Verified Models & Persistence (`MongoMemoryServer` E2E & Integration Suites):** `User`, `Interview`, `Resume`, `CareerPlan`, `JobApplication`, `Notification`, `Activity`, `AdminAuditLog`, `QuestionBankItem` — insert, query, update, delete, duplicate email `409`, and cross-user isolation all **PASS**.
- **External Live Atlas Check:** Production Atlas URI & data were preserved untouched (not modified or tested destructively).

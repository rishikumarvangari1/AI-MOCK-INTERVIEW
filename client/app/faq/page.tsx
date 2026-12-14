import Link from "next/link";

const FAQS = [
  {
    q: "How are mock interview scores calculated?",
    a: "Every answer is evaluated on an explainable rubric: Semantic Understanding (50%), Technical Accuracy (20%), Completeness (15%), Clarity (10%), and Practical Application (5%).",
  },
  {
    q: "How does the Resume Analyzer compute Target Role Suitability?",
    a: "It uses a deterministic formula combining skill synonym keyword coverage (55%), TF-IDF cosine similarity against the target role profile (35%), and resume structure score (10%). Qualitative tips are clearly labeled AI-generated.",
  },
  {
    q: "Is user code executed on the backend server?",
    a: "No. For security, JavaScript exercises run inside your browser sandbox, and other languages run in Explain-Only safe mode so untrusted code never executes on the web server.",
  },
  {
    q: "How do I reset a forgotten password?",
    a: "Use the Forgot Password page to request a single-use, 30-minute reset token sent via SMTP email (or previewed locally when SMTP is not configured).",
  },
];

export default function FaqPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
        Frequently Asked Questions & Help
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Learn how scoring, resume analysis, privacy, and safe code learning work.
      </p>

      <div className="mt-8 space-y-4">
        {FAQS.map((item, idx) => (
          <section key={idx} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{item.q}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.a}</p>
          </section>
        ))}
      </div>

      <div className="mt-8 flex gap-4 text-xs font-semibold">
        <Link href="/dashboard" className="text-indigo-600 underline dark:text-indigo-400">
          Go to Dashboard
        </Link>
        <Link href="/status" className="text-indigo-600 underline dark:text-indigo-400">
          View System Status
        </Link>
      </div>
    </main>
  );
}

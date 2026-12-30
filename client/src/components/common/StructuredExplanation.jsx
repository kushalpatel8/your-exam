const StructuredExplanation = ({ data, fallbackText }) => {
  if (!data && !fallbackText) return null;

  if (!data || typeof data !== 'object') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed whitespace-pre-wrap dark:border-slate-800 dark:bg-slate-800/60">
        {fallbackText}
      </div>
    );
  }

  const {
    title,
    overview,
    core_concepts = [],
    exam_traps = [],
    quick_revision = [],
    exam_tip,
  } = data;

  return (
    <div className="space-y-4">
      {(title || overview) && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
          {title && (
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
          )}
          {overview && (
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {overview}
            </p>
          )}
        </div>
      )}

      {core_concepts.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
            Core Concepts
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {core_concepts.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-700/70 dark:bg-slate-900/50"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.heading}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {(item.points || []).map((pt, pIdx) => (
                    <li key={pIdx}>{pt}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {exam_traps.length > 0 && (
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5 dark:border-amber-900/50 dark:bg-amber-950/20">
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
            Common Exam Traps
          </h4>
          <div className="space-y-2.5">
            {exam_traps.map((item, idx) => (
              <div key={idx} className="text-sm">
                <p className="font-semibold text-slate-900 dark:text-white">{item.trap}</p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  {item.clarification}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {quick_revision.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-800/60">
          <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
            <h4 className="text-sm font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Quick Revision Table
            </h4>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {quick_revision.map((row, idx) => (
              <div
                key={idx}
                className="grid gap-2 px-5 py-3 text-xs sm:grid-cols-3"
              >
                <span className="font-semibold text-slate-900 dark:text-white">{row.term}</span>
                <span className="text-slate-600 dark:text-slate-300">{row.takeaway}</span>
                <span className="text-slate-500 dark:text-slate-400">{row.example}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {exam_tip && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 text-xs leading-relaxed text-indigo-900 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-200">
          <span className="font-bold">Exam Tip: </span>
          {exam_tip}
        </div>
      )}
    </div>
  );
};

export default StructuredExplanation;

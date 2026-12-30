import { useState } from 'react';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const QuestionCard = ({
  question,
  badge,
  variant = 'pyq',
  isSaved = false,
  onBookmark,
}) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const options = Array.isArray(question?.options) ? question.options.slice(0, 4) : [];
  const isExpected = variant === 'expected';

  const containerClass = isExpected
    ? 'rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20'
    : 'rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-800/60';

  const badgeClass = isExpected
    ? 'text-emerald-700 dark:text-emerald-400'
    : 'text-slate-500 dark:text-slate-400';

  return (
    <div className={containerClass}>
      <div className={`mb-2 flex items-center justify-between text-xs ${badgeClass}`}>
        <span className="font-semibold">{badge}</span>
        {onBookmark && (
          <button
            type="button"
            onClick={onBookmark}
            className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {isSaved ? 'Saved ✓' : 'Bookmark'}
          </button>
        )}
      </div>

      <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
        {question.question_text}
      </p>

      {options.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {options.map((opt, idx) => {
            const label = OPTION_LABELS[idx] || String(idx + 1);
            const hasPrefix = /^[A-D][).:\s]/i.test(String(opt).trim());
            const displayText = hasPrefix ? opt : `${label}) ${opt}`;
            const isSelected = selectedOption === idx;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedOption(idx);
                  setShowAnswer(true);
                }}
                className={`w-full rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50 font-medium text-indigo-900 dark:border-indigo-400 dark:bg-indigo-950/40 dark:text-indigo-200'
                    : 'border-slate-200/80 bg-white/80 text-slate-700 hover:bg-slate-50 dark:border-slate-700/70 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {displayText}
              </button>
            );
          })}
        </div>
      )}

      {(question.correct_answer || question.explanation) && (
        <div className="mt-3 border-t border-slate-200/70 pt-2.5 dark:border-slate-700/70">
          <button
            type="button"
            onClick={() => setShowAnswer((prev) => !prev)}
            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {showAnswer ? 'Hide Answer & Explanation ▲' : 'Show Answer & Explanation ▼'}
          </button>

          {showAnswer && (
            <div className="mt-2 space-y-1.5 rounded-xl bg-white/80 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-900/80 dark:text-slate-300">
              {question.correct_answer && (
                <p>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    Answer:{' '}
                  </span>
                  {question.correct_answer}
                </p>
              )}
              {question.explanation && (
                <p>
                  <span className="font-bold text-slate-900 dark:text-white">
                    Explanation:{' '}
                  </span>
                  {question.explanation}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionCard;

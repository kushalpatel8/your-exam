import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import PageHeader from '../../components/PageHeader';
import { EXAM_OPTIONS } from '../../constants/exams';
import { GATE_BRANCHES } from '../../constants/gateBranches';
import { ROUTES } from '../../constants/routes';
import { useExam } from '../../context/ExamContext';

const ExamSelection = () => {
  const navigate = useNavigate();
  const { selectedExam, selectedBranch, selectExam, selectBranch } = useExam();

  const handleContinue = () => {
    if (selectedExam === 'GATE') {
      navigate(ROUTES.GATE_DASHBOARD);
    } else if (selectedExam === 'UPSC') {
      navigate(ROUTES.UPSC_DASHBOARD);
    } else if (selectedExam === 'JEE') {
      navigate(ROUTES.JEE_DASHBOARD);
    } else if (selectedExam === 'NEET') {
      navigate(ROUTES.NEET_DASHBOARD);
    } else {
      navigate(ROUTES.SEARCH);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Choose Your Target Exam"
        subtitle="Personalize your PYQ feed, subject list, and expected questions."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {EXAM_OPTIONS.map((exam) => {
          const active = selectedExam === exam.id;
          return (
            <button
              key={exam.id}
              type="button"
              onClick={() => selectExam(exam.id)}
              className={`rounded-2xl border p-6 text-left transition-all ${
                active
                  ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20 dark:border-indigo-400 dark:bg-indigo-950/30'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/60'
              }`}
            >
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                {exam.label}
              </span>
              <h2 className="mt-2 text-lg font-bold">{exam.fullName}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {exam.description}
              </p>
            </button>
          );
        })}
      </div>

      {selectedExam === 'GATE' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
          <h3 className="mb-3 text-sm font-bold">Select GATE Branch</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GATE_BRANCHES.map((b) => (
              <button
                key={b.code}
                type="button"
                onClick={() => selectBranch(b.code)}
                className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  selectedBranch === b.code
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {b.code}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={handleContinue}>Continue to {selectedExam} Workspace →</Button>
      </div>
    </div>
  );
};

export default ExamSelection;

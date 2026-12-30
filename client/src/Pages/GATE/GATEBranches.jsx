import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { GATE_BRANCHES } from '../../constants/gateBranches';
import { ROUTES } from '../../constants/routes';
import { useExam } from '../../context/ExamContext';

const GATEBranches = () => {
  const navigate = useNavigate();
  const { selectedBranch, selectBranch } = useExam();

  const handleSelect = (code) => {
    selectBranch(code);
    navigate(ROUTES.GATE_SUBJECTS);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="GATE Branches"
        subtitle="Pick your GATE engineering stream to view subjects and PYQs."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GATE_BRANCHES.map((branch) => (
          <button
            key={branch.code}
            type="button"
            onClick={() => handleSelect(branch.code)}
            className={`rounded-2xl border p-5 text-left transition-all ${
              selectedBranch === branch.code
                ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/30'
                : 'border-slate-200 bg-white hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/60'
            }`}
          >
            <span className="rounded-md bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-800 dark:bg-sky-900/40 dark:text-sky-300">
              {branch.code}
            </span>
            <h3 className="mt-3 font-bold text-slate-900 dark:text-white">{branch.name}</h3>
          </button>
        ))}
      </div>
    </div>
  );
};

export default GATEBranches;

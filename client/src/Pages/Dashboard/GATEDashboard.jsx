import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { GATE_BRANCHES } from '../../constants/gateBranches';
import { ROUTES } from '../../constants/routes';
import { useExam } from '../../context/ExamContext';

const GATEDashboard = () => {
  const { selectedBranch, selectBranch } = useExam();

  const quickActions = [
    { title: 'GATE Subjects', desc: `Core subjects for GATE ${selectedBranch}`, to: ROUTES.GATE_SUBJECTS },
    { title: 'GATE PYQ & Expected', desc: 'Search topic-wise MCQ, MSQ & NAT questions', to: ROUTES.GATE_PYQ },
    { title: 'Concept Study Material', desc: 'Formula sheets & deep concept breakdowns', to: ROUTES.GATE_MATERIAL },
    { title: 'Revision Hub', desc: 'Revisit bookmarked & weak GATE topics', to: ROUTES.GATE_REVISION },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`GATE Workspace (${selectedBranch})`}
        subtitle="Switch branch anytime and explore IIT-level PYQs and expected questions."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
        <h2 className="mb-3 text-sm font-bold">Active Branch</h2>
        <div className="flex flex-wrap gap-2">
          {GATE_BRANCHES.map((b) => (
            <button
              key={b.code}
              type="button"
              onClick={() => selectBranch(b.code)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                selectedBranch === b.code
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {b.code}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {quickActions.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
          >
            <h3 className="font-bold text-slate-900 dark:text-white">{card.title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{card.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default GATEDashboard;

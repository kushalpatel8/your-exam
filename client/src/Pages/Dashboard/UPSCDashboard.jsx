import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { ROUTES } from '../../constants/routes';
import { UPSC_SUBJECTS } from '../../constants/subjects';

const UPSCDashboard = () => {
  const quickActions = [
    { title: 'Browse GS Subjects', desc: 'Polity, Economy, History, Environment & more', to: ROUTES.UPSC_SUBJECTS },
    { title: 'UPSC PYQ Explorer', desc: 'Search topic-wise Prelims & Mains PYQs', to: ROUTES.UPSC_PYQ },
    { title: 'Topic Study Material', desc: 'AI-synthesized revision notes & concepts', to: ROUTES.UPSC_MATERIAL },
    { title: 'Quick Revision', desc: 'Review bookmarked & high-yield UPSC topics', to: ROUTES.UPSC_REVISION },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="UPSC CSE Workspace"
        subtitle="Prelims & Mains (GS I–IV) PYQs, topic explanations, and expected questions."
      />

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

      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
        <h2 className="mb-3 font-bold">Core UPSC Subjects</h2>
        <div className="flex flex-wrap gap-2">
          {UPSC_SUBJECTS.map((subj) => (
            <Link
              key={subj}
              to={`${ROUTES.UPSC_PYQ}?subject=${encodeURIComponent(subj)}`}
              className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              {subj}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UPSCDashboard;

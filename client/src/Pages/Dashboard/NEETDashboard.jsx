import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { ROUTES } from '../../constants/routes';
import { NEET_SUBJECTS } from '../../constants/subjects';

const NEETDashboard = () => {
  const quickActions = [
    {
      title: 'Search NEET PYQs & Expected',
      desc: 'Search NCERT-aligned Biology, Physics, and Chemistry topics.',
      to: `${ROUTES.SEARCH}?exam=NEET`,
    },
    {
      title: 'Practice NEET Test',
      desc: 'Generate timed NEET UG MCQ & statement-based practice sets.',
      to: ROUTES.PRACTICE_SETUP,
    },
    {
      title: 'AI Concept Tutor',
      desc: 'Get NCERT-focused revision breakdowns and common traps.',
      to: ROUTES.AI_EXPLAIN,
    },
    {
      title: 'Saved NEET Bookmarks',
      desc: 'Revise bookmarked NEET PYQs and expected questions.',
      to: ROUTES.BOOKMARKS,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="NEET UG Workspace"
        subtitle="NCERT-aligned Physics, Chemistry, Botany, and Zoology PYQs and expected questions."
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
        <h2 className="mb-3 font-bold">Core NEET Subjects</h2>
        <div className="flex flex-wrap gap-2">
          {NEET_SUBJECTS.map((subj) => (
            <Link
              key={subj}
              to={`${ROUTES.SEARCH}?exam=NEET&subject=${encodeURIComponent(subj)}`}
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

export default NEETDashboard;

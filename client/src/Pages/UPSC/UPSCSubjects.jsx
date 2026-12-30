import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { ROUTES } from '../../constants/routes';
import { UPSC_SUBJECTS } from '../../constants/subjects';

const UPSCSubjects = () => {
  return (
    <div className="space-y-6">
      <PageHeader
        title="UPSC CSE Subjects"
        subtitle="Select a subject to explore PYQs, topic explanations, and expected questions."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {UPSC_SUBJECTS.map((subject) => (
          <div
            key={subject}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60"
          >
            <div>
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                UPSC
              </span>
              <h3 className="mt-3 text-lg font-bold">{subject}</h3>
            </div>

            <div className="mt-4 flex gap-3 text-xs font-semibold">
              <Link
                to={`${ROUTES.UPSC_PYQ}?subject=${encodeURIComponent(subject)}`}
                className="text-indigo-600 hover:underline dark:text-indigo-400"
              >
                PYQs &amp; Expected →
              </Link>
              <Link
                to={`${ROUTES.UPSC_MATERIAL}?subject=${encodeURIComponent(subject)}`}
                className="text-slate-600 hover:underline dark:text-slate-300"
              >
                Study Notes
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UPSCSubjects;
